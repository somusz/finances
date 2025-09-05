const dbprocessor = require('../dbprocessor');

/**
 * Expense Model - handles database operations for expenses
 */
const ExpenseModel = {
    /**
     * Get all expenses from the database
     * @returns {Promise<Array>} Array of expense records
     */
    getAll: async () => {
        const query = 'SELECT * FROM expenses ORDER BY date DESC';
        const res = await dbprocessor(query);
        return res;
    },

    /**
     * Get a single expense by ID
     * @param {string} id - The expense ID
     * @returns {Promise<Object>} Expense record
     */
    getById: async (id) => {
        const query = 'SELECT * FROM expenses WHERE id = ?';
        const result = await dbprocessor({
            query,
            params: [id]
        });
        return result[0];
    },

    /**
     * Create a new expense
     * @param {Object} expense - The expense data object
     * @returns {Promise<Object>} Result of the insert operation
     */
    create: async (expense) => {
        const query = `
            INSERT INTO expenses (
                id, date, info, amount, accountKey, cardnum, 
                category, subcategory, manual
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const params = [
            expense.id,
            expense.date,
            expense.info,
            expense.amount,
            expense.accountKey,
            expense.cardnum || '',
            expense.category,
            expense.subcategory,
            expense.manual
        ];
        
        return await dbprocessor({
            query,
            params
        });
    },

    /**
     * Update an existing expense
     * @param {string} id - The expense ID
     * @param {Object} expense - The expense data to update
     * @returns {Promise<Object>} Result of the update operation
     */
    update: async (id, expense) => {
        const query = `
            UPDATE expenses 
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
            expense.date,
            expense.info,
            expense.amount,
            expense.accountKey,
            expense.cardnum || '',
            expense.category,
            expense.subcategory,
            expense.manual,
            id
        ];
        
        return await dbprocessor({
            query,
            params
        });
    },

    /**
     * Delete an expense from the database
     * @param {string} id - The expense ID
     * @returns {Promise<Object>} Result of the delete operation
     */
    delete: async (id) => {
        const query = 'DELETE FROM expenses WHERE id = ?';
        return await dbprocessor({
            query,
            params: [id]
        });
    }
};

module.exports = ExpenseModel; 