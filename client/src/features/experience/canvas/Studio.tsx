import { useMemo, useRef } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { pose } from '../store';

const { lerp } = THREE.MathUtils;

/** A dark photo studio that brightens to daylight. Lights follow the camera, like a real set-up. */
export function Studio({ shadows }: { shadows: boolean }) {
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.HemisphereLight>(null);
  const scene = useThree((state) => state.scene);

  useFrame(({ camera }) => {
    const day = pose.daylight;
    const reach = camera.position.length();
    if (key.current) {
      key.current.position
        .set(-0.55, 0.62, 0.55)
        .multiplyScalar(reach)
        .applyQuaternion(camera.quaternion);
      key.current.intensity = lerp(2.5, 1.9, day);
    }
    if (rim.current) {
      rim.current.position
        .set(0.8, 0.25, -0.7)
        .multiplyScalar(reach)
        .applyQuaternion(camera.quaternion);
      rim.current.intensity = lerp(2.6, 1, day);
    }
    if (fill.current) fill.current.intensity = lerp(0.12, 0.9, day);
    scene.environmentIntensity = lerp(0.62, 0.95, day);
    scene.environmentRotation.y = Math.atan2(camera.position.x, camera.position.z);
  });

  return (
    <>
      <directionalLight
        ref={key}
        color="#fff0dc"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0006}
        shadow-normalBias={0.12}
        shadow-radius={7}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-camera-near={1}
        shadow-camera-far={600}
      />
      <directionalLight ref={rim} color="#a8efe0" />
      <hemisphereLight ref={fill} color="#fffaf0" groundColor="#8a9c8f" />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#0b1a18']} />
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#fff3e2"
          position={[-5, 4, 4]}
          scale={[5, 6, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#bfeee4"
          position={[6, 1, -2]}
          scale={[1.6, 8, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.3}
          color="#ffffff"
          position={[0, 7, 0]}
          scale={[7, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color="#ffdcb8"
          position={[3, -5, 4]}
          scale={[6, 2, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}

/** Slow dust in the studio light. */
export function Dust({ count }: { count: number }) {
  const points = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < positions.length; i++) positions[i] = (Math.random() - 0.5) * 120;
    return new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3),
    );
  }, [count]);
  const material = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 32;
    const context = canvas.getContext('2d');
    if (context) {
      const glow = context.createRadialGradient(16, 16, 0, 16, 16, 16);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(1, '#ffffff00');
      context.fillStyle = glow;
      context.fillRect(0, 0, 32, 32);
    }
    return new THREE.PointsMaterial({
      map: new THREE.CanvasTexture(canvas),
      size: 2.4,
      sizeAttenuation: false,
      color: '#cfe8dc',
      transparent: true,
      depthWrite: false,
    });
  }, []);

  useFrame(({ clock }) => {
    if (!points.current) return;
    points.current.rotation.y = clock.elapsedTime * 0.012 + pose.yaw * 0.12;
    points.current.position.y = Math.sin(clock.elapsedTime * 0.12) * 3;
    material.opacity = 0.5 * (1 - pose.daylight);
  });

  return <points ref={points} geometry={geometry} material={material} />;
}
