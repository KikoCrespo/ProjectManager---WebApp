import express from "express";
import { login } from "../controllers/authController.js";
import { refreshToken } from "../controllers/authController.js";
import { TokenValidation } from "../controllers/authController.js";
import { authenticate } from "../middleware/auth.js";


export const authRouter = express.Router();

authRouter.post("/login", login);
authRouter.post("/token/refresh", authenticate ,refreshToken);
authRouter.get("/me", authenticate, TokenValidation);

