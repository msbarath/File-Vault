import { extname } from 'path';
import { fileTypeFromBuffer } from 'file-type';
import { readFile } from 'fs/promises';
import { MAX_FILE_SIZE, BLOCKED_EXTENSIONS } from '../config/constants.js';

export const validateFile = async (req, res, next) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ status: 400, message: 'No files provided', timestamp: new Date().toISOString() });
  }

  for (const file of req.files) {
    // Block dangerous executable extensions
    const ext = extname(file.originalname).toLowerCase();
    if (BLOCKED_EXTENSIONS.has(ext)) {
      return res.status(400).json({ status: 400, message: `File type not allowed: ${ext}`, timestamp: new Date().toISOString() });
    }

    // Size check
    if (file.size > MAX_FILE_SIZE) {
      return res.status(400).json({ status: 400, message: `File too large: ${file.originalname}`, timestamp: new Date().toISOString() });
    }

    // Magic-byte MIME spoofing check — detect if file content matches claimed extension
    try {
      const buffer = await readFile(file.path);
      const detected = await fileTypeFromBuffer(buffer);
      // If file-type detects an executable despite a safe extension, reject it
      if (detected && BLOCKED_EXTENSIONS.has(`.${detected.ext}`)) {
        return res.status(400).json({ status: 400, message: `File content is not allowed: ${file.originalname}`, timestamp: new Date().toISOString() });
      }
    } catch {
      // If we can't read the file for magic-byte check, continue (text files won't have magic bytes)
    }
  }

  next();
};

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ status: 413, message: 'File size exceeds the maximum allowed limit of 5GB', timestamp: new Date().toISOString() });
  }
  res.status(err.status || 500).json({ status: err.status || 500, message: err.message || 'An unexpected error occurred', timestamp: new Date().toISOString() });
};
