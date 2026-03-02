const express = require('express');
const router = express.Router();
const biController = require('../controllers/biController');

// Supplier analysis
router.get('/suppliers-analysis', biController.supplierAnalysis);

// Customer behavior (history)
router.get('/customer-behavior/:customerId', biController.customerBehavior);

// Star products
router.get('/star-products', biController.starProducts);

// Dashboard summary
router.get('/dashboard-summary', biController.dashboardSummary);

// Create a new transaction
router.post('/transaction', biController.addTransaction);

module.exports = router;
