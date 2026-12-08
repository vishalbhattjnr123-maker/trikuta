# Trikuta Naturals — E-Commerce Platform

*Nature's Goodness in Every Grain.*

Full-stack e-commerce storefront and admin console built with **Next.js 16**, **Tailwind CSS v4**, **MongoDB (Mongoose)**, and **Razorpay** (`UPI`, `Cards`, `NetBanking`, `Wallets`, and `COD`).

---

## Local Development

1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/trikuta_naturals`) or set `MONGODB_URI` in `.env.local`.
2. Install & start:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000` (Admin Console: `http://localhost:3000/admin`).

---

## Deploying from GitHub (Vercel)

> **Important:** GitHub Pages only hosts static HTML files and cannot run Next.js server routes, MongoDB, or Razorpay backend verification. Deploy this repository on **Vercel** (free tier works out of the box):

1. Import `vishalbhattjnr123-maker/trikuta` on [vercel.com/new](https://vercel.com/new).
2. Add Environment Variables in **Vercel Project Settings -> Environment Variables**:
   - `MONGODB_URI` = your **MongoDB Atlas** connection string (`mongodb+srv://...`)
   - `JWT_SECRET` = a long random secret string
   - `NEXT_PUBLIC_SITE_URL` = your live Vercel URL (`https://your-project.vercel.app`)
   - `RAZORPAY_MODE` = `test` (or `live` for production)
   - `RAZORPAY_TEST_KEY_ID` & `RAZORPAY_TEST_KEY_SECRET` (or `RAZORPAY_LIVE_KEY_ID` & `RAZORPAY_LIVE_KEY_SECRET`)
   - `RAZORPAY_WEBHOOK_SECRET`
3. Deploy! The storefront also gracefully falls back to starter catalog data if `MONGODB_URI` is not yet connected.
