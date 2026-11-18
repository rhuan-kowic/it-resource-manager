import { pool } from "../../db/database.js";
import { ApiError } from "../../utils/apiError.js";
import { CNPJ } from "../../utils/cnpj.js";
import { isValidUUID } from "../../utils/uuid.js";

const states = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF',
  'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS',
  'RO', 'RR', 'SC', 'SP', 'SE', 'TO']


class EnterprisesController {
  async index(req, res) {
    const result = await pool.query("SELECT * FROM enterprise");
    res.json(result.rows);
  }

  async show(req, res) {
    const id = req.params.id;

    if (!isValidUUID(id)) {
      throw new ApiError("Campo UUID inválido.", 400);
    }

    const result = await pool.query(
      `SELECT * FROM enterprise WHERE "id" = $1;`,
      [id],
    );

    if (result.rows.length === 0) {
      throw new ApiError("Empresa não encontrada.", 404);
    }

    return res.status(200).json(result.rows[0]);
  }

  async create(req, res) {
    const { name, cnpj, cep, street, number, complement, neighborhood, city, state } =
      req.body;

    if (!cnpj || !CNPJ.isValid(cnpj.trim())) {
      throw new ApiError("Campo CNPJ inválido", 400);
    }

    if (!name || name.trim().length < 3) {
      throw new ApiError("Campo name inválido (mínimo 3 caracteres)", 400);
    }

    if (!cep || cep.trim().length !== 9) {
      throw new ApiError("Campo CEP inválido", 400);
    }

    if (!street || street.trim().length < 3) {
      throw new ApiError("Campo street inválido", 400);
    }

    if (!number || String(number).trim() === "") {
      throw new ApiError("Campo number inválido", 400);
    }

    if (!neighborhood || neighborhood.trim().length < 3) {
      throw new ApiError("Campo neighborhood inválido", 400);
    }
    if (!city || city.trim().length < 3) {
      throw new ApiError("Campo city inválido", 400);
    }

    if (!state || !states.includes(state.trim().toUpperCase())) {
      throw new ApiError("Campo state inválido", 400);
    }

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

  }

  async destroy(req, res) {
    const uuid = req.params.id;

    if (!isValidUUID(uuid)) {
      throw new ApiError("Campo UUID inválido.", 400);
    }

    const result = await pool.query("DELETE FROM enterprise WHERE id = $1", [
      uuid.trim(),
    ]);

    if (result.rowCount === 0) {
      throw new ApiError("Empresa não encontrada para exclusão.", 404);
    }

    return res.status(204).send();
  }

  async update(req, res) {
    const { id } = req.params;
    const { name, cep, street, number, complement, neighborhood } = req.body;

    if (!isValidUUID(id)) {
      throw new ApiError("Campo UUID inválido.", 400);
    }

    if (!name || name.trim().length < 3) {
      throw new ApiError("Campo name inválido (mínimo 3 caracteres)", 400);
    }

    if (!cep || cep.trim().length !== 9) {
      throw new ApiError("Campo CEP inválido", 400);
    }

    if (!street || street.trim().length < 3) {
      throw new ApiError("Campo street inválido", 400);
    }

    if (!number || String(number).trim() === "") {
      throw new ApiError("Campo number inválido", 400);
    }

    if (!neighborhood || neighborhood.trim().length < 3) {
      throw new ApiError("Campo neighborhood inválido", 400);
    }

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
      throw new ApiError("Empresa não encontrada para atualização.", 404);
    }

    return res.status(200).json(result.rows[0]);
  }
}

export const enterprisesController = new EnterprisesController();
