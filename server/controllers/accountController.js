const AccountService = require('../services/accountService');

const AccountController = {
    getAllAccounts: async (req, res, next) => {
        try {
            const accounts = await AccountService.getAllAccounts();
            res.status(200).json(accounts);
        } catch (error) {
            next(error);
        }
    },
    getAccountById: async (req, res, next) => {
        try {
            const account = await AccountService.getAccountById(req.params.id);
            if (!account) {
                return res.status(404).json({ error: 'Account not found' });
            }
            res.status(200).json(account);
        } catch (error) {
            next(error);
        }
    },
    createAccount: async (req, res, next) => {
        try {
            const account = await AccountService.createAccount(req.body);
            res.status(201).json(account);
        } catch (error) {
            next(error);
        }
    },
    updateAccount: async (req, res, next) => {
        try {
            const updated = await AccountService.updateAccount(req.params.id, req.body);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    },
    deleteAccount: async (req, res, next) => {
        try {
            const success = await AccountService.deleteAccount(req.params.id);
            if (!success) {
                return res.status(404).json({ error: 'Account not found' });
            }
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    },
    /**
     * Create a new account balance for an account
     */
    createAccountBalance: async (req, res, next) => {
        try {
            const { accountid } = req.params;
            const balanceData = req.body;
            const result = await AccountService.createAccountBalance(accountid, balanceData);
            // Convert any BigInt values in result to string or number
            const safeResult = convertBigInt(result);
            res.status(201).json(safeResult);
        } catch (error) {
            next(error);
        }
    },
    /**
     * Update an existing account balance
     */
    updateAccountBalance: async (req, res, next) => {
        try {
            const { accountid, id } = req.params;
            const balanceData = req.body;
            const result = await AccountService.updateAccountBalance(accountid, id, balanceData);
            // Convert any BigInt values in result to string or number
            const safeResult = convertBigInt(result);
            res.status(200).json(safeResult);
        } catch (error) {
            next(error);
        }
    },
};

// Helper function to convert BigInt values in an object
function convertBigInt(obj) {
    if (typeof obj === 'bigint') return obj.toString();
    if (Array.isArray(obj)) return obj.map(convertBigInt);
    if (obj && typeof obj === 'object') {
        return Object.fromEntries(
            Object.entries(obj).map(([k, v]) => [k, convertBigInt(v)])
        );
    }
    return obj;
}

module.exports = AccountController; 