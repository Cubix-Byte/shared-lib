import { Request, Response, NextFunction } from 'express';
import { HttpHeaderKeys } from '../constants/HttpHeadersKeyValue';

export const VerifyInternalApiKeyMiddleware = (apiKey: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const headerApiKey = req.headers[HttpHeaderKeys.INTERNAL_API_KEY_HEADER] as
      | string
      | undefined;

    if (headerApiKey === apiKey) {
      next();
    } else {
      res
        .status(401)
        .json({ code: 401, message: 'API KEY is missing or invalid' });
    }
  };
};
