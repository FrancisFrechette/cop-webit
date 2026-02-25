/**
 * Erreurs API — COP Webit
 * Toujours throw Errors.XXX() dans les API routes.
 * TypeScript strict, exports nommés.
 */

export const API_ERROR_CODES = {
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  BAD_REQUEST: 'BAD_REQUEST',
  CONFLICT: 'CONFLICT',
  VALIDATION: 'VALIDATION',
  INTERNAL: 'INTERNAL',
} as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[keyof typeof API_ERROR_CODES];

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: ApiErrorCode;

  constructor(
    message: string,
    statusCode: number,
    code: ApiErrorCode = API_ERROR_CODES.INTERNAL
  ) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

function createError(
  message: string,
  statusCode: number,
  code: ApiErrorCode
): never {
  throw new ApiError(message, statusCode, code);
}

/** Erreurs à utiliser dans les API routes (throw Errors.XXX()) */
export const Errors = {
  UNAUTHORIZED: (message = 'Non authentifié') =>
    createError(message, 401, API_ERROR_CODES.UNAUTHORIZED),

  FORBIDDEN: (message = 'Accès refusé') =>
    createError(message, 403, API_ERROR_CODES.FORBIDDEN),

  NOT_FOUND: (message = 'Ressource introuvable') =>
    createError(message, 404, API_ERROR_CODES.NOT_FOUND),

  BAD_REQUEST: (message = 'Requête invalide') =>
    createError(message, 400, API_ERROR_CODES.BAD_REQUEST),

  CONFLICT: (message = 'Conflit') =>
    createError(message, 409, API_ERROR_CODES.CONFLICT),

  VALIDATION: (message = 'Erreur de validation') =>
    createError(message, 422, API_ERROR_CODES.VALIDATION),

  INTERNAL: (message = 'Erreur interne') =>
    createError(message, 500, API_ERROR_CODES.INTERNAL),
} as const;
