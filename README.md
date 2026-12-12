# Lovish Chaudhary — Personal Portfolio

A static, zero-build portfolio built for **Software Engineering** and **AI/ML** recruiters, featuring:
- Complete resume details (Internships at **Neocambrian AI** & **Svalync.AI**, B.Tech ECE at MAIT Delhi, Skills, Contact)
- **FocusFlow** live interactive workspace demo (`./demos/focusflow/index.html`)
- **Redis-Compatible Server in C++** interactive RESP protocol sandbox
- One-click **ATS Printable Resume / PDF** modal (`DOWNLOAD CV`)
- Single-file content config (`portfolio-data.js`) + built-in visual editor (`?edit=1` or `Ctrl+Shift+E`)

---

## How to Publish One Permanent Link for Employers

Push this folder to a GitHub repository (e.g., `Lovish2004.github.io` for `https://lovish2004.github.io/`, or `portfolio` for `https://lovish2004.github.io/portfolio/`):

```powershell
cd C:\Users\advdell\.gemini\antigravity\scratch\lovish-portfolio
git init
git add .
git commit -m "Initial portfolio release"
git branch -M main
git remote add origin https://github.com/Lovish2004/Lovish2004.github.io.git
git push -u origin main
```

Then on GitHub: **Settings → Pages → Build and deployment → Source: `Deploy from a branch` → `main` / `/ (root)`**.
Your permanent employer link will be: **`https://lovish2004.github.io/`** (or connect the repo to **Vercel** / **Cloudflare Pages** for a `.vercel.app` / `.pages.dev` URL).

---

## How to Edit Content Without Changing Your Link

1. **Direct file edit:** Open `portfolio-data.js` (even directly inside GitHub.com in your browser!) and update any internship, project, skill, CGPA, or bio text, then commit to `main`.
2. **Visual browser editor:** Open your site with `?edit=1` (or press `Ctrl+Shift+E`), edit fields visually, click **Download `portfolio-data.js`**, and replace `portfolio-data.js` in your repo.
3. **Optional Photo & PDF Resume:**
   - Drop your photo at `assets/avatar.jpg` and set `avatarUrl: "./assets/avatar.jpg"` in `portfolio-data.js`.
   - Drop your resume PDF at `assets/Lovish_Chaudhary_Resume.pdf` and set `resumePdfUrl: "./assets/Lovish_Chaudhary_Resume.pdf"`.

Your live URL stays **identical** every time you push an update.
