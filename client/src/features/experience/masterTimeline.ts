import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { POSES, type BeatId } from './poses';
import { pose, setExperience } from './store';

gsap.registerPlugin(ScrollTrigger);

/**
 * One scrubbed timeline drives the whole film. Each stop holds while its text is pinned, and the
 * camera travels to the next stop while the page scrolls between them.
 */
export function createMasterTimeline(journey: HTMLElement): () => void {
  let timeline: gsap.core.Timeline | null = null;
  let lastWidth = 0;
  let lastHeight = 0;

  function build() {
    const beats = Array.from(journey.querySelectorAll<HTMLElement>('[data-beat]'));
    const top = journey.getBoundingClientRect().top;
    const viewport = window.innerHeight;
    const length = Math.max(journey.offsetHeight - viewport, 1);
    const stops = beats.map((beat) => {
      const box = beat.getBoundingClientRect();
      const start = box.top - top;
      return {
        id: beat.dataset.beat as BeatId,
        start,
        end: Math.max(start, start + box.height - viewport),
      };
    });

    timeline?.scrollTrigger?.kill();
    timeline?.kill();
    Object.assign(pose, POSES[stops[0]?.id ?? 'hero']);
    const next = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      scrollTrigger: {
        trigger: journey,
        start: 'top top',
        end: 'bottom bottom',
        // Lenis already eases the scroll itself, so only a short catch-up is needed here.
        scrub: 0.45,
        onUpdate: ({ progress }) => {
          const position = progress * length + viewport * 0.5;
          const current = stops.filter((stop) => stop.start <= position).at(-1) ?? stops[0];
          if (current) setExperience({ beat: current.id });
        },
      },
    });
    stops.forEach((stop, index) => {
      const previous = stops[index - 1];
      if (!previous) return;
      next.fromTo(
        pose,
        { ...POSES[previous.id] },
        {
          ...POSES[stop.id],
          duration: Math.max(stop.start - previous.end, 1),
          immediateRender: false,
        },
        previous.end,
      );
    });
    next.set({}, {}, length);
    timeline = next;
    ScrollTrigger.refresh();
  }

  // Inertial scrolling, so wheel steps glide instead of jumping the camera. Touch keeps the
  // native momentum, which is already smooth and feels wrong when replaced.
  const lenis = new Lenis({
    lerp: 0.09,
    wheelMultiplier: 0.9,
    anchors: true,
    allowNestedScroll: true,
    prevent: (node) => Boolean(node.closest('[aria-modal="true"], [data-lenis-prevent]')),
    // Leave the page still while a dialog has locked it.
    virtualScroll: () => document.body.style.overflow !== 'hidden',
  });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // Phone address bars change the height slightly while scrolling; ignore those.
  const observer = new ResizeObserver(() => {
    const height = journey.offsetHeight;
    if (window.innerWidth === lastWidth && Math.abs(height - lastHeight) < 40) return;
    lastWidth = window.innerWidth;
    lastHeight = height;
    build();
  });
  observer.observe(journey);

  return () => {
    observer.disconnect();
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
  };
}
