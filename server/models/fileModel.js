const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * File Model - handles file storage and retrieval
 */
const FileModel = {
    /**
     * Save uploaded file metadata to the database
     * This is a placeholder - in a real implementation, you would store file metadata in a database
     * @param {Object} fileData - The file metadata
     * @returns {Promise<Object>} Result of the operation
     */
    saveFileMetadata: async (fileData) => {
        // In a real implementation, this would save to a database
        // For now, we'll just return the file data
        return fileData;
    },

    /**
     * Generate a unique filename for an uploaded file
     * @param {string} originalFilename - The original filename
     * @returns {string} A unique filename
     */
    generateUniqueFilename: (originalFilename) => {
        const timestamp = Date.now();
        const hash = crypto.createHash('md5').update(originalFilename + timestamp).digest('hex');
        const ext = path.extname(originalFilename);
        return `${hash}${ext}`;
    },

    /**
     * Save a file to the filesystem
     * @param {Object} file - The file object from multer
     * @param {string} directory - The directory to save the file in
     * @returns {Promise<Object>} Information about the saved file
     */
    saveFile: async (file, directory = 'uploads') => {
        const uploadsDir = path.join(__dirname, '..', directory);
        
        // Ensure directory exists
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }
        
        const uniqueFilename = FileModel.generateUniqueFilename(file.originalname);
        const filePath = path.join(uploadsDir, uniqueFilename);
        
        return new Promise((resolve, reject) => {
            // If file was already saved by multer, just rename it
            if (file.path) {
                fs.rename(file.path, filePath, (err) => {
                    if (err) return reject(err);
                    resolve({
                        originalName: file.originalname,
                        filename: uniqueFilename,
                        path: filePath,
                        mimetype: file.mimetype,
                        size: file.size
                    });
                });
            } 
            // Otherwise, we need to save the file from the buffer
            else if (file.buffer) {
                fs.writeFile(filePath, file.buffer, (err) => {
                    if (err) return reject(err);
                    resolve({
                        originalName: file.originalname,
                        filename: uniqueFilename,
                        path: filePath,
                        mimetype: file.mimetype,
                        size: file.size
                    });
                });
            }
            else {
                reject(new Error('No file data to save'));
            }
        });
    },

    /**
     * Delete a file from the filesystem
     * @param {string} filename - The filename to delete
     * @param {string} directory - The directory the file is in
     * @returns {Promise<boolean>} Whether the file was deleted
     */
    deleteFile: async (filename, directory = 'uploads') => {
        const filePath = path.join(__dirname, '..', directory, filename);
        
        return new Promise((resolve, reject) => {
            fs.unlink(filePath, (err) => {
                if (err) {
                    // If the file doesn't exist, consider it already deleted
                    if (err.code === 'ENOENT') {
                        return resolve(false);
                    }
                    return reject(err);
                }
                resolve(true);
            });
        });
    }
};

module.exports = FileModel; 