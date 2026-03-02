const connection = require('../config/db');
const { parseUploadedFile } = require('../utils/uploadParser');

const supplierController = {
    // GET - Get all suppliers
    getAllSuppliers: (req, res) => {
        const sql = `SELECT * FROM suppliers`;
        
        connection.query(sql, (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener proveedores', detalles: err.message});
            }
            res.json({
                total: results.length,
                suppliers: results
            });
        });
    },

    // GET - Get a supplier by ID
    getSupplierById: (req, res) => {
        const {id} = req.params;
        const sql = `SELECT * FROM suppliers WHERE id = ?`;
        
        connection.query(sql, [id], (err, results) => {
            if (err) {
                return res.status(500).json({error: 'Error al obtener proveedor', detalles: err.message});
            }
            if (results.length === 0) {
                return res.status(404).json({error: 'Proveedor no encontrado'});
            }
            res.json(results[0]);
        });
    },

    // POST - Insert a single supplier
    createSupplier: (req, res) => {
        const {supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address} = req.body;

        if (!supplier_name) {
            return res.status(400).json({error: 'El nombre del proveedor es requerido'});
        }

        const sql = `INSERT INTO suppliers (supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address) VALUES(?,?,?,?,?)`;

        connection.query(sql, [supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address], (err, result) =>{
            if (err) {
                return res.status(500).json({error: 'Error al insertar el proveedor', detalles: err.message});
            }

            res.status(201).json({
                mensaje: 'Proveedor creado exitosamente',
                id: result.insertId,
                supplier: {supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address}
            })
        });
    },

    // POST - Import suppliers from CSV/XLS/XLSX
    uploadSuppliers: async (req, res) => {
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

        resultados.forEach((supplier, index) => {
            const supplier_name = supplier.supplier_name;
            const supplier_email = supplier.supplier_email;

            if (!supplier_name) {
                errores.push(`Fila ${index + 2}: Falta el nombre del proveedor (supplier_name)`);
                procesados++;
                if (procesados === resultados.length) {
                    sendResponse(res, resultados.length, insertosExitosos, errores);
                }
                return;
            }

            const sql = `INSERT INTO suppliers (supplier_name, supplier_email) VALUES (?, ?)`;

            connection.query(sql, [supplier_name, supplier_email], (err) => {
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

    // PUT - Update a supplier
    updateSupplier: (req, res) => {
        const {id} = req.params;
        const {supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address} = req.body;

        if (!supplier_name) {
            return res.status(400).json({error: 'El nombre del proveedor es requerido'});
        }

        const sql = `UPDATE suppliers SET supplier_name = ?, supplier_contact = ?, supplier_email = ?, supplier_phone = ?, supplier_address = ? WHERE id = ?`;

        connection.query(sql, [supplier_name, supplier_contact, supplier_email, supplier_phone, supplier_address, id], (err, result) => {
            if (err) {
                return res.status(500).json({error: 'Error al actualizar proveedor', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Proveedor no encontrado'});
            }
            res.json({
                mensaje: 'Proveedor actualizado exitosamente',
                id: id
            });
        });
    },

    // DELETE - Delete a supplier
    deleteSupplier: (req, res) => {
        const {id} = req.params;
        const sql = `DELETE FROM suppliers WHERE id = ?`;

        connection.query(sql, [id], (err, result) => {
            if (err) {
                if (err.errno === 1451) {
                    return res.status(409).json({error: 'No se puede eliminar: el proveedor tiene transacciones asociadas'});
                }
                return res.status(500).json({error: 'Error al eliminar proveedor', detalles: err.message});
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({error: 'Proveedor no encontrado'});
            }
            res.json({mensaje: 'Proveedor eliminado exitosamente'});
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

module.exports = supplierController;
