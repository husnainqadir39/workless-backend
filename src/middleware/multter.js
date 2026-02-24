import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';

const MIME_TYPE_MAP = {
    images: {
        'image/png': 'png',
        'image/jpg': 'jpg',
        'image/jpeg': 'jpeg',
        'image/gif': 'gif',  // Added support for GIF
        'image/webp': 'webp' // Added support for WebP
    },
    files: {
        'application/pdf': 'pdf',
        'text/plain': 'txt',
        'application/json': 'json',
        'application/msword': 'doc',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
        'application/vnd.ms-excel': 'xls',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
        'application/zip': 'zip',
        'application/x-rar-compressed': 'rar'
    },
    videos: {
        'video/mp4': 'mp4',
        'video/quicktime': 'mov',
        'video/x-msvideo': 'avi',
        'video/webm': 'webm'
    }
};

export const upload = multer({
    limits: { fileSize: 20 * 1024 * 1024 }, // 20MB file size limit
    storage: multer.diskStorage({
  
        filename: (req, file, cb) => {
            const ext = MIME_TYPE_MAP?.[file?.fieldname]?.[file?.mimetype];
            if (ext) {
                cb(null, uuidv4() + '.' + ext);
            } else {
                cb(new Error('Invalid file type!'));
            }
        },
    }),
    fileFilter: (req, file, cb) => {
        // Check if file type is valid for the field
        const isValid = !!MIME_TYPE_MAP?.[file?.fieldname]?.[file?.mimetype];

        if (isValid) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type! Supported types for ${file.fieldname} are: ${Object.keys(MIME_TYPE_MAP[file.fieldname] || {}).join(', ')}`));
        }
    },
});

