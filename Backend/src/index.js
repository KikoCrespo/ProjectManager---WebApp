import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";



import { userRouter } from "./routes/user.js";
import { authRouter } from "./routes/auth.js";
import { clientRouter } from "./routes/clients.js";
import { projectsRouter } from "./routes/projects.js";
import aiRoutes from "./routes/ai.js";
import { userRouter as taskRouter } from "./routes/task.js";

dotenv.config();
const app = express();

app.use(cors({
  origin: "http://localhost:5173", // endereço do seu frontend
  credentials: true,               // importante para cookies
}));
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static("src/uploads"));

app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/clients", clientRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/ai", aiRoutes);
app.use("/api", taskRouter);


app.get("/", (req, res) => {
  res.send("API ativa 🚀");
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
