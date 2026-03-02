/**
 * Growy backend – Yahoo Finance quote proxy (avoids CORS in the browser).
 * Deploy to Render; frontend (Vercel) calls VITE_BACKEND_URL for quote fallback.
 *
 * GET /api/quote/:symbol  →  { price, changePercent }
 */
import express from 'express'

const app = express()
const PORT = process.env.PORT || 3001

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

app.get('/api/quote/:symbol', async (req, res) => {
  const symbol = req.params.symbol?.trim().toUpperCase()
  if (!symbol) return res.status(400).json({ error: 'Missing symbol' })

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`
    const response = await fetch(url)
    if (!response.ok) {
      return res.status(response.status).json({ error: 'Yahoo request failed' })
    }
    const json = await response.json()
    const meta = json?.chart?.result?.[0]?.meta
    const quote = json?.chart?.result?.[0]?.indicators?.quote?.[0]
    const prev = meta?.chartPreviousClose
    const closes = quote?.close?.filter((c) => c != null)
    const price = closes?.length ? closes[closes.length - 1] : prev
    if (price == null) {
      return res.status(404).json({ error: 'No quote data' })
    }
    const changePercent = prev != null && prev !== 0 ? ((price - prev) / prev) * 100 : 0
    res.json({ price, changePercent })
  } catch (err) {
    console.error('[yahoo-proxy]', err.message)
    res.status(500).json({ error: 'Proxy error' })
  }
})

app.listen(PORT, () => {
  console.log(`Growy backend running at http://localhost:${PORT}`)
  console.log(`  GET /api/quote/:symbol  →  { price, changePercent }`)
})
