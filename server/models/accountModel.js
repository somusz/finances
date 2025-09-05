const dbprocessor = require('../dbprocessor');

/**
 * Account Model - handles database operations for accounts
 */
const AccountModel = {
    /**
     * Get all accounts from the database, joined with accountBalances
     * @returns {Promise<Array>} Array of account records with balances
     */
    getAll: async () => {
        const query = `
            SELECT a.*, ab.id AS balanceId, ab.recorddate AS recorddate, ab.balance, ab.year, ab.month
            FROM accounts a
            LEFT JOIN accountBalances ab ON a.id = ab.accountId
            ORDER BY a.dateOpened DESC, ab.recorddate DESC
        `;
        const res = await dbprocessor(query);
        // Group balances by account
        const accountsMap = {};
        for (const row of res) {
            const accId = row.id;
            if (!accountsMap[accId]) {
                accountsMap[accId] = {
                    ...row,
                    owner: row.owner ? row.owner.split(',') : [],
                    balances: []
                };
                delete accountsMap[accId].balanceId;
                delete accountsMap[accId].recorddate;
                delete accountsMap[accId].balance;
                delete accountsMap[accId].year;
                delete accountsMap[accId].month;
            }
            if (row.balanceId) {
                accountsMap[accId].balances.push({
                    id: row.balanceId,
                    recorddate: row.recorddate,
                    balance: row.balance !== null ? Number(row.balance) : null,
                    year: row.year,
                    month: row.month
                });
            }
        }
        return Object.values(accountsMap);
    },

    /**
     * Get a single account by ID, joined with accountBalances
     * @param {string} id - The account ID
     * @returns {Promise<Object>} Account record with balances
     */
    getById: async (id) => {
        const query = `
            SELECT a.*, ab.id AS balanceId, ab.recorddate AS recorddate, ab.balance, ab.year, ab.month
            FROM accounts a
            LEFT JOIN accountBalances ab ON a.id = ab.accountId
            WHERE a.id = ?
            ORDER BY ab.recorddate DESC
        `;
        const res = await dbprocessor({ query, params: [id] });
        if (!res.length) return undefined;
        const acc = {
            ...res[0],
            owner: res[0].owner ? res[0].owner.split(',') : [],
            balances: []
        };
        delete acc.balanceId;
        delete acc.recorddate;
        delete acc.balance;
        for (const row of res) {
            if (row.balanceId) {
                acc.balances.push({
                    id: row.balanceId,
                    recorddate: row.recorddate,
                    balance: row.balance !== null ? Number(row.balance) : null,
                    year: row.year,
                    month: row.month
                });
            }
        }
        return acc;
    },

    /**
     * Create a new account and an initial accountBalance
     * @param {Object} account - The account data object
     * @returns {Promise<Object>} Result of the insert operation
     */
    create: async (account) => {
        const query = `
            INSERT INTO accounts (
                id, name, owner, currentBalance, type, dateOpened, year, month
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        // Convert owner array to comma-separated string
        const ownerStr = Array.isArray(account.owner) ? account.owner.join(',') : account.owner;
        const params = [
            account.id,
            account.name,
            ownerStr,
            account.currentBalance,
            account.type,
            account.dateOpened,
            account.year,
            account.month
        ];
        // Insert account
        await dbprocessor({ query, params });
        // Insert initial accountBalance
        const balanceQuery = `
            INSERT INTO accountBalances (accountId, recorddate, balance)
            VALUES (?, ?, ?)
        `;
        await dbprocessor({
            query: balanceQuery,
            params: [account.id, account.dateOpened, 0.00]
        });
        return account;
    },

    /**
     * Update an existing account
     * @param {string} id - The account ID
     * @param {Object} account - The account data to update
     * @returns {Promise<Object>} Result of the update operation
     */
    update: async (id, account) => {
        const query = `
            UPDATE accounts 
            SET 
                name = ?,
                owner = ?,
                currentBalance = ?,
                type = ?,
                dateOpened = ?,
                year = ?,
                month = ?
            WHERE id = ?
        `;
        // Convert owner array to comma-separated string
        const ownerStr = Array.isArray(account.owner) ? account.owner.join(',') : account.owner;
        const params = [
            account.name,
            ownerStr,
            account.currentBalance,
            account.type,
            account.dateOpened,
            account.year,
            account.month,
            id
        ];
        return await dbprocessor({
            query,
            params
        });
    },

    /**
     * Delete an account from the database
     * @param {string} id - The account ID
     * @returns {Promise<Object>} Result of the delete operation
     */
    delete: async (id) => {
        const query = 'DELETE FROM accounts WHERE id = ?';
        return await dbprocessor({
            query,
            params: [id]
        });
    },

    /**
     * Create a new account balance for an account
     * @param {string} accountId - The account ID
     * @param {Object} balanceData - The balance data (recorddate, balance)
     * @returns {Promise<Object>} Result of the insert operation
     */
    createAccountBalance: async (accountId, balanceData) => {
        const query = `
            INSERT INTO accountBalances (accountId, recorddate, balance, year, month)
            VALUES (?, ?, ?, ?, ?)
        `;
        const params = [accountId, balanceData.recorddate, balanceData.balance, balanceData.year, balanceData.month];
        return await dbprocessor({ query, params });
    },

    /**
     * Update an existing account balance
     * @param {string} accountId - The account ID
     * @param {string} balanceId - The balance record ID
     * @param {Object} balanceData - The balance data (recorddate, balance)
     * @returns {Promise<Object>} Result of the update operation
     */
    updateAccountBalance: async (accountId, balanceId, balanceData) => {
        const query = `
            UPDATE accountBalances
            SET recorddate = ?, balance = ?, year = ?, month = ?
            WHERE id = ? AND accountId = ?
        `;
        const params = [balanceData.recorddate, balanceData.balance, balanceData.year, balanceData.month, balanceId, accountId];
        return await dbprocessor({ query, params });
    }
};

module.exports = AccountModel; 