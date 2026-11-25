import { Router } from "express";
import { enterprisesController } from "./controller/enterprisesController.js";
import { personController } from "./controller/personController.js";
export const routes = Router();

// enterprise routes
routes.get("/enterprises", enterprisesController.index);
routes.get("/enterprises/:id", enterprisesController.show);
routes.post("/enterprises", enterprisesController.create);
routes.delete("/enterprises/:id", enterprisesController.destroy);
routes.put("/enterprises/:id", enterprisesController.update);

// people routes
routes.get("/people", personController.index);
routes.get("/people/:id", personController.show);
