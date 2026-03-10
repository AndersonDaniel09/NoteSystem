const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const DEMO_EMAIL = 'test@example.com';
const DEMO_PASSWORD = 'HotelDemo#2026!';

async function seedDatabase() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('MONGODB_URI no está definida en .env.local');
    process.exit(1);
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✓ Conectado a MongoDB');

    const db = client.db();
    const users = db.collection('users');

    // Verificar si el usuario ya existe
    const existingUser = await users.findOne({ email: DEMO_EMAIL });
    
    if (existingUser) {
      console.log(`✓ El usuario ${DEMO_EMAIL} ya existe`);
      console.log('  Si el navegador muestra alerta de seguridad, cambia la contrasena actual por una nueva mas robusta.');
    } else {
      // Crear usuario de prueba
      const hashedPassword = bcrypt.hashSync(DEMO_PASSWORD, 10);
      
      const result = await users.insertOne({
        email: DEMO_EMAIL,
        password: hashedPassword,
        createdAt: new Date()
      });

      console.log('✓ Usuario creado exitosamente');
      console.log(`  Email: ${DEMO_EMAIL}`);
      console.log(`  Contraseña: ${DEMO_PASSWORD}`);
      console.log('  ID: ' + result.insertedId);
    }

  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('✓ Conexión cerrada');
  }
}

seedDatabase();
