import { ALLOWED_TYPES, MAX_FILE_SIZE } from '../config/constants.js';

export const validateFile = (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({
      status: 400,
      message: 'No files provided',
      timestamp: new Date().toISOString(),
    });
  }

  for (const file of req.files) {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      return res.status(400).json({
        status: 400,
        message: `File type not allowed: ${file.mimetype}`,
        timestamp: new Date().toISOString(),
      });
    }

    if (file.size > MAX_FILE_SIZE) {
      return res.status(400).json({
        status: 400,
        message: `File size exceeds 50MB limit: ${file.originalname}`,
        timestamp: new Date().toISOString(),
      });
    }
  }

  next();
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      status: 413,
      message: 'File size exceeds the maximum allowed limit of 50MB',
      timestamp: new Date().toISOString(),
    });
  }

  res.status(err.status || 500).json({
    status: err.status || 500,
    message: err.message || 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
  });
};
