// Import mongoose
import mongoose from 'mongoose';

// Destructure Schema biar lebih clean
const { Schema, model } = mongoose;

// Definisi schema untuk Reminder
const reminderSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Export model
export default model('Reminder', reminderSchema);
