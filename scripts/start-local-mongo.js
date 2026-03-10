require('dotenv').config({ path: '.env.local' })
const { MongoMemoryServer } = require('mongodb-memory-server')

async function start() {
  const port = 27017
  const dbName = 'notesystem'

  const mongod = await MongoMemoryServer.create({
    instance: {
      port,
      dbName,
      ip: '127.0.0.1'
    }
  })

  const uri = mongod.getUri(dbName)
  console.log('MongoDB local (dev) iniciado')
  console.log(`URI: ${uri}`)
  console.log('Mantén esta terminal abierta mientras haces pruebas.')

  process.on('SIGINT', async () => {
    await mongod.stop()
    process.exit(0)
  })

  process.on('SIGTERM', async () => {
    await mongod.stop()
    process.exit(0)
  })
}

start().catch((err) => {
  console.error('No se pudo iniciar MongoDB local:', err.message)
  process.exit(1)
})
