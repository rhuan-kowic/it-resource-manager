import { Router } from "express";
import { enterprisesController } from "./controller/enterprisesController.js";
export const routes = Router();

routes.get("/enterprises", enterprisesController.index);
