const connection = require('../config/db');
const { parseUploadedFile } = require('../utils/uploadParser');

const salesController = {
    // GET - Get all transactions
    getAllSales: (req, res) => {
        const sql = `SELECT s.*, c.customer_name, c.customer_email, sup.supplier_name, 
                            inv.product_name, inv.product_category, inv.unit_price
                     FROM sales s
                     LEFT JOIN customers c ON s.customer_id = c.id
                     LEFT JOIN suppliers sup ON s.supplier_id = sup.id
                     LEFT JOIN inventory inv ON s.inventory_id = inv.id
                     ORDER BY s.date DESC`;
        
        connection.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener transacciones', detalles: err.message});
            }
            res.json({
                total: results.length,
                sales: results
            });
        });
    },

    // GET - Get a transaction by ID
    getSaleById: (req, res) => {
        const {id} = req.params;
        const sql = `SELECT s.*, c.customer_name, c.customer_email, sup.supplier_name, 
                            inv.product_name, inv.product_category
                     FROM sales s
                     LEFT JOIN customers c ON s.customer_id = c.id
                     LEFT JOIN suppliers sup ON s.supplier_id = sup.id
                     LEFT JOIN inventory inv ON s.inventory_id = inv.id
                     WHERE s.id = ?`;
        
        connection.query(sql, [id], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener transacción', detalles: err.message});
            }
            if (results.length === 0) {
                return res.status(404).json({error: 'Transacción no encontrada'});
            }
            res.json(results[0]);
        });
    },

    // GET - Get transactions by customer
    getSalesByCustomer: (req, res) => {
        const {customer_id} = req.params;
        const sql = `SELECT s.*, c.customer_name, sup.supplier_name, inv.product_name
                     FROM sales s
                     LEFT JOIN customers c ON s.customer_id = c.id
                     LEFT JOIN suppliers sup ON s.supplier_id = sup.id
                     LEFT JOIN inventory inv ON s.inventory_id = inv.id
                     WHERE s.customer_id = ?
                     ORDER BY s.date DESC`;
        
        connection.query(sql, [customer_id], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener transacciones', detalles: err.message});
            }
            res.json({
                total: results.length,
                customer_id: customer_id,
                sales: results
            });
        });
    },

    // POST - Create a single transaction
    createSale: (req, res) => {
        const {transaction_id, customer_id, date, supplier_id, inventory_id, unit_price} = req.body;

        if (!transaction_id || !customer_id || !date || !supplier_id || !inventory_id) {
            return res.status(400).json({error: 'Campos requeridos: transaction_id, customer_id, date, supplier_id, inventory_id'});
        }

        const sql = `INSERT INTO sales (transaction_id, customer_id, date, supplier_id, inventory_id, unit_price) VALUES(?,?,?,?,?,?)`;

        connection.query(sql, [transaction_id, customer_id, date, supplier_id, inventory_id, unit_price || 0], (err, result) =>{
            if (err) {
                return res.status(500).json({error: 'Error al crear transacción', detalles: err.message});
            }

            res.status(201).json({
                mensaje: 'Transacción creada exitosamente',
                id: result.insertId,
                transaction_id: transaction_id
            })
        });
    },

    // POST - Import transactions from CSV/XLS/XLSX
    uploadSales: (req, res) => {
        if (!req.file) {
            return res.status(400).json({error: 'No se proporcionó archivo'});
        }

        const resultados = [];
        const customerMap = {};
        const supplierMap = {};
        const inventoryMap = {};
        let errores = [];

        // First load customer, supplier, and inventory maps
        connection.query('SELECT id, customer_email FROM customers', (err, customers) => {
            if (err) {
                return res.status(500).json({error: 'Error al cargar clientes', detalles: err.message});
            }

            customers.forEach(c => {
                customerMap[c.customer_email] = c.id;
            });

            connection.query('SELECT id, supplier_email FROM suppliers', (err, suppliers) => {
                if (err) {
                    return res.status(500).json({error: 'Error al cargar proveedores', detalles: err.message});
                }

                suppliers.forEach(s => {
                    supplierMap[s.supplier_email] = s.id;
                });

                connection.query('SELECT id, sku_product FROM inventory', (err, inventory) => {
                    if (err) {
                        return res.status(500).json({error: 'Error al cargar inventario', detalles: err.message});
                    }

                    inventory.forEach(i => {
                        if (i.sku_product) inventoryMap[i.sku_product] = i.id;
                        if (i.product_sku) inventoryMap[i.product_sku] = i.id;
                    });

                    parseUploadedFile(req.file)
                        .then((rows) => {
                            resultados.push(...rows);
                            console.log(`Parsed sales file: ${resultados.length} rows`);
                            if (resultados.length > 0) {
                                console.log('Primera fila de ventas:', resultados[0]);
                            }
                            console.log('Mapas cargados:', {
                                clientes: Object.keys(customerMap).length,
                                proveedores: Object.keys(supplierMap).length,
                                inventario: Object.keys(inventoryMap).length
                            });

                            if (resultados.length === 0) {
                                return res.status(400).json({error: 'El archivo está vacío'});
                            }

                            let procesados = 0;
                            let insertosExitosos = 0;

                            resultados.forEach((sale, index) => {
                                const transaction_id = String(sale.transaction_id);
                                // Convert Excel date to JavaScript date
                                let date;
                                if (typeof sale.date === 'number') {
                                    // Excel serial date: days since 1899-12-30
                                    date = new Date((sale.date - 25569) * 86400 * 1000);
                                } else {
                                    date = new Date(sale.date);
                                }
                                const customer_id = customerMap[sale.customer_email];
                                const supplier_id = supplierMap[sale.supplier_email];
                                const inventory_id = inventoryMap[sale.product_sku || sale.sku_product];

                                console.log(`Procesando venta fila ${index + 1}:`, {
                                    transaction_id,
                                    date: date.toISOString(),
                                    customer_email: sale.customer_email,
                                    customer_id,
                                    supplier_email: sale.supplier_email,
                                    supplier_id,
                                    product_sku: sale.product_sku,
                                    inventory_id
                                });

                                if (!transaction_id || !customer_id || !supplier_id || !inventory_id || isNaN(date.getTime())) {
                                    errores.push(`Fila ${index + 2}: No se encontraron correspondencias para customer_email (${sale.customer_email}), supplier_email (${sale.supplier_email}), o product_sku (${sale.product_sku}), o fecha inválida`);
                                    procesados++;
                                    if (procesados === resultados.length) {
                                        sendResponse(res, resultados.length, insertosExitosos, errores);
                                    }
                                    return;
                                }

                                const sql = `INSERT INTO sales (transaction_id, customer_id, date, supplier_id, inventory_id) VALUES (?, ?, ?, ?, ?)`;

                                connection.query(sql, [transaction_id, customer_id, date, supplier_id, inventory_id], (err) => {
                                    procesados++;
                                    if (err) {
                                        console.error(`Error inserting sale at row ${index + 2}:`, err.message);
                                        errores.push(`Fila ${index + 2}: ${err.message}`);
                                    } else {
                                        console.log(`Inserted sale: transaction_id ${transaction_id}`);
                                        insertosExitosos++;
                                    }

                                    if (procesados === resultados.length) {
                                        sendResponse(res, resultados.length, insertosExitosos, errores);
                                    }
                                });
                            });
                        })
                        .catch((err) => {
                            return res.status(400).json({ error: 'Error al leer el archivo', detalles: err.message });
                        });
                });
            });
        });
    },

    // PUT - Update a transaction
    updateSale: (req, res) => {
        const {id} = req.params;
        const {transaction_id, customer_id, date, supplier_id, inventory_id, unit_price} = req.body;

        if (!transaction_id || !customer_id || !date || !supplier_id || !inventory_id) {
            return res.status(400).json({error: 'Campos requeridos: transaction_id, customer_id, date, supplier_id, inventory_id'});
        }

        const sql = `UPDATE sales SET transaction_id = ?, customer_id = ?, date = ?, supplier_id = ?, inventory_id = ?, unit_price = ? WHERE id = ?`;

        connection.query(sql, [transaction_id, customer_id, date, supplier_id, inventory_id, unit_price || 0, id], (err, result) => {
            if (err) {
                return res.status(500).json({error: 'Error al actualizar transacción', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Transacción no encontrada'});
            }
            res.json({
                mensaje: 'Transacción actualizada exitosamente',
                id: id
            });
        });
    },

    // DELETE - Delete a transaction
    deleteSale: (req, res) => {
        const {id} = req.params;
        const sql = `DELETE FROM sales WHERE id = ?`;

        connection.query(sql, [id], (err, result) => {
            if (err) {
                return res.status(500).json({error: 'Error al eliminar transacción', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Transacción no encontrada'});
            }
            res.json({mensaje: 'Transacción eliminada exitosamente'});
        });
    }
};

// Helper function to send upload response
function sendResponse(res, total, exitosos, errores) {
    res.status(exitosos > 0 ? 201 : 400).json({
        total: total,
        exitosos: exitosos,
        errores: errores.length,
        detalles: errores
    });
}

module.exports = salesController;
