const express = require('express');
const router = express.Router();
const ExpenseController = require('../controllers/expenseController');

/**
 * Expense Routes
 * @route /api/expenses
 */

// Get all expenses
router.get('/', ExpenseController.getAllExpenses);

// Get a single expense by ID
router.get('/:id', ExpenseController.getExpenseById);

// Create a new expense
router.post('/', ExpenseController.createExpense);

// Update an expense
router.put('/:id', ExpenseController.updateExpense);

// Delete an expense
router.delete('/:id', ExpenseController.deleteExpense);

module.exports = router; 