import express from "express";
import { authenticate } from "../middleware/auth.js";
import createClient from "../controllers/clientController.js";
import { listClients } from "../controllers/clientController.js";

export const clientRouter = express.Router();

clientRouter.post("/create", authenticate, createClient);
clientRouter.get("/list", authenticate, listClients);