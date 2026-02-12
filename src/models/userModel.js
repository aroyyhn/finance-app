import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Nama diperlukan"],
    },
    email: {
      type: String,
      required: [true, "Email diperlukan"],
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password diperlukan"],
      minlength: 6,
    },
  },
  {
    timestamps: true,
  }
);

// ✅ MONGOOSE v9 STYLE (TANPA next)
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
