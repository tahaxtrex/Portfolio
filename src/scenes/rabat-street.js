import {
  BoxGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  MeshStandardMaterial,
  PCFShadowMap,
  Object3D,
  PerspectiveCamera,
  Scene,
  WebGLRenderer
} from 'three';

/**
 * Render Agdal's foreground geometry over the illustrated sky and river.
 * The shot supplies the lens, pitch and framing so the tile tracks the pavement
 * in both the depth-tested scene and the illustrated fallback.
 */
export function createStreet(buildings) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 100);
  const sunlight = new DirectionalLight('#ffdfb2', 2.45);
  sunlight.position.set(-19, 14, 14);
  sunlight.target.position.set(1, 0, 15);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(1024, 1024);
  Object.assign(sunlight.shadow.camera, { left: -19, right: 19, top: 20, bottom: -19, far: 55 });
  sunlight.shadow.camera.updateProjectionMatrix();
  sunlight.shadow.normalBias = 0.035;
  sunlight.shadow.bias = -0.00015;
  sunlight.shadow.radius = 3;
  scene.add(sunlight, sunlight.target, new HemisphereLight('#bccddb', '#796656', 1.0));

  const boxes = [];
  function box(x, y, z, width, height, depth, color, angle = 0, ground = false) {
    boxes.push({ x, y, z, width, height, depth, color, angle, ground });
  }
  function slab(x, z, width, depth, surface, color) {
    box(x, surface - 0.075, z, width, 0.15, depth, color, 0, true);
  }

  slab(0, 14, 79, 40, -0.12, '#766957');
  slab(0, 14, 4.8, 40, 0, '#887968');
  for (const side of [-1, 1]) {
    slab(side * 3.55, 14, 2.26, 40, 0.075, side === 1 ? '#b59d82' : '#aa947c');
    box(side * 2.43, 0.032, 14, 0.075, 0.086, 40, '#cba886');
    for (let z = 9; z < 33; z += 7) {
      const x = side * 2.39;
      box(x, 1.38, z, 0.05, 2.77, 0.05, '#304448');
      box(x - side * 0.22, 2.74, z, 0.48, 0.055, 0.058, '#304448');
      box(x - side * 0.43, 2.70, z, 0.104, 0.038, 0.11, '#f4c18b');
    }
  }
  box(0, 1.02, 34, 32, 2.08, 0.42, '#685356');
  box(0, 2.11, 34, 32, 0.10, 0.53, '#b48c77');

  for (let z = -4; z < 34; z += 0.88) {
    box(0, 0.003, z, 4.77, 0.004, 0.018, '#5b4849');
    for (const side of [-1, 1]) {
      box(side * 3.54, 0.076, z, 2.24, 0.004, 0.019, '#7b6662');
      const width = 0.2 + ((Math.sin(z * 4.91) + 1) * 0.20);
      box(side * 1.62, 0.0025, z, width, 0.004, 0.32, '#7c675e');
    }
  }
  for (const x of [-4.3, -3.72, -3.03, -1.62, -0.8, 0, 0.8, 1.62, 3.03, 3.72, 4.4]) {
    const y = Math.abs(x) > 2.35 ? 0.077 : 0.003;
    box(x, y, 14, 0.015, 0.005, 40, '#665456');
  }

  for (const [side, distance, z, depth, height, plaster] of buildings) {
    const mid = z + depth / 2;
    const front = side * distance;
    const wall = (offset, y, center, thickness, h, d, color) => {
      box(front - side * offset, y, center, thickness, h, d, color);
    };
    box(front + side * 2.5, height / 2, mid, 5, height, depth, plaster);
    box(front + side * 2.48, height + 0.04, mid, 5.12, 0.08, depth + 0.10, '#d3a782');
    wall(0.01, 0.175, mid, 0.051, 0.35, depth, '#947a6e');
    wall(0.015, 1.74, mid, 0.074, 0.08, depth, '#efcba7');
    wall(0.018, height - 0.15, mid, 0.082, 0.13, depth, '#e3b48e');

    for (let bay = z + 0.80; bay < z + depth - 0.40; bay += 1.36) {
      for (let floor = 2.25; floor < height - 0.65; floor += 1.14) {
        wall(0.025, floor + 0.35, bay, 0.058, 0.82, 0.85, '#e9c9a9');
        wall(0.067, floor + 0.35, bay, 0.025, 0.71, 0.75, '#3c5260');
        wall(0.086, floor + 0.35, bay, 0.013, 0.65, 0.041, '#ae9382');
        wall(0.092, floor + 0.28, bay, 0.013, 0.035, 0.72, '#c19c82');
        wall(0.15, floor - 0.08, bay, 0.36, 0.10, 0.95, '#6d5957');
        wall(0.32, floor + 0.14, bay, 0.033, 0.034, 0.95, '#39474a');
        for (let rung = -0.40; rung < 0.42; rung += 0.19) {
          wall(0.32, floor + 0.03, bay + rung, 0.019, 0.235, 0.019, '#39474a');
        }
      }
      wall(0.04, 0.91, bay, 0.06, 1.32, 0.84, '#3c5055');
      wall(0.08, 1.03, bay - 0.08, 0.024, 0.86, 0.55, '#938b76');
      for (let stripe = -2; stripe <= 2; stripe++) {
        const color = stripe % 2 ? '#d9bb97' : side === 1 ? '#a95949' : '#52777b';
        box(front - side * 0.31, 1.51, bay + stripe * 0.18, 0.63, 0.045, 0.18, color, side * 0.27);
      }
    }
  }

  // Layer metre-scale clouds of dust over fine, low-contrast surface grain.
  // Position is evaluated after instancing so the weathering never swims with the camera.
  const stone = new MeshStandardMaterial({ roughness: 0.88, metalness: 0.02 });
  stone.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurfacePosition;')
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vSurfacePosition = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `
        #include <common>
        varying vec3 vSurfacePosition;
        float dustHash(vec3 v) {
          v = fract(v * 0.1031);
          v += dot(v, v.yxz + 31.32);
          return fract((v.x + v.y) * v.z);
        }
        float dustNoise(vec3 v) {
          vec3 i = floor(v), a = fract(v);
          a = a * a * (3.0 - 2.0 * a);
          float xy0 = mix(mix(dustHash(i), dustHash(i + vec3(1.,0.,0.)), a.x),
                          mix(dustHash(i + vec3(0.,1.,0.)), dustHash(i + vec3(1.,1.,0.)), a.x), a.y);
          float xy1 = mix(mix(dustHash(i + vec3(0.,0.,1.)), dustHash(i + vec3(1.,0.,1.)), a.x),
                          mix(dustHash(i + vec3(0.,1.,1.)), dustHash(i + vec3(1.,1.,1.)), a.x), a.y);
          return mix(xy0, xy1, a.z);
        }
      `)
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        float dust = 0.55 * dustNoise(vSurfacePosition * 3.8) +
                     0.31 * dustNoise(vSurfacePosition * 28.0) +
                     0.14 * dustNoise(vSurfacePosition * 116.0);
        float flecks = max(0.0, dustNoise(vSurfacePosition * 90.0) - 0.66);
        diffuseColor.rgb *= 0.70 + dust * 0.48 - flecks * 0.35;
      `);
  };

  function batch(blocks, shadows) {
    const mesh = new InstancedMesh(
      new BoxGeometry(), stone, blocks.length
    );
    const transform = new Object3D();
    const tint = new Color();
    for (const [i, block] of blocks.entries()) {
      // The camera looks along +Z, so negate X to keep the canvas shot's handedness.
      transform.position.set(-block.x, block.y, block.z);
      transform.scale.set(block.width, block.height, block.depth);
      transform.rotation.z = block.angle;
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, tint.set(block.color));
    }
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  batch(boxes.filter(block => block.ground), false);
  batch(boxes.filter(block => !block.ground), true);

  let width = 0;
  let height = 0;
  let previousTime = -1;
  return {
    available: () => !context.isContextLost(),
    draw(paint, w, h, view, time) {
      const deviceScale = Math.min(1.5, paint.getTransform().a);
      const nextWidth = Math.max(1, Math.round(w * deviceScale));
      const nextHeight = Math.max(1, Math.round(h * deviceScale));
      const changed = width !== nextWidth || height !== nextHeight;
      if (changed) {
        width = nextWidth;
        height = nextHeight;
        renderer.setSize(width, height, false);
      }
      if (changed || time !== previousTime) {
        const { f, focusX, horizon, cameraY, cameraZ, pitch } = view;
        camera.fov = 2 * Math.atan(h / (2 * f)) * 180 / Math.PI;
        camera.setViewOffset(w, h, w / 2 - focusX, h / 2 - horizon, w, h);
        camera.position.set(0, cameraY, cameraZ);
        camera.lookAt(0, cameraY - Math.tan(pitch), cameraZ + 1);
        renderer.render(scene, camera);
        previousTime = time;
      }
      paint.drawImage(canvas, 0, 0, w, h);
    }
  };
}
