import { Router } from "express";
import { enterprisesController } from "./controller/enterprisesController.js";
export const routes = Router();

routes.get("/enterprises", enterprisesController.index);
routes.get("/enterprises/:id", enterprisesController.show);
routes.post("/enterprises", enterprisesController.create);
routes.delete("/enterprises/:id", enterprisesController.destroy);
routes.put("/enterprises/:id", enterprisesController.update);
