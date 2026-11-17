import express from "express";
import { routes } from "./routes.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";
class App {
  constructor() {
    this.server = express();
    this.middleware();
    this.routes();
    this.errorMiddleware();
    
  }
  middleware() {
    this.server.use(express.json());
  }
  routes() {
    this.server.use(routes);
  }
  errorMiddleware(){
    this.server.use(errorMiddleware);
  }
}

export const app = new App().server;
