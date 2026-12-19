# Bahrain Mar Thoma Parish — Official Website & Admin Portal

A modern, photography-focused Next.js 15 website and custom Admin Panel for **Bahrain Mar Thoma Parish, Kingdom of Bahrain**, backed by MongoDB Atlas, Cloudinary media storage, and SMTP email integration.

## Technology Stack

- **Frontend:** Next.js 15 (App Router, JavaScript/JSX), Tailwind CSS, Framer Motion, Lucide React, React Hook Form + Zod
- **Backend:** Next.js API Routes, Mongoose (MongoDB Atlas), `jose` JWT HTTP-only cookies, `bcryptjs`, Nodemailer (SMTP), Cloudinary

## Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `MONGODB_URI`: MongoDB Atlas connection string (`mongodb+srv://michaeljoshy26_db_user:YOUR_DB_PASSWORD@cluster0.hdcyjqm.mongodb.net/bahrain_parish_db?retryWrites=true&w=majority`)
   - `JWT_SECRET`: Strong random string (32+ characters)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_USERNAME`: Initial Super Admin credentials for seeding
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM_EMAIL`, `CONTACT_RECIPIENT_EMAIL`
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
   - `NEXT_PUBLIC_SITE_URL`: `http://localhost:3000` (or production domain)

3. **Seed initial database & Super Admin:**
   ```bash
   npm run seed
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```
   - Public Website: `http://localhost:3000`
   - Admin Panel: `http://localhost:3000/admin/login`

## Hostinger Node.js Deployment

1. Push the repository to GitHub (never commit `.env.local`).
2. In Hostinger hPanel, create a **Node.js** application (Node 20+ or 22+) connected to your repository.
3. Set all environment variables from `.env.example` in Hostinger's Environment Variables panel.
4. Build command: `npm install && npm run build`
5. Start command: `npm run start`
6. After first deployment, run `npm run seed` once via SSH or Hostinger terminal to initialize the Super Admin and default parish content.
