import { pool } from "../../db/database.js";
class EnterprisesController {
  async index(req, res) {
    try {
      const result = await pool.query("SELECT * FROM enterprise");
      res.json(result.rows);
    } catch (err) {
      console.log(err.message);
      res.status(500).send("Server Error");
    }
  }
}

export const enterprisesController = new EnterprisesController();
