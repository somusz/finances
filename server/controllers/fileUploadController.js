const FileUploadService = require('../services/fileUploadService');

/**
 * File Upload Controller - handles file upload HTTP requests
 */
const FileUploadController = {
    /**
     * Upload a general file
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    uploadFile: async (req, res, next) => {
        try {
            // Check if a file was provided
            if (!req.file) {
                return res.status(400).json({
                    status: 'error',
                    message: 'No file uploaded'
                });
            }
            
            const result = await FileUploadService.uploadFile(req.file);
            
            res.status(201).json({
                status: 'success',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Process a CSV file with financial data
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    processCSVFile: async (req, res, next) => {
        try {
            // Check if a file was provided
            if (!req.file) {
                return res.status(400).json({
                    status: 'error',
                    message: 'No CSV file uploaded'
                });
            }
            
            // Check if accountKey was provided
            if (!req.body.account) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Account key is required'
                });
            }
            
            const result = await FileUploadService.processCSVFile(req.file, req.body.account);
            
            res.json({
                status: 'success',
                data: result
            });
        } catch (error) {
            next(error);
        }
    },

    /**
     * Delete a file
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     * @param {Function} next - Express next middleware function
     */
    deleteFile: async (req, res, next) => {
        try {
            const { filename } = req.params;
            
            if (!filename) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Filename is required'
                });
            }
            
            const result = await FileUploadService.deleteFile(filename);
            
            if (!result.success) {
                return res.status(404).json({
                    status: 'error',
                    message: result.message
                });
            }
            
            res.json({
                status: 'success',
                message: result.message
            });
        } catch (error) {
            next(error);
        }
    }
};

module.exports = FileUploadController; 