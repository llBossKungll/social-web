import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Root upload directory
const uploadDir = path.join(__dirname, '../../uploads');
const profileDir = path.join(uploadDir, 'profileImage');
const postDir = path.join(uploadDir, 'postImage');

// Ensure all directories exist
[uploadDir, profileDir, postDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Profile Storage Configuration
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, profileDir);
    },
    filename: (req: any, file, cb) => {
        const userId = req.user?.userId || 'unknown';
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `avatar-${userId}-${uniqueSuffix}${ext}`);
    }
});

// Post Storage Configuration (Ready for future use)
const postStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, postDir);
    },
    filename: (req: any, file, cb) => {
        const userId = req.user?.userId || 'unknown';
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, `post-${userId}-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req: any, file: any, cb: any) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Only images are allowed!'), false);
    }
};

const limits = {
    fileSize: 5 * 1024 * 1024 // Increased to 5MB
};

export const uploadProfile = multer({
    storage: profileStorage,
    fileFilter: fileFilter,
    limits: limits
});

export const uploadPost = multer({
    storage: postStorage,
    fileFilter: fileFilter,
    limits: limits
});

// Keep generic upload for legacy or general use if needed, pointing to root
export const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => cb(null, uploadDir),
        filename: (req: any, file, cb) => cb(null, `gen-${Date.now()}${path.extname(file.originalname)}`)
    }),
    fileFilter: fileFilter,
    limits: limits
});
