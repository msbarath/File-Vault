import { pool } from '../config/database.js';

export const FileModel = {
  async create(fileData) {
    const { rows } = await pool.query(
      `INSERT INTO file_metadata (id, original_name, stored_name, file_type, size, upload_time, file_path, checksum, folder_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        fileData.id,
        fileData.originalName,
        fileData.storedName,
        fileData.fileType,
        fileData.size,
        fileData.uploadTime,
        fileData.filePath,
        fileData.checksum,
        fileData.folderId || null,
      ]
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM file_metadata WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async findByChecksum(checksum) {
    const { rows } = await pool.query('SELECT * FROM file_metadata WHERE checksum = $1', [checksum]);
    return rows[0] || null;
  },

  async findAll(page = 0, size = 10, search = '', folderId = null) {
    const offset = page * size;
    const conditions = [];
    const params = [];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`original_name ILIKE $${params.length}`);
    }
    if (folderId) {
      params.push(folderId);
      conditions.push(`folder_id = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) AS total FROM file_metadata ${where}`,
      params
    );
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

    return {
      content: rows,
      page,
      size,
      totalElements: total,
      totalPages: Math.ceil(total / size),
      last: (page + 1) * size >= total,
    };
  },

  async delete(id) {
    const file = await this.findById(id);
    if (!file) return null;
    await pool.query('DELETE FROM file_metadata WHERE id = $1', [id]);
    return file;
  },
};

export const FolderModel = {
  async create(name) {
    const { rows } = await pool.query(
      `INSERT INTO folders (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING *`,
      [name]
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await pool.query(
      `SELECT f.*, COUNT(fm.id)::int AS file_count
       FROM folders f
       LEFT JOIN file_metadata fm ON fm.folder_id = f.id
       GROUP BY f.id
       ORDER BY f.name ASC`
    );
    return rows;
  },

  async findById(id) {
    const { rows } = await pool.query('SELECT * FROM folders WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async delete(id) {
    const folder = await this.findById(id);
    if (!folder) return null;
    await pool.query('DELETE FROM folders WHERE id = $1', [id]);
    return folder;
  },
};
