import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import reminderRoutes from './routes/reminderRoutes.js';

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.use('/api/reminders', reminderRoutes);
app.use("/api/users", userRoutes);
app.use('/api/finances', financeRoutes);

app.get("/", (req, res) => {
  res.send("API jalan tanpa auth 😎");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
