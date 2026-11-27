# 🚀 LinKa – High-Throughput URL Shortener & Click Telemetry Platform

> **Short links. Smarter insights.**  
> A full-stack URL shortening engine engineered with the **MERN Stack** (MongoDB, Express, React, Node.js), **Redis** for in-memory caching & sliding-window rate limiting, and an asynchronous analytics pipeline.

---

## 🌟 Key Architecture & Highlights

- **⚡ Redis Cache-Aside Pattern**: High-frequency URL redirection requests hit the in-memory Redis cache first, bypassing primary database lookups and delivering **sub-5ms redirection latencies** with fallback resilience.
- **🛡️ Distributed Rate Limiting**: Built-in sliding-window rate limiting middleware using atomic Redis key expiration (`INCR`, `EXPIRE`) to thwart scraping, denial-of-service (DDoS), and brute-force spam.
- **📊 Asynchronous Click Telemetry**: Redirections execute with an immediate HTTP `302 Found`, dispatching click analytics tracking (User-Agent, device type, OS, browser, referrer, country) non-blockingly via event-loop scheduling.
- **📱 Instant QR Code Generation**: Generates high-resolution QR codes on-the-fly for every shortened link, with 1-click PNG downloads.
- **🎨 Modern Responsive UI**: Built with React, Vite, and Tailwind CSS, featuring real-time statistics, search & filter link management, and comprehensive analytics charts.

---

## 🏗️ System Architecture

```text
[ Client / Browser ]
        │
        ├── (1) POST /api/links (Create short URL)
        │         ├─ Rate Limiter (Redis)
        │         ├─ MongoDB Insert
        │         └─ Redis Cache Write (TTL: 24h)
        │
        └── (2) GET /:shortCode (Click redirect)
                  │
                  ├──► [ Redis Cache Check ]
                  │         ├─ HIT  ( <5ms )  ──► Immediate HTTP 302 Redirect
                  │         └─ MISS ( Fallback ) -> MongoDB Lookup -> Populate Cache
                  │
                  └──► [ Asynchronous Worker ]
                            └─ Parse User-Agent, Referrer, IP -> MongoDB Analytics
```

---

## 📂 Project Structure

```text
LinKA/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB (db.js) & Redis (redis.js) clients
│   │   ├── controllers/     # link.controller.js, analytics.controller.js
│   │   ├── middleware/      # rateLimiter.js, errorHandler.js
│   │   ├── models/          # Mongoose schemas (Link.js, Analytics.js)
│   │   ├── routes/          # link.routes.js, analytics.routes.js
│   │   ├── services/        # link.service.js, analytics.service.js
│   │   ├── utils/           # generateCode.js, qrCode.js
│   │   ├── validators/      # link.validator.js
│   │   ├── app.js           # Express app & middleware configuration
│   │   └── server.js        # Server listener & graceful lifecycle shutdown
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, StatsCards, ShortenForm, LinksTable, AnalyticsModal, QRCodeModal
│   │   ├── services/        # api.js fetch client
│   │   ├── App.jsx          # Dashboard root component
│   │   ├── main.jsx         # React DOM mount
│   │   └── index.css        # Tailwind styling & dark theme
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🛠️ API Reference

### 1. Links
- `POST /api/links`: Shorten a URL.
  ```json
  {
    "originalUrl": "https://example.com/very/long/article",
    "customAlias": "my-article",
    "expiresAt": "2026-12-31T23:59:59.000Z"
  }
  ```
- `GET /api/links?search=keyword`: List all shortened links.
- `DELETE /api/links/:code`: Delete a link and invalidate its Redis cache.
- `GET /:shortCode`: Instant 302 redirect with `X-Cache: HIT|MISS` telemetry header.

### 2. Analytics
- `GET /api/analytics/overview`: Platform-wide links and click count stats.
- `GET /api/analytics/:code`: Comprehensive metrics, device breakdown, top browsers, operating systems, referrers, and recent click logs.

### 3. System
- `GET /health`: Engine status, MongoDB connection state, and Redis cache mode.

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local daemon or free [MongoDB Atlas](https://www.mongodb.com/atlas) URI)
- **Redis** (optional - LinKa automatically enables high-performance in-memory fallback if Redis is not running locally!)

### 2. Backend Setup
```powershell
cd backend
npm install
npm run dev
```
The API server starts at `http://localhost:5000`.

### 3. Frontend Setup
In a new terminal window:
```powershell
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:5173`.

---

## 📄 License
MIT License. Built by Manoj.
