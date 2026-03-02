const connection = require('../config/db');
const { parseUploadedFile } = require('../utils/uploadParser');

const customerController = {
    // GET - Get all customers
    getAllCustomers: (req, res) => {
        const sql = `SELECT * FROM customers`;
        
        connection.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener clientes', detalles: err.message});
            }
            res.json({
                total: results.length,
                customers: results
            });
        });
    },

    // GET - Get a customer by ID
    getCustomerById: (req, res) => {
        const {id} = req.params;
        const sql = `SELECT * FROM customers WHERE id = ?`;
        
        connection.query(sql, [id], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener cliente', detalles: err.message});
            }
            if (results.length === 0) {
                return res.status(404).json({error: 'Cliente no encontrado'});
            }
            res.json(results[0]);
        });
    },

    // POST - Insert a single customer
    createCustomer: (req, res) => {
        const {customer_name, customer_email, customer_phone, customer_address} = req.body;

        if (!customer_name || !customer_email) {
            return res.status(400).json({error: 'El nombre y email del cliente son requeridos'});
        }

        const sql = `INSERT INTO customers (customer_name, customer_email, customer_phone, customer_address) VALUES(?,?,?,?)`;

        connection.query(sql, [customer_name, customer_email, customer_phone, customer_address], (err, result) =>{
            if (err) {
                return res.status(500).json({error: 'Error al insertar el cliente', detalles: err.message});
            }

            res.status(201).json({
                mensaje: 'Cliente creado exitosamente',
                id: result.insertId,
                customer: {customer_name, customer_email, customer_phone, customer_address}
            })
        });
    },

    // POST - Import customers from CSV/XLS/XLSX
    uploadCustomers: async (req, res) => {
        if (!req.file) {
            return res.status(400).json({error: 'No se proporcionó archivo'});
        }

        let resultados = [];
        let errores = [];

        try {
            resultados = await parseUploadedFile(req.file);
        } catch (err) {
            return res.status(400).json({ error: 'Error al leer el archivo', detalles: err.message });
        }

        if (resultados.length === 0) {
            return res.status(400).json({error: 'El archivo está vacío'});
        }

        let procesados = 0;
        let insertosExitosos = 0;

        resultados.forEach((customer, index) => {
            const customer_name = customer.customer_name;
            const customer_email = customer.customer_email;
            const customer_phone = customer.customer_phone;
            const customer_address = customer.customer_address;

            if (!customer_name || !customer_email) {
                errores.push(`Fila ${index + 2}: Faltan campos requeridos (customer_name, customer_email)`);
                procesados++;
                if (procesados === resultados.length) {
                    sendResponse(res, resultados.length, insertosExitosos, errores);
                }
                return;
            }

            const sql = `INSERT INTO customers (customer_name, customer_email, customer_phone, customer_address) VALUES (?, ?, ?, ?)`;

            connection.query(sql, [customer_name, customer_email, customer_phone, customer_address], (err) => {
                procesados++;
                if (err) {
                    errores.push(`Fila ${index + 2}: ${err.message}`);
                } else {
                    insertosExitosos++;
                }

                if (procesados === resultados.length) {
                    sendResponse(res, resultados.length, insertosExitosos, errores);
                }
            });
        });
    },

    // PUT - Update a customer
    updateCustomer: (req, res) => {
        const {id} = req.params;
        const {customer_name, customer_email, customer_phone, customer_address} = req.body;

        if (!customer_name || !customer_email) {
            return res.status(400).json({error: 'El nombre y email del cliente son requeridos'});
        }

        const sql = `UPDATE customers SET customer_name = ?, customer_email = ?, customer_phone = ?, customer_address = ? WHERE id = ?`;

        connection.query(sql, [customer_name, customer_email, customer_phone, customer_address, id], (err, result) => {
            if (err) {
                return res.status(500).json({error: 'Error al actualizar cliente', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Cliente no encontrado'});
            }
            res.json({
                mensaje: 'Cliente actualizado exitosamente',
                id: id
            });
        });
    },

    // DELETE - Delete a customer
    deleteCustomer: (req, res) => {
        const {id} = req.params;
        const sql = `DELETE FROM customers WHERE id = ?`;

        connection.query(sql, [id], (err, result) => {
            if (err) {
                if (err.errno === 1451) {
                    return res.status(409).json({error: 'No se puede eliminar: el cliente tiene transacciones asociadas'});
                }
                return res.status(500).json({error: 'Error al eliminar cliente', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Cliente no encontrado'});
            }
            res.json({mensaje: 'Cliente eliminado exitosamente'});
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

module.exports = customerController;
