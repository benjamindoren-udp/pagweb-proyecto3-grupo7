import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { MongoClient, ObjectId } from 'mongodb';

const app = express();
const PORT = process.env.PORT || 3000;

const usuarioSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  nombre: { type: String, required: true, trim: true },
  rol: {
    type: String,
    required: true,
    enum: ['Tecnico', 'Administrador', 'Encargado']
  },
  sucursal: {
    type: String,
    required: true,
    enum: ['Santiago Centro', 'Maipu', 'La Florida', 'Puente Alto']
  },
  contrasenia: { type: String, default: '' }
});

export const Usuario = mongoose.model('Usuario', usuarioSchema, 'Usuarios');

const sucursalSchema = new mongoose.Schema({
  id: Number,
  name: String,
  slug: String,
  working: [Number],
  failures: [
    {
      id: Number,
      description: String
    }
  ],
  outOfService: [Number]
});

const Sucursal = mongoose.model('Sucursal', sucursalSchema, 'sucursales');

const cliente = new MongoClient(process.env.MONGODB_URI);

app.use(cors());
app.use(express.json());

// Obtener todas las sucursales y sus equipos
app.get('/api/sucursales', async (req, res) => {
  try {
    await cliente.connect();
    const db = cliente.db('MarketOps');
    const datos = await db.collection('Equipos').find().toArray();
    return res.status(200).json(datos);
  } catch (error) {
    console.error('Error al obtener sucursales:', error);
    return res.status(500).json({ error: 'Error al obtener datos de sucursales' });
  }
});

// Inicio de sesión con validación de entrada y sin exponer contraseña
app.post('/api/login', async (req, res) => {
  const { nombre, contrasenia } = req.body;

  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ mensaje: 'Debe ingresar un nombre de usuario' });
  }

  try {
    const nombreEscapado = nombre.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const usuario = await Usuario.findOne({
      nombre: { $regex: new RegExp(`^${nombreEscapado}$`, 'i') }
    });

    if (!usuario) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }

    const passGuardada = usuario.contrasenia || '';
    const passIngresada = contrasenia || '';

    if (passGuardada !== passIngresada) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña incorrectos' });
    }

    return res.status(200).json({
      _id: usuario._id,
      id: usuario.id,
      nombre: usuario.nombre,
      rol: usuario.rol,
      sucursal: usuario.sucursal
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ mensaje: 'Error interno del servidor' });
  }
});

// Cierre de sesión
app.post('/api/logout', (req, res) => {
  return res.status(204).send();
});

// Actualizar estados de equipos de una sucursal con validación en servidor
app.patch('/api/sucursales/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { working, failures, outOfService } = req.body;

    // 1. Validar que los tres arreglos vengan en el body
    if (!Array.isArray(working) || !Array.isArray(failures) || !Array.isArray(outOfService)) {
      return res.status(400).json({
        error: 'Formato inválido: working, failures y outOfService deben ser arreglos'
      });
    }

    // 2. Validar que cada falla tenga ID numérico y motivo obligatorio no vacío
    for (const falla of failures) {
      if (typeof falla?.id !== 'number' || typeof falla?.description !== 'string' || !falla.description.trim()) {
        return res.status(400).json({
          error: 'Cada equipo en falla debe incluir un id numérico y un motivo obligatorio'
        });
      }
    }

    // 3. Sanitizar descripciones
    const failuresLimpios = failures.map((f) => ({
      id: f.id,
      description: f.description.trim()
    }));

    await cliente.connect();
    const db = cliente.db('MarketOps');

    const filtro = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { _id: id }] }
      : { _id: id };

    const resultado = await db.collection('Equipos').findOneAndUpdate(
      filtro,
      { $set: { working, failures: failuresLimpios, outOfService } },
      { returnDocument: 'after' }
    );

    if (!resultado) {
      return res.status(404).json({ error: 'Sucursal no encontrada' });
    }

    return res.status(200).json(resultado);
  } catch (error) {
    console.error('Error en PATCH /api/sucursales/:id:', error);
    return res.status(500).json({ error: 'Error interno al actualizar la sucursal' });
  }
});

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: 'MarketOps'
    });
    await cliente.connect();
    app.listen(PORT, () => {
      console.log(`Servidor iniciado en puerto ${PORT}`);
    });
  } catch (err) {
    console.error('Error detallando conexión a Mongo:', err);
  }
};

startServer();