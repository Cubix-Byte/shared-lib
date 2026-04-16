import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const verifyTokenMiddleware = (jwtSecret: string) => {
  const sendUnauthorizedResponse = (res: Response, message: string): void => {
    res.status(401).json({ code: 401, message });
  };

  return (req: Request, res: Response, next: NextFunction): void => {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      return sendUnauthorizedResponse(res, 'Authorization header is missing');
    }

    const token = authorizationHeader.split(' ')[1];

    if (!token) {
      return sendUnauthorizedResponse(res, 'Token is not provided');
    }

    try {
      const decodedToken = jwt.verify(token, jwtSecret);
      req.headers.userId = (decodedToken as any)._id;
      next();
    } catch (error) {
      return sendUnauthorizedResponse(res, 'Invalid or expired token');
    }
  };
};
