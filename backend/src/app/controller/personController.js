import { pool } from "../../db/database.js";
import { ApiError } from "../../utils/apiError.js";
import { isValidUUID } from "../../utils/uuid.js";

class PersonController {
  async index(req, res) {
    const result = await pool.query("SELECT * FROM person");
    res.json(result.rows);
  }

  async show(req, res) {
    const id = req.params.id;

    if (!isValidUUID(id)) {
      throw new ApiError("O UUID da pessoa informado é inválido.", 400);
    }

    const result = await pool.query(`SELECT * FROM person WHERE "id" = $1;`, [id]);

    if (result.rows.length === 0) {
      throw new ApiError("Pessoa não encontrada.", 404);
    }

    res.json(result.rows[0]);
  }
}

export const personController = new PersonController();
