# 🚀 GitHub Pages Deployment Guide

Your BMI Calculator is now configured to deploy on GitHub Pages!

## 📋 Method 1: Automatic Deployment (GitHub Actions) - RECOMMENDED

This method automatically deploys your site whenever you push code to GitHub.

### Steps:

1. **Enable GitHub Pages in Repository Settings:**
   - Go to your repository: https://github.com/ragulakash/BMI-Calculator
   - Click on **Settings** tab (top menu)
   - Scroll down to **Pages** section (left sidebar)
   - Under **Source**, select: **GitHub Actions**
   - Save

2. **Push the deployment workflow:**
   ```bash
   git add .
   git commit -m "Add GitHub Pages deployment workflow"
   git push
   ```

3. **Wait for deployment:**
   - Go to **Actions** tab in your repository
   - You'll see the deployment workflow running
   - Wait 1-2 minutes for it to complete
   - Once done, your site will be live!

4. **Your site will be available at:**
   ```
   https://ragulakash.github.io/BMI-Calculator/
   ```

---

## 📦 Method 2: Manual Deployment (gh-pages)

If you prefer manual deployment:

### Steps:

1. **Build and deploy:**
   ```bash
   npm run deploy
   ```

2. **Enable GitHub Pages:**
   - Go to repository **Settings**
   - Click **Pages** (left sidebar)
   - Under **Source**, select: **gh-pages** branch
   - Click **Save**

3. **Your site will be live at:**
   ```
   https://ragulakash.github.io/BMI-Calculator/
   ```

---

## ✅ After Deployment

- Your BMI Calculator will be live on the internet!
- Anyone can access it at: `https://ragulakash.github.io/BMI-Calculator/`
- Updates: Push new code to GitHub, and it will automatically redeploy (if using GitHub Actions)

---

## 🔄 Updating Your Site

**With GitHub Actions (Method 1):**
- Just push code to GitHub
- GitHub Actions will automatically rebuild and deploy

**With gh-pages (Method 2):**
- Make changes
- Run `npm run deploy` again
- Your site will update

---

## ❓ Troubleshooting

**Site not loading?**
- Wait a few minutes after deployment
- Clear browser cache
- Check repository Settings → Pages to ensure it's enabled

**404 Error?**
- Make sure the base path in `vite.config.js` matches your repository name
- Currently set to: `/BMI-Calculator/`

---

**Need help?** Check GitHub Pages documentation or ask for assistance!

