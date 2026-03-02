require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://andres:andres123@cluster0.uhrqp6r.mongodb.net/';
const MONGO_DB = process.env.MONGO_DB || 'logitech';

const data = [
    {
        type: 'purchase',
        date: new Date('2026-02-15T10:30:00Z'),
        supplierId: 'SUP001',
        supplierName: 'TechSupply Solutions',
        items: [
            {
                productId: 'PROD001',
                productName: 'Laptop Dell XPS 13',
                category: 'Computadoras',
                quantity: 10,
                unitPrice: 1200.00,
                totalPrice: 12000.00
            },
            {
                productId: 'PROD002',
                productName: 'Mouse Logitech MX Master',
                category: 'Periféricos',
                quantity: 50,
                unitPrice: 99.00,
                totalPrice: 4950.00
            }
        ]
    },
    {
        type: 'sale',
        date: new Date('2026-02-20T14:45:00Z'),
        customerId: 'CUST001',
        customerName: 'Juan Pérez',
        items: [{
            productId: 'PROD001',
            productName: 'Laptop Dell XPS 13',
            category: 'Computadoras',
            quantity: 2,
            unitPrice: 1500.00,
            totalPrice: 3000.00
        }]
    },
    {
        type: 'sale',
        date: new Date('2026-02-22T09:15:00Z'),
        customerId: 'CUST002',
        customerName: 'María García',
        items: [
            {
                productId: 'PROD002',
                productName: 'Mouse Logitech MX Master',
                category: 'Periféricos',
                quantity: 5,
                unitPrice: 120.00,
                totalPrice: 600.00
            },
            {
                productId: 'PROD003',
                productName: 'Teclado Mecánico RGB',
                category: 'Periféricos',
                quantity: 3,
                unitPrice: 150.00,
                totalPrice: 450.00
            }
        ]
    }
];

async function init() {
    let client;
    try {
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(MONGO_DB);
        const col = db.collection('transactions');
        
        await col.deleteMany({});
        const result = await col.insertMany(data);
        
        console.log(`\nInserted ${result.insertedIds.length} documents into transactions\n`);
    } finally {
        if (client) await client.close();
    }
}

init();
