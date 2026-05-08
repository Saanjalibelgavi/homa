import app from './app.js'
import { initializeDatabase } from './lib/db.js'

async function start() {
  await initializeDatabase()

  const port = Number(process.env.PORT ?? 4000)
  app.listen(port, () => {
    console.log(`Backend API listening on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error('Failed to start backend:', error)
  process.exit(1)
})
