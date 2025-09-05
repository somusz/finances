const multer = require('multer');
const path = require('path');

// Configure multer storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '..', 'uploads'));
    },
    filename: (req, file, cb) => {
        // Generate a unique filename with timestamp and original extension
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
        const ext = path.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    }
});

// Configure file filter for CSV files
const csvFilter = (req, file, cb) => {
    if (file.mimetype === 'text/csv' || 
        file.originalname.endsWith('.csv')) {
        cb(null, true);
    } else {
        cb(new Error('Only CSV files are allowed'), false);
    }
};

// Create different upload instances for various use cases
const uploadMiddleware = {
    // For general file uploads
    uploadFile: multer({
        storage: storage,
        limits: {
            fileSize: 10 * 1024 * 1024, // 10MB limit
        }
    }).single('file'),

    // Specifically for CSV uploads
    uploadCSV: multer({
        storage: storage,
        fileFilter: csvFilter,
        limits: {
            fileSize: 5 * 1024 * 1024, // 5MB limit for CSVs
        }
    }).single('file'),

    // For multiple file uploads
    uploadMultiple: multer({
        storage: storage,
        limits: {
            fileSize: 10 * 1024 * 1024, // 10MB per file
            files: 5 // Maximum 5 files at once
        }
    }).array('files', 5),

    // Error handler middleware
    handleMulterError: (err, req, res, next) => {
        if (err instanceof multer.MulterError) {
            // A Multer error occurred when uploading
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({
                    status: 'error',
                    message: 'File too large'
                });
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(413).json({
                    status: 'error',
                    message: 'Too many files'
                });
            }
            return res.status(400).json({
                status: 'error',
                message: `Upload error: ${err.message}`
            });
        } else if (err) {
            // A custom error from the file filter
            return res.status(400).json({
                status: 'error',
                message: err.message
            });
        }
        // If no error, continue
        next();
    }
};

module.exports = uploadMiddleware; 