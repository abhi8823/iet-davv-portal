# IET DAVV Smart GatePass System — College Deployment Guide

This document outlines how **Institute of Engineering & Technology (IET), Devi Ahilya Vishwavidyalaya, Indore** can deploy and run this application in production at campus security gates (Main Gate Khandwa Road, Hostel Gates, etc.).

---

## 🏗️ 1. Production Build

To create the optimized, lightweight production build:

```bash
npm run build
```

This compiles all React components, Tailwind styling, and camera scanning engines into a static, high-speed bundle in the `dist/` directory.

---

## 🌐 2. Deployment Options

### Option A: Free Cloud Deployment (Recommended for Instant HTTPS)
Mobile browsers (Android Chrome, iOS Safari) strictly require **HTTPS** to allow security guards to use camera barcode scanning without browser permission blocks.

#### Deploy with Vercel:
1. Install Vercel CLI (optional) or push code to GitHub:
   ```bash
   npx vercel
   ```
2. Or go to [vercel.com](https://vercel.com) -> New Project -> Import your GitHub repository.
3. Your live college URL will be ready: `https://iet-davv-gatepass.vercel.app`

#### Deploy with Netlify Drop (Zero Configuration):
1. Run `npm run build`.
2. Visit [app.netlify.com/drop](https://app.netlify.com/drop).
3. Drag and drop the `dist` folder into the browser window.
4. Instant live HTTPS URL is generated.

---

### Option B: College Local Intranet Server (Offline / Campus LAN)
If the college security gates do not have reliable internet and only use the internal campus Wi-Fi network:

1. On the college gate server PC or admin computer:
   ```bash
   npm run preview -- --host 0.0.0.0 --port 8080
   ```
2. All security guards and gate tablets can access the portal via the local IP:
   ```
   http://192.168.x.x:8080
   ```

*(Tip: In Chrome on Android, you can enable insecure origins for camera access under `chrome://flags/#unsafely-treat-insecure-origin-as-secure` with the local IP if running over HTTP).*

---

### Option C: College Windows Server (IIS / Apache / Nginx)
1. Copy the contents of the `dist/` folder to your web server root (e.g. `C:\inetpub\wwwroot\gatepass` or `/var/www/html/gatepass`).
2. Configure rewrite rules to route all requests to `index.html`.

---

## 📱 3. How Security Guards Use It on Mobile / Tablet
1. Open the portal URL on any mobile browser (Chrome/Safari).
2. Tap the browser menu (⋮) and select **"Add to Home Screen"** or **"Install App"**.
3. It installs like a native mobile app with full-screen experience and zero app store installation hassle.
4. Guards can tap **"Turn On Camera"** and scan student physical ID cards or visitor pass slips.
5. In case of scratches on physical cards, guards can use the fast **"Roll Number Search"** box.

---

## ⚙️ 4. Data Storage & ERP Integration
- **Current Storage:** Client-side local persistence (`localStorage`) with full Add, Edit, and Delete functionality for Students, Visitors, and Activity Logs.
- **Enterprise SQL / ERP Integration:** To link this directly with the central DAVV Student ERP / Oracle / MySQL database, replace the methods in `src/utils/storage.js` with standard REST API `fetch()` calls to your college backend.
