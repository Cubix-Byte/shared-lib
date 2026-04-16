import { Request, Response, NextFunction } from "express";
import { JWTHelper, JWTPayload } from "../helper/JWTHelper";
import { HttpStatusCodes } from "../constants/HttpStatusCodes";

// Extend Express Request interface to include user info
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        roleId: string;
        roleName: string;
        userAccessType: string;
        permissions?: string[];
        tenantId?: string;
        tenantName?: string;
        [key: string]: any; // Allow additional custom fields
      };
    }
  }
}

/**
 * Configuration for authentication middleware
 */
export interface AuthMiddlewareConfig {
  jwtHelper: JWTHelper;
  getUserById: (userId: string) => Promise<any>; // Function to fetch user from database
  sendErrorResponse: (
    res: Response,
    message: string,
    statusCode: number
  ) => void;
  checkUserActive?: (user: any) => boolean; // Optional function to check if user is active
  checkUserLocked?: (user: any) => boolean; // Optional function to check if user is locked
  extractPermissions?: (user: any) => string[]; // Optional function to extract permissions
  extractUserData?: (user: any, decoded: JWTPayload) => any | Promise<any>; // Optional function to extract additional user data
}

/**
 * Creates JWT authentication middleware with custom configuration
 * This middleware validates access tokens and populates user info in req.user
 *
 * @param config - Configuration object containing JWT helper and user fetching logic
 * @returns Express middleware function
 */
export const createAuthMiddleware = (config: AuthMiddlewareConfig) => {
  const {
    jwtHelper,
    getUserById,
    sendErrorResponse,
    checkUserActive,
    checkUserLocked,
    extractPermissions,
    extractUserData,
  } = config;

  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Check for authorization header
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        sendErrorResponse(
          res,
          "Authorization token is required",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Extract token from Bearer format
      const token = JWTHelper.extractTokenFromHeader(authHeader);

      if (!token) {
        sendErrorResponse(
          res,
          "Invalid or expired token",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Verify and decode JWT token
      let decoded: JWTPayload;
      try {
        decoded = jwtHelper.verifyAccessToken(token);
      } catch (error) {
        const errorMessage = (error as Error).message;

        if (errorMessage === "TOKEN_EXPIRED") {
          sendErrorResponse(
            res,
            "Access token has expired",
            HttpStatusCodes.UNAUTHORIZED
          );
        } else {
          sendErrorResponse(
            res,
            "Invalid or expired token",
            HttpStatusCodes.UNAUTHORIZED
          );
        }
        return;
      }

      // Fetch user from database
      const user = await getUserById(decoded.userId);

      // Check if user exists
      if (!user) {
        sendErrorResponse(res, "User not found", HttpStatusCodes.UNAUTHORIZED);
        return;
      }

      // Check if user is active (if check function provided)
      if (checkUserActive && !checkUserActive(user)) {
        sendErrorResponse(
          res,
          "User account is no longer active",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Check if account is locked (if check function provided)
      if (checkUserLocked && checkUserLocked(user)) {
        sendErrorResponse(
          res,
          "Account is temporarily locked",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Extract permissions (if extractor function provided)
      let permissions: string[] = [];
      if (extractPermissions) {
        permissions = extractPermissions(user);
      }

      // Build base user object
      const baseUserData = {
        id: decoded.userId,
        email: decoded.email,
        roleId: decoded.roleId,
        roleName: decoded.roleName,
        userAccessType: decoded.userAccessType,
        permissions,
      };

      // Extract additional user data (if extractor function provided)
      let additionalData = {};
      if (extractUserData) {
        const extractedData = extractUserData(user, decoded);
        // Handle both sync and async extractUserData functions
        additionalData = extractedData instanceof Promise ? await extractedData : extractedData;
      }

      // Attach user info to request object
      req.user = {
        ...baseUserData,
        ...additionalData,
      };

      next();
    } catch (error) {
      console.error("Authentication error:", error);
      sendErrorResponse(
        res,
        "Authentication failed",
        HttpStatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  };
};

/**
 * Simple JWT authentication middleware without database lookup
 * Only verifies token and populates basic user info from JWT payload
 *
 * @param jwtHelper - JWT helper instance
 * @param sendErrorResponse - Error response function
 * @returns Express middleware function
 */
export const createSimpleAuthMiddleware = (
  jwtHelper: JWTHelper,
  sendErrorResponse: (
    res: Response,
    message: string,
    statusCode: number
  ) => void
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // Check for authorization header
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        sendErrorResponse(
          res,
          "Authorization token is required",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Extract token from Bearer format
      const token = JWTHelper.extractTokenFromHeader(authHeader);

      if (!token) {
        sendErrorResponse(
          res,
          "Invalid or expired token",
          HttpStatusCodes.UNAUTHORIZED
        );
        return;
      }

      // Verify and decode JWT token
      let decoded: JWTPayload;
      try {
        decoded = jwtHelper.verifyAccessToken(token);
      } catch (error) {
        const errorMessage = (error as Error).message;

        if (errorMessage === "TOKEN_EXPIRED") {
          sendErrorResponse(
            res,
            "Access token has expired",
            HttpStatusCodes.UNAUTHORIZED
          );
        } else {
          sendErrorResponse(
            res,
            "Invalid or expired token",
            HttpStatusCodes.UNAUTHORIZED
          );
        }
        return;
      }

      // Attach user info to request object (from JWT payload only)
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        roleId: decoded.roleId,
        roleName: decoded.roleName,
        userAccessType: decoded.userAccessType,
        tenantId: decoded.tenantId,
        tenantName: decoded.tenantName,
      };

      next();
    } catch (error) {
      console.error("Authentication error:", error);
      sendErrorResponse(
        res,
        "Authentication failed",
        HttpStatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  };
};
