const crypto = require('crypto');

/**
 * Utility functions for data processing
 */
const dataUtils = {
    /**
     * Generate a unique ID for an item
     * @param {Object} item - The data item
     * @returns {string} A unique ID
     */
    generateId: (item) => {
        return crypto.createHash("shake256", { outputLength: 8 })
            .update(JSON.stringify(item) + Date.now())
            .digest("hex");
    },

    /**
     * Format a number as currency
     * @param {number} amount - The amount to format
     * @param {string} currency - The currency code (default: EUR)
     * @returns {string} Formatted currency string
     */
    formatCurrency: (amount, currency = 'EUR') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },

    /**
     * Format a date into a standardized string
     * @param {string|Date} date - The date to format
     * @param {string} format - The format to use (default: ISO)
     * @returns {string} Formatted date string
     */
    formatDate: (date, format = 'ISO') => {
        const d = date instanceof Date ? date : new Date(date);
        
        if (format === 'ISO') {
            return d.toISOString().split('T')[0];
        } else if (format === 'localized') {
            return d.toLocaleDateString();
        }
        
        return d.toISOString();
    },

    /**
     * Validate if a string is a valid date
     * @param {string} dateString - The date string to validate
     * @returns {boolean} True if valid date
     */
    isValidDate: (dateString) => {
        const d = new Date(dateString);
        return d instanceof Date && !isNaN(d);
    }
};

module.exports = dataUtils; 