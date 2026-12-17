import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

// controllers 
import { deleteTask, updateTask, getTasks, getTaskById, createTask, uploadTaskAttachment } from "../controllers/taskController.js";
import { authenticate } from "../middleware/auth.js";


export const userRouter = express.Router();

const uploadDirectory = path.resolve("src/uploads");
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, uploadDirectory),
    filename: (_req, file, callback) => {
        const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.originalname}`;
        callback(null, uniqueName);
    },
});

const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

userRouter.get("/task/list", authenticate, getTasks);
userRouter.get("/task/:id", authenticate, getTaskById);
userRouter.post("/task/create", authenticate, createTask);
userRouter.patch("/task/:id/deactivate", authenticate, deleteTask);
userRouter.patch("/task/:id/edit", authenticate, updateTask);
userRouter.post("/task/:id/attachments", authenticate, upload.single("file"), uploadTaskAttachment);
