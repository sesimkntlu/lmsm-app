# LMSM App – GitHub Pages + Google Apps Script

Aplikasaun LMSM (Loron Mundiál Siénsia no Matemátika) for every edition, 2014 onwards.
The **screens** are hosted on **GitHub Pages**, which is fast and cached in the browser. The **data, login and documents** stay in your **Google Sheet and Google Drive**, handled by a slim Apps Script API.

## 1. How it works

```mermaid
flowchart LR
  U["Browser / phone<br>(júri, OC, Admin)"] -->|"opens"| GH["GitHub Pages<br>docs/index.html · docs/dadus.html"]
  GH -->|"POST {fn, args}<br>js/bridge.js"| API["Apps Script Web App<br>backend/Api.gs (doPost)"]
  API -->|"allow-list + session check"| FN["Existing functions<br>login · avaliasaun · Top 10 · karta · sertifikadu"]
  API --> DB["backend/Dadus.gs<br>Sentru Dadus"]
  FN --> SH[("Google Sheet<br>Rezultadu LMSM")]
  DB --> SH
  DB --> TR[("DB_Lixu<br>Trash, 14 days")]
  FN --> DR[("Google Drive<br>folder LMSM – private")]
  DB --> DR
```

| Folder | What it holds | Uploaded to GitHub? |
|---|---|---|
| `docs/` | Screens: `index.html` (the main app), `dadus.html` (Sentru Dadus), `config.js`, `js/`, `css/` | **Yes** (public) |
| `backend/` | All Apps Script code (`.gs` + `.html`), with security fixes and the new `Api.gs` and `Dadus.gs` | **No.** It contains jurors' emails and Drive IDs, so `.gitignore` keeps it out |

## 2. Set it up on your PC (Windows, CMD)

1. Install **Git** (git-scm.com) and **Visual Studio Code** (code.visualstudio.com). Python is optional, used only for the local preview.
2. Copy the `lmsm-app` folder to `D:\Kakutak Malae\lmsm-app`, then open it in VS Code (**File ▸ Open Folder**).
3. Preview the screens locally:
   ```cmd
   cd /d "D:\Kakutak Malae\lmsm-app\docs"
   python -m http.server 8080
   ```
   Then open http://localhost:8080 and http://localhost:8080/dadus.html. Login works only after step 3.4 below, because the screens talk to the real server.
4. Edit the screens in `docs/` and the server code in `backend/` (VS Code highlights errors as you type).

## 3. Server: Google Apps Script (one time)

1. Open the results Google Sheet ▸ **Extensions ▸ Apps Script**.
2. Paste the security-fixed files first (see `backend/README_Seguransa.txt`), then run `cekSeguransa`. The log should show **50 / 50 ✅**.
3. Create two new script files, **Api** and **Dadus**, and paste `backend/Api.gs` and `backend/Dadus.gs` into them.
4. Run `instalaDadus` once. It creates the `DB_…` tabs and the daily timer that empties the Trash.
5. Go to **Deploy ▸ Manage deployments ▸ Edit ▸ New version ▸ Deploy**. Keep *Execute as: Me* and *Who has access: Anyone*.
6. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`) into `docs/config.js`.

## 4. Publish on GitHub Pages

```cmd
cd /d "D:\Kakutak Malae\lmsm-app"
git init
git add .
git status            :: check: NO backend/ files may appear in the list
git commit -m "LMSM app – GitHub Pages"
git branch -M main
git remote add origin https://github.com/<your-user>/lmsm-app.git
git push -u origin main
```

On GitHub, go to **Settings ▸ Pages ▸ Source: Deploy from a branch ▸ main ▸ /docs ▸ Save**. After about 1 minute the app is live at `https://<your-user>.github.io/lmsm-app/`.
To update later: `git add .` → `git commit -m "…"` → `git push`.

## 5. Sentru Dadus (`dadus.html`), for Admin and OC

| Tab | What it does |
|---|---|
| 📊 Dashboard | KPIs and charts for every LMSM edition, or one year: projects, results, disciplines, participants, gender, municipalities |
| 🗂️ Dadus | Collections: **Edisaun, Partisipante, Projetu, Suksesu, Dokumentu**. Add, edit with a live preview, search, import CSV, export CSV, save to Drive |
| 📄 Relatóriu | Formal report for one year, which you can print or save as PDF, or save to Drive as a PDF (Admin and OC only) |
| 🖼️ Infografiku | One-page infographic (A4, 16:9 or square), downloadable as PNG |
| 🗑️ Lixu (Trash) | Every edited, replaced or deleted record lands here for **14 days**, where it can be restored. After that it is deleted automatically |
| 🔒 Seguransa Drive | Finds files and folders in the LMSM folder that are open to *anyone with the link* and makes the selected ones private |

**New data replaces old data:** in *Importa CSV ▸ Troka hotu*, all the old data for that year goes to the Trash and only the new data is kept. In *Aumenta / atualiza*, a record with the same key (for example year + name) replaces the old one, and the old one goes to the Trash.

**OC** can view only. **Júri** has no access to Sentru Dadus.

## 6. Security, in short

