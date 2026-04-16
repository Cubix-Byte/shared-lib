import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// only for public routes
export const verifyGuestTokenMiddleware = (
  jwtSecret: string,
  guestSecret: string
) => {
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
      return sendUnauthorizedResponse(res, 'Guest Token is not provided');
    }

    // First, try to decode with the guest secret
    try {
      const decodedToken = jwt.verify(token, guestSecret) as any;
      // If successful, this is a guest token
      req.headers.guestId = decodedToken.userId || decodedToken._id;
      req.headers.isGuest = 'true';
      return next();
    } catch (guestError) {
      // If guest token verification fails, try with the regular JWT secret
      try {
        const decodedToken = jwt.verify(token, jwtSecret) as any;
        // If successful, this is a regular user token
        req.headers.userId = decodedToken._id;
        req.headers.isGuest = 'false';
        return next();
      } catch (userError) {
        // If both fail, token is invalid
        return sendUnauthorizedResponse(res, 'Invalid or expired guest token');
      }
    }
  };
};
