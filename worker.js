/* PlasmaLENS local engine: Python (Pyodide) running inside this browser tab. No network calls except
   loading its own program files from this site; images are read from memory and never sent anywhere. */
import "./shim.js";
import { loadPyodide } from "./pyodide/pyodide.mjs";
let py = null;
const say = (m) => postMessage(m);

async function init(base) {
  say({ type: "status", key: "stPy" });
  py = await loadPyodide({ indexURL: base + "pyodide/" });
  say({ type: "status", key: "stLibs" });
  await py.loadPackage(["numpy", "scipy", "scikit-image", "xgboost"]);
  say({ type: "status", key: "stModel" });
  const src = await (await fetch(base + "py_bundle.json")).json();
  py.FS.mkdirTree("/app/plasmalens");
  py.FS.mkdirTree("/app/model");
  for (const [k, v] of Object.entries(src)) py.FS.writeFile("/app/plasmalens/" + k, v);
  const meta = await (await fetch(base + "model/meta.json")).text();
  py.FS.writeFile("/app/model/meta.json", meta);
  py.FS.writeFile("/app/model/pixel_model.json", await (await fetch(base + "model/pixel_model.json")).text());
  for (const b of JSON.parse(meta).boosters) {
    py.FS.writeFile("/app/model/" + b, new Uint8Array(await (await fetch(base + "model/" + b)).arrayBuffer()));
  }
  py.runPython(`
import sys, json, numpy as np
sys.path.insert(0, "/app")
from plasmalens import infer
_meta = json.load(open("/app/model/meta.json"))
_info = infer.load_bundle(_meta, [open("/app/model/" + b, "rb").read() for b in _meta["boosters"]],
                          json.load(open("/app/model/pixel_model.json")))
`);
  say({ type: "ready" });
}

async function analyse(job) {
  const t0 = performance.now();
  // no colour-profile conversion: pixel values match what the model was trained on (PIL decoding)
  const bmp = await createImageBitmap(job.blob, { colorSpaceConversion: "none" });
  const w = bmp.width, h = bmp.height;
  const c = new OffscreenCanvas(w, h);
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  const px = ctx.getImageData(0, 0, w, h).data;
  py.FS.writeFile("/tmp/img.rgba", new Uint8Array(px.buffer, px.byteOffset, px.byteLength));
  py.globals.set("_boxes", job.boxes ? JSON.stringify(job.boxes) : null);
  py.globals.set("_params", job.params ? JSON.stringify(job.params) : null);
  const out = py.runPython(`
_rgb = np.fromfile("/tmp/img.rgba", dtype=np.uint8).reshape(${h}, ${w}, 4)[..., :3]
_res = infer.analyse(_rgb, boxes=(json.loads(_boxes) if _boxes else None),
                     det_params=(json.loads(_params) if _params else None))
del _rgb
import os; os.remove("/tmp/img.rgba")
json.dumps(_res)
`);
  const ms = Math.round(performance.now() - t0);
  console.log("PlasmaLENS: analysed " + w + "x" + h + " in " + ms + " ms");
  say({ type: "result", id: job.id, result: JSON.parse(out), ms });
}

onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") await init(m.base);
    else if (m.type === "analyse") await analyse(m);
  } catch (err) {
    say({ type: "error", id: m.id, text: String(err && err.message ? err.message : err).slice(0, 600) });
  }
};
