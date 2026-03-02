# Growy Backend

Yahoo Finance quote proxy. Deploy to **Render**; the frontend (Vercel) uses `VITE_BACKEND_URL` to call this API.

## Run locally

```bash
cd backend && npm install && npm start
```

Runs at **http://localhost:3001**.

## API

- **GET** `/api/quote/:symbol` → `{ price, changePercent }` (e.g. `/api/quote/AAPL`).

## Deploy to Render

1. Create a **Web Service**; connect this repo and set **Root Directory** to `backend`.
2. Build: `npm install`
3. Start: `npm start`
4. Copy the service URL (e.g. `https://growy-api.onrender.com`) and set **VITE_BACKEND_URL** in the frontend (Vercel) environment variables.
