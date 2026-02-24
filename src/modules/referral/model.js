import mongoose from 'mongoose';
const { Schema } = mongoose;

const referralSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
        default: '',
    },
}, {
    timestamps: true
});

const Referral = mongoose.model('Referral', referralSchema);

export default Referral;