import * as THREE from 'three';

export type Tissue =
  'enamel' | 'dentin' | 'cementum' | 'pulp' | 'vessel' | 'gum' | 'bone' | 'tooth' | 'titanium';

export interface TissueUniforms {
  /** 0 = dissolved away, 1 = solid. */
  uReveal: { value: number };
  uGlow: { value: number };
  uDim: { value: number };
  /** 1 = trim roots inside the gums, for scenes without bone. */
  uTrim: { value: number };
  uTint: { value: THREE.Color };
}

export type TissueMaterial = THREE.MeshPhysicalMaterial & { userData: { u: TissueUniforms } };

const SURFACE: Record<Tissue, THREE.MeshPhysicalMaterialParameters> = {
  enamel: {
    roughness: 0.27,
    clearcoat: 0.55,
    clearcoatRoughness: 0.16,
    ior: 1.62,
    sheen: 0.25,
    sheenRoughness: 0.5,
    sheenColor: '#ffe2bd',
  },
  tooth: {
    roughness: 0.3,
    clearcoat: 0.5,
    clearcoatRoughness: 0.18,
    ior: 1.6,
    sheen: 0.2,
    sheenRoughness: 0.5,
    sheenColor: '#ffe2bd',
  },
  dentin: {
    color: new THREE.Color(1.16, 1.2, 1.42),
    roughness: 0.58,
    sheen: 0.3,
    sheenRoughness: 0.6,
    sheenColor: '#ffcf8f',
  },
  cementum: { color: new THREE.Color(1.24, 1.32, 1.62), roughness: 0.66 },
  pulp: { roughness: 0.36, clearcoat: 0.5, clearcoatRoughness: 0.3 },
  vessel: { roughness: 0.35, clearcoat: 0.4 },
  gum: {
    roughness: 0.4,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    sheen: 0.4,
    sheenColor: '#ff9d94',
  },
  bone: { roughness: 0.78 },
  titanium: { roughness: 0.36, metalness: 0.72, color: '#d5dadb' },
};

/** [bump strength, bump scale, light through thin edges, edge colour] */
const DETAIL: Record<Tissue, [number, number, number, string]> = {
  enamel: [0.035, 1.5, 0.22, '#dfe9ea'],
  tooth: [0.03, 1.4, 0.2, '#dfe6e6'],
  dentin: [0.1, 3, 0.12, '#ffc684'],
  cementum: [0.2, 2.2, 0.05, '#ffd9a0'],
  pulp: [0.2, 1.6, 0.45, '#ff6a5c'],
  vessel: [0.05, 2, 0.2, '#ffffff'],
  gum: [0.09, 1.7, 0.2, '#ff8f86'],
  bone: [0.22, 1.7, 0.03, '#ffe6bd'],
  titanium: [0.015, 5, 0.25, '#ffffff'],
};

const NOISE = /* glsl */ `
  float tHash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float tNoise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(tHash(i), tHash(i + vec3(1,0,0)), f.x), mix(tHash(i + vec3(0,1,0)), tHash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(tHash(i + vec3(0,0,1)), tHash(i + vec3(1,0,1)), f.x), mix(tHash(i + vec3(0,1,1)), tHash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`;

/** Fresh-cut faces show what the tissue is like inside. All cuts lie flat on z. */
const CUT_FACE: Partial<Record<Tissue, string>> = {
  dentin: /* glsl */ `
    float around = atan(vObject.x, vObject.y + 2.5) * 34.;
    float fine = mix(tNoise(vec3(around, length(vObject.xy) * .5, 1.)), tNoise(vec3(vObject.x * .8, vObject.y * 7., 2.)), smoothstep(-3., -7., vObject.y));
    diffuseColor.rgb *= mix(1., .82 + .26 * fine, cut);`,
  bone: /* glsl */ `
    float web = min(abs(tNoise(vObject * vec3(1.7, 1.3, 1.)) - .5), abs(tNoise(vObject * vec3(2.6, 2.2, 1.) + 9.) - .5));
    diffuseColor.rgb *= mix(vec3(1.), mix(vec3(1.05), vec3(.56, .43, .33), smoothstep(.035, .13, web)), cut * .85);`,
};

export function createTissue(tissue: Tissue): TissueMaterial {
  const [bump, bumpScale, edge, edgeColor] = DETAIL[tissue];
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: tissue !== 'titanium',
    ...SURFACE[tissue],
  }) as TissueMaterial;
  const uniforms: TissueUniforms = {
    uReveal: { value: 1 },
    uGlow: { value: 0 },
    uDim: { value: 0 },
    uTrim: { value: 0 },
    uTint: { value: new THREE.Color(1, 1, 1) },
  };
  material.userData.u = uniforms;
  material.customProgramCacheKey = () => tissue;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { uEdge: { value: new THREE.Color(edgeColor) } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vObject; varying vec3 vFace;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvObject = position; vFace = normal;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vObject; varying vec3 vFace;
        uniform mat3 normalMatrix; uniform float uReveal, uGlow, uDim, uTrim; uniform vec3 uTint, uEdge;
        ${NOISE}`,
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        float dissolve = tNoise(vObject * .42) * .65 + tNoise(vObject * 1.6) * .35;
        float rim = uReveal * 1.12 - .06 - dissolve;
        if (rim < 0.) discard;
        if (uTrim > .5 && (vObject.y > 4. || vObject.y < -25.)) discard;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float cut = smoothstep(.985, .999, abs(vFace.z));
        ${CUT_FACE[tissue] ?? ''}
        diffuseColor.rgb *= uTint * mix(1., .34, uDim);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        vec3 bp = vObject * ${bumpScale.toFixed(2)}; float b0 = tNoise(bp);
        vec3 grain = vec3(tNoise(bp + vec3(.35,0,0)) - b0, tNoise(bp + vec3(0,.35,0)) - b0, tNoise(bp + vec3(0,0,.35)) - b0);
        normal = normalize(normal - normalMatrix * grain * ${bump.toFixed(3)});`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float facing = saturate(dot(normal, normalize(vViewPosition)));
        float fresnel = pow(1. - facing, 2.6);
        outgoingLight += uEdge * diffuseColor.rgb * fresnel * ${edge.toFixed(2)} * (1. - uDim * .7);
        outgoingLight += vec3(.62, .95, .86) * uGlow * (.035 + fresnel * .55);
        outgoingLight += vec3(.7, 1., .9) * smoothstep(.05, .0, rim) * step(uReveal, .995) * .9;
        #include <opaque_fragment>`,
      );
  };
  return material;
}
