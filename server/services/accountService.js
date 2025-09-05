const AccountModel = require('../models/accountModel');
const crypto = require('crypto');

/**
 * Service layer for account-related operations
 */
const AccountService = {
    /**
     * Get all accounts
     * @returns {Promise<Array>} Array of account records
     */
    getAllAccounts: async () => {
        const res = await AccountModel.getAll();
        return res;
    },

    /**
     * Get account by ID
     * @param {string} id - The account ID
     * @returns {Promise<Object>} Account record
     */
    getAccountById: async (id) => {
        return await AccountModel.getById(id);
    },

    /**
     * Create a new account
     * @param {Object} accountData - Account data from request
     * @returns {Promise<Object>} Created account
     */
    createAccount: async (accountData) => {
        // Generate an ID if one wasn't provided
        if (!accountData.id) {
            accountData.id = generateId(accountData);
        }

        // Set default values for required fields
        const account = {
            ...accountData,
            currentBalance: parseFloat(accountData.currentBalance) || 0.00,
            dateOpened: accountData.dateOpened || new Date().toISOString().slice(0, 10)
        };

        await AccountModel.create(account);
        return account;
    },

    /**
     * Update an existing account
     * @param {string} id - The account ID
     * @param {Object} accountData - Updated account data
     * @returns {Promise<Object>} Updated account
     */
    updateAccount: async (id, accountData) => {
        // Get existing account to merge with updates
        const existingAccount = await AccountModel.getById(id);
        
        if (!existingAccount) {
            throw new Error('Account not found');
        }

        // Merge existing data with updates
        const updatedAccount = {
            ...existingAccount,
            ...accountData,
            currentBalance: parseFloat(accountData.currentBalance) || existingAccount.currentBalance
        };

        await AccountModel.update(id, updatedAccount);
        return updatedAccount;
    },

    /**
     * Delete an account
     * @param {string} id - The account ID
     * @returns {Promise<boolean>} Success status
     */
    deleteAccount: async (id) => {
        const result = await AccountModel.delete(id);
        return result.affectedRows > 0;
    },

    /**
     * Create a new account balance for an account
     * @param {string} accountId - The account ID
     * @param {Object} balanceData - The balance data (date, balance)
     * @returns {Promise<Object>} Result of the insert operation
     */
    createAccountBalance: async (accountId, balanceData) => {
        return await AccountModel.createAccountBalance(accountId, balanceData);
    },

    /**
     * Update an existing account balance
     * @param {string} accountId - The account ID
     * @param {string} balanceId - The balance record ID
     * @param {Object} balanceData - The balance data (date, balance)
     * @returns {Promise<Object>} Result of the update operation
     */
    updateAccountBalance: async (accountId, balanceId, balanceData) => {
        return await AccountModel.updateAccountBalance(accountId, balanceId, balanceData);
    }
};

/**
 * Generate an ID for a new account
 * @param {Object} account - The account data
 * @returns {string} A unique ID
 */
function generateId(account) {
    return crypto.createHash("shake256", { outputLength: 8 })
        .update(JSON.stringify(account) + Date.now())
        .digest("hex");
}

module.exports = AccountService; 