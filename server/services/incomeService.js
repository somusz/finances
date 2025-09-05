const IncomeModel = require('../models/incomeModel');
const crypto = require('crypto');

/**
 * Service layer for income-related operations
 */
const IncomeService = {
    /**
     * Get all incomes
     * @returns {Promise<Array>} Array of income records
     */
    getAllIncomes: async () => {
        return await IncomeModel.getAll();
    },

    /**
     * Get income by ID
     * @param {string} id - The income ID
     * @returns {Promise<Object>} Income record
     */
    getIncomeById: async (id) => {
        return await IncomeModel.getById(id);
    },

    /**
     * Create a new income
     * @param {Object} incomeData - Income data from request
     * @returns {Promise<Object>} Created income
     */
    createIncome: async (incomeData) => {
        // Generate an ID if one wasn't provided
        if (!incomeData.id) {
            incomeData.id = generateId(incomeData);
        }

        // Set default values for required fields
        const income = {
            ...incomeData,
            amount: parseFloat(incomeData.amount) || 0,
            manual: incomeData.manual !== undefined ? incomeData.manual : true
        };

        await IncomeModel.create(income);
        return income;
    },

    /**
     * Update an existing income
     * @param {string} id - The income ID
     * @param {Object} incomeData - Updated income data
     * @returns {Promise<Object>} Updated income
     */
    updateIncome: async (id, incomeData) => {
        // Get existing income to merge with updates
        const existingIncome = await IncomeModel.getById(id);
        
        if (!existingIncome) {
            throw new Error('Income not found');
        }

        // Merge existing data with updates
        const updatedIncome = {
            ...existingIncome,
            ...incomeData,
            amount: parseFloat(incomeData.amount) || existingIncome.amount
        };

        await IncomeModel.update(id, updatedIncome);
        return updatedIncome;
    },

    /**
     * Delete an income
     * @param {string} id - The income ID
     * @returns {Promise<boolean>} Success status
     */
    deleteIncome: async (id) => {
        const result = await IncomeModel.delete(id);
        return result.affectedRows > 0;
    }
};

/**
 * Generate an ID for a new income
 * @param {Object} income - The income data
 * @returns {string} A unique ID
 */
function generateId(income) {
    return crypto.createHash("shake256", { outputLength: 8 })
        .update(JSON.stringify(income) + Date.now())
        .digest("hex");
}

module.exports = IncomeService; 