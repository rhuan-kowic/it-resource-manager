import { ApiError } from "../../utils/apiError.js";

export const errorMiddleware = (err, req, res, next) => {
  const isApiError = err instanceof ApiError;
  if (isApiError) {
    console.error(err.message);
  } else {
    console.error(err.stack);
  }

  const statusCode = !isApiError ? 500: err.statusCode;
  res.status(statusCode).json({ error: !isApiError ? "Erro interno do servidor" : err.message });
}