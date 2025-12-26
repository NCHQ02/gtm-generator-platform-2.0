# Deployment Guide

**GTM JSON Generator - Deployment Instructions**

Complete guide for deploying the GTM JSON Generator to production.

---

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Development Setup](#development-setup)
- [Production Build](#production-build)
- [Firebase Deployment](#firebase-deployment)
- [Vercel Deployment](#vercel-deployment)
- [Environment Configuration](#environment-configuration)
- [Post-Deployment](#post-deployment)
- [Monitoring](#monitoring)
- [Rollback Procedures](#rollback-procedures)

---

## ✅ Prerequisites

### Required Accounts

1. **Firebase Project**

   - Authentication enabled
   - Firestore database created
   - Billing account (for production)

2. **Google Cloud Project**

   - Gemini API enabled
   - API key generated

3. **Hosting Provider** (choose one)
   - Vercel (recommended)
   - Firebase Hosting
   - Netlify
   - Custom server

### Required Tools

```bash
Node.js >= 18.0.0
npm >= 9.0.0
Git
Firebase CLI (for Firebase deployment)
Vercel CLI (for Vercel deployment)
```

**Install Firebase CLI:**

```bash
npm install -g firebase-tools
firebase login
```

**Install Vercel CLI:**

```bash
npm install -g vercel
vercel login
```

---

## 🛠️ Development Setup

### 1. Clone Repository

```bash
git clone <repository-url>
cd gtm-json-generator
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Create `.env.local`:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Gemini AI (optional - users can provide their own)
GEMINI_API_KEY=your_gemini_api_key
```

### 4. Run Development Server

```bash
npm run dev
```

Visit: `http://localhost:5173`

---

## 🏗️ Production Build

### 1. Build Application

```bash
npm run build
```

**Output:** `dist/` directory

### 2. Test Production Build Locally

```bash
npm run preview
```

Visit: `http://localhost:4173`

### 3. Build Optimization Checklist

```bash
✅ Remove console.logs (production)
✅ Check bundle size (<1MB recommended)
✅ Verify environment variables
✅ Test all routes
✅ Check mobile blocking
✅ Verify authentication flow
✅ Test file upload/download
```

**Analyze Bundle:**

```bash
npx vite-bundle-visualizer
```

---

## 🔥 Firebase Deployment

### Option 1: Firebase Hosting

**1. Initialize Firebase Hosting:**

```bash
firebase init hosting
```

**Select options:**

```
? What do you want to use as your public directory? dist
? Configure as a single-page app (rewrite all urls to /index.html)? Yes
? Set up automatic builds and deploys with GitHub? (optional) Yes
? File dist/index.html already exists. Overwrite? No
```

**2. Configure firebase.json:**

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      },
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      }
    ]
  },
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json"
  }
}
```

**3. Deploy to Firebase:**

```bash
# Build first
npm run build

# Deploy
firebase deploy --only hosting

# Deploy Firestore rules too
firebase deploy
```

**4. Custom Domain (optional):**

```bash
firebase hosting:channel:deploy production --expires 30d
firebase hosting:channel:deploy production --no-ttl  # Permanent

# Add custom domain in Firebase Console
Firebase Console → Hosting → Add custom domain
```

---

## ▲ Vercel Deployment

**Recommended for ease of use and performance**

### Option 1: GitHub Integration (Recommended)

**1. Push to GitHub:**

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
```

**2. Import to Vercel:**

- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Configure:

```
Framework Preset: Vite
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

**3. Environment Variables:**

Add in Vercel Dashboard → Settings → Environment Variables:

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
GEMINI_API_KEY (optional)
```

**4. Deploy:**

- Vercel auto-deploys on git push
- Production: main branch
- Preview: feature branches

### Option 2: Vercel CLI

**1. Login:**

```bash
vercel login
```

**2. Deploy:**

```bash
# Production
vercel --prod

# Preview
vercel
```

**3. Configure vercel.json:**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---

## ⚙️ Environment Configuration

### Environment Variables

**Development (.env.local):**

```env
VITE_FIREBASE_API_KEY=dev_key
VITE_FIREBASE_PROJECT_ID=dev-project
# ... other dev config
```

**Production (.env.production):**

```env
VITE_FIREBASE_API_KEY=prod_key
VITE_FIREBASE_PROJECT_ID=prod-project
# ... other prod config
```

### Security Best Practices

```
✅ Never commit .env files to git
✅ Use different Firebase projects for dev/prod
✅ Rotate API keys regularly
✅ Use Firestore security rules
✅ Enable Firebase App Check (recommended)
✅ Set up monitoring and alerts
```

---

## 🔒 Firestore Security

### Deploy Security Rules

**1. Review firestore.rules:**

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null &&
             exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    match /users/{userId} {
      allow read, write: if request.auth.uid == userId || isAdmin();

      match /workspaces/{workspaceId} {
        allow read, write: if request.auth.uid == userId || isAdmin();
      }
    }

    match /public_shares/{shareId} {
      allow read: if true;
      allow create: if request.auth != null &&
                       request.resource.data.uid == request.auth.uid;
      allow delete: if isAdmin();
    }
  }
}
```

**2. Deploy:**

```bash
firebase deploy --only firestore:rules
```

**3. Test Rules:**

```bash
firebase emulators:start --only firestore
# Run tests
npm run test:firestore  # if you have tests
```

---

## 📊 Post-Deployment

### 1. Smoke Tests

**Manual Testing Checklist:**

```
✅ Homepage loads
✅ Login works
✅ Sign up creates user
✅ File upload works
✅ AI features respond
✅ GTM generation succeeds
✅ Download works
✅ History shows builds
✅ Settings save
✅ Admin panel (if admin)
✅ Cloud sync works
✅ Logout works
```

**Automated Tests (if available):**

```bash
npm run test:e2e
```

### 2. Create First Admin

**Option A: Firebase Console**

```
1. Go to Firebase Console → Firestore
2. Find users collection
3. Find your user document
4. Edit: role = "admin"
5. Edit: limits.maxProjects = -1
```

**Option B: Firebase Admin SDK (recommended)**

```javascript
// admin-script.js
const admin = require("firebase-admin");
admin.initializeApp();

