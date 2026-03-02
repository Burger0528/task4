const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const multer = require('multer');
const path = require('path');

// Multer configuration
const storage = multer.diskStorage({
    destination: function(req, file, cb){
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb){
        cb(null, Date.now() + '_' + file.originalname)
    }
});

const allowedExtensions = new Set(['.csv', '.xls', '.xlsx']);
const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase();
        console.log('Archivo recibido:', file.originalname, 'Extensión:', ext);
        if (!allowedExtensions.has(ext)) {
            console.error('Extensión no permitida:', ext);
            return cb(new Error('Solo se permiten archivos CSV, XLS o XLSX'), false);
        }
        cb(null, true);
    }
});

function normalizeUploadedFile(req, res, next) {
    console.log('req.file:', req.file);
    console.log('req.files:', req.files);
    if (!req.file && req.files) {
        if (Array.isArray(req.files) && req.files.length > 0) {
            req.file = req.files[0];
        } else if (req.files.file) {
            req.file = req.files.file[0];
        } else if (req.files.archivo) {
            req.file = req.files.archivo[0];
        }
    }
    console.log('Archivo normalizado:', req.file ? req.file.originalname : 'NO HAY ARCHIVO');
    next();
}

// Routes
router.get('/',          inventoryController.getAllProducts);
router.post('/upload',   upload.any(), normalizeUploadedFile, inventoryController.uploadProducts);
router.post('/',         inventoryController.createProduct);
router.get('/category/:category', inventoryController.getProductsByCategory);
router.get('/:id',       inventoryController.getProductById);
router.put('/:id',       inventoryController.updateProduct);
router.delete('/:id',    inventoryController.deleteProduct);

module.exports = router;
