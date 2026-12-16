import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Numele este obligatoriu.'],
      trim: true,
      minlength: [2, 'Numele trebuie să aibă cel puțin 2 caractere.'],
      maxlength: [80, 'Numele poate avea cel mult 80 de caractere.'],
    },
    email: {
      type: String,
      required: [true, 'Emailul este obligatoriu.'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'agent'],
      default: 'user',
    },
  },
  {
    timestamps: true,
  },
);

export const User = mongoose.model('User', userSchema);
