# QuickPind — Deployment Guide (No CLI Required)

## Deploy in 3 steps — GitHub → Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "QuickPind initial"
git remote add origin https://github.com/YOUR_USERNAME/quickpind.git
git push -u origin main
```

### 2. Import to Vercel
1. Go to https://vercel.com → New Project
2. Import your GitHub repo
3. Framework: **Vite**
4. No environment variables needed (Firebase config is in `firebase-applet-config.json`)
5. Click Deploy ✓

### 3. Auto Image Migration (first launch)
After deployment, open the app and:
1. Sign in → Profile → Admin Dashboard
2. The **Image Migration** panel appears at the top
3. Tap **"Start Auto Migration"**
4. All product images are automatically:
   - Downloaded from Unsplash via CORS proxy
   - Uploaded to your Firebase Storage
   - Firestore documents updated with permanent URLs
5. Done — images are now served from Firebase, no more Unsplash dependency

---

## Deploy to Netlify (alternative)
1. Go to https://netlify.com → New Site from Git
2. Connect your GitHub repo
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy ✓

---

## Image Fallback System
Every image has 3 layers of protection:
1. **Primary**: Firebase Storage URL (after migration)
2. **Secondary**: CORS proxy fallback (weserv.nl)  
3. **Final**: `/images/default-product.png` — always available, built into the app

No broken image icons. No empty cards. Ever.

---

## Firebase Storage Rules
Make sure your Firebase Storage rules allow read access:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /images/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```
