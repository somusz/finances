const FileModel = require('../models/fileModel');
const path = require('path');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const dataprocessor = require('../dataprocessor');

/**
 * Service layer for file upload operations
 */
const FileUploadService = {
    /**
     * Process and store an uploaded file
     * @param {Object} file - File object from multer
     * @returns {Promise<Object>} Processed file data
     */
    uploadFile: async (file) => {
        try {
            // Save the file to disk
            const savedFile = await FileModel.saveFile(file);
            
            // Save metadata (could be expanded to store in database)
            const fileMetadata = await FileModel.saveFileMetadata({
                originalName: file.originalname,
                filename: savedFile.filename,
                path: savedFile.path,
                mimetype: file.mimetype,
                size: file.size,
                uploadDate: new Date()
            });
            
            return {
                success: true,
                file: fileMetadata
            };
        } catch (error) {
            throw new Error(`Error uploading file: ${error.message}`);
        }
    },

    /**
     * Process a CSV file with financial data
     * @param {Object} file - File object from multer
     * @param {string} accountKey - Account key to associate with the data
     * @returns {Promise<Object>} Processing results
     */
    processCSVFile: async (file, accountKey) => {
        try {
            // Save the file temporarily
            const savedFile = await FileModel.saveFile(file);
            
            // Read the file content
            const fileContent = fs.readFileSync(savedFile.path, 'utf8');
            
            // Process the data using the existing dataprocessor
            const result = await dataprocessor.run({
                file: fileContent,
                accountKey: accountKey
            });
            
            // Delete the temporary file
            await FileModel.deleteFile(savedFile.filename);
            
            return {
                success: true,
                message: 'CSV file processed successfully',
                result
            };
        } catch (error) {
            throw new Error(`Error processing CSV file: ${error.message}`);
        }
    },

    /**
     * Delete a file
     * @param {string} filename - Name of the file to delete
     * @returns {Promise<Object>} Status of the operation
     */
    deleteFile: async (filename) => {
        try {
            const deleted = await FileModel.deleteFile(filename);
            
            return {
                success: deleted,
                message: deleted ? 'File deleted successfully' : 'File not found'
            };
        } catch (error) {
            throw new Error(`Error deleting file: ${error.message}`);
        }
    }
};

module.exports = FileUploadService; 