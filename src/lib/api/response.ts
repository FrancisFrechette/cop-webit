/**
 * Helpers de réponse API — COP Webit
 * successResponse() / errorResponse() pour les API routes.
 * TypeScript strict, exports nommés.
 */

import { NextResponse } from 'next/server';
import { ApiError } from '@/lib/api/errors';

export interface SuccessBody<T = unknown> {
  success: true;
  data: T;
}

export interface ErrorBody {
  success: false;
  error: string;
  code?: string;
}

/**
 * Réponse 200 avec payload.
 */
export function successResponse<T>(data: T, status = 200): NextResponse<SuccessBody<T>> {
  return NextResponse.json({ success: true, data }, { status });
}

/**
 * Réponse d’erreur à partir d’une ApiError ou Error.
 * Utilise statusCode et code pour ApiError, sinon 500.
 */
export function errorResponse(err: unknown): NextResponse<ErrorBody> {
  if (err instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: err.message,
        code: err.code,
      },
      { status: err.statusCode }
    );
  }
  const message = err instanceof Error ? err.message : 'Erreur interne';
  return NextResponse.json(
    {
      success: false,
      error: message,
      code: 'INTERNAL',
    },
    { status: 500 }
  );
}
