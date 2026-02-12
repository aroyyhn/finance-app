import mongoose from "mongoose";

const financeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    title: {
      type: String,
      required: [true, "Judul diperlukan"],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Jumlah diperlukan"],
      min: 0,
    },
    type: {
      type: String,
      required: [true, "Tipe diperlukan"],
      enum: ["income", "expense"],
    },
      category: {
      type: String,
      required: true,
      enum: ['salary', 'education', 'health', 'food', 'transportation', 'entertainment', 'utilities', 'others'], // Daftar kategori
    },
  },
  {
    timestamps: true,
  }
);

const Finance = mongoose.model("Finance", financeSchema);
export default Finance;
