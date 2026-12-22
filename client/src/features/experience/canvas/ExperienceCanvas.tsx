import { Suspense, useEffect, useRef, useState } from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getExperience, input, pose, setExperience } from '../store';
import { isSmallScreen } from '../useExperienceMode';
import { CameraRig } from './CameraRig';
import { ImplantSection } from './ImplantSection';
import { JawModel } from './JawModel';
import { LabelProjector } from './LabelProjector';
import { Dust, Studio } from './Studio';
import { ToothModel } from './ToothModel';

/** Reports the first frame that includes the tooth, so the still image can step aside. */
function ReadySignal() {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 3) setExperience({ isReady: true });
  });
  return null;
}

/** Fetches the larger models only once the visitor is on their way to them. */
function LaterModels() {
  const [stage, setStage] = useState(0);
  useFrame(() => {
    const { beat, isReady } = getExperience();
    if (!isReady) return;
    if (stage < 1 && (beat !== 'hero' || pose.yaw > 0.6)) setStage(1);
    else if (stage === 1 && !['hero', 'whole', 'enamel', 'dentin'].includes(beat)) setStage(2);
  });
  return (
    <>
      {stage > 0 && (
        <Suspense fallback={null}>
          <JawModel />
        </Suspense>
      )}
      {stage > 1 && (
        <Suspense fallback={null}>
          <ImplantSection />
        </Suspense>
      )}
    </>
  );
}

function Scene({ small }: { small: boolean }) {
  const subject = useRef<THREE.Group>(null);
  return (
    <>
      <CameraRig subject={subject} />
      <Studio shadows={!small} />
      <Dust count={small ? 45 : 150} />
      <group ref={subject}>
        <Suspense fallback={null}>
          <ToothModel />
          <ReadySignal />
        </Suspense>
        <LaterModels />
      </group>
      <LabelProjector />
    </>
  );
}

const clamp = THREE.MathUtils.clamp;

export default function ExperienceCanvas({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [small] = useState(isSmallScreen);
  // Render at the screen's real sharpness (up to 2x). Under load it steps down a little, never
  // below 1.25x on high-density screens, and climbs back once the frame rate recovers.
  const maxRatio = Math.min(window.devicePixelRatio || 1, 2);
  const minRatio = Math.min(maxRatio, 1.25);
  const [ratio, setRatio] = useState(maxRatio);

  useEffect(() => {
    if (!holder.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setIsVisible(Boolean(entry?.isIntersecting)),
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  // Pointer parallax everywhere; dragging turns the model at the interactive stops.
  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    let last: { x: number; y: number; touch: boolean } | null = null;
    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        input.pointerX = (event.clientX / window.innerWidth) * 2 - 1;
        input.pointerY = (event.clientY / window.innerHeight) * 2 - 1;
      }
      if (!last) return;
      input.yaw -= (event.clientX - last.x) * 0.008;
      if (!last.touch)
        input.pitch = clamp(input.pitch + (event.clientY - last.y) * 0.006, -0.6, 0.9);
      last = { ...last, x: event.clientX, y: event.clientY };
    };
    const down = (event: PointerEvent) => {
      const { beat } = getExperience();
      if (beat !== 'jaw' && beat !== 'explore') return;
      last = { x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch' };
      element.dataset.dragging = 'true';
    };
    const up = () => {
      last = null;
      delete element.dataset.dragging;
    };
    window.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      element.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <div ref={holder} className="stage-canvas">
      <Canvas
        dpr={ratio}
        frameloop={isVisible ? 'always' : 'never'}
        shadows={small ? false : 'percentage'}
        camera={{ fov: 26, near: 4, far: 900, position: [0, 0, 90] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.14;
          gl.domElement.addEventListener('webglcontextlost', onFail, { once: true });
        }}
      >
        <PerformanceMonitor
          bounds={() => [45, 58]}
          flipflops={4}
          onIncline={() => setRatio((current) => Math.min(maxRatio, current + 0.25))}
          onDecline={() => setRatio((current) => Math.max(minRatio, current - 0.25))}
          onFallback={() => setRatio(minRatio)}
        >
          <Scene small={small} />
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