async function createAdmin(email) {
  const user = await admin.auth().getUserByEmail(email);
  await admin
    .firestore()
    .collection("users")
    .doc(user.uid)
    .set({
      uid: user.uid,
      email: user.email,
      role: "admin",
      isBanned: false,
      createdAt: new Date().toISOString(),
      limits: { maxProjects: -1 },
      usage: { projectsCount: 0 },
    });
  console.log("Admin created:", email);
}

createAdmin("admin@example.com");
```

### 3. Configure Domain

**Custom Domain:**

- Add DNS records (A or CNAME)
- Configure SSL/TLS
- Update Firebase auth domain
- Update CORS settings

### 4. Performance Check

**Tools:**

```
✅ Google Lighthouse (aim for 90+ scores)
✅ WebPageTest.org
✅ GTmetrix
✅ Firebase Performance Monitoring
```

**Metrics to Track:**

```
- Time to Interactive: < 3s
- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Cumulative Layout Shift: < 0.1
```

---

## 📈 Monitoring

### 1. Firebase Monitoring

**Enable Performance Monitoring:**

```bash
firebase init performance
```

**Add to app:**

```typescript
import { getPerformance } from "firebase/performance";
const perf = getPerformance(app);
```

### 2. Error Tracking

**Option A: Sentry (Recommended)**

```bash
npm install @sentry/react @sentry/vite-plugin
```

```typescript
// main.tsx
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "YOUR_SENTRY_DSN",
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});
```

**Option B: Firebase Crashlytics**

```bash
firebase init crashlytics
```

### 3. Analytics

**Google Analytics 4:**

```typescript
import { getAnalytics, logEvent } from "firebase/analytics";

const analytics = getAnalytics(app);
logEvent(analytics, "build_generated", {
  fileType: "excel",
  rowCount: 50,
});
```

---

## 🔄 Rollback Procedures

### Vercel Rollback

**Option 1: Dashboard**

```
1. Vercel Dashboard → Deployments
2. Find previous deployment
3. Click "..." → Promote to Production
```

**Option 2: CLI**

```bash
vercel rollback
```

### Firebase Hosting Rollback

```bash
# List releases
firebase hosting:channel:list

# Rollback to previous
firebase hosting:rollback
```

### Emergency Fixes

**Hotfix Workflow:**

```bash
1. Create hotfix branch
   git checkout -b hotfix/critical-bug

2. Fix issue
   git commit -m "fix: critical bug"

3. Deploy immediately
   vercel --prod  # or firebase deploy

4. Merge to main later
   git checkout main
   git merge hotfix/critical-bug
```

---

## 🚨 Production Checklist

**Before Going Live:**

```
✅ Environment variables configured
✅ Firestore rules deployed & tested
✅ First admin user created
✅ DNS records configured
✅ SSL certificate valid
✅ Error tracking enabled
✅ Analytics enabled
✅ Performance monitoring enabled
✅ Backup strategy defined
✅ Support email configured
✅ Documentation updated
✅ Team trained on admin panel
✅ Monitoring alerts configured
✅ Smoke tests passed
```

---

## 📞 Deployment Support

**Issues During Deployment:**

- Check deployment logs
- Verify environment variables
- Test locally with production build
- Check Firebase quotas/limits
- Review hosting provider status page

**Get Help:**

- Firebase Support: firebase.google.com/support
- Vercel Support: vercel.com/support
- Developer Email: dev@gtmgenerator.com

---

**Last Updated:** 2025-12-26  
**Version:** 1.0

_Happy deploying! 🚀_
