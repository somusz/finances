const express = require('express');
const router = express.Router();
const IncomeController = require('../controllers/incomeController');

/**
 * Income Routes
 * @route /api/incomes
 */

// Get all incomes
router.get('/', IncomeController.getAllIncomes);

// Get a single income by ID
router.get('/:id', IncomeController.getIncomeById);

// Create a new income
router.post('/', IncomeController.createIncome);

// Update an income
router.put('/:id', IncomeController.updateIncome);

// Delete an income
router.delete('/:id', IncomeController.deleteIncome);

module.exports = router; 