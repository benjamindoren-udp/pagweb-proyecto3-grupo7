import 'dotenv/config';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

const uri = process.env.MONGODB_URI;
const dbName = 'MarketOps'

if (!uri) {
  console.error('Error: No se encontr MONGO_URI en el archivo .env');
  process.exit(1);
}

const client = new MongoClient(uri);

async function hashearTodasLasContrasenias() {
  try {
    await client.connect();
    console.log(' Conectado a MongoDB');

    const db = client.db(dbName);
    const coleccion = db.collection('Usuarios'); 

    const usuarios = await coleccion.find({}).toArray();
    let actualizados = 0;
    let omitidos = 0;

    for (const user of usuarios) {
      const claveActual = user.contrasenia;

      if (!claveActual) {
        console.log(`  Usuario sin contraseña (id: ${user.id}): ${user.nombre}`);
        omitidos++;
        continue;
      }

      if (claveActual.startsWith('$2a$') || claveActual.startsWith('$2b$') || claveActual.startsWith('$2y$')) {
        console.log(`  Ya estaba hasheada: ${user.nombre}`);
        omitidos++;
        continue;
      }
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(claveActual, salt);

      await coleccion.updateOne(
        { _id: user._id },
        { $set: { contrasenia: hashedPassword } }
      );

      console.log(`Hasheada con éxito: ${user.nombre} (id: ${user.id})`);
      actualizados++;
    }

    console.log(` Proceso terminado: ${actualizados} actualizados, ${omitidos} omitidos.`);
  } catch (error) {
    
  } finally {
    await client.close();
  }
}

hashearTodasLasContrasenias();