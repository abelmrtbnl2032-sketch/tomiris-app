// TOMIRIS · Paciente 3D. Figura procedural (sin modelos externos) con órganos que reflejan el estado del paciente.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
const box = document.getElementById("p3d");
const ok = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } })();
if (box && ok) start();

function start() {
  box.hidden = false;
  box.innerHTML = '<canvas aria-label="Paciente en 3D"></canvas><div class="p3d-cap"><b id="p3d-n">SU PRÓXIMO PACIENTE</b><span id="p3d-s"></span></div><div class="p3d-org" id="p3d-o"></div>';
  const canvas = box.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.05, 5.2); cam.lookAt(0, 0.95, 0);

  scene.add(new THREE.HemisphereLight(0xf4efe6, 0x26221e, 0.9));
  const key = new THREE.DirectionalLight(0xffe3b8, 2.2); key.position.set(2.5, 4, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fb7ff, 1.1); rim.position.set(-3, 2.5, -3); scene.add(rim);

  // Pedestal monumental
  const granito = new THREE.MeshStandardMaterial({ color: 0x2e2925, roughness: 0.75 });
  const bronce = new THREE.MeshStandardMaterial({ color: 0x8a6b3c, metalness: 0.8, roughness: 0.35 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.22, 48), granito); ped.position.y = -0.11; scene.add(ped);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 8, 64), bronce); ring.rotation.x = Math.PI / 2; ring.position.y = 0.0; scene.add(ring);

  // Cuerpo de vidrio (piel translúcida)
  const fig = new THREE.Group(); scene.add(fig);
  const piel = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.35, metalness: 0.05, transparent: true, opacity: 0.26, depthWrite: false });
  const borde = new THREE.MeshBasicMaterial({ color: 0xc9a24a, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false });
  const add = (geo, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => {
    for (const [m, k] of [[piel, 1], [borde, 1.035]]) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx * k, sy * k, sz * k); o.rotation.z = rz; o.renderOrder = 2; fig.add(o); }
  };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
  add(new THREE.SphereGeometry(0.17, 32, 24), 0, 1.78, 0, 1, 1.12, 1);   // cabeza
  add(cap(0.06, 0.08), 0, 1.58, 0);                                     // cuello
  add(cap(0.26, 0.42), 0, 1.22, 0, 1, 1, 0.62);                        // tórax
  add(cap(0.22, 0.2), 0, 0.86, 0, 1, 1, 0.6);                          // abdomen y pelvis
  add(cap(0.06, 0.5), 0.36, 1.2, 0, 1, 1, 1, 0.12);  add(cap(0.06, 0.5), -0.36, 1.2, 0, 1, 1, 1, -0.12);   // brazos
  add(cap(0.05, 0.42), 0.42, 0.72, 0.02, 1, 1, 1, 0.05); add(cap(0.05, 0.42), -0.42, 0.72, 0.02, 1, 1, 1, -0.05); // antebrazos
  add(cap(0.09, 0.52), 0.13, 0.36, 0); add(cap(0.09, 0.52), -0.13, 0.36, 0);   // piernas (apoyadas en el pedestal)

  // Órganos
  const mat = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25, roughness: 0.45 });
  const corazon = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 18), mat(0xb8463a)); corazon.scale.set(1, 1.15, 0.9); corazon.position.set(0.05, 1.25, 0.04); fig.add(corazon);
  const pulmones = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), mat(0xd9a7a0)); m.scale.set(0.9, 1.6, 0.75); m.position.set(s * 0.13, 1.3, -0.01); m.material.transparent = true; m.material.opacity = 0.75; fig.add(m); return m; });
  const rinones = [-1, 1].map(s => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), mat(0x7a2e26)); m.scale.set(0.8, 1.4, 0.7); m.position.set(s * 0.11, 0.95, -0.06); fig.add(m); return m; });
  const pancreas = new THREE.Mesh(cap(0.025, 0.16), mat(0xc9a24a)); pancreas.rotation.z = Math.PI / 2 - 0.25; pancreas.position.set(0.02, 1.02, 0.02); fig.add(pancreas);
  for (const o of [corazon, ...pulmones, ...rinones, pancreas]) o.renderOrder = 1;

  // Estado clínico leído de la app
  const getP = () => (typeof window.TOM_P === "function" ? window.TOM_P() : null);
  let est = { fc: 72, vivo: true, cor: 0, ren: 0, pan: 0, nombre: null };
  const COL = ["#3F5F56", "#8A6B3C", "#7A2E26"], TXT = ["estable", "vigilar", "en riesgo"];
  let ultimo = "";
  function leer() {
    const p = getP();
    if (!p) est = { fc: 70, vivo: true, cor: 0, ren: 0, pan: 0, nombre: null };
    else {
      const pa = p.paMed ?? p.pas ?? 130, tfg = p.tfg ?? 90, a1c = p.hba1c ?? 6;
      est = { vivo: !!p.vivo, fc: p.vivo ? (pa >= 160 ? 98 : pa >= 140 ? 84 : 70) : 0,
        cor: pa >= 160 ? 2 : pa >= 140 ? 1 : 0, ren: tfg < 30 ? 2 : tfg < 60 ? 1 : 0, pan: a1c >= 9 ? 2 : a1c >= 7 ? 1 : 0,
        nombre: p.f ? `${p.f.nombre}, ${p.f.edad} años` : "Paciente" };
    }
    const clave = JSON.stringify(est);
    if (clave === ultimo) return; ultimo = clave;
    document.getElementById("p3d-n").textContent = est.nombre ? est.nombre.toUpperCase() : "SU PRÓXIMO PACIENTE";
    document.getElementById("p3d-s").textContent = !est.vivo ? "Sin signos vitales" : est.nombre ? `FC ${est.fc} lpm` : "Toque para girar";
    const org = [["Corazón", est.cor], ["Riñones", est.ren], ["Páncreas", est.pan]];
    document.getElementById("p3d-o").innerHTML = est.nombre ? org.map(([n, v]) => `<span style="border-color:${COL[v]}"><i style="background:${COL[v]}"></i>${n} · ${est.vivo ? TXT[v] : "—"}</span>`).join("") : "";
    const tinte = (m, v, base) => { m.material.color.set(v === 2 ? 0xd2382b : v === 1 ? 0xd98a3a : base); m.material.emissive.set(m.material.color); m.material.emissiveIntensity = v ? 0.55 : 0.2; };
    tinte(corazon, est.cor, 0xb8463a); rinones.forEach(r => tinte(r, est.ren, 0x7a2e26)); tinte(pancreas, est.pan, 0xc9a24a);
    piel.color.set(est.vivo ? 0xe8dcc4 : 0x9a948c);
  }
  leer(); setInterval(leer, 600);

  // Interacción: arrastrar para girar
  let rot = 0, vel = reduce ? 0 : 0.25, drag = null;
  canvas.addEventListener("pointerdown", e => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { if (drag !== null) { rot += (e.clientX - drag) * 0.012; drag = e.clientX; } });
  canvas.addEventListener("pointerup", () => { drag = null; });

  function size() { const w = box.clientWidth, h = canvas.clientHeight || 260; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  size(); addEventListener("resize", size);

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(box);
  const clock = new THREE.Clock(); let t = 0;
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden || document.body.classList.contains("term")) return;
    const dt = Math.min(clock.getDelta(), 0.05); t += dt;
    if (drag === null) rot += vel * dt; fig.rotation.y = rot;
    if (est.vivo) {
      const ph = (t * est.fc / 60) % 1, beat = 1 + 0.16 * Math.exp(-ph * 9) + 0.07 * Math.exp(-Math.abs(ph - 0.28) * 14);
      corazon.scale.set(beat, 1.15 * beat, 0.9 * beat);
      const br = 1 + 0.06 * Math.sin(t * 2 * Math.PI / 4.2); pulmones.forEach(m => m.scale.set(0.9 * br, 1.6 * br, 0.75 * br));
      fig.position.y = 0.006 * Math.sin(t * 2 * Math.PI / 4.2);
    }
    renderer.render(scene, cam);
  });
}
