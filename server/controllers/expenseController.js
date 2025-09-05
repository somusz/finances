const ExpenseService = require('../services/expenseService');

/**
 * Expense Controller - handles expense-related HTTP requests
 */
const ExpenseController = {
    /**
     * Get all expenses
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    getAllExpenses: async (req, res, next) => {
        try {
            const expenses = await ExpenseService.getAllExpenses();
            res.json(expenses);
        } catch (error) {
            next(error);
        }
    },

    /**
     * Get a single expense by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    getExpenseById: async (req, res, next) => {
        try {
            const { id } = req.params;
            const expense = await ExpenseService.getExpenseById(id);
            
            if (!expense) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Expense not found'
                });
            }
            
            res.json(expense);
        } catch (error) {
            next(error);
        }
    },

    /**
     * Create a new expense
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    createExpense: async (req, res, next) => {
        try {
            const expense = await ExpenseService.createExpense(req.body);
            
            res.status(201).json({
                status: 'success',
                data: expense
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Update an existing expense
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    updateExpense: async (req, res, next) => {
        try {
            const { id } = req.params;
            const updatedExpense = await ExpenseService.updateExpense(id, req.body);
            
            res.json({
                status: 'success',
                data: updatedExpense
            });
        } catch (error) {
            if (error.message === 'Expense not found') {
                return res.status(404).json({
                    status: 'error',
                    message: error.message
                });
            }
            next(error);
        }
    },

    /**
     * Delete an expense
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    deleteExpense: async (req, res, next) => {
        try {
            const { id } = req.params;
            const success = await ExpenseService.deleteExpense(id);
            
            if (!success) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Expense not found'
                });
            }
            
            res.json({
                status: 'success',
                message: 'Expense deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = ExpenseController; 