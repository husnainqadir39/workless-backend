import mongoose from 'mongoose';


const ActivityNotifcations = new mongoose.Schema({

    type:{
        type: String,
        required: true
    },
    read:{
        type: Boolean,
        default: false
    },
    projectId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
    },
    message:{
        type: String,
        required: true
    },
    actionLink:{
        type: String,
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

}, { timestamps: true });


export const ActivityNotifcationsModel = mongoose.model('ActivityNotifcations', ActivityNotifcations);

