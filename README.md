# PlasmaLENS: plasma-cell counter that runs in your browser (test version)

**Research use only. Not for diagnosis.**

PlasmaLENS counts plasma cells in bone-marrow aspirate smear photos and explains each call.
Everything runs inside the visitor's browser (Python through Pyodide/WebAssembly), so photos are never uploaded.
The page ships with public PCMMD example photos.

## Put it online with GitHub Pages (free)

1. Create a GitHub account. Click **+ → New repository**, name it (for example `plasmalens`), choose **Public**,
   tick **Add a README file**, and click **Create repository**.
2. On the repository page click **Add file → Upload files**. Drag in everything inside this folder:
   `index.html`, `worker.js`, `shim.js`, `py_bundle.json`, `README.md` and the folders `examples`, `model` and `pyodide`.
   Click **Commit changes**. (The browser uploads at most 100 files at a time, so upload `examples` one patient folder at a time.)
3. Open **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**,
   folder **/ (root)**, and click **Save**.
4. After 1–3 minutes the site is live at `https://<your-user-name>.github.io/plasmalens/`.

To update the site, upload the changed files again with the same names and commit.

## Until the AACR abstract is public

`index.html` contains `<meta name="robots" content="noindex, nofollow">`, so search engines do not list the site.
Anyone with the link can still open it. Delete that line after the abstract is released on 2 March 2027.
The page is static, so its code and model files can be downloaded by anyone who opens it.

## Run it on your own computer

```bash
cd PlasmaLENS_website
python3 -m http.server 8000      # then open http://localhost:8000
```

Double-clicking `index.html` does not work: browsers block the background workers on `file://` pages.

## What is inside

| Path | What it is |
|---|---|
| `index.html` | The page: viewer, counter, spot-check, explanations, English / 中文 / Español |
| `worker.js`, `shim.js` | Local engine: starts Python in background workers |
| `py_bundle.json` | PlasmaLENS Python code: `segmentation.py`, `features.py`, `detect.py`, `infer.py`, `explain.py` |
| `model/` | XGBoost models (3 seeds), feature list, cut-off, reference ranges, pixel model for finding cells |
| `pyodide/` | Python runtime and libraries (numpy, scipy, scikit-image, XGBoost). Zip-format files carry a `.wasm` suffix; `shim.js` handles that |
| `examples/` | Every photo of the 10 PCMMD example patients (344, resized to 2000 px), `manifest.json`, and one `results.json` per patient with the stored analysis |

## Swap in the BMC-trained model

1. On CCAST run `export_bmc_model_for_web.py` from `PlasmaLens_code`.
2. Replace `model/xgb_seed*.json` with the exported files and update `features` / `cutoff` in `model/meta.json`.

## Contact

Xinyi Yang (杨昕怿), xinyi.yang0206@gmail.com

## Data credit

Example photos and expert labels: PCMMD, Plasma Cells for Multiple Myeloma Diagnosis
(Andrade et al., Scientific Data 2025), CC BY 4.0. Photos are resized for the web; the analysis used the full-size originals.
