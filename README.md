# Harshal Borse — Portfolio

Full-stack personal portfolio showcasing my software engineering projects, skills, and cloud journey, backed by an Express 5 + MongoDB Atlas API, a Cloudinary photo archive, and a private admin dashboard for messages and privacy-safe analytics.

**Live:** [harshalborse.vercel.app](https://harshalborse.vercel.app)

## Highlights

- **Portfolio & Contact:** Responsive React frontend with lazy-loaded sections and a validated contact form persisted to MongoDB Atlas.
- **Photo Archive (`/archive`):** Code-split gallery backed by Cloudinary with category filters, progressive blurred loading, and a portal lightbox.
- **Private Admin (`/admin`):** Hidden, `noindex`, lazy-loaded workspace featuring a contact inbox (search, filters, read/unread, delete) and an analytics dashboard built with MongoDB `$facet` aggregations and custom SVG charts.
- **Security & Privacy:** Stateless `scrypt` + HMAC-SHA256 `HttpOnly; SameSite=Strict` session cookies, CSRF origin checks, TTL-backed login rate limiting, zero raw IP storage (daily-salted visitor hashes), bot/admin traffic exclusion, and a 90-day TTL on analytics events.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React, Vite, Tailwind CSS, Framer Motion |
| **Backend** | Node.js (ESM), Express 5, Vercel Serverless Functions |
| **Data & Media** | MongoDB Atlas (Mongoose), Cloudinary |

## API Overview

| Endpoint | Access | Purpose |
| --- | --- | --- |
| `POST /api/contact` | Public | Saves contact form submissions |
| `GET /api/photos` | Public | Returns Cloudinary archive images |
| `POST /api/analytics/collect` | Public | Batched `sendBeacon` event ingestion |
| `/api/admin/*` | Protected | Auth, inbox management, and analytics API |

## Performance

Lighthouse 13.9.0 production audit (Dec 27, 2026):

| Viewport | Performance | Accessibility | Best Practices | SEO | LCP |
| --- | :---: | :---: | :---: | :---: | :---: |
| **Mobile (Slow 4G)** | 91 | 93 | 100 | 100 | 3.3 s |
| **Desktop** | 100 | 96 | 100 | 100 | 0.4 s |

## Local Setup

```bash
git clone [https://github.com/harshal-borse26/Harshal-Portfolio.git](https://github.com/harshal-borse26/Harshal-Portfolio.git)
cd Harshal-Portfolio
npm install
```

Generate admin credentials (pass your password via CLI argument or stdin):

```bash
node server/scripts/generate-admin-env.js
```

Create a `.env` file in the project root:

```env
MONGODB_URI=
CONTACT_TO_EMAIL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ADMIN_EMAIL=
ADMIN_PASSWORD_HASH=
SESSION_SECRET=
```

Start the API server (`:5000`) and Vite dev server (`:5173`) in separate terminals:

```bash
npm run dev:server
npm run dev
```

Build for production:

```bash
npm run build
```

## Contact

**Harshal Borse** — Computer Engineering Student · Full-Stack & Cloud Developer

- **GitHub:** [github.com/harshal-borse26](https://github.com/harshal-borse26)
- **LinkedIn:** [linkedin.com/in/harshal-borse-profile](https://www.linkedin.com/in/harshal-borse-profile/)
- **Email:** borseh47@gmail.com

## License

MIT License
