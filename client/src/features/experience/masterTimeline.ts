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
        scrub: 0.2,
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
    lerp: 0.16,
    wheelMultiplier: 1,
    allowNestedScroll: true,
    prevent: (node) => Boolean(node.closest('[aria-modal="true"], [data-lenis-prevent]')),
    // Leave the page still while a dialog has locked it.
    virtualScroll: () => document.body.style.overflow !== 'hidden',
  });
  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);

  // In-page links glide instead of jumping. The trip takes longer the further it goes, so the
  // camera has time to travel through the stops in between, and their words stay hidden until
  // the visitor arrives.
  const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  let arrival = 0;
  const onLinkClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    const hash = link?.getAttribute('href');
    if (!link || !hash) return;
    const target = hash === '#' ? 0 : document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target === null) return;
    event.preventDefault();
    const top = target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY;
    const screens = Math.abs(top - window.scrollY) / window.innerHeight;
    const duration = Math.min(Math.max(1.1 + screens * 0.16, 1.4), 4.2);
    journey.dataset.travelling = 'true';
    // A wheel turn mid-trip cancels it without completing, so never leave the words hidden.
    clearTimeout(arrival);
    const arrive = () => {
      clearTimeout(arrival);
      delete journey.dataset.travelling;
    };
    arrival = window.setTimeout(arrive, duration * 1000 + 300);
    lenis.scrollTo(target, { duration, easing: easeInOut, onComplete: arrive });
    if (hash !== '#') history.pushState(null, '', hash);
    else history.pushState(null, '', window.location.pathname + window.location.search);
  };
  document.addEventListener('click', onLinkClick);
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
    document.removeEventListener('click', onLinkClick);
    clearTimeout(arrival);
    delete journey.dataset.travelling;
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    timeline?.scrollTrigger?.kill();
    timeline?.kill();
  };
}
