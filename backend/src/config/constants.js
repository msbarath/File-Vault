// All file types accepted — no MIME whitelist
export const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024; // 5GB
export const UPLOAD_DIR = './uploads';
export const PORT = process.env.PORT || 8080;

// Dangerous executable extensions blocked for security
export const BLOCKED_EXTENSIONS = new Set([
  '.exe', '.bat', '.cmd', '.com', '.scr', '.pif', '.vbs', '.vbe',
  '.jse', '.wsf', '.wsh', '.ps1', '.ps2', '.msi', '.msp',
  '.hta', '.cpl', '.dll', '.sys', '.drv',
]);
