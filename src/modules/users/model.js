
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { config } from '../../config/index.js'
import { apiError } from '../../utils/index.js'


const LanguageSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});

const LocationSchema = new mongoose.Schema({
  city: {
    type: String,
    required: true,
  },
  state: {
    type: String,
    default: null,
  },
  country: {
    type: String,
    required: true,
  },
  id: {
    type: String,
    required: true,
  },
  display_name: {
    type: String,
    required: true,
  },
});

export const userSchema = mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    username: {
      type: String,
      required: true,
      unique: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8
    },
    accountType: {
      type: String,
      enum: ['client', 'contractor'],
      required: true,
    },
    accountVerificationMethods: {
      isEmailVerified: {
        type: Boolean,
        default: false
      },
    },
    referralId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    thumbnailUrl: {
      type: String,
      default: '',
      trim: true,
    },
    timezone: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['available', 'unavailable'],
      default: 'available',
    },
    shortBio: {
      type: String,
      default: '',
      trim: true,
    },
    longBio: {
      type: String,
      default: '',
      trim: true,
    },
    contactDetails: {
      type: String,
      default: '',
      trim: true,
    },
    socialLinks: {
      type: String,
      default: '',
      trim: true,
    },
    skills: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
    }],
    languages: [LanguageSchema],
    location: LocationSchema,
    show_on_website: {
      type: Boolean,
      default: true,
    },
    isAccountEnable: {
      type: Boolean,
      default: true
    },
    resetToken: { type: String, default: "" },
    resetTokenExpiry: { type: Date, default: null },

  },
  { timestamps: true },
)

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const hashedPassword = await bcrypt.hash(this.password, 10);
    this.password = hashedPassword;
    next();
  } catch (error) {
    return next(error);
  }
});


userSchema.pre('findOneAndUpdate', async function () {
  try {

    if (!this.getUpdate().password) return;
    const salt = await bcrypt.genSalt(config.saltWorkFactor);
    this.getUpdate().password = await bcrypt.hash(
      this.getUpdate().password,
      salt
    );
  } catch (error) {
    throw apiError.internal(error, 'pre findOneAndUpdate hook');
  }
});

userSchema.methods.checkPassword = async function (password) {
  try {
    const same = await bcrypt.compare(password, this.password);
    return same;
  } catch (error) {
    console.log(error, '')
    throw apiError.internal(error, 'checkPassword');
  }
};

export const UserModel = mongoose.model('User', userSchema);
