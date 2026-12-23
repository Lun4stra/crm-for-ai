import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { generateAnswer } from './src/utils/gemini.js'

function setupGemini(server) {
  const env = loadEnv(server.config.mode, server.config.root, 'GEMINI_')
  const key = env.GEMINI_API_KEY?.trim()

  server.middlewares.use('/api/gemini', async (req, res) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
    if (req.method === 'GET') {
      return res.end(JSON.stringify({ enabled: local && Boolean(key) }))
    }

    const sameOrigin = req.headers.origin === 'http://' + req.headers.host
    if (!key || !local || !sameOrigin || req.method !== 'POST' || req.headers['content-type'] !== 'application/json') {
      return res.writeHead(403).end()
    }

    try {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 200000) return res.writeHead(413).end()
      }
      const answer = await generateAnswer(key, JSON.parse(body))
      res.end(JSON.stringify({ answer }))
    } catch {
      res.writeHead(502).end()
    }
  })
}

export default defineConfig({
  plugins: [
    react(),
    { name: 'gemini', configureServer: setupGemini, configurePreviewServer: setupGemini },
  ],
  base: './',
})
