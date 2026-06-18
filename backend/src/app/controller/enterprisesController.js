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

  async show(req, res) {
    try {
      const id = req.params.id.toString();

      if (!id || id.trim() === "")
        return res.status(400).json({ error: "O parâmetro ID é obrigatório." });

      const result = await pool.query(
        `SELECT * FROM enterprise WHERE "id" = $1;`,

        [id],
      );

      if (result.rows.length === 0)
        return res.status(400).json({ error: "Empresa não encontrada." });

      return res.status(200).json(result.rows[0]);
    } catch (err) {
      console.error("Erro no metodo show (enterprise): ", err.message);

      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  }
}

export const enterprisesController = new EnterprisesController();
