const express = require('express');
const fs = require('fs');
// Ensure the uploads directory exists (Multer does not create it)
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads', { recursive: true });
}

const customerRoutes   = require('./routes/customerRoutes');
const supplierRoutes   = require('./routes/supplierRoutes');
const inventoryRoutes  = require('./routes/inventoryRoutes');
const salesRoutes      = require('./routes/salesRoutes');
const biRoutes         = require('./routes/biRoutes');
const importRoutes     = require('./routes/importRoutes');

const app = express();

// ── CORS & Middleware ─────────────────────────────────────────────────────
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});
app.use(express.json());
app.use(express.static('public'));

// ── Logitech routes (new) ───────────────────────────────────────────────────
app.use('/customers',   customerRoutes);
app.use('/suppliers',   supplierRoutes);
app.use('/inventory',   inventoryRoutes);
app.use('/sales',       salesRoutes);
app.use('/bi',          biRoutes);
app.use('/import',      importRoutes);

// ── Versioned Logitech API routes ───────────────────────────────────────────
app.use('/api/customers',   customerRoutes);
app.use('/api/suppliers',   supplierRoutes);
app.use('/api/inventory',   inventoryRoutes);
app.use('/api/sales',       salesRoutes);
app.use('/api/bi',          biRoutes);
app.use('/api/import',      importRoutes);

module.exports = app;
