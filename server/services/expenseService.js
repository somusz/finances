const ExpenseModel = require('../models/expenseModel');
const crypto = require('crypto');

/**
 * Service layer for expense-related operations
 */
const ExpenseService = {
    /**
     * Get all expenses
     * @returns {Promise<Array>} Array of expense records
     */
    getAllExpenses: async () => {
        const res = await ExpenseModel.getAll();
        return res;
    },

    /**
     * Get expense by ID
     * @param {string} id - The expense ID
     * @returns {Promise<Object>} Expense record
     */
    getExpenseById: async (id) => {
        return await ExpenseModel.getById(id);
    },

    /**
     * Create a new expense
     * @param {Object} expenseData - Expense data from request
     * @returns {Promise<Object>} Created expense
     */
    createExpense: async (expenseData) => {
        // Generate an ID if one wasn't provided
        if (!expenseData.id) {
            expenseData.id = generateId(expenseData);
        }

        // Set default values for required fields
        const expense = {
            ...expenseData,
            amount: parseFloat(expenseData.amount) || 0,
            manual: expenseData.manual !== undefined ? expenseData.manual : true
        };

        await ExpenseModel.create(expense);
        return expense;
    },

    /**
     * Update an existing expense
     * @param {string} id - The expense ID
     * @param {Object} expenseData - Updated expense data
     * @returns {Promise<Object>} Updated expense
     */
    updateExpense: async (id, expenseData) => {
        // Get existing expense to merge with updates
        const existingExpense = await ExpenseModel.getById(id);
        
        if (!existingExpense) {
            throw new Error('Expense not found');
        }

        // Merge existing data with updates
        const updatedExpense = {
            ...existingExpense,
            ...expenseData,
            amount: parseFloat(expenseData.amount) || existingExpense.amount
        };

        await ExpenseModel.update(id, updatedExpense);
        return updatedExpense;
    },

    /**
     * Delete an expense
     * @param {string} id - The expense ID
     * @returns {Promise<boolean>} Success status
     */
    deleteExpense: async (id) => {
        const result = await ExpenseModel.delete(id);
        return result.affectedRows > 0;
    }
};

/**
 * Generate an ID for a new expense
 * @param {Object} expense - The expense data
 * @returns {string} A unique ID
 */
function generateId(expense) {
    return crypto.createHash("shake256", { outputLength: 8 })
        .update(JSON.stringify(expense) + Date.now())
        .digest("hex");
}

module.exports = ExpenseService; 