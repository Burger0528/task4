const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const importController = require('../controllers/importController');

// Configure multer for uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const timestamp = Date.now();
        cb(null, `${timestamp}_${file.originalname}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedMimes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv'
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Solo se aceptan archivos XLSX, XLS o CSV'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// Import transactions from XLSX
router.post('/import-transactions', upload.single('file'), importController.importTransactionsXLSX);

// Get field mapping information
router.get('/import-fields-mapping', importController.getImportFieldsMapping);

module.exports = router;
