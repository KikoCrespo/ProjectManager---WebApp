import createProject from "../controllers/projectController.js";
import {listEnterpriseProjects} from "../controllers/projectController.js";
import {listMyProjects} from "../controllers/projectController.js";
import {detailsProject} from "../controllers/projectController.js";
import {addProjectMembers} from "../controllers/projectController.js";
import express from "express";
import { authenticate } from "../middleware/auth.js";

export const projectsRouter = express.Router();

projectsRouter.post("/create", authenticate, createProject);
projectsRouter.get("/list/all", authenticate, listEnterpriseProjects);
projectsRouter.get("/list/my", authenticate, listMyProjects);
projectsRouter.patch("/:id/members", authenticate, addProjectMembers);
projectsRouter.get("/:id", authenticate, detailsProject);
