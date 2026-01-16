import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

const multerInstance = (multer as any).default || multer;

// Storage configuration (Temporary for preview or directly to final if confirmed)
// For Phase 2, we upload to a temp folder, then move/process on final submission.
// However, to keep it simple, we upload directly and only commit DB record on submit.

const storage = multerInstance.diskStorage({
    destination: (req: any, file: any, cb: any) => {
        const uploadPath = path.join(process.cwd(), 'src/uploads');
        // Ensure dir exists
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req: any, file: any, cb: any) => {
        // Unique filename
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter (Optional: restrict types)
const fileFilter = (req: any, file: any, cb: any) => {
    // Allow images, videos, pdfs, audio
    if (file.mimetype.match(/image\/|video\/|audio\/|application\/pdf/)) {
        cb(null, true);
    } else {
        cb(new Error('Unsupported file type'), false);
    }
};

export const upload = multerInstance({
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: fileFilter
});

/**
 * Generates SHA-256 hashes for multiple evidence files.
 * Returns an array of objects containing filename and its unique hash.
 */
export const processMultipleEvidence = async (files: Express.Multer.File[]) => {
    const evidenceManifest = [];

    for (const file of files) {
        const hash = crypto.createHash('sha256');
        const stream = fs.createReadStream(file.path);

        const fileHash = await new Promise<string>((resolve, reject) => {
            stream.on('data', (data) => hash.update(data));
            stream.on('end', () => resolve(hash.digest('hex')));
            stream.on('error', (err) => reject(err));
        });

        evidenceManifest.push({
            original_name: file.originalname,
            file_path: `uploads/${path.basename(file.path)}`,
            hash_sha256: fileHash, // Matching DB column name if possible or map later
            mime_type: file.mimetype,
            size_bytes: file.size
        });
    }
    return evidenceManifest;
};

// Cleanup service for abandoned files (Stub)
export const cleanupAbandonedFiles = async () => {
    // Logic: Find files in 'uploads' older than X hours without a DB record.
    console.log("[Cleanup] Running daily cleanup for abandoned files...");
};
