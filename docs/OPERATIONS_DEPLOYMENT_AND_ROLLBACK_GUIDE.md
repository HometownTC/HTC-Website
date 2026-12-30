# Hometown TC — Website Operations, Deployment & Rollback Guide

This document outlines standard operating procedures for managing, deploying, updating, and rolling back the Hometown TC website.

---

## 1. Hosting & Infrastructure Architecture

* **Production Domain:** `https://www.hometowntc.com` (and `https://hometowntc.com`)
* **Sole Authoritative Hosting Platform:** **Cloudflare Pages** (Connected to `main` branch of `https://github.com/HometownTC/HTC-Website`)
* **Legacy Staging Clarification:** Vercel was used strictly for early temporary comparison testing. `vercel.json` has been formally removed from the repository. **Cloudflare Pages is the sole host that deploys from `main`.**
* **SSL/TLS:** Automated Edge Certificate with Cloudflare Universal SSL (HSTS enabled, Full Strict encryption)
* **DNS Management:** Cloudflare DNS (Proxied `CNAME` pointing to Cloudflare Pages)
* **Code Repository:** `https://github.com/HometownTC/HTC-Website` (Solely owned by Hometown TC)

---

## 2. Standard Deployment Workflow

Deployments are 100% automated via Git Integration between GitHub and Cloudflare Pages.

### 2.1. Triggering an Update
1. Any commit pushed directly to the `main` branch of `HometownTC/HTC-Website` (or any Pull Request merged into `main`) triggers an automated build.
2. Cloudflare Pages spins up an isolated build container:
   * **Node.js Runtime:** v18+ / v20+
   * **Build Command:** `npm run build`
   * **Build Output Directory:** `dist`
3. Upon build completion, Cloudflare propagates static assets across 300+ global edge data centers.
4. **Typical Deployment Time:** 45 to 75 seconds from push to live.

### 2.2. Checking Deployment Status
* Open the Cloudflare Dashboard at [dash.cloudflare.com](https://dash.cloudflare.com).
* Go to **Workers & Pages** ➔ Select your project (`htc-website`).
* The **Deployments** tab shows real-time build logs, commit hash, build duration, and deployment status.

---

## 3. Instant 10-Second Rollback Procedure

If a bad commit or broken asset is ever deployed to production, Cloudflare Pages allows instant rollback to any previous deployment without needing to run Git commands.

### How to Roll Back:
1. Log into your Cloudflare Dashboard at [dash.cloudflare.com](https://dash.cloudflare.com).
2. Go to **Workers & Pages** ➔ Click on your project (`htc-website`).
3. Click on the **Deployments** tab.
4. Locate the last known good deployment in the deployment list.
5. Click the three dots (`...`) on the right side of that deployment row.
6. Click **"Rollback to this deployment"**.
7. Confirm the prompt.
8. **Result:** Cloudflare immediately repoints production traffic to the selected build snapshot in under 10 seconds globally.

---

## 4. Local Testing & Verification

Before pushing code changes to `main`, changes can be tested on any local computer:

```bash
# 1. Clone the repository
git clone git@github.com:HometownTC/HTC-Website.git
cd HTC-Website

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
# Server starts at http://localhost:3000

# 4. Test production build locally
npm run build
npm run preview
```

---

## 5. Third-Party Integrations & Configurations

1. **FormSubmit Email Relay (Scale Form):**
   * Endpoint: `https://formsubmit.co/ajax/hello@hometowntc.com`
   * CC Recipient: `christian.hernandez@hometowntc.com`
   * Validation: Requires HTTP 200 and explicit `success: true` in response.
   * Fallback: Renders one-click mailto link on relay drop or network timeout.

2. **Google Analytics 4 (GA4):**
   * Property ID: `G-H2MZLXMY6G` (HTC Website Property)
   * Configured in `src/layouts/Layout.astro` via deferred, non-blocking script loader.
   * Lead events: `generate_lead` (a lead form was saved), `book_call_click` (a Fit Call button was clicked, not a finished booking), `submit_deal_click` (the button that opens the deal form was clicked), `phone_click`, `email_click`.
   * Other events: `newsletter_signup`, `guide_download`, `field_guide_download`, `pricing_plan_click`, `calculator_complete`, `language_switch`, `toolkit_teaser_click`. GA4 records `file_download` by itself.
   * Never send a name, email, phone number, property address or form answer.
   * The Google booking calendar can't tell the site when a booking is finished, so bookings are counted in Google Calendar, not here.

3. **Edge Permanent Redirects (`public/_redirects`):**
   * All legacy aliases (`/services`, `/deal-intake`, `/pricing-plans`, `/contact`) are mapped to clean 301 destinations.
   * `/register` and `/register/` are mapped directly to `/submit-deal/` to safeguard legacy Fillout links.

4. **Search & AI Training Crawler Policy (`public/robots.txt` & `docs/CRAWLER_DECISION.md`):**
   * Per client decision for the Book Pre-Launch SEO Checklist, search crawlers, AI retrieval crawlers, and AI model training crawlers all remain allowed (`User-agent: *` / `Allow: /`), and `public/robots.txt` remains as-is. See `docs/CRAWLER_DECISION.md` for the formal governance record.
