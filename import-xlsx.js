require('dotenv').config();
const xlsx = require('xlsx');
const { MongoClient } = require('mongodb');
const path = require('path');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://andres:andres123@cluster0.uhrqp6r.mongodb.net/';
const MONGO_DB = process.env.MONGO_DB || 'logitech';

// File to import
const filePath = path.join(__dirname, 'uploads', 'AM-prueba-desempeno-data_m4.xlsx');

async function importXLSX() {
    let client;
    try {
        console.log(`\nReading file: ${filePath}\n`);
        
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        console.log(`Sheet found: ${sheetName}`);
        
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet);
        
        console.log(`Rows to process: ${data.length}\n`);
        
        if (data.length === 0) {
            console.log('No data found in file');
            return;
        }
        
        // Show detected columns
        console.log('Detected columns:');
        console.log('   ', Object.keys(data[0]).join(', '));
        console.log('\n');
        
        // Process data
        const transactions = data.map((row, idx) => {
            const type = row.tipo?.toLowerCase() === 'compra' || row.type?.toLowerCase() === 'purchase' ? 'purchase' : 'sale';
            
            const transaction = {
                type: type,
                date: row.fecha ? new Date(row.fecha) : new Date(),
                items: []
            };
            
            if (type === 'purchase') {
                transaction.supplierId = row.proveedorId || row.supplier_id || `SUP_${idx}`;
                transaction.supplierName = row.proveedor || row.supplier_name || 'Sin nombre';
            } else {
                transaction.customerId = row.clienteId || row.customer_id || `CUST_${idx}`;
                transaction.customerName = row.cliente || row.customer_name || 'Sin nombre';
            }
            
            const product = {
                productId: row.productoId || row.product_id || `PROD_${idx}`,
                productName: row.producto || row.product_name || 'Producto',
                category: row.categoria || row.category || 'General',
                quantity: parseInt(row.cantidad || row.quantity || 1),
                unitPrice: parseFloat(row.precioUnitario || row.unit_price || 0),
                totalPrice: 0
            };
            
            product.totalPrice = product.quantity * product.unitPrice;
            transaction.items.push(product);
            
            return transaction;
        });
        
        // Connect to MongoDB
        client = new MongoClient(MONGO_URI);
        await client.connect();
        const db = client.db(MONGO_DB);
        const collection = db.collection('transactions');
        
        console.log('Connecting to MongoDB...');
        const result = await collection.insertMany(transactions);
        
        console.log(`\nImport completed successfully\n`);
        console.log(`Inserted transactions: ${result.insertedIds.length}`);
        console.log(`Total items: ${transactions.reduce((sum, t) => sum + t.items.length, 0)}`);
        
    } catch (error) {
        console.error('\nImport error:', error.message, '\n');
    } finally {
        if (client) await client.close();
    }
}

importXLSX();
