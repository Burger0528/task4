const { getDb } = require('../config/mongodb');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

/**
 * Import bulk transactions from an XLSX file
 */
exports.importTransactionsXLSX = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No se proporcionó archivo'
            });
        }

        // Read uploaded file
        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const data = xlsx.utils.sheet_to_json(worksheet);

        if (data.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'El archivo no contiene datos'
            });
        }

        // Helper functions for tolerant column mapping
        const pick = (row, keys) => {
            for (const key of keys) {
                if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
                    return row[key];
                }
            }
            return undefined;
        };

        const normalizeText = (value) => String(value || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();

        const toNumber = (value, defaultValue = 0) => {
            if (value === undefined || value === null || value === '') return defaultValue;
            const normalized = String(value).replace(',', '.').trim();
            const n = Number(normalized);
            return Number.isFinite(n) ? n : defaultValue;
        };

        const parseExcelOrDate = (value) => {
            if (value === undefined || value === null || value === '') return new Date();

            if (typeof value === 'number') {
                // Excel serial date: days since 1899-12-30
                return new Date((value - 25569) * 86400 * 1000);
            }

            const parsed = new Date(value);
            return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
        };

        // Process and transform data
        const transactions = data.map((row, idx) => {
            const tipoRaw = pick(row, ['tipo', 'type', 'tipoTransaccion', 'transaction_type']);

            const supplierNameRaw = pick(row, ['proveedor', 'supplier_name', 'supplier', 'supplierName']);
            const customerNameRaw = pick(row, ['cliente', 'customer_name', 'customer', 'customerName']);

            let type;
            const tipoNormalized = normalizeText(tipoRaw);
            if (['compra', 'purchase', 'compras'].includes(tipoNormalized)) {
                type = 'purchase';
            } else if (['venta', 'sale', 'ventas'].includes(tipoNormalized)) {
                type = 'sale';
            } else {
                const hasSupplier = !!supplierNameRaw;
                const hasCustomer = !!customerNameRaw;
                type = hasSupplier && !hasCustomer ? 'purchase' : 'sale';
            }

            const transaction = {
                type,
                date: parseExcelOrDate(pick(row, ['fecha', 'date', 'fecha_transaccion'])),
                items: []
            };

            const supplierIdRaw = pick(row, ['proveedorId', 'supplier_id', 'supplier_sku', 'supplierId']);
            if (type === 'purchase' || supplierNameRaw || supplierIdRaw) {
                transaction.supplierId = supplierIdRaw || `SUP_${idx}`;
                transaction.supplierName = supplierNameRaw || 'Sin nombre';
            }

            if (type === 'sale') {
                transaction.customerId = pick(row, ['clienteId', 'customer_id', 'transaction_id', 'customerId']) || `CUST_${idx}`;
                transaction.customerName = customerNameRaw || 'Sin nombre';
            }

            const quantity = Math.max(0, toNumber(pick(row, ['cantidad', 'quantity']), 1));
            const unitPrice = Math.max(0, toNumber(pick(row, ['precioUnitario', 'unit_price', 'precio']), 0));

            const product = {
                productId: pick(row, ['productoId', 'product_id', 'product_sku', 'productId']) || `PROD_${idx}`,
                productName: pick(row, ['producto', 'product_name', 'product', 'productName']) || 'Producto',
                category: pick(row, ['categoria', 'categoría', 'product_category', 'category']) || 'General',
                quantity,
                unitPrice,
                totalPrice: quantity * unitPrice
            };

            transaction.items.push(product);
            return transaction;
        });

        // Insert into MongoDB
        const db = getDb();
        const collection = db.collection('transactions');
        const result = await collection.insertMany(transactions);

        const purchases = transactions.filter(t => t.type === 'purchase').length;
        const sales = transactions.filter(t => t.type === 'sale').length;

        // Remove temporary file
        fs.unlink(filePath, (err) => {
            if (err) console.error('Error al eliminar archivo temporal:', err);
        });

        res.json({
            success: true,
            data: {
                inserted: result.insertedIds.length,
                transactions: transactions.length,
                purchases,
                sales
            },
            message: `Se importaron ${result.insertedIds.length} transacciones exitosamente`
        });

    } catch (error) {
        // Clean up file on error
        if (req.file) {
            fs.unlink(req.file.path, (err) => {
                if (err) console.error('Error al eliminar archivo:', err);
            });
        }

        console.error('Error en importTransactionsXLSX:', error);
        res.status(500).json({
            success: false,
            message: 'Error al importar transacciones',
            error: error.message
        });
    }
};

/**
 * Get expected field mapping
 */
exports.getImportFieldsMapping = (req, res) => {
    const mapping = {
        expected_columns: [
            {
                name: 'tipo',
                aliases: ['type', 'tipoTransaccion'],
                description: 'Tipo de transacción (compra/purchase o venta/sale)',
                required: true
            },
            {
                name: 'fecha',
                aliases: ['date', 'fecha_transaccion'],
                description: 'Fecha de la transacción (YYYY-MM-DD)',
                required: false
            },
            {
                name: 'proveedor / cliente',
                aliases: ['supplier_name', 'customer_name'],
                description: 'Nombre del proveedor (si es compra) o cliente (si es venta)',
                required: true
            },
            {
                name: 'proveedorId / clienteId',
                aliases: ['supplier_id', 'customer_id'],
                description: 'ID del proveedor o cliente',
                required: false
            },
            {
                name: 'producto',
                aliases: ['product_name'],
                description: 'Nombre del producto',
                required: true
            },
            {
                name: 'productoId',
                aliases: ['product_id'],
                description: 'ID del producto',
                required: false
            },
            {
                name: 'categoria',
                aliases: ['category'],
                description: 'Categoría del producto',
                required: false
            },
            {
                name: 'cantidad',
                aliases: ['quantity'],
                description: 'Cantidad de items',
                required: true
            },
            {
                name: 'precioUnitario',
                aliases: ['unit_price'],
                description: 'Precio unitario',
                required: true
            }
        ],
        example_file: {
            description: 'Ejemplo de formato esperado',
            data: [
                {
                    tipo: 'compra',
                    fecha: '2026-02-15',
                    proveedor: 'TechSupply Solutions',
                    proveedorId: 'SUP001',
                    producto: 'Laptop Dell XPS 13',
                    productoId: 'PROD001',
                    categoria: 'Computadoras',
                    cantidad: 10,
                    precioUnitario: 1200.00
                },
                {
                    tipo: 'venta',
                    fecha: '2026-02-20',
                    cliente: 'Juan Pérez',
                    clienteId: 'CUST001',
                    producto: 'Laptop Dell XPS 13',
                    productoId: 'PROD001',
                    categoria: 'Computadoras',
                    cantidad: 2,
                    precioUnitario: 1500.00
                }
            ]
        }
    };

    res.json({
        success: true,
        data: mapping
    });
};
