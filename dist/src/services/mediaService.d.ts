export declare const upload: any;
/**
 * Generates SHA-256 hashes for multiple evidence files.
 * Returns an array of objects containing filename and its unique hash.
 */
export declare const processMultipleEvidence: (files: Express.Multer.File[]) => Promise<{
    original_name: string;
    file_path: string;
    hash_sha256: string;
    mime_type: string;
    size_bytes: number;
}[]>;
export declare const cleanupAbandonedFiles: () => Promise<void>;
//# sourceMappingURL=mediaService.d.ts.map