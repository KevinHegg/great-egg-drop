// Makes the share cards' animations, into public/share/. The dev server has to be running:
//
//   npm run dev -- --port 5180          (in another terminal)
//   node scripts/share-cards.mjs [http://localhost:5180] [folder for the previews]
//
// It opens the game in headless Chrome, a thousand pixels wide so that the camera stands
// still, and has src/share-build.ts play the two scenes and encode them. The previews are the
// whole cards with a made-up score on them, to look at; they are not kept with the game.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const origin = process.argv[2] ?? "http://localhost:5180";
const previews = process.argv[3] ?? tmpdir();
const out = new URL("../public/share/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });
mkdirSync(previews, { recursive: true });

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmpdir(), `share-cards-${port}`)}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
try {
  let target;
  for (let tries = 0; tries < 50 && !target; tries += 1) {
    await sleep(200);
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((page) => page.type === "page");
    } catch {}
  }
  if (!target) throw new Error("Chrome did not start");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let id = 0;
  const waiting = new Map();
  socket.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && waiting.has(data.id)) {
      waiting.get(data.id)(data);
      waiting.delete(data.id);
    }
  };
  const send = (method, params = {}) => new Promise((resolve) => { const n = ++id; waiting.set(n, resolve); socket.send(JSON.stringify({ id: n, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 1100, deviceScaleFactor: 1, mobile: false });
  await send("Page.enable");
  // ?run opens the Great Egg Run, which the second scene is played in.
  await send("Page.navigate", { url: `${origin}/?run` });
  await sleep(4000);
  const answer = await send("Runtime.evaluate", { expression: `import("/src/share-build.ts").then((made) => made.build())`, awaitPromise: true, returnByValue: true });
  if (answer.result?.exceptionDetails) throw new Error(answer.result.exceptionDetails.exception?.description ?? answer.result.exceptionDetails.text);
  for (const [name, data] of Object.entries(answer.result.result.value)) {
    const bytes = Buffer.from(data, "base64");
    const where = name.startsWith("preview-") ? join(previews, name) : join(out, name);
    writeFileSync(where, bytes);
    console.log(`${(bytes.length / 1024).toFixed(0).padStart(5)} KB  ${where}`);
  }
  socket.close();
} finally {
  chrome.kill();
}
process.exit(0);
