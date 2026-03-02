const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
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
        if (!allowedExtensions.has(ext)) {
            return cb(new Error('Solo se permiten archivos CSV, XLS o XLSX'), false);
        }
        cb(null, true);
    }
});

function normalizeUploadedFile(req, res, next) {
    if (!req.file && req.files) {
        if (Array.isArray(req.files) && req.files.length > 0) {
            req.file = req.files[0];
        } else if (req.files.file) {
            req.file = req.files.file[0];
        } else if (req.files.archivo) {
            req.file = req.files.archivo[0];
        }
    }
    next();
}

// Routes
router.get('/',                     salesController.getAllSales);
router.post('/upload',              upload.any(), normalizeUploadedFile, salesController.uploadSales);
router.post('/',                    salesController.createSale);
router.get('/customer/:customer_id', salesController.getSalesByCustomer);
router.get('/:id',                  salesController.getSaleById);
router.put('/:id',                  salesController.updateSale);
router.delete('/:id',               salesController.deleteSale);

module.exports = router;
