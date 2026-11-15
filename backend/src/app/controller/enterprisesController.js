import { pool } from "../../db/database.js";
import { CNPJ } from "../../utils/cnpj.js";
import { isValidUUID } from "../../utils/uuid.js";

const states = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
  'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
  'RO', 'RR', 'SC', 'SP', 'SE', 'TO']


class EnterprisesController {
  async index(req, res) {
    try {
      const result = await pool.query("SELECT * FROM enterprise");
      res.json(result.rows);
    } catch (err) {
      console.log(err.message);
      res.status(500).json({ error: "Erro interno no servidor." });
    }
  }

  async show(req, res) {
    try {
      const id = req.params.id.toString();

      if (!id || id.trim() === "")
        return res.status(400).json({ error: "O parâmetro ID é obrigatório." });

      if (!isValidUUID(id)) {
        return res.status(400).json({ error: "Campo UUID inválido." })
      }

      const result = await pool.query(
        `SELECT * FROM enterprise WHERE "id" = $1;`,
        [id],
      );

      if (result.rows.length === 0)
        return res.status(404).json({ error: "Empresa não encontrada." });

      return res.status(200).json(result.rows[0]);
    } catch (err) {
      console.error("Erro no metodo show (enterprise): ", err.message);
      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  }

  async create(req, res) {
    try {
      const { name, cnpj, cep, street, number, complement, neighborhood, city, state } =
        req.body;

      if (!name || name.trim().length < 3)
        return res
          .status(400)
          .json({ error: "Campo name inválido (mínimo 3 caracteres)" });

      if (!cnpj || !CNPJ.isValid(cnpj.trim()))
        return res.status(400).json({ error: "Campo CNPJ inválido" });

      if (!cep || cep.trim().length !== 9)
        return res.status(400).json({ error: "Campo CEP inválido" });

      if (!street || street.trim().length < 3)
        return res.status(400).json({ error: "Campo street inválido" });

      if (!number || String(number).trim() === "")
        return res.status(400).json({ error: "Campo number inválido" });

      if (!neighborhood || neighborhood.trim().length < 3)
        return res.status(400).json({ error: "Campo neighborhood inválido" });

      if (!city || city.trim().length < 3)
        return res.status(400).json({ error: "Campo city inválido" });

      if (!state || !states.includes(state.trim().toUpperCase()))
        return res.status(400).json({ error: "Campo state inválido" });

      const uuid = crypto.randomUUID();
      const cleanedCNPJ = CNPJ.removeMascaraCNPJ(cnpj);
      const cleanedCEP = cep.replace("-", "").trim();
      const cleanComplement =
        complement && complement.trim() !== "" ? complement.trim() : null;

      const query =
        "INSERT INTO enterprise (id, name, cnpj, cep, street, number, complement, neighborhood, city, state) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *;";

      const valuesEnterprise = [
        uuid,
        name.trim(),
        cleanedCNPJ,
        cleanedCEP,
        street.trim(),
        String(number).trim(),
        cleanComplement,
        neighborhood.trim(),
        city.trim(),
        state.trim().toUpperCase(),
      ];

      const result = await pool.query(query, valuesEnterprise);
      return res.status(201).json(result.rows[0]);
    } catch (err) {
      console.error("Erro no metodo create (enterprise): ", err);
      if (err.code === '23505') {
        return res.status(409).json({ error: "CNPJ já cadastrado no sistema, informe outro CNPJ" })
      }
      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  }

  async destroy(req, res) {
    try {
      const uuid = req.params.id;

      if (!uuid || uuid.trim() === "")
        return res.status(400).json({ error: "O parâmetro ID é obrigatório" });

      if (!isValidUUID(uuid)) {
        return res.status(400).json({ error: "Campo UUID inválido." })
      }

      const result = await pool.query("DELETE FROM enterprise WHERE id = $1", [
        uuid.trim(),
      ]);

      if (result.rowCount === 0)
        return res
          .status(404)
          .json({ error: "Empresa não encontrada para exclusão." });

      return res.status(204).send();
    } catch (err) {
      console.error("Erro no metodo destroy (enterprise): ", err.message);
      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, cep, street, number, complement, neighborhood } = req.body;

      if (!id || id.trim() === "") {
        return res.status(400).json({ error: "O parâmetro ID é obrigatório." });
      }

      if (!isValidUUID(id)) {
        return res.status(400).json({ error: "Campo UUID inválido." })
      }

      if (!name || name.trim().length < 3)
        return res
          .status(400)
          .json({ error: "Campo name inválido (mínimo 3 caracteres)" });

      if (!cep || cep.trim().length !== 9)
        return res.status(400).json({ error: "Campo CEP inválido" });

      if (!street || street.trim().length < 3)
        return res.status(400).json({ error: "Campo street inválido" });

      if (!number || String(number).trim() === "")
        return res.status(400).json({ error: "Campo number inválido" });

      if (!neighborhood || neighborhood.trim().length < 3)
        return res.status(400).json({ error: "Campo neighborhood inválido" });

      const cleanedCEP = cep.replace("-", "").trim();
      const cleanComplement =
        complement && complement.trim() !== "" ? complement.trim() : null;

      const query = `
      UPDATE enterprise 
      SET name = $1, cep = $2, street = $3, number = $4, complement = $5, neighborhood = $6
      WHERE id = $7
      RETURNING *;
    `;

      const valuesEnterprise = [
        name.trim(),
        cleanedCEP,
        street.trim(),
        String(number).trim(),
        cleanComplement,
        neighborhood.trim(),
        id.trim(),
      ];

      const result = await pool.query(query, valuesEnterprise);

      if (result.rowCount === 0) {
        return res
          .status(404)
          .json({ error: "Empresa não encontrada para atualização." });
      }

      return res.status(200).json(result.rows[0]);
    } catch (err) {
      console.error("Erro no metodo update (enterprise): ", err.message);
      return res.status(500).json({ error: "Erro interno no servidor." });
    }
  }
}

export const enterprisesController = new EnterprisesController();
