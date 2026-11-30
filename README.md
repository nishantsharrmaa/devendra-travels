# 🌏 Devendra Sharma Tour & Travels

A modern, responsive website for **Devendra Sharma Tour & Travels** — a domestic tour & travel business based in Muradnagar, Ghaziabad, Uttar Pradesh.

Built with **Next.js 14**, **TypeScript**, and **Tailwind CSS**.

---

## 📸 Pages

| Page | Description |
|------|-------------|
| `/` | Home — Hero, stats, featured tours, testimonials |
| `/about` | About Us — Story, values, founder profile |
| `/tours` | Tour Packages — All 6 domestic packages |
| `/contact` | Contact — Enquiry form + contact info |

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build for production

```bash
npm run build
npm start
```

## ✍️ Blog dashboard

The site includes a MongoDB-backed blog dashboard at `/admin/login`. Admins and editors can write posts, save drafts, publish immediately, schedule posts in India Standard Time, add SEO details, and upload images to Cloudinary. Published posts appear on `/blog`; scheduled posts become public automatically when their publication time arrives.

### Configure the dashboard

1. Create a MongoDB Atlas database and copy its connection URI.
2. Create a Cloudinary account and find the cloud name, API key, and API secret in its dashboard.
3. Copy `.env.example` to `.env.local` and set these values locally. Never commit `.env.local`.

   - `MONGODB_URI`
   - `AUTH_SECRET` — a random secret with at least 32 characters
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` — used to create or reset the admin account; choose a 12–72 byte password
   - `ADMIN_NAME` — optional display name for a newly created admin
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `NEXT_PUBLIC_SITE_URL` — for example, `https://www.devendratravels.in`
   - `SMTP_EMAIL`, `SMTP_PASSWORD` — optional, for enquiry notifications

4. Install dependencies and create the first administrator:

   ```bash
   npm install
   npm run seed:admin
   ```

   The seed command creates the admin account or resets the password of the matching admin account. It will not modify an existing editor account. Use `ADMIN_EMAIL` and `ADMIN_PASSWORD` to sign in at `/admin/login`.
5. In **Team members**, admins can create editor accounts, deactivate them, or reset their passwords. Editors can create, edit, publish, and schedule their own posts.

### Deploying to Vercel

Add the same required environment variables in **Vercel → Project → Settings → Environment Variables**, then redeploy. Run `npm run seed:admin` once from a local environment connected to the production MongoDB database to create the first administrator. Keep all secrets server-side; only `NEXT_PUBLIC_SITE_URL` is public.

After deployment, submit `https://www.devendratravels.in/sitemap.xml` in Google Search Console.

### Editorial workflow

Sign in at `/admin/login`, choose **Write a post**, and complete the title, slug, content, category, SEO fields, and image alt text. Choose **Save draft**, **Publish**, or **Schedule**. Images are stored in Cloudinary, and the dashboard sanitizes article HTML before saving it.

---

## 📁 Project Structure

```
devendra-travels/
├── app/
│   ├── layout.tsx          # Root layout with Navbar + Footer
│   ├── page.tsx            # Home page
│   ├── globals.css         # Global styles + Tailwind
│   ├── about/page.tsx      # About page
│   ├── tours/page.tsx      # Tours page
│   └── contact/page.tsx    # Contact page
├── components/
│   ├── Navbar.tsx          # Responsive navigation
│   ├── Hero.tsx            # Hero section
│   ├── Stats.tsx           # Stats bar
│   ├── FeaturedTours.tsx   # Featured tour cards
│   ├── WhyChooseUs.tsx     # Features section
│   ├── Testimonials.tsx    # Customer reviews
│   ├── CallToAction.tsx    # CTA banner
│   └── Footer.tsx          # Site footer
├── tailwind.config.ts
├── next.config.js
└── package.json
```

---

## ⬆️ How to Upload to GitHub

### Step 1 — Create a GitHub repository
1. Go to [github.com](https://github.com) and sign in
2. Click **New repository** (green button)
3. Name it `devendra-travels` (or anything you like)
4. Keep it **Public** or **Private** — your choice
5. **Do NOT** initialise with README (we already have one)
6. Click **Create repository**

### Step 2 — Push code from your computer

Open terminal/command prompt in the project folder and run:

```bash
# Initialise git
git init

# Add all files
git add .

# First commit
git commit -m "Initial commit - Devendra Sharma Tour & Travels website"

# Add your GitHub repo as remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/devendra-travels.git

# Push to GitHub
git push -u origin main
```

### Step 3 — Deploy for free on Vercel (optional)
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click **Add New Project**
3. Select your `devendra-travels` repo
4. Click **Deploy** — done! 🎉

Your website will be live at `https://devendra-travels.vercel.app`

---

## ✏️ Customisation

- **Phone number**: Search for `+91 98765 43210` and replace with real number
- **Email**: Search for `info@devendratravels.com` and replace
- **Address**: Update in `Footer.tsx` and `contact/page.tsx`
- **Tour prices**: Edit the `tours` array in `app/tours/page.tsx`
- **Google Maps**: Replace the map placeholder in `contact/page.tsx` with an embedded iframe

---

## 🛠️ Tech Stack

- [Next.js 14](https://nextjs.org/) — React framework
- [TypeScript](https://www.typescriptlang.org/) — Type safety
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- Arial, Helvetica, and sans-serif system font stack