- Only functions on the `API_ALLOW_` list in `Api.gs` can be called from the internet. Editor tools (`setup`, `instala…`, `hadia…`) are not on it, and they also check for Admin themselves (`zz_Seguransa.gs`).
- Every non-public request needs a valid login session, and each function still checks the role (JURI / OC / ADMIN).
- Files that Sentru Dadus saves to Drive are **private**. "Komisaun" shares them with the Admin and OC accounts listed in the Juri tab, never through a public link.
- Certificates can be made only by Admin. Use **🔒 Seguransa Drive** to confirm that no certificate or evaluation result is open to the public.
- `config.js` holds only the Web App link. It is not a secret; the server checks every request.

## 7. Phone app (PWA)

The website can be installed on a phone or PC like an app: **📲 Instala** button (Android/Chrome), or **Share ▸ Add to Home Screen** (iPhone).

| File | What it does |
|---|---|
| `docs/manifest.webmanifest` | App name, icons, colours, shortcuts (Sentru Dadus, Rejistu) |
| `docs/sw.js` | Keeps a copy of the **public screens only**, so they open with a weak or no signal. LMSM data, logins and Drive files are never stored |
| `docs/js/pwa.js` | Switches the above on and shows the install button (✕ hides it for 30 days) |

Pages load from the internet first and fall back to the saved copy after 6 seconds or when offline. Data still needs internet.
After a big change to `sw.js`, change `CACHE` (for example `lmsm-shell-v2`) so phones drop the old copy.

## 8. Public pages and display settings

| Page / file | What it does |
|---|---|
| `docs/istoria.html` | **LMSM history map**: every edition 2014–2026 on a map of Timor-Leste, with a timeline, ▶️ play, venue, municipality, dates and UNESCO theme. Edit the `ED` list at the top of the script to add a year |
| `docs/kuis.html` | **Science & maths quiz**: Ensinu Báziku or Sekundáriu, maths (new questions every round), science, or mixed; 20-second timer, streaks, best score per phone. Add science questions to the `SCI` list |
| `docs/js/aparensia.js` | **Aa** tab on every page: light/dark screen and three text sizes, remembered on each phone |
| `docs/js/login-links.js` | Links to the two public pages on the login screen |

All pages carry `translate="no"`, so Chrome no longer offers to translate Tetun as if it were Portuguese.


## 9. Main page scripts (`docs/js/app/`)

The big scripts of `index.html` live in `docs/js/app/` (for example `top10.js`, `i18n.js`, `karta.js`), each loaded with `<script src="js/app/NAME.js?v=…">` in the same place and order as before. Phones then keep them in cache and download only the small `index.html` (about 44 KB compressed instead of 365 KB).
**After you edit a file in `docs/js/app/`, change its `?v=` value in `index.html`** (any new text, for example the date), otherwise phones keep the old copy.

## 10. Outside libraries and Content-Security-Policy

Every library the app uses (Chart.js, Leaflet, SheetJS, jsPDF, pdf-lib, pdf.js, PptxGenJS, docx, ECharts, JSZip, MediaPipe and others) is a copy in **`docs/vendor/`**, served from the app's own address. No page loads code from a CDN any more.

| File | What it does |
|---|---|
| `.github/vendor/libs.json` | The list: each library and its exact version |
| `.github/vendor/fetch.mjs` | Downloads them with `npm pack` (npm checks each package's integrity hash) |
| `.github/workflows/vendor.yml` | **Vendor libraries**: runs the download on GitHub and commits `docs/vendor/` to the same branch |
| `docs/vendor/MANIFEST.json` | Source, size and `sha384` of every file, so you can see if one changes |

**To update or add a library:** on a new branch, edit `libs.json` and push. The workflow fills `docs/vendor/` by itself; then change the path in the code (`docs/js/lib.js` for most libraries) and open a pull request.

Every page has a **Content-Security-Policy** `<meta>` tag (the same one on all pages). The browser then runs scripts only from this site and Google sign-in, and talks only to the Apps Script server. If you add a new outside service (a new video site, for example), add it to the tag on **every** page, or the browser will block it.

## 11. Error log

`docs/js/err-log.js` loads first on every page. Places in the code that used to swallow errors silently (`catch {}`) now call `lmsmErr(e, 'file:line')`, and uncaught errors are recorded too. Users see nothing; the last 100 errors (7 days) stay on that phone or computer.

**To see them:** add `#erru` to the address, for example `https://sesimkntlu.github.io/lmsm-app/#erru` or `…/dadus.html#erru`. A box lists each error with time, page and place in the code; **📋 Kopia** copies the list so you can send it, **🗑 Hamoos** clears it.
In new code, write `catch (e) { self.lmsmErr && lmsmErr(e, 'file:line'); }` instead of an empty `catch {}`.

**Formatu LMSM guide:** `FormatuLMSM.html` (on the server) asks for Tailwind and Lucide from CDNs, which the policy blocks. The website swaps them for `docs/vendor/formatu/tailwind.min.css` (built only from that page's classes) and `docs/vendor/lucide@0.460.0/` (`js/formatu-local.js`). **If you change the design of FormatuLMSM.html** (new Tailwind classes), copy the new file over `.github/vendor/formatu-lmsm.html` on a branch and push: the Vendor libraries workflow rebuilds the CSS.
