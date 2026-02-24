import mongoose from 'mongoose';


const FileSchema = new mongoose.Schema({
    object: {
        type: String,
        required: true
    },
    bytes: {
        type: Number,
        required: true
    },
    filename: {
        type: String,
        required: true
    },
    path: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

}, { timestamps: true });


export const FileModel = mongoose.model('File', FileSchema);

