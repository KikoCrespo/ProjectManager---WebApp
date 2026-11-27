import express from "express";

// controllers 
import { getUsers, createUser, removeUser, editUser, listDetailsUser } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";


export const userRouter = express.Router();

userRouter.get("/list", getUsers);
userRouter.post("/regist", createUser);
userRouter.patch("/:id/deactivate", authenticate, removeUser);
userRouter.patch("/:id/activate", authenticate, removeUser);
userRouter.patch("/:id/edit", authenticate, editUser);
/* userRouter.get("/list", getUsers); */
userRouter.get("/details/:id", authenticate, listDetailsUser);