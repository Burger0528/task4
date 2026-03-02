const { getDb } = require('../config/mongodb');
const { ObjectId } = require('mongodb');

/**
 * MODELO UNIFICADO: Una sola colección 'transactions' con documentos:
 * {
 *   _id: ObjectId,
 *   type: 'purchase' | 'sale',
 *   date: Date,
 *   
 *   // Customer data (for sales)
 *   customerId: String,
 *   customerName: String,
 *   
 *   // Supplier data (for purchases)
 *   supplierId: String,
 *   supplierName: String,
 *   
 *   // Product details
 *   items: [
 *     {
 *       productId: String,
 *       productName: String,
 *       category: String,
 *       quantity: Number,
 *       unitPrice: Number,
 *       totalPrice: Number
 *     }
 *   ]
 * }
 */

// ────────────────────────────────────────────────────────────────────────────
// SUPPLIER ANALYSIS
// ────────────────────────────────────────────────────────────────────────────
exports.supplierAnalysis = async (req, res) => {
    try {
        const db = getDb();
        const collection = db.collection('transactions');

        // Aggregation: suppliers with highest item quantity and inventory value
        const result = await collection.aggregate([
            // Purchase transactions only (or equivalent supplier records)
            {
                $match: {
                    $or: [
                        { type: { $in: ['purchase', 'compra'] } },
                        {
                            $and: [
                                { supplierId: { $exists: true, $nin: [null, ''] } },
                                { customerId: { $in: [null, ''] } }
                            ]
                        }
                    ]
                }
            },
            
            // Unwind items
            { $unwind: '$items' },
            
            // Group by supplier
            {
                $group: {
                    _id: {
                        supplierId: { $ifNull: ['$supplierId', 'SIN_ID'] },
                        supplierName: { $ifNull: ['$supplierName', 'Sin nombre'] }
                    },
                    supplierId: { $first: { $ifNull: ['$supplierId', 'SIN_ID'] } },
                    supplierName: { $first: { $ifNull: ['$supplierName', 'Sin nombre'] } },
                    totalItems: {
                        $sum: {
                            $ifNull: ['$items.quantity', 0]
                        }
                    },
                    totalInventoryValue: {
                        $sum: {
                            $ifNull: [
                                '$items.totalPrice',
                                {
                                    $multiply: [
                                        { $ifNull: ['$items.quantity', 0] },
                                        { $ifNull: ['$items.unitPrice', 0] }
                                    ]
                                }
                            ]
                        }
                    },
                    transactionIds: { $addToSet: '$_id' },
                    categories: { $addToSet: { $ifNull: ['$items.category', 'Sin categoría'] } }
                }
            },

            // Final projection
            {
                $project: {
                    _id: '$supplierId',
                    supplierId: 1,
                    supplierName: 1,
                    totalItems: 1,
                    totalInventoryValue: 1,
                    transactionCount: { $size: '$transactionIds' },
                    categories: 1
                }
            },
            
            // Sort by total items (descending)
            { $sort: { totalItems: -1 } }
        ]).toArray();

        res.json({
            success: true,
            data: result,
            message: 'Análisis de proveedores generado exitosamente'
        });
    } catch (error) {
        console.error('Error en supplierAnalysis:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar análisis de proveedores',
            error: error.message
        });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// CUSTOMER BEHAVIOR - Purchase history
// ────────────────────────────────────────────────────────────────────────────
exports.customerBehavior = async (req, res) => {
    try {
        const { customerId } = req.params;
        const db = getDb();
        const collection = db.collection('transactions');

        // Get customer history with detailed analysis
        const transactions = await collection.aggregate([
            // Sales only for the selected customer
            { $match: { 
                type: 'sale',
                customerId: customerId 
            }},
            
            // Sort by date descending
            { $sort: { date: -1 } },
            
            // Project required fields
            {
                $project: {
                    date: 1,
                    items: 1,
                    customerName: 1,
                    transactionTotal: {
                        $sum: '$items.totalPrice'
                    }
                }
            }
        ]).toArray();

        // Aggregated customer analysis
        const summary = await collection.aggregate([
            { $match: { 
                type: 'sale',
                customerId: customerId 
            }},
            { $unwind: '$items' },
            {
                $group: {
                    _id: '$customerId',
                    customerName: { $first: '$customerName' },
                    totalTransactions: { $sum: 1 },
                    totalSpent: { $sum: '$items.totalPrice' },
                    totalItems: { $sum: '$items.quantity' },
                    averageTransaction: { $avg: '$items.totalPrice' },
                    categories: { $addToSet: '$items.category' }
                }
            }
        ]).toArray();

        res.json({
            success: true,
            data: {
                customerInfo: summary.length > 0 ? summary[0] : null,
                transactions: transactions
            },
            message: 'Historial del cliente obtenido exitosamente'
        });
    } catch (error) {
        console.error('Error en customerBehavior:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener historial del cliente',
            error: error.message
        });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// STAR PRODUCTS - By category
// ────────────────────────────────────────────────────────────────────────────
exports.starProducts = async (req, res) => {
    try {
        const { category } = req.query;
        const db = getDb();
        const collection = db.collection('transactions');

        // Base filter
        const matchStage = { $match: { type: 'sale' } };
        if (category) {
            matchStage.$match['items.category'] = category;
        }

        const result = await collection.aggregate([
            matchStage,
            { $unwind: '$items' },
            
            // Additional category filter if needed
            ...(category ? [{ $match: { 'items.category': category } }] : []),
            
            // Group by product
            {
                $group: {
                    _id: '$items.productId',
                    productName: { $first: '$items.productName' },
                    category: { $first: '$items.category' },
                    totalQuantity: { $sum: '$items.quantity' },
                    totalRevenue: { $sum: '$items.totalPrice' },
                    transactionCount: { $sum: 1 },
                    averageUnitPrice: { $avg: '$items.unitPrice' }
                }
            },
            
            // Sort by revenue (descending)
            { $sort: { totalRevenue: -1 } }
        ]).toArray();

        // Get available categories
        const categories = await collection.aggregate([
            { $match: { type: 'sale' } },
            { $unwind: '$items' },
            { $group: { _id: '$items.category' } },
            { $sort: { _id: 1 } }
        ]).toArray();

        res.json({
            success: true,
            data: {
                products: result,
                availableCategories: categories.map(c => c._id),
                selectedCategory: category || 'Todos'
            },
            message: 'Productos estrella obtenidos exitosamente'
        });
    } catch (error) {
        console.error('Error en starProducts:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener productos estrella',
            error: error.message
        });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// GENERAL SUMMARY - For dashboard
// ────────────────────────────────────────────────────────────────────────────
exports.dashboardSummary = async (req, res) => {
    try {
        const db = getDb();
        const collection = db.collection('transactions');

        const [totalStats, topSuppliers, topCustomers, topCategories] = await Promise.all([
            // General statistics
            collection.aggregate([
                { $unwind: '$items' },
                {
                    $group: {
                        _id: null,
                        totalTransactions: { $sum: 1 },
                        totalRevenue: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$type', 'sale'] },
                                    '$items.totalPrice',
                                    0
                                ]
                            }
                        },
                        totalCosts: {
                            $sum: {
                                $cond: [
                                    { $eq: ['$type', 'purchase'] },
                                    '$items.totalPrice',
                                    0
                                ]
                            }
                        },
                        totalItems: {
                            $sum: '$items.quantity'
                        }
                    }
                }
            ]).toArray(),
            
            // Top 5 suppliers
            collection.aggregate([
                { $match: { type: 'purchase' } },
                { $unwind: '$items' },
                {
                    $group: {
                        _id: '$supplierId',
                        supplierName: { $first: '$supplierName' },
                        totalItems: { $sum: '$items.quantity' }
                    }
                },
                { $sort: { totalItems: -1 } },
                { $limit: 5 }
            ]).toArray(),
            
            // Top 5 customers
            collection.aggregate([
                { $match: { type: 'sale' } },
                { $unwind: '$items' },
                {
                    $group: {
                        _id: '$customerId',
                        customerName: { $first: '$customerName' },
                        totalSpent: { $sum: '$items.totalPrice' }
                    }
                },
                { $sort: { totalSpent: -1 } },
                { $limit: 5 }
            ]).toArray(),
            
            // Best-selling categories
            collection.aggregate([
                { $match: { type: 'sale' } },
                { $unwind: '$items' },
                {
                    $group: {
                        _id: '$items.category',
                        totalRevenue: { $sum: '$items.totalPrice' },
                        totalQuantity: { $sum: '$items.quantity' }
                    }
                },
                { $sort: { totalRevenue: -1 } },
                { $limit: 5 }
            ]).toArray()
        ]);

        res.json({
            success: true,
            data: {
                stats: totalStats[0] || {},
                topSuppliers,
                topCustomers,
                topCategories
            }
        });
    } catch (error) {
        console.error('Error en dashboardSummary:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar resumen del dashboard',
            error: error.message
        });
    }
};

