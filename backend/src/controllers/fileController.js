import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { unlink, readFile } from 'fs/promises';
import { FileModel, FolderModel } from '../models/FileModel.js';
import { notifyUser } from './sseController.js';

// ── Files ────────────────────────────────────────────────────────────────────

export const uploadFiles = async (req, res) => {
  try {
    const folderId = req.body.folderId || null;
    const userId = req.user.id;
    const uploadedFiles = [];

    for (const file of req.files) {
      const buffer = await readFile(file.path);
      const checksum = createHash('sha256').update(buffer).digest('hex');

      const fileData = {
        id: uuidv4(),
        originalName: file.originalname,
        storedName: file.filename,
        fileType: file.mimetype,
        size: file.size,
        uploadTime: new Date().toISOString(),
        filePath: file.path,
        checksum,
        folderId,
        userId,
      };

      const saved = await FileModel.create(fileData);
      const mapped = mapFile(saved);
      uploadedFiles.push(mapped);
      notifyUser(userId, 'file:added', mapped);
    }

    res.status(201).json(uploadedFiles);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ status: 500, message: 'Failed to upload files', timestamp: new Date().toISOString() });
  }
};

export const listFiles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const search = req.query.search || '';
    const folderId = req.query.folderId || null;

    const result = await FileModel.findAll(req.user.id, page, size, search, folderId);
    res.json({ content: result.content.map(mapFile), page: result.page, size: result.size, totalElements: result.totalElements, totalPages: result.totalPages, last: result.last });
  } catch (error) {
    console.error('List error:', error);
    res.status(500).json({ status: 500, message: 'Failed to list files', timestamp: new Date().toISOString() });
  }
};

export const downloadFile = async (req, res) => {
  try {
    const file = await FileModel.findById(req.params.id, req.user.id);
    if (!file) return res.status(404).json({ status: 404, message: `File not found with id: ${req.params.id}`, timestamp: new Date().toISOString() });
    res.download(file.file_path, file.original_name);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ status: 500, message: 'Failed to download file', timestamp: new Date().toISOString() });
  }
};

export const deleteFile = async (req, res) => {
  try {
    const file = await FileModel.delete(req.params.id, req.user.id);
    if (!file) return res.status(404).json({ status: 404, message: `File not found with id: ${req.params.id}`, timestamp: new Date().toISOString() });
    try { await unlink(file.file_path); } catch (err) { console.error('Disk delete failed:', err); }
    notifyUser(req.user.id, 'file:deleted', { id: req.params.id });
    res.status(204).send();
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ status: 500, message: 'Failed to delete file', timestamp: new Date().toISOString() });
  }
};

// ── Folders ──────────────────────────────────────────────────────────────────

export const createFolder = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ status: 400, message: 'Folder name is required', timestamp: new Date().toISOString() });
    const folder = await FolderModel.create(name.trim(), req.user.id);
    notifyUser(req.user.id, 'folder:added', folder);
    res.status(201).json(folder);
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ status: 500, message: 'Failed to create folder', timestamp: new Date().toISOString() });
  }
};

export const listFolders = async (req, res) => {
  try {
    const folders = await FolderModel.findAll(req.user.id);
    res.json(folders);
  } catch (error) {
    console.error('List folders error:', error);
    res.status(500).json({ status: 500, message: 'Failed to list folders', timestamp: new Date().toISOString() });
  }
};

export const deleteFolder = async (req, res) => {
  try {
    const folder = await FolderModel.delete(req.params.id, req.user.id);
    if (!folder) return res.status(404).json({ status: 404, message: `Folder not found with id: ${req.params.id}`, timestamp: new Date().toISOString() });
    notifyUser(req.user.id, 'folder:deleted', { id: req.params.id });
    res.status(204).send();
  } catch (error) {
    console.error('Delete folder error:', error);
    res.status(500).json({ status: 500, message: 'Failed to delete folder', timestamp: new Date().toISOString() });
  }
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function mapFile(f) {
  return {
    id: f.id,
    originalName: f.original_name,
    fileType: f.file_type,
    size: f.size,
    uploadTime: f.upload_time,
    downloadUrl: `/api/files/${f.id}/download`,
    folderId: f.folder_id || null,
    folderName: f.folder_name || null,
  };
}
