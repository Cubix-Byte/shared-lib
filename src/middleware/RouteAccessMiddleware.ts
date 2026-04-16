import { Request, Response, NextFunction } from 'express';
import { RouteAccessLevel } from '../constants/RouteAccessTypes';
import { JWTHelper } from '../helper/JWTHelper';
import { HttpStatusCodes } from '../constants/HttpStatusCodes';

/**
 * Route configuration interface
 */
export interface RouteAccessConfig {
  level: RouteAccessLevel;
  roles?: string[]; // Required roles for ROLE_BASED access level
  active?: boolean; // Whether the route is active (default: true)
}

/**
 * Route access map - key is "METHOD /path/to/endpoint"
 * Example: "GET /api/v1/users/:id" or "POST /api/v1/auth/login"
 */
export interface RouteAccessMap {
  [routeKey: string]: RouteAccessConfig;
}

/**
 * Configuration for route access middleware
 */
export interface RouteAccessMiddlewareConfig {
  routeAccessMap: RouteAccessMap;
  jwtHelper: JWTHelper;
  internalApiKey?: string;
  sendErrorResponse: (res: Response, message: string, statusCode: number) => void;
  getUserById?: (userId: string) => Promise<any>; // Optional: Fetch full user details
  extractUserRole?: (user: any) => string; // Optional: Extract role from user object
  extractUserData?: (user: any, decoded: any) => any | Promise<any>; // Optional: Extract additional user data (like tenantId)
  defaultAccess?: RouteAccessLevel; // Default access level if route not found (default: PRIVATE)
}

/**
 * Creates a global route access middleware that automatically handles authentication
 * based on route access levels defined in the configuration.
 * 
 * This middleware eliminates the need to manually add authenticateJWT to each route.
 * 
 * @param config - Configuration object
 * @returns Express middleware function
 */