// ────────────────────────────────────────────────────────────────────────────
// ADD TRANSACTION (create data)
// ────────────────────────────────────────────────────────────────────────────
exports.addTransaction = async (req, res) => {
    try {
        const db = getDb();
        const collection = db.collection('transactions');
        
        const { type, date, customerId, customerName, supplierId, supplierName, items } = req.body;

        // Validation
        if (!type || !['purchase', 'sale'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de transacción inválido (debe ser "purchase" o "sale")'
            });
        }

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Se requiere al menos un producto'
            });
        }

        const transaction = {
            type,
            date: date ? new Date(date) : new Date(),
            customerId: type === 'sale' ? customerId : null,
            customerName: type === 'sale' ? customerName : null,
            supplierId: type === 'purchase' ? supplierId : null,
            supplierName: type === 'purchase' ? supplierName : null,
            items: items.map(item => ({
                productId: item.productId,
                productName: item.productName,
                category: item.category,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.quantity * item.unitPrice
            }))
        };

        const result = await collection.insertOne(transaction);

        res.json({
            success: true,
            data: { _id: result.insertedId, ...transaction },
            message: 'Transacción registrada exitosamente'
        });
    } catch (error) {
        console.error('Error en addTransaction:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar transacción',
            error: error.message
        });
    }
};
