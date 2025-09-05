const express = require('express');
const router = express.Router();
const AccountController = require('../controllers/accountController');

/**
 * Expense Routes
 * @route /api/accounts
 */

// Get all accounts
router.get('/', AccountController.getAllAccounts);

// Get a single account by ID
router.get('/:id', AccountController.getAccountById);

// Create a new account
router.post('/', AccountController.createAccount);

// Update an account
router.put('/:id', AccountController.updateAccount);

// Delete an account
router.delete('/:id', AccountController.deleteAccount);

// Create a new account balance for an account
router.post('/:accountid/accountbalance', AccountController.createAccountBalance);

// Update an existing account balance
router.put('/:accountid/accountbalance/:id', AccountController.updateAccountBalance);

module.exports = router; 