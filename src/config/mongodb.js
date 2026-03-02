const { MongoClient } = require('mongodb');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://andres:andres123@cluster0.uhrqp6r.mongodb.net/';
const MONGO_DB  = process.env.MONGO_DB  || 'logitech';

let db = null;

async function connectMongo() {
    if (db) return db;
    try {
        const client = new MongoClient(MONGO_URI);
        await client.connect();
        db = client.db(MONGO_DB);
        console.log(`-- Conectado a MongoDB: ${MONGO_DB}`);
        return db;
    } catch (err) {
        console.error(' Error de conexión a MongoDB:', err.message);
        throw err;
    }
}

function getDb() {
    if (!db) throw new Error('MongoDB no inicializado. Llama connectMongo() primero.');
    return db;
}

module.exports = { connectMongo, getDb };
