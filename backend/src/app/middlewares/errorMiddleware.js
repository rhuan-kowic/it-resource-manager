import { ApiError } from "../../utils/apiError.js";

export const errorMiddleware = (err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    err = new ApiError("Dados inválidos, verifique os campos enviados.", 400);
  }
  if (err.code === "23505") {
    const constraint = err.constraint;
    const messages = {
      "enterprise_cnpj_key": "CNPJ já cadastrado no sistema, informe outro CNPJ.",
      "person_email_key": "E-mail já cadastrado.",
      "equipment_serial_number_key": "Número de série já cadastrado.",
      "generic_message": "Conflito na operação. O recurso informado já existe ou possui dados conflitantes."
    };
    const keyMessage = Object.keys(messages).includes(constraint) ? constraint : "generic_message"
    err = new ApiError(messages[keyMessage], 409);
  }
  const isApiError = err instanceof ApiError;
  if (isApiError) {
    console.error(err.message);
  } else {
    console.error(err.stack);
  }

  const statusCode = !isApiError ? 500 : err.statusCode;
  res.status(statusCode).json({ error: !isApiError ? "Erro interno do servidor" : err.message });
}