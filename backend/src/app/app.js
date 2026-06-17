import express from "express";
import { routes } from "./routes.js";
class App {
  constructor() {
    this.server = express();
    this.midleware();
    this.routes();
  }
  midleware() {
    this.server.use(express.json());
  }
  routes() {
    this.server.use(routes);
  }
}

export const app = new App().server;
