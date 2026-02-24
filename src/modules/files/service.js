import { FileModel } from "./model.js";
import { apiError } from "../../utils/index.js";

export const createFile = async (data, next) => {
    try {
        return await FileModel.create(data);
    } catch (error) {
        console.error('Error createFile project:', error);
        throw next(apiError.internal(error, 'createFile'));
    }
}

export const getFileById = async (fileId, next) => {
    try {
        return await FileModel.findById(fileId);
    } catch (error) {
        console.error('Error getFileById:', error);
        throw next(apiError.internal(error, 'getFileById'));
    }
}

export const getFilesByIds = async (fileIds, next) => {
    try {
        return await FileModel.find({ _id: { $in: fileIds } });
    } catch (error) {
        console.error('Error getFilesByIds:', error);
        throw next(apiError.internal(error, 'getFilesByIds'));
    }
}

export const getFilesByUserId = async (userId, next) => {
    try {
        return await FileModel.find({ userId });
    } catch (error) {
        console.error('Error getFilesByUserId:', error);
        throw next(apiError.internal(error, 'getFilesByUserId'));
    }
}

export const deleteFileById = async (fileId, next) => {
    try {
        return await FileModel.findByIdAndDelete(fileId);
    } catch (error) {
        console.error('Error deleteFileById:', error);
        throw next(apiError.internal(error, 'deleteFileById'));
    }
}