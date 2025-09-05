const express = require('express');
const router = express.Router();
const FileUploadController = require('../controllers/fileUploadController');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

/**
 * File Upload Routes
 * @route /api/process
 */

// Process a CSV file with financial data
router.post(
    '/',
    uploadMiddleware.uploadCSV,
    uploadMiddleware.handleMulterError,
    FileUploadController.processCSVFile
);

module.exports = router; 