# Lovish Chaudhary — Personal Portfolio

A static, zero-build portfolio built for **Software Engineering** and **AI/ML** recruiters, featuring:
- Complete resume details (Internships at **Neocambrian AI** & **Svalync.AI**, B.Tech ECE at MAIT Delhi, Skills, Contact)
- **FocusFlow** live interactive workspace demo (`./demos/focusflow/index.html`)
- **Redis-Compatible Server in C++** interactive RESP protocol sandbox
- One-click **ATS Printable Resume / PDF** modal (`DOWNLOAD CV`)
- Single-file content config (`portfolio-data.js`) + built-in visual editor (`?edit=1` or `Ctrl+Shift+E`)

---

## Publish

Push this folder to the `main` branch of the `portfolio` repo, then on GitHub go to **Settings → Pages → Source: `Deploy from a branch` → `main` / `/ (root)`**.
Live site: **https://lovish2004.github.io/portfolio/**

---

## How to Edit Content Without Changing Your Link

1. **Direct file edit:** Open `portfolio-data.js` (even directly inside GitHub.com in your browser!) and update any internship, project, skill, CGPA, or bio text, then commit to `main`.
2. **Visual browser editor:** Open your site with `?edit=1` (or press `Ctrl+Shift+E`), edit fields visually, click **Download `portfolio-data.js`**, and replace `portfolio-data.js` in your repo.
3. **Resume PDF:** replace `Lovish_Chaudhary_Resume.pdf` (repo root) (keep the same file name) and the `DOWNLOAD CV` button serves the new file.
4. **Optional photo:** drop it at `assets/avatar.jpg` and set `avatarUrl: "./assets/avatar.jpg"` in `portfolio-data.js`.

Your live URL stays **identical** every time you push an update.
