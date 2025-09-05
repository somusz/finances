const dbprocessor = require('../dbprocessor');

/**
 * Income Model - handles database operations for incomes
 */
const IncomeModel = {
    /**
     * Get all incomes from the database
     * @returns {Promise<Array>} Array of income records
     */
    getAll: async () => {
        const query = 'SELECT * FROM incomes ORDER BY date DESC';
        return await dbprocessor(query);
    },

    /**
     * Get a single income by ID
     * @param {string} id - The income ID
     * @returns {Promise<Object>} Income record
     */
    getById: async (id) => {
        const query = 'SELECT * FROM incomes WHERE id = ?';
        const result = await dbprocessor({
            query,
            params: [id]
        });
        return result[0];
    },

    /**
     * Create a new income
     * @param {Object} income - The income data object
     * @returns {Promise<Object>} Result of the insert operation
     */
    create: async (income) => {
        const query = `
            INSERT INTO incomes (
                id, date, info, amount, accountKey, cardnum, 
                category, subcategory, manual
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const params = [
            income.id,
            income.date,
            income.info,
            income.amount,
            income.accountKey,
            income.cardnum || '',
            income.category,
            income.subcategory,
            income.manual
        ];
        
        return await dbprocessor({
            query,
            params
        });
    },

    /**
     * Update an existing income
     * @param {string} id - The income ID
     * @param {Object} income - The income data to update
     * @returns {Promise<Object>} Result of the update operation
     */
    update: async (id, income) => {
        const query = `
            UPDATE incomes 
            SET 
                date = ?,
                info = ?,
                amount = ?,
                accountKey = ?,
                cardnum = ?,
                category = ?,
                subcategory = ?,
                manual = ?
            WHERE id = ?
        `;
        
        const params = [
            income.date,
            income.info,
            income.amount,
            income.accountKey,
            income.cardnum || '',
            income.category,
            income.subcategory,
            income.manual,
            id
        ];
        
        return await dbprocessor({
            query,
            params
        });
    },

    /**
     * Delete an income from the database
     * @param {string} id - The income ID
     * @returns {Promise<Object>} Result of the delete operation
     */
    delete: async (id) => {
        const query = 'DELETE FROM incomes WHERE id = ?';
        return await dbprocessor({
            query,
            params: [id]
        });
    }
};

module.exports = IncomeModel; 