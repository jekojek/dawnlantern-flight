// Audit DAWNLANTERN trial: logic sim with DOM stubs (own fresh code only).
import fs from "node:fs";
import vm from "node:vm";
const html = fs.readFileSync(new URL("./game/index.html", import.meta.url), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : fail++; console.log((cond ? "PASS " : "FAIL ") + name); };

function makeWorld(w, h) {
  const els = {};
  const ctxStub = new Proxy({}, { get: (t, k) => {
    if (k === "measureText") return () => ({ width: 100 });
    if (k === "createLinearGradient" || k === "createRadialGradient")
      return () => ({ addColorStop() {} });
    return typeof k === "string" ? (() => {}) : undefined;
  }, set: () => true });
  function el(id) {
    return els[id] ??= { id, style: {}, classList: { toggle() {}, add() {}, remove() {} },
      children: [], appendChild(c) { this.children.push(c); },
      addEventListener() {}, getContext: () => ctxStub, setPointerCapture() {},
      querySelectorAll: () => [], dataset: {}, textContent: "", innerHTML: "" };
  }
  const sandbox = {
    console, URLSearchParams, performance: { now: () => 0 },
    requestAnimationFrame: () => {}, setTimeout: () => {},
    location: { search: "" },
    document: { getElementById: el, createElement: () => el("dyn" + Math.random()),
      querySelectorAll: () => [] },
    window: null,
  };
  sandbox.window = { innerWidth: w, innerHeight: h, devicePixelRatio: 1,
    addEventListener() {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(script, sandbox);
  return sandbox.window.__dawnlantern ?? sandbox.__dawnlantern;
}
// script sets window.__dawnlantern; window stub has no __dawnlantern prop forwarding issue: check both
let G = makeWorld(1280, 720);
if (!G) { console.log("FAIL expose"); process.exit(1); }
const { S } = G;
ok("7 missions", G.MISSIONS.length === 7);
ok("2 bosses", G.MISSIONS.filter(m => m.boss).length === 2);
ok("14 upgrades", G.UPGRADES.length === 14);
ok("title first, big start exists in HTML", html.includes("MULAI TERBANG"));
ok("no network refs", !/https?:\/\//.test(html));
ok("no keyboard required note", html.includes("tanpa keyboard"));

G.startRun(false);
ok("start -> fly mission1", S.mode === "fly" && S.mission === 0);
// LEFT/RIGHT orientation: pointer far left must move plane left, far right -> right
S.px = 0; G.steerTo(40, 360);
for (let i = 0; i < 60; i++) G.step(1 / 60);
ok("pointer LEFT -> plane moves LEFT (px< -0.5)", S.px < -0.5);
ok("bank LEFT = left wing down (bank<0)", S.bank < 0);
G.steerTo(1240, 360);
for (let i = 0; i < 90; i++) G.step(1 / 60);
ok("pointer RIGHT -> plane moves RIGHT (px>0.5)", S.px > 0.5);
G.steerTo(1240, 360); S.px = 0;
for (let i = 0; i < 20; i++) G.step(1 / 60);
ok("bank RIGHT = right wing down (bank>0)", S.bank > 0);
// auto-throttle: speed/alt/heading live without any throttle input
ok("auto speed kt sane", S.speedKt > 100 && S.speedKt < 260);
ok("altitude+heading sane", S.altFt > 0 && S.heading >= 0 && S.heading < 360);
// hold fire shoots
S.firing = true; const shots0 = S.shots;
for (let i = 0; i < 60; i++) G.step(1 / 60);
ok("hold fire shoots >3 in 1s", S.shots - shots0 > 3);
S.firing = false;
// ring collect: place ring on plane path
G.startMission(0); S.px = 0; S.tx = 0; S.py = 0; S.ty = 0; S.ents = [{ kind: "ring", x: 0, y: 0, z: 60, hp: 1, t: 0 }];
for (let i = 0; i < 30 && S.got === 0; i++) G.step(1 / 60);
ok("ring collected on path", S.got === 1 && S.score > 0);
// drone kill by shooting straight
G.startMission(2); S.px = 0; S.tx = 0; S.py = 0; S.ty = 0;
S.ents = [{ kind: "drone", x: 0, y: 0, z: 320, hp: 2, t: 0, shotCd: 99 }];
S.firing = true;
for (let i = 0; i < 180 && S.got === 0; i++) G.step(1 / 60);
S.firing = false;
ok("drone shot down counts", S.got >= 1 && S.hits >= 2);
// boss ace present + damageable
G.startMission(5);
ok("ace boss spawned with HP bar", S.bossHp > 0 && S.ents.some(e => e.kind === "ace"));
S.px = 0; S.tx = 0; S.py = 0.28; S.ty = 0.28; S.firing = true;
const ace = S.ents.find(e => e.kind === "ace"); ace.x = 0; ace.y = 0.28; ace.z = 300; ace.shotCd = 99;
for (let i = 0; i < 240; i++) { S.tx = ace.x; S.ty = ace.y; G.step(1 / 60); }
S.firing = false;
ok("ace takes bullet damage", ace.hp < S.bossMax);
// carrier: turrets then landing progress
G.startMission(6); S.got = 6; S.px = 0; S.tx = 0; S.py = -0.3; S.ty = -0.3;
for (let i = 0; i < 120; i++) G.step(1 / 60);
ok("landing progress when centred-low", S.landing > 0.3);
// fuel/hull fail states reachable, no NaN across all missions x difficulties
let nan = false;
for (let d = 0; d < 3; d++) for (let mi = 0; mi < 7; mi++) {
  S.diff = d; G.startMission(mi); S.hull = 100; S.fuel = 100; S.firing = true;
  G.steerTo(300 + mi * 100, 300);
  for (let i = 0; i < 300; i++) { G.step(1 / 60); if (S.mode !== "fly") break; }
  if (![S.px, S.py, S.hull, S.fuel, S.score].every(Number.isFinite)) nan = true;
}
ok("8 modes x 3 difficulties, no NaN (7 misi + endless di bawah)", !nan);
S.diff = 1; G.startRun(true);
for (let i = 0; i < 600; i++) { G.steerTo(640 + Math.sin(i / 40) * 400, 360); S.firing = i % 3 !== 0; G.step(1 / 60); }
ok("endless survives 10s sim, score grows", S.endless && S.score > 0 && Number.isFinite(S.hull));
// phone size world also loads + steers
const G2 = makeWorld(390, 844);
G2.startRun(false); G2.steerTo(20, 420);
for (let i = 0; i < 60; i++) G2.step(1 / 60);
ok("phone 390x844: left steer works", G2.S.px < -0.5);
console.log(`\nAUDIT ${pass}/${pass + fail} pass`);
process.exit(fail ? 1 : 0);
