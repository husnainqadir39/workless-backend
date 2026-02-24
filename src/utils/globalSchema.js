import moment from 'moment';
import mongoose from 'mongoose';
import { APP_STATUS } from '../constants/index.js';

const globalSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: Object.values(APP_STATUS),
        default: APP_STATUS.ACTIVE,
    },
    addedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    modifiedUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    modifiedAt: {
        type: Date,
        default: null
    },
    displayCreatedAt: {
        type: String,
        default: null
    },

    displayUpdatedAt: {
        type: String,
        default: null
    },

    displayModifiedAt: {
        type: String,
        default: null
    },
});

export const formatDate = (date) => {
    return moment(date).isValid() ? moment(date).format('MM-DD-YYYY HH:mm:ss') : null;
};

globalSchema.pre('save', function (next) {
    if (this.isNew) {
        this.displayCreatedAt = formatDate(this.createdAt);
    }
    this.displayUpdatedAt = formatDate(this.updatedAt);
    this.modifiedAt = new Date();
    this.displayModifiedAt = formatDate(this.modifiedAt);
    next();
});

globalSchema.pre('findOneAndUpdate', function (next) {
    const update = this.getUpdate();

    if (update.$set) {
        update.$set.modifiedAt = new Date();
        update.$set.displayModifiedAt = formatDate(update.$set.modifiedAt);
        if (update.$set.updatedAt) {
            update.$set.displayUpdatedAt = formatDate(update.$set.updatedAt);
        }
    }

    next();
});

globalSchema.pre('insertMany', function (next, docs) {
    docs.forEach((doc) => {
        if (!doc.displayCreatedAt && doc.createdAt) {
            doc.displayCreatedAt = formatDate(doc.createdAt);
        } else if (!doc.displayCreatedAt) {
            doc.displayCreatedAt = formatDate(new Date());
        }
        doc.displayUpdatedAt = formatDate(doc.updatedAt);
        if (doc.modifiedAt) {
            doc.displayModifiedAt = formatDate(doc.modifiedAt);
        }
    });

    next();
});

globalSchema.pre('updateMany', function (next) {
    const update = this.getUpdate();

    if (update.$set) {
        update.$set.modifiedAt = new Date();
        if (update.$set.modifiedAt) {
            update.$set.displayModifiedAt = formatDate(update.$set.modifiedAt);
        }
        if (update.$set.updatedAt) {
            update.$set.displayUpdatedAt = formatDate(update.$set.updatedAt);
        }
        console.log(update.$set.createdAt && !update.$set.displayCreatedAt, 'update.$set.createdAt && !update.$set.displayCreatedAt')
        if (update.$set.createdAt && !update.$set.displayCreatedAt) {
            update.$set.displayCreatedAt = formatDate(update.$set.createdAt);
        }
    }

    next();
});


globalSchema.pre('updateOne', function (next) {
    const update = this.getUpdate();

    if (update.$set) {

        if (update.$set.modifiedAt) {
            update.$set.displayModifiedAt = formatDate(update.$set.modifiedAt);
        }
        if (update.$set.updatedAt) {
            update.$set.displayUpdatedAt = formatDate(update.$set.updatedAt);
        }
        if (update.$set.createdAt && !update.$set.displayCreatedAt) {
            update.$set.displayCreatedAt = formatDate(update.$set.createdAt);
        }
    }

    next();
});


export default globalSchema;