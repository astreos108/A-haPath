import * as T from "/vendor/three.module.js";
const groups = [
  [[2428], "Ventricular myocardium", 0xc15348],
  [[2438], "Left atrium", 0xd26755],
  [[2439], "Right atrium", 0x987499],
  [[2422], "Left ventricular cavity", 0xee5946],
  [[2423], "Right ventricular cavity", 0x428ac0],
  [[3411, 3413, 3427], "Aorta", 0xe27357],
  [[2966, 2924, 3019], "Pulmonary arteries", 0x548bb5],
  [[3441], "Inferior vena cava", 0x5e77a4],
  [[3645], "Superior vena cava", 0x5e77a4],
  [[2925, 2944, 3020, 3040], "Pulmonary veins", 0xe68167],
  [[2420, 2432], "Mitral valve", 0xf4bd55],
  [[2426, 2431, 2435], "Aortic valve", 0xdb6e4b],
  [[2421, 2433, 2436], "Tricuspid valve", 0x4ba799],
  [[2417, 2427, 2434], "Pulmonary valve", 0x5389c1],
  [[2418, 2429], "LV papillary muscles", 0xc96155],
  [[2419, 2430, 2437], "RV papillary muscles", 0xad6d76],
  [[2655, 2657], "Cardiac veins", 0x446498],
  [[2723, 2667, 2671, 2692], "Right coronary artery and branches", 0xffb364],
  [
    [2631, 2632, 2633, 2634, 2635, 2636, 2637, 2638, 2639, 2640, 2641],
    "Anterior interventricular artery and branches",
    0xffb364,
  ],
  [[2737, 2649], "Left coronary and circumflex arteries", 0xffb364],
];
let cache;
function readMeshes(buffer) {
  const pieces = [];
  let offset = 0;
  while (offset < buffer.byteLength) {
    const [id, n, f] = new Uint32Array(buffer, offset, 3);
    offset += 12;
    const xyz = Float32Array.from(
      new Int16Array(buffer, offset, 3 * n),
      (v) => v / 100,
    );
    offset += 6 * n;
    const indices = new Uint16Array(buffer, offset, f * 3);
    offset += 6 * f;
    offset += offset % 4;
    pieces.push({ id, xyz, indices });
  }
  return pieces;
}
// Atlas has a single resting pose. Blend a second pose around a long
// axis toward the apex, fading torsion and shortening at the vessel roots.
function pose(xyz, kind) {
  const out = xyz.slice(),
    axis = new T.Vector3(0.51, -0.67, 0.54).normalize(),
    base = new T.Vector3(3, -1, 2);
  const v = new T.Vector3(),
    along = new T.Vector3();
  const valve = kind === 10 || kind === 11;
  const hinge = new T.Vector3();
  if (valve)
    for (let i = 0; i < xyz.length; i += 3) hinge.add(v.fromArray(xyz, i));
  hinge.multiplyScalar(3 / xyz.length);
  for (let i = 0; i < xyz.length; i += 3) {
    v.fromArray(xyz, i);
    if (valve) {
      // Approximate leaflet excursion toward the annulus in the open pose.
      const center =
        kind === 10 ? new T.Vector3(14, -13, -6) : new T.Vector3(-1, 5, 0);
      const dir = hinge.clone().sub(center).normalize();
      v.sub(hinge)
        .multiplyScalar(0.72)
        .add(hinge)
        .addScaledVector(dir, kind === 10 ? 5 : 3);
    } else if (kind === 1 || kind === 2) {
      const center =
        kind === 1 ? new T.Vector3(0, 0, -13) : new T.Vector3(-35, -5, 10);
      v.sub(center).multiplyScalar(0.92).add(center);
    } else {
      v.sub(base);
      if ((kind >= 5 && kind <= 9) || kind === 12 || kind === 13) continue;
      const h = v.dot(axis),
        w = T.MathUtils.smoothstep(h, -4, 60);
      along.copy(axis).multiplyScalar(h);
      v.sub(along);
      if (kind === 3 || kind === 4) {
        const center =
          kind === 3 ? new T.Vector3(2, -1, -3) : new T.Vector3(-20, -2, 15);
        v.sub(center).multiplyScalar(0.69).add(center);
      } else v.multiplyScalar(1 - 0.16 * w);
      v.applyAxisAngle(axis, 0.19 * w)
        .addScaledVector(along, 1 - 0.12 * w)
        .add(base);
    }
    v.toArray(out, i);
  }
  return out;
}
// Black and white pass: keep each structure's reference color above, show its lightness.
const tone = (hex) => {
  const c = new T.Color(hex).convertLinearToSRGB();
  const v = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
  return new T.Color().setRGB(v, v, v, T.SRGBColorSpace);
};
export async function makeHeart(canvas, onPick, signal) {
  cache ??= fetch("/heart.bin")
    .then((r) => {
      if (!r.ok) throw Error("Mesh unavailable");
      return r.arrayBuffer();
    })
    .then(readMeshes)
    .catch((e) => {
      cache = null;
      throw e;
    });
  const pieces = await cache;
  if (signal.aborted) return;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    stencil: true,
  });
  renderer.localClippingEnabled = true;
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene(),
    model = new T.Group(),
    camera = new T.OrthographicCamera(-100, 100, 100, -100, 1, 700);
  scene.add(model, new T.HemisphereLight(0xffffff, 0x777777, 1.7));
  camera.position.z = 350;
  for (const [x, y, z, intensity] of [
    [-1, 2, 3, 2],
    [2, 1, -2, 2.5],
  ]) {
    const light = new T.DirectionalLight(0xffffff, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
  for (const { id, xyz, indices } of pieces) {
    const kind = groups.findIndex((g) => g[0].includes(id));
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.BufferAttribute(xyz, 3));
    geom.setIndex(new T.BufferAttribute(indices, 1));
    geom.computeVertexNormals();
    geom.morphAttributes.position = [new T.BufferAttribute(pose(xyz, kind), 3)];
    const material = new T.MeshStandardMaterial({
      color: tone(groups[kind][2]),
      roughness: 0.56,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(geom, material);
    mesh.userData = { kind, id };
    model.add(mesh);
  }
  // Clip in camera space so dragging changes the anatomical plane.
  // Stencil parity isolates the cross-section of each closed moving mesh.
  const plane = new T.Plane(new T.Vector3(0, 0, -1), 0);
  const overlays = new T.Group();
  scene.add(overlays);
  const sections = [];
  for (const mesh of model.children) {
    const k = mesh.userData.kind;
    if (k <= 2 || (k >= 5 && k <= 9)) {
      const ghost = new T.Mesh(
        mesh.geometry,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          depthTest: false,
          blending: T.AdditiveBlending,
          vertexShader: `
          #include <morphtarget_pars_vertex>
          varying float rim;
          void main(){
            vec3 transformed=position;
            #include <morphtarget_vertex>
            rim=pow(1.0-abs(normalize(normalMatrix*normal).z),2.0);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
          }`,
          fragmentShader: `varying float rim;
          void main(){gl_FragColor=vec4(.8,.8,.8,.012+.16*rim);}`,
        }),
      );
      ghost.morphTargetInfluences = mesh.morphTargetInfluences;
      overlays.add(ghost);
    }
    if (k !== 0 && k !== 3 && k !== 4) continue;
    // The cavity contracts further than the epicardium. Fill the wall
    // envelope first, then draw the contracting blood pools over it.
    for (const envelope of k === 0 ? [false] : [true, false]) {
      const geometry = envelope ? mesh.geometry.clone() : mesh.geometry;
      if (envelope)
        geometry.morphAttributes.position = [
          new T.BufferAttribute(pose(geometry.attributes.position.array, 0), 3),
        ];
      const mask = new T.Mesh(
        geometry,
        new T.MeshBasicMaterial({
          clippingPlanes: [plane],
          side: T.DoubleSide,
          colorWrite: false,
          depthTest: false,
          depthWrite: false,
          stencilWrite: true,
          stencilFunc: T.AlwaysStencilFunc,
          stencilZPass: T.InvertStencilOp,
        }),
      );
      mask.morphTargetInfluences = envelope
        ? model.children.find((m) => m.userData.kind === 0)
            .morphTargetInfluences
        : mesh.morphTargetInfluences;
      mask.renderOrder = 10 + 2 * (envelope ? k - 2 : k);
      const cap = new T.Mesh(
        new T.PlaneGeometry(260, 260),
        new T.MeshBasicMaterial({
          color: envelope || k === 0 ? 0x8c8c8c : k === 3 ? 0xffffff : 0x3c3c3c,
          stencilWrite: true,
          stencilFunc: T.NotEqualStencilFunc,
          stencilRef: 0,
          stencilZPass: T.ZeroStencilOp,
          depthTest: false,
          depthWrite: false,
        }),
      );
      cap.renderOrder = mask.renderOrder + 1;
      overlays.add(mask, cap);
      sections.push({ mask, cap, envelope });
    }
  }
  let cut = true,
    depth = 0,
    axis = 0;
  function configureSlice() {
    overlays.visible = layer === 3;
    for (const { mask, cap } of sections) mask.visible = cap.visible = cut;
    for (const m of model.children) {
      const k = m.userData.kind;
      const tissue = k === 0 || (k >= 5 && k <= 9);
      const slice = layer === 3;
      m.material.clippingPlanes = slice && cut ? [plane] : null;
      m.material.color.set(
        slice
          ? ([0x5c5c5c, 0x9a9a9a, 0x7c7c7c, 0xffffff, 0x3c3c3c][k] ??
              tone(groups[k][2]))
          : tone(groups[k][2]),
      );
      if (slice) m.visible = k <= 15 && (!tissue || cut);
      m.material.needsUpdate = true;
    }
  }
  function slice(index, offset, enabled) {
    if (axis !== index) {
      axis = index;
      pitch = axis === 1 ? -0.74 : axis === 2 ? 0 : 0.84;
      yaw = axis === 1 ? -0.76 : axis === 2 ? 0 : -1.14;
    }
    depth = offset;
    if (cut !== enabled) {
      cut = enabled;
      configureSlice();
    }
    render();
  }
  let yaw = -0.28,
    pitch = 0.1,
    zoom = 1,
    layer = 0,
    drag,
    selection = -1;
  function render() {
    model.rotation.set(pitch, yaw, 0, "XYZ");
    if (layer === 3) {
      overlays.rotation.copy(model.rotation);
      const center = new T.Vector3(9, -18, 14).applyEuler(model.rotation);
      plane.constant = center.z + depth;
      for (const { cap } of sections) {
        cap.quaternion.copy(overlays.quaternion).invert();
        cap.position.set(0, 0, plane.constant).applyQuaternion(cap.quaternion);
      }
    }
    camera.zoom = zoom * (layer === 3 ? 1.04 : layer === 2 ? 1.46 : 1);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const span = Math.max(92, (85 * h) / w);
    camera.top = span;
    camera.bottom = -span;
    camera.right = (span * w) / h;
    camera.left = -camera.right;
    render();
  }
  function pick(kind) {
    selection = kind;
    for (const m of model.children)
      m.material.emissive.set(m.userData.kind === kind ? 0x4a4a4a : 0);
    onPick(groups[kind]?.[1] || "Select a structure");
    render();
  }
  function view(n) {
    layer = n;
    zoom = 1;
    pitch = n === 2 ? 1.22 : 0.1;
    yaw = n === 2 ? -0.12 : -0.28;
    for (const m of model.children) {
      const k = m.userData.kind;
      m.visible =
        n === 0
          ? k <= 2 || (k >= 5 && k < 10) || k >= 16
          : n === 1
            ? k >= 1 && k <= 13
            : k >= 10 && k <= 15;
    }
    if (n === 3) {
      axis = 0;
      pitch = 0.84;
      yaw = -1.14;
      depth = 0;
      cut = true;
    }
    configureSlice();
    pick(-1);
  }
  function rotate(dx, dy) {
    yaw += dx;
    pitch = T.MathUtils.clamp(pitch + dy, -1.57, 1.57);
    render();
  }
  function scale(delta) {
    zoom = T.MathUtils.clamp(zoom * delta, 0.65, 2.9);
    render();
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, d: 0 };
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.d += Math.abs(dx) + Math.abs(dy);
    rotate(dx * 0.011, dy * 0.011);
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onpointerup = (e) => {
    const tap = drag && drag.d < 6;
    drag = null;
    if (!tap) return;
    const r = canvas.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      {
        x: (2 * (e.clientX - r.left)) / r.width - 1,
        y: 1 - (2 * (e.clientY - r.top)) / r.height,
      },
      camera,
    );
    const hit = ray
      .intersectObjects(model.children.filter((m) => m.visible))
      .find(
        (hit) => layer !== 3 || !cut || plane.distanceToPoint(hit.point) >= 0,
      );
    const k = hit?.object.userData.kind;
    pick(k === selection ? -1 : (k ?? -1));
  };
  canvas.onkeydown = (e) => {
    const d = {
      ArrowLeft: [-0.2, 0],
      ArrowRight: [0.2, 0],
      ArrowDown: [0, 0.2],
      ArrowUp: [0, -0.2],
    }[e.key];
    if (d) {
      e.preventDefault();
      rotate(...d);
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      for (const m of model.children) {
        m.geometry.dispose();
        m.material.dispose();
      }
      for (const m of overlays.children) m.material.dispose();
      for (const { cap, mask, envelope } of sections) {
        cap.geometry.dispose();
        if (envelope) mask.geometry.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
    { once: true },
  );
  view(0);
  resize();
  return {
    view,
    slice,
    scale,
    update({ empty, atrial, mitral, aortic }) {
      for (const m of model.children) {
        const k = m.userData.kind;
        m.morphTargetInfluences[0] =
          k === 1 || k === 2
            ? atrial
            : k === 10
              ? Number(mitral)
              : k === 11
                ? Number(aortic)
                : k === 3
                  ? (1 - Math.cbrt(1 - (70 / 120) * empty)) / 0.31
                  : empty;
      }
      render();
    },
  };
}
