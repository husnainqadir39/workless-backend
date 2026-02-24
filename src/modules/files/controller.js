import { createFile, getFileById, getFilesByIds, getFilesByUserId, deleteFileById } from './service.js';
import { uploadFilesToS3, deleteFileFromS3, downloadFileFromS3 } from '../../utils/aws-s3.js';
import { apiError } from '../../utils/index.js';


export const uploadFilesHandler = async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return next(apiError.badRequest('No files provided', 'uploadFiles'));
        }

        const s3Path = `public/users/${req.userId}/files`;
        const s3Results = await uploadFilesToS3(req.files, s3Path);

        const filePromises = s3Results.map(async (result) => {
            if (result.error) {
                return { error: result.error };
            }

            const fileData = {
                object: result.Key,
                bytes: result.bytes || 0,
                filename: result.filename,
                path: result.Location,
                userId: req.userId
            };

            return await createFile(fileData, next);
        });

        const files = await Promise.all(filePromises);

        return res.status(201).json({
            isSuccess: true,
            message: 'Files uploaded successfully',
            data: files
        });
    } catch (error) {
        console.error('Error uploading files:', error);
        return next(apiError.internal(error, 'uploadFiles'));
    }
};

/**
 * Upload files to S3
 */
export const uploadFiles = async (req, res) => {
    try {
        // Pass the entire req.files object to the S3 utility
        const uploadedFiles = await uploadFilesToS3(req.files);

        // Rest of your controller code to handle the response
        // ...

        return res.status(200).json({
            success: true,
            message: 'Files uploaded successfully',
            data: uploadedFiles
        });
    } catch (error) {
        console.error('Error uploading file:', error);
        return res.status(500).json({
            success: false,
            message: `Error uploading file: ${error.message}`
        });
    }
};

/**
 * Get file by ID
 */
export const getFileHandler = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const file = await getFileById(fileId, next);

        if (!file) {
            return next(apiError.notFound('File not found', 'getFile'));
        }

        if (file.userId.toString() !== req.userId.toString()) {
            return next(apiError.forbidden('Unauthorized access to file', 'getFile'));
        }

        return res.status(200).json({
            isSuccess: true,
            message: 'File retrieved successfully',
            data: file
        });
    } catch (error) {
        console.error('Error getting file:', error);
        return next(apiError.internal(error, 'getFile'));
    }
};

/**
 * Get all files for a user
 */
export const getUserFilesHandler = async (req, res, next) => {
    try {
        const files = await getFilesByUserId(req.userId, next);

        return res.status(200).json({
            isSuccess: true,
            message: 'Files retrieved successfully',
            data: files
        });
    } catch (error) {
        console.error('Error getting user files:', error);
        return next(apiError.internal(error, 'getUserFiles'));
    }
};

/**
 * Delete file by ID
 */
export const deleteFileHandler = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const file = await getFileById(fileId, next);

        if (!file) {
            return next(apiError.notFound('File not found', 'deleteFile'));
        }

        // Check if user has access to this file
        if (file.userId.toString() !== req.userId.toString()) {
            return next(apiError.forbidden('Unauthorized access to file', 'deleteFile'));
        }

        // Delete from S3
        await deleteFileFromS3(file.path);

        // Delete from database
        await deleteFileById(fileId, next);

        return res.status(200).json({
            isSuccess: true,
            message: 'File deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting file:', error);
        return next(apiError.internal(error, 'deleteFile'));
    }
};

export const downloadFileHandler = async (req, res, next) => {
    try {
        const { fileId } = req.params;
        const file = await getFileById(fileId, next);

        if (!file) {
            return next(apiError.notFound('File not found', 'downloadFile'));
        }

        // Check if user has access to this file
        if (file.userId.toString() !== req.userId.toString()) {
            return next(apiError.forbidden('Unauthorized access to file', 'downloadFile'));
        }

        const fileData = await downloadFileFromS3(file.path);

        res.setHeader('Content-Disposition', `attachment; filename=${file.filename}`);
        res.setHeader('Content-Type', `${fileData.ContentType}`);

        return res.send(fileData.Body);
    } catch (error) {
        console.error('Error downloading file:', error);
        return next(apiError.internal(error, 'downloadFile'));
    }
}


export default {
    uploadFiles: uploadFilesHandler,
    getFile: getFileHandler,
    getUserFiles: getUserFilesHandler,
    deleteFile: deleteFileHandler,
    downloadFile: downloadFileHandler
};
