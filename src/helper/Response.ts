import { Response } from 'express';

export function sendErrorResponse(
  res: Response,
  message: string,
  code: number = 400,
  data: object = {}
): void {
  res.status(code).json({
    code,
    message,
    data,
  });
}

export function sendSuccessResponse(
  res: Response,
  message: string,
  data: object = {}
): void {
  res.status(200).json({
    code: 200,
    message,
    data,
  });
}
