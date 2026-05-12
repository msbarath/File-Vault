import { pool } from '../config/database.js';

export const FileModel = {
  async create(fileData) {
    const { rows } = await pool.query(
      `INSERT INTO file_metadata (id, original_name, stored_name, file_type, size, upload_time, file_path, checksum, folder_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [fileData.id, fileData.originalName, fileData.storedName, fileData.fileType, fileData.size,
       fileData.uploadTime, fileData.filePath, fileData.checksum, fileData.folderId || null, fileData.userId]
    );
    return rows[0];
  },

  async findById(id, userId) {
    const { rows } = await pool.query(
      'SELECT * FROM file_metadata WHERE id = $1 AND user_id = $2', [id, userId]
    );
    return rows[0] || null;
  },

  async findByChecksum(checksum, userId) {
    const { rows } = await pool.query(
      'SELECT * FROM file_metadata WHERE checksum = $1 AND user_id = $2', [checksum, userId]
    );
    return rows[0] || null;
  },

  async findAll(userId, page = 0, size = 10, search = '', folderId = null) {
    const offset = page * size;
    const conditions = ['f.user_id = $1'];
    const params = [userId];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`f.original_name ILIKE $${params.length}`);
    }
    if (folderId) {
      params.push(folderId);
      conditions.push(`f.folder_id = $${params.length}`);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;
    const countResult = await pool.query(`SELECT COUNT(*) AS total FROM file_metadata f ${where}`, params);
    const total = parseInt(countResult.rows[0].total);

    params.push(size, offset);
    const { rows } = await pool.query(
      `SELECT f.*, fo.name AS folder_name
       FROM file_metadata f
       LEFT JOIN folders fo ON f.folder_id = fo.id
       ${where}
       ORDER BY f.upload_time DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    return { content: rows, page, size, totalElements: total, totalPages: Math.ceil(total / size), last: (page + 1) * size >= total };
  },

  async delete(id, userId) {
    const file = await this.findById(id, userId);
    if (!file) return null;
    await pool.query('DELETE FROM file_metadata WHERE id = $1 AND user_id = $2', [id, userId]);
    return file;
  },
};

export const FolderModel = {
  async create(name, userId) {
    const { rows } = await pool.query(
      `INSERT INTO folders (name, user_id) VALUES ($1, $2)
       ON CONFLICT (name, user_id) DO UPDATE SET name = EXCLUDED.name
       RETURNING *`,
      [name, userId]
    );
    return rows[0];
  },

  async findAll(userId) {
    const { rows } = await pool.query(
      `SELECT f.*, COUNT(fm.id)::int AS file_count
       FROM folders f
       LEFT JOIN file_metadata fm ON fm.folder_id = f.id
       WHERE f.user_id = $1
       GROUP BY f.id
       ORDER BY f.name ASC`,
      [userId]
    );
    return rows;
  },

  async findById(id, userId) {
    const { rows } = await pool.query('SELECT * FROM folders WHERE id = $1 AND user_id = $2', [id, userId]);
    return rows[0] || null;
  },

  async delete(id, userId) {
    const folder = await this.findById(id, userId);
    if (!folder) return null;
    await pool.query('DELETE FROM folders WHERE id = $1 AND user_id = $2', [id, userId]);
    return folder;
  },
};
