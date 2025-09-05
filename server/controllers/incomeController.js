const IncomeService = require('../services/incomeService');

/**
 * Income Controller - handles income-related HTTP requests
 */
const IncomeController = {
    /**
     * Get all incomes
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    getAllIncomes: async (req, res, next) => {
        try {
            const incomes = await IncomeService.getAllIncomes();
            res.json(incomes);
        } catch (error) {
            next(error);
        }
    },

    /**
     * Get a single income by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    getIncomeById: async (req, res, next) => {
        try {
            const { id } = req.params;
            const income = await IncomeService.getIncomeById(id);
            
            if (!income) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Income not found'
                });
            }
            
            res.json(income);
        } catch (error) {
            next(error);
        }
    },

    /**
     * Create a new income
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    createIncome: async (req, res, next) => {
        try {
            const income = await IncomeService.createIncome(req.body);
            
            res.status(201).json({
                status: 'success',
                data: income
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Update an existing income
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    updateIncome: async (req, res, next) => {
        try {
            const { id } = req.params;
            const updatedIncome = await IncomeService.updateIncome(id, req.body);
            
            res.json({
                status: 'success',
                data: updatedIncome
            });
        } catch (error) {
            if (error.message === 'Income not found') {
                return res.status(404).json({
                    status: 'error',
                    message: error.message
                });
            }
            next(error);
        }
    },

    /**
     * Delete an income
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    deleteIncome: async (req, res, next) => {
        try {
            const { id } = req.params;
            const success = await IncomeService.deleteIncome(id);
            
            if (!success) {
                return res.status(404).json({
                    status: 'error',
                    message: 'Income not found'
                });
            }
            
            res.json({
                status: 'success',
                message: 'Income deleted successfully'
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = IncomeController; 