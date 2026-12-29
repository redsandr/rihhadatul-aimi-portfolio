// Membuka Chrome tanpa jendela dan mengendalikannya. Profilnya sementara dan dihapus lagi.
import { spawn } from "node:child_process"; import { tmpdir } from "node:os"; import { writeFileSync, mkdtempSync, rmSync } from "node:fs"; import { join } from "node:path";
export const S = import.meta.dirname;
export async function open(port, { w = 1440, h = 810, mobile = false, dpr = 1, reduced = false } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "cek-cerita-"));
  const p = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--no-first-run", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--mute-audio", `--window-size=${w},${h}`, "about:blank"], { stdio: "ignore" });
  const end = () => { try { p.kill(); } catch {} try { rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  process.on('exit', end); process.on('unhandledRejection', (e) => { console.log('FAIL', e.message); process.exit(1); }); process.on('uncaughtException', (e) => { console.log('FAIL', e.message); process.exit(1); });
  let t; for (let i = 0; i < 50 && !t; i++) { await nap(200); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page"); } catch {} }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const wait = new Map(); const errors = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); } if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text); if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) errors.push(d.params.type + ": " + d.params.args.map((a) => a.value || a.description).join(" ").slice(0, 300)); if (d.method==="Network.responseReceived" && d.params.response.status>=400) errors.push(d.params.response.status+" "+d.params.response.url); };
  const send = (method, params = {}) => new Promise((r) => { ws.send(JSON.stringify({ id: ++id, method, params })); wait.set(id, (d) => r(d.result ?? d)); });
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile });
  if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  if (reduced) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  const b = { send, errors,
    ev: async (e) => { const r = await send("Runtime.evaluate", { expression: `(async()=>{${e}})()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description); return r.result?.value; },
    go: async (u) => { await send("Page.navigate", { url: u }); await nap(600); },
    until: async (e, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await b.ev("return !!(" + e + ")")) return true; } catch {} await nap(120); } throw Error("timeout " + e); },
    shot: async (n, full) => { const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full }); writeFileSync(join(S, n), Buffer.from(r.data, "base64")); },
    key: async (key, code, ms = 60) => { const vk = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, KeyE: 69, Space: 32, Escape: 27, Tab: 9, Enter: 13, KeyM: 77 }[code]; await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: vk }); await nap(ms); await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: vk }); },
    tap: async (x, y) => { if (mobile) { await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }); await nap(50); await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); } else { await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 }); await nap(50); await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 }); } },
    close: async () => { await Promise.race([send("Browser.close"), nap(1500)]); p.kill(); } };
  return b;
}
export const nap = (ms) => new Promise((r) => setTimeout(r, ms));