export const createRouteAccessMiddleware = (config: RouteAccessMiddlewareConfig) => {
  const {
    routeAccessMap,
    jwtHelper,
    internalApiKey,
    sendErrorResponse,
    getUserById,
    extractUserRole,
    extractUserData,
    defaultAccess = RouteAccessLevel.PRIVATE
  } = config;

  /**
   * Normalize route path for matching
   * Converts "/api/v1/users/123" to "/api/v1/users/:id" for pattern matching
   */
  const normalizeRoutePath = (path: string): string => {
    // Remove trailing slashes
    return path.replace(/\/$/, '');
  };

  /**
   * Find matching route configuration
   * Supports exact matches and parameterized routes (e.g., /users/:id)
   */
  const findRouteConfig = (method: string, path: string): RouteAccessConfig | null => {
    const normalizedPath = normalizeRoutePath(path);
    const routeKey = `${method.toUpperCase()} ${normalizedPath}`;

    // Try exact match first
    if (routeAccessMap[routeKey]) {
      return routeAccessMap[routeKey];
    }

    // Try pattern matching for parameterized routes
    for (const [key, config] of Object.entries(routeAccessMap)) {
      const [configMethod, configPath] = key.split(' ');
      
      if (configMethod !== method.toUpperCase()) {
        continue;
      }

      // Convert route pattern to regex (e.g., /users/:id -> /users/[^/]+)
      const pattern = configPath
        .replace(/:[^/]+/g, '[^/]+')  // Replace :param with regex
        .replace(/\*/g, '.*');         // Replace * with wildcard

      const regex = new RegExp(`^${pattern}$`);
      
      if (regex.test(normalizedPath)) {
        return config;
      }
    }

    return null;
  };

  /**
   * Verify JWT token and extract user info
   */
  const verifyToken = async (token: string): Promise<any> => {
    try {
      const decoded = jwtHelper.verifyAccessToken(token);
      
      // If getUserById is provided, fetch full user details
      if (getUserById) {
        const user = await getUserById(decoded.userId);
        return { ...decoded, user };
      }
      
      return decoded;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Extract token from Authorization header
   */
  const extractToken = (req: Request): string | null => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7);
  };

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { method, path } = req;

      // Find route configuration
      const routeConfig = findRouteConfig(method, path);

      // If no config found, use default access level
      const accessLevel = routeConfig?.level || defaultAccess;
      const isActive = routeConfig?.active !== false; // Default to true

      // Check if route is active
      if (!isActive) {
        sendErrorResponse(res, 'This route is currently unavailable', HttpStatusCodes.FORBIDDEN);
        return;
      }

      // Handle PUBLIC access - no authentication required
      if (accessLevel === RouteAccessLevel.PUBLIC) {
        return next();
      }

      // Handle INTERNAL access - require API key
      if (accessLevel === RouteAccessLevel.INTERNAL) {
        const apiKey = req.headers['x-api-key'] as string;
        
        if (!internalApiKey) {
          sendErrorResponse(res, 'Internal API key not configured', HttpStatusCodes.INTERNAL_SERVER_ERROR);
          return;
        }

        if (!apiKey || apiKey !== internalApiKey) {
          sendErrorResponse(res, 'Invalid or missing API key', HttpStatusCodes.UNAUTHORIZED);
          return;
        }

        // Optionally still validate JWT if provided
        const token = extractToken(req);
        if (token) {
          try {
            const decoded = await verifyToken(token);
            req.user = {
              id: decoded.userId,
              email: decoded.email,
              roleId: decoded.roleId,
              roleName: decoded.roleName,
              userAccessType: decoded.userAccessType,
              tenantId: decoded.tenantId,
              tenantName: decoded.tenantName
            };
          } catch (error) {
            // Continue without user info for internal requests
          }
        }

        return next();
      }

      // For PRIVATE, ADMIN, and ROLE_BASED - require JWT authentication
      // But allow internal API key as fallback for service-to-service calls
      const apiKey = req.headers['x-api-key'] as string;
      const token = extractToken(req);

      // If internal API key is provided and valid, allow access for PRIVATE routes
      if (accessLevel === RouteAccessLevel.PRIVATE && apiKey && internalApiKey && apiKey === internalApiKey) {
        // Set internal flag for downstream handlers
        (req as any).isInternal = true;
        // Optionally still try to decode JWT if provided for user context
        if (token) {
          try {
            const decoded = await verifyToken(token);
            req.user = {
              id: decoded.userId,
              email: decoded.email,
              roleId: decoded.roleId,
              roleName: decoded.roleName,
              userAccessType: decoded.userAccessType,
              tenantId: decoded.tenantId,
              tenantName: decoded.tenantName
            };
          } catch (error) {
            // Continue without user info for internal requests
          }
        }
        return next();
      }

      if (!token) {
        sendErrorResponse(res, 'Authorization token is required', HttpStatusCodes.UNAUTHORIZED);
        return;
      }

      // Verify token
      let decoded: any;
      try {
        decoded = await verifyToken(token);
      } catch (error) {
        const errorMessage = (error as Error).message;
        
        if (errorMessage === 'TOKEN_EXPIRED') {
          sendErrorResponse(res, 'Access token has expired', HttpStatusCodes.UNAUTHORIZED);
        } else {
          sendErrorResponse(res, 'Invalid or expired token', HttpStatusCodes.UNAUTHORIZED);
        }
        return;
      }

      // Get user object if available (from getUserById)
      const user = decoded.user || null;

      // Build base user info from JWT token
      const baseUserData = {
        id: decoded.userId,
        email: decoded.email,
        roleId: decoded.roleId,
        roleName: decoded.roleName,
        userAccessType: decoded.userAccessType,
        tenantId: decoded.tenantId,
        tenantName: decoded.tenantName
      };

      // Extract additional user data (if extractor function provided)
      let additionalData = {};
      if (extractUserData) {
        const extractedData = extractUserData(user, decoded);
        // Handle both sync and async extractUserData functions
        additionalData = extractedData instanceof Promise ? await extractedData : extractedData;
      }

      // Attach user info to request (merge base data with extracted data, extracted data takes precedence)
      req.user = {
        ...baseUserData,
        ...additionalData,
      };

      // Handle ADMIN access - require admin role
      if (accessLevel === RouteAccessLevel.ADMIN) {
        const userRole = extractUserRole && decoded.user 
          ? extractUserRole(decoded.user)
          : decoded.roleName;

        if (userRole !== 'ADMIN' && userRole !== 'SUPERADMIN') {
          sendErrorResponse(res, 'Admin access required', HttpStatusCodes.FORBIDDEN);
          return;
        }

        return next();
      }

      // Handle ROLE_BASED access - require specific role(s)
      if (accessLevel === RouteAccessLevel.ROLE_BASED) {
        const allowedRoles = routeConfig?.roles || [];
        const userRole = extractUserRole && decoded.user 
          ? extractUserRole(decoded.user)
          : decoded.roleName;

        if (!allowedRoles.includes(userRole)) {
          sendErrorResponse(
            res, 
            `Access denied. Required role: ${allowedRoles.join(' or ')}`, 
            HttpStatusCodes.FORBIDDEN
          );
          return;
        }

        return next();
      }

      // PRIVATE access - already authenticated, continue
      next();

    } catch (error) {
      console.error('Route access middleware error:', error);
      sendErrorResponse(
        res, 
        'Authentication failed', 
        HttpStatusCodes.INTERNAL_SERVER_ERROR
      );
    }
  };
};

/**
 * Helper function to generate route keys for the access map
 * Usage: routeKey('GET', ROUTES.USERS.ID) => "GET /api/v1/users/:id"
 */
export const routeKey = (method: string, path: string): string => {
  return `${method.toUpperCase()} ${path}`;
};

