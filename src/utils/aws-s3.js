import AWS from 'aws-sdk';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import fsSync from 'fs';
import { config } from '../config/index.js';
import { v4 as uuidv4 } from 'uuid';
import { sendS3Progress } from './socket.io.js';


dotenv.config();

AWS.config.update({
    accessKeyId: config.aws.accessKeyId,
    secretAccessKey: config.aws.secretAccessKey,
    region: config.aws.region,
});

const s3 = new AWS.S3();

export const uploadFilesToS3 = async (files, dynamicPath, noUniqueId = false) => {
    try {
        if (files && !files.buffer && !Array.isArray(files) && files.path) {
            const file = files;
            const fileContent = await fs.readFile(file.path);
            const fileKey = noUniqueId ? `${dynamicPath}` : `${dynamicPath}/${uuidv4()}`;
            const fileSize = fsSync.statSync(file.path).size;

            const params = {
                Bucket: config.aws.bucketName,
                Key: fileKey,
                Body: fileContent,
                ContentType: file.mimetype
            };

            let data = await s3.upload(params)
                .on('httpUploadProgress', (progress) => {
                    const progressPercentage = Math.floor((progress.loaded / fileSize) * 100);
                    sendS3Progress({ progress: progressPercentage, path: file?.originalname })
                })
                .promise();

            await fs.unlink(file.path);
            data.bytes = file.size;
            data.filename = file.originalname;

            return [data]; // Return as array for consistent interface
        }
        if (!files || Object.keys(files).length === 0) {
            throw new Error('No files provided');
        }

        const allFiles = Object.keys(files).reduce((acc, key) => {
            return [...acc, ...files[key]];
        }, []);

        const uploadedFiles = await Promise.all(
            allFiles.map(async (file) => {
                const fileContent = await fs.readFile(file.path);
                const fileKey = noUniqueId ? `${dynamicPath}` : `${dynamicPath}/${uuidv4()}`;
                const fileSize = fsSync.statSync(file.path).size;
                const params = {
                    Bucket: config.aws.bucketName,
                    Key: fileKey,
                    Body: fileContent,
                    ContentType: file.mimetype
                };

                let data = await s3.upload(params)
                    .on('httpUploadProgress', (progress) => {
                        const progressPercentage = Math.floor((progress.loaded / fileSize) * 100);
                        sendS3Progress({ progress: progressPercentage, path: file?.originalname })
                    })
                    .promise();

                await fs.unlink(file?.path);
                data.bytes = file?.size
                data.filename = file?.originalname

                return data;
            })
        );

        return uploadedFiles;
    } catch (error) {
        throw new Error(`Error uploading files to S3: ${error.message}`);
    }
};

export const deleteFileFromS3 = async (fileUrl) => {
    const fileKey = decodeURIComponent(fileUrl.replace('https://worklessai.s3.ap-southeast-2.amazonaws.com/', ''));
    const params = {
        Bucket: config.aws.bucketName,
        Key: fileKey,
    };

    try {
        const data = await s3.deleteObject(params).promise();
        console.log('File deleted successfully:', data);
        return { success: true, image: fileKey };
    } catch (error) {
        console.error('Error deleting file:', error);
        return { success: false, message: 'Error deleting file', error };
    }
};

export const downloadFileFromS3 = async (fileUrl) => {
    const fileKey = decodeURIComponent(fileUrl.replace('https://worklessai.s3.ap-southeast-2.amazonaws.com/', ''));
    const params = {
        Bucket: config.aws.bucketName,
        Key: fileKey,
    };

    try {
        const data = await s3.getObject(params).promise();
        return data;
    } catch (error) {
        console.error('Error downloading file:', error);
        throw error;
    }
}




export default s3;
