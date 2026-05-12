import express from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { extname } from 'path';
import { UPLOAD_DIR } from '../config/constants.js';
import { validateFile } from '../middleware/validation.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { sseHandler } from '../controllers/sseController.js';
import {
  uploadFiles, listFiles, downloadFile, deleteFile,
  createFolder, listFolders, deleteFolder,
} from '../controllers/fileController.js';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${uuidv4()}${extname(file.originalname)}`),
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 * 1024 } }); // 5GB

router.use(authenticate);

router.get('/events', sseHandler);

router.post('/upload', upload.array('files'), validateFile, uploadFiles);
router.get('/', listFiles);
router.get('/:id/download', downloadFile);
router.delete('/:id', deleteFile);

router.post('/folders', createFolder);
router.get('/folders', listFolders);
router.delete('/folders/:id', deleteFolder);

export default router;
