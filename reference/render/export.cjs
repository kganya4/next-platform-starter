const { chromium } = require("playwright");
const fs = require("fs");
// Exports the walk-through scene of reference/property-viewer.html to model.glb for Blender.
// Usage: node export.cjs [path/to/three/package/]  (a local three@0.160.0 is used if given)
const path = require("path");
const MODE = process.argv[2] || "walk"; // walk (interior) or property (exterior)
const T = process.argv[3];
(async () => {
  const b = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const p = await b.newPage({ viewport: { width: 640, height: 480 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  if (T)
    await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, (r) =>
      r.fulfill({
        path: T + r.request().url().split("three@0.160.0/")[1],
        contentType: "application/javascript",
      }),
    );
  let src = fs.readFileSync(path.join(__dirname, "..", "property-viewer.html"), "utf8");
  src = src.replace(
    "        ready = true;\n        resize();",
    "        window.__dbg={scene};\n        ready = true;\n        resize();",
  );
  if (!src.includes("__dbg")) throw new Error("hook");
  const dbg = path.join(__dirname, ".viewer-debug.html");
  fs.writeFileSync(dbg, src);
  await p.goto("file://" + dbg);
  await p.waitForSelector("#loading", { state: "hidden", timeout: 180000 });
  await p.click(`.tab[data-mode=${MODE}]`);
  await p.waitForTimeout(3000);
  const b64 = await p.evaluate(async () => {
    const { GLTFExporter } = await import("three/addons/exporters/GLTFExporter.js");
    const { scene } = window.__dbg;
    const hide = [];
    scene.traverse((o) => {
      if (o.isLight || o.isSky || (o.isMesh && o.geometry?.type === "RingGeometry")) {
        hide.push([o, o.visible]);
        o.visible = false;
      }
    });
    const ex = new GLTFExporter();
    const buf = await ex.parseAsync(scene, { binary: true, onlyVisible: true, maxTextureSize: 2048 });
    hide.forEach(([o, v]) => (o.visible = v));
    let s = "";
    const u = new Uint8Array(buf);
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
    return btoa(s);
  });
  fs.writeFileSync(
    path.join(__dirname, MODE === "walk" ? "model.glb" : "exterior.glb"),
    Buffer.from(b64, "base64"),
  );
  fs.unlinkSync(dbg);
  console.log(MODE + " model written");
  await b.close();
})();
