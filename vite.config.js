import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(__dirname, 'server_data')
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

const registeredStudentsFile = path.join(dataDir, 'registered_students.json')
const masterRegistryFile = path.join(dataDir, 'master_registry.json')

function readJsonFile(filePath, defaultValue) {
  try {
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(data)
    }
  } catch (err) {
    console.error('Error reading JSON file', filePath, err)
  }
  return defaultValue
}

function writeJsonFile(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
    return true
  } catch (err) {
    console.error('Error writing JSON file', filePath, err)
    return false
  }
}

function syncApiPlugin() {
  return {
    name: 'iet-sync-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
        const pathname = parsedUrl.pathname

        if (pathname === '/api/registered-students') {
          if (req.method === 'GET') {
            const initialized = fs.existsSync(registeredStudentsFile)
            const list = readJsonFile(registeredStudentsFile, [])
            res.setHeader('Content-Type', 'application/json')
            res.setHeader('X-Store-Initialized', initialized ? 'true' : 'false')
            res.end(JSON.stringify(list))
            return
          }
          if (req.method === 'POST') {
            let body = ''
            req.on('data', chunk => { body += chunk })
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body)
                writeJsonFile(registeredStudentsFile, parsed)
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ success: true, count: parsed.length }))
              } catch (err) {
                res.statusCode = 400
                res.end(JSON.stringify({ error: err.message }))
              }
            })
            return
          }
        }

        if (pathname === '/api/master-registry') {
          if (req.method === 'GET') {
            const list = readJsonFile(masterRegistryFile, null)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(list))
            return
          }
          if (req.method === 'POST') {
            let body = ''
            req.on('data', chunk => { body += chunk })
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body)
                writeJsonFile(masterRegistryFile, parsed)
                res.setHeader('Content-Type', 'application/json')
                res.end(JSON.stringify({ success: true, count: parsed.length }))
              } catch (err) {
                res.statusCode = 400
                res.end(JSON.stringify({ error: err.message }))
              }
            })
            return
          }
        }

        next()
      })
    }
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    syncApiPlugin(),
  ],
  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
  },
})
