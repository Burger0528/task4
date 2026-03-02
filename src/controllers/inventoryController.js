const connection = require('../config/db');
const { parseUploadedFile } = require('../utils/uploadParser');

const inventoryController = {
    // GET - Get all products
    getAllProducts: (req, res) => {
        const sql = `SELECT * FROM inventory`;
        
        connection.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener productos', detalles: err.message});
            }
            res.json({
                total: results.length,
                products: results
            });
        });
    },

    // GET - Get a product by ID
    getProductById: (req, res) => {
        const {id} = req.params;
        const sql = `SELECT * FROM inventory WHERE id = ?`;
        
        connection.query(sql, [id], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener producto', detalles: err.message});
            }
            if (results.length === 0) {
                return res.status(404).json({error: 'Producto no encontrado'});
            }
            res.json(results[0]);
        });
    },

    // GET - Get products by category
    getProductsByCategory: (req, res) => {
        const {category} = req.params;
        const sql = `SELECT * FROM inventory WHERE product_category = ?`;
        
        connection.query(sql, [category], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener productos', detalles: err.message});
            }
            res.json({
                total: results.length,
                category: category,
                products: results
            });
        });
    },

    // POST - Insert a single product
    createProduct: (req, res) => {
        const {product_category, product_name, unit_price, quantity, sku_product} = req.body;

        if (!product_category || !product_name || unit_price === undefined || quantity === undefined) {
            return res.status(400).json({error: 'Campos requeridos: product_category, product_name, unit_price, quantity'});
        }

        const total_line_value = unit_price * quantity;
        const sql = `INSERT INTO inventory (product_category, product_name, unit_price, quantity, sku_product, total_line_value) VALUES(?,?,?,?,?,?)`;

        connection.query(sql, [product_category, product_name, unit_price, quantity, sku_product, total_line_value], (err, result) =>{
            if (err) {
                return res.status(500).json({error: 'Error al insertar el producto', detalles: err.message});
            }

            res.status(201).json({
                mensaje: 'Producto creado exitosamente',
                id: result.insertId,
                product: {product_category, product_name, unit_price, quantity, sku_product, total_line_value}
            })
        });
    },

    // POST - Import products from CSV/XLS/XLSX
    uploadProducts: async (req, res) => {
        if (!req.file) {
            return res.status(400).json({error: 'No se proporcionó archivo'});
        }

        let resultados = [];
        let errores = [];

        try {
            resultados = await parseUploadedFile(req.file);
            console.log(`Parsed file: ${resultados.length} rows found`);
            if (resultados.length > 0) {
                console.log('Primera fila de ejemplo:', resultados[0]);
            }
        } catch (err) {
            console.error('File parsing error:', err.message);
            return res.status(400).json({ error: 'Error al leer el archivo', detalles: err.message });
        }

        if (resultados.length === 0) {
            return res.status(400).json({error: 'El archivo está vacío'});
        }

        let procesados = 0;
        let insertosExitosos = 0;

        resultados.forEach((product, index) => {
            const product_category = product.product_category;
            const product_name = product.product_name;
            const unit_price = parseFloat(product.unit_price);
            const quantity = parseFloat(product.quantity);
            const sku_product = product.product_sku || product.sku_product;
            const total_line_value = parseFloat(product.total_line_value) || (unit_price * quantity);

            console.log(`Procesando fila ${index + 1}:`, { product_category, product_name, unit_price, quantity, sku_product, total_line_value });

            if (!product_category || !product_name || isNaN(unit_price) || isNaN(quantity)) {
                errores.push(`Fila ${index + 2}: Faltan campos requeridos (product_category, product_name, unit_price, quantity)`);
                procesados++;
                if (procesados === resultados.length) {
                    sendResponse(res, resultados.length, insertosExitosos, errores);
                }
                return;
            }

            const sql = `INSERT INTO inventory (product_category, product_name, unit_price, quantity, sku_product, total_line_value) VALUES (?, ?, ?, ?, ?, ?)`;

            connection.query(sql, [product_category, product_name, unit_price, quantity, sku_product, total_line_value], (err) => {
                procesados++;
                if (err) {
                    console.error(`Error inserting product at row ${index + 2}:`, err.message);
                    errores.push(`Fila ${index + 2}: ${err.message}`);
                } else {
                    console.log(`Inserted product: ${product_name}`);
                    insertosExitosos++;
                }

                if (procesados === resultados.length) {
                    sendResponse(res, resultados.length, insertosExitosos, errores);
                }
            });
        });
    },

    // PUT - Update a product
    updateProduct: (req, res) => {
        const {id} = req.params;
        const {product_category, product_name, unit_price, quantity, sku_product} = req.body;

        if (!product_category || !product_name || unit_price === undefined || quantity === undefined) {
            return res.status(400).json({error: 'Campos requeridos: product_category, product_name, unit_price, quantity'});
        }

        const total_line_value = unit_price * quantity;
        const sql = `UPDATE inventory SET product_category = ?, product_name = ?, unit_price = ?, quantity = ?, sku_product = ?, total_line_value = ? WHERE id = ?`;

        connection.query(sql, [product_category, product_name, unit_price, quantity, sku_product, total_line_value, id], (err, result) => {
            if (err) {
                return res.status(500).json({error: 'Error al actualizar producto', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Producto no encontrado'});
            }
            res.json({
                mensaje: 'Producto actualizado exitosamente',
                id: id
            });
        });
    },

    // DELETE - Delete a product
    deleteProduct: (req, res) => {
        const {id} = req.params;
        const sql = `DELETE FROM inventory WHERE id = ?`;

        connection.query(sql, [id], (err, result) => {
            if (err) {
                if (err.errno === 1451) {
                    return res.status(409).json({error: 'No se puede eliminar: el producto tiene transacciones asociadas'});
                }
                return res.status(500).json({error: 'Error al eliminar producto', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Producto no encontrado'});
            }
            res.json({mensaje: 'Producto eliminado exitosamente'});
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

module.exports = inventoryController;
