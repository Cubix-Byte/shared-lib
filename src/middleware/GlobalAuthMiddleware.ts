import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { HttpHeaderKeys } from '../constants/HttpHeadersKeyValue';
import { RouteAccessLevel } from '../constants/RouteAccessTypes';
import { UserType } from '../constants/UserTypeConstants';

// Route configuration interface
export interface RouteConfig {
    value: string[];
    active: boolean;
}

// Route permissions configuration
export interface RoutesConfig {
    [routeKey: string]: RouteConfig;
}




/**
 * Global authentication middleware that checks user permissions based on route configuration
 * @param routesConfig - Configuration object defining route permissions
 * @param jwtSecret - JWT secret for all users (both public and private)
 * @param apiKey - API key for internal microservice endpoints
 * @returns Express middleware function
 */
export const globalAuthMiddleware = (
    routesConfig: RoutesConfig,
    jwtSecret: string,
    apiKey: string,
) => {
    const sendUnauthorizedResponse = (res: Response, message: string): void => {
        res.status(401).json({
            code: 401,
            message,
            timestamp: new Date().toISOString(),
        });
    };

    const sendForbiddenResponse = (res: Response, message: string): void => {
        res.status(403).json({
            code: 403,
            message,
            timestamp: new Date().toISOString(),
        });
    };


    /**
     * Extract route key from request path and method
     * @param method - HTTP method
     * @param path - Request path
     * @returns Route key for configuration lookup
     */
    const getRouteKey = (method: string, path: string, routesConfig: Record<string, any>): string => {
        // 1. Robust Path Normalization:
        // a. Replace hyphens (-) with underscores (_) to match route key style.
        // b. Replace slashes (/) with underscores (_).
        // c. Convert the entire path to lowercase.
        let normalizedPath = path
            .replace(/-/g, '_') // FIX: Convert hyphens to underscores
            .replace(/\//g, '_')
            .toLowerCase();

        // Clean up leading/trailing underscores
        if (normalizedPath.startsWith('_')) {
            normalizedPath = normalizedPath.substring(1);
        }
        if (normalizedPath.endsWith('_')) {
            normalizedPath = normalizedPath.slice(0, -1);
        }

        const requestSegments = normalizedPath.split('_');
        const methodLower = method.toLowerCase();
        const configuredRoutes = Object.keys(routesConfig);

        // Filter and prepare potential matches (must match method and segment count)
        const potentialMatches = configuredRoutes
            .filter(route => route.startsWith(`${methodLower}_`))
            .map(route => {
                const pathPattern = route.substring(methodLower.length + 1);
                return {
                    key: route,
                    segments: pathPattern.split('_'),
                };
            })
            .filter(route => route.segments.length === requestSegments.length);

        // 2. Structural Matching and Prioritization
        let bestMatchKey: string | null = null;
        let maxStaticMatches = -1;

        for (const configuredRoute of potentialMatches) {
            let isMatch = true;
            let staticMatchesCount = 0;

            for (let i = 0; i < configuredRoute.segments.length; i++) {
                const configSeg = configuredRoute.segments[i];
                const requestSeg = requestSegments[i];

                // If the configured segment is a parameter (starts with ':'), it's a wildcard match
                if (configSeg.startsWith(':')) {
                    continue;
                }

                // Check for static match. Since requestSeg is already lowercase,
                // we only need to convert configSeg to lowercase for comparison.
                if (configSeg.toLowerCase() === requestSeg) {
                    staticMatchesCount++;
                    continue;
                }



                // Segments do not match
                isMatch = false;
                break;
            }

            if (isMatch) {
                // Found a perfect static match (highest priority)
                if (staticMatchesCount === requestSegments.length) {
                    return configuredRoute.key;
                }

                // For parameterized matches, prefer the one with more static segments
                if (staticMatchesCount > maxStaticMatches) {
                    maxStaticMatches = staticMatchesCount;
                    bestMatchKey = configuredRoute.key;
                }
            }
        }

        // 3. Return the best parameterized match found
        if (bestMatchKey) {
            return bestMatchKey;
        }

        // 4. Fallback
        const genericSegments = requestSegments.map(() => ':param');
        return `${methodLower}_${genericSegments.join('_')}`;
    };

    /**
     * Find matching route configuration
     * @param method - HTTP method
     * @param path - Request path
     * @returns Route configuration or null if not found
     */
    const findRouteConfig = (
        method: string,
        path: string,
        routesConfig: RoutesConfig,
    ): RouteConfig | null => {
        const routeKey = getRouteKey(method, path, routesConfig);
        console.log('routeKey', routeKey);
        console.log('routesConfig', routesConfig);
        console.log('routesConfig[routeKey]', routesConfig[routeKey]);
        console.log('method', method);
        console.log('path', path);

        // Direct match
        if (routesConfig[routeKey]) {
            return routesConfig[routeKey];
        }

        // Try to find a pattern match
        for (const [configKey, config] of Object.entries(routesConfig)) {
            if (config.active && configKey.includes('*')) {
                const pattern = configKey.replace('*', '.*');
                const regex = new RegExp(`^${pattern}$`);
                if (regex.test(routeKey)) {
                    return config;
                }
            }
        }

        return null;
    };

    /**
     * Verify JWT token and extract user information
     * @param token - JWT token
     * @param secret - JWT secret
     * @returns Decoded token or null if invalid
     */
    const verifyToken = (token: string, secret: string): any | null => {
        try {
            return jwt.verify(token, secret);
        } catch (error) {
            return null;
        }
    };

    return (req: Request, res: Response, next: NextFunction): void => {
        const { method, path } = req;


        // Find route configuration
        const routeConfig = findRouteConfig(method, path, routesConfig);


        ///// this is to handle ping request

        if (routeConfig?.value?.length === 0) {
            return next();
        }



        // If no route configuration found, allow access (for backward compatibility)
        if (!routeConfig) {
            console.warn(`No route configuration found for ${method} ${path}`);
            return sendForbiddenResponse(res, 'Route config file has not been configured');
        }

        // If route is not active, deny access
        if (!routeConfig.active) {
            return sendForbiddenResponse(res, 'Route is not active');
        }
        // Handle admin authentication
        if (routeConfig.value.includes(RouteAccessLevel.ADMIN)) {
            const authorizationHeader = req.headers.authorization;
            if (!authorizationHeader) {
                return sendUnauthorizedResponse(res, 'Authorization header is missing');
            }

            const token = authorizationHeader.split(' ')[1];
            if (!token) {
                return sendUnauthorizedResponse(res, 'Token is not provided');
            }

            const decodedToken = verifyToken(token, jwtSecret);
            if (!decodedToken) {
                return sendUnauthorizedResponse(res, 'Invalid or expired token');
            }

            // Check if user has admin role
            if (decodedToken.role !== 'admin') {
                return sendUnauthorizedResponse(res, 'You do not have admin role to access this resource');
            }

            // Set admin headers for downstream handlers
            req.headers.userId = decodedToken._id || decodedToken.userId;
            req.headers.userType = decodedToken.userType || UserType.PRIVATE;
            req.headers.isAdmin = 'true';
            req.headers.userRole = 'admin';

            return next();
        }

        // Handle internal API key authentication
        if (routeConfig.value.includes(RouteAccessLevel.INTERNAL)) {
            const apiKeyHeader = req.headers[HttpHeaderKeys.INTERNAL_API_KEY_HEADER] as string;
            if (!apiKeyHeader) {
                return sendUnauthorizedResponse(
                    res,
                    'API key is required for internal endpoints',
                );
            }
            if (apiKeyHeader !== apiKey) {
                return sendUnauthorizedResponse(res, 'Invalid API key');
            }
            // Set internal flag for downstream handlers
            req.headers.isInternal = 'true';


            const authorizationHeader = req.headers.authorization;
            if (!authorizationHeader) {
                return next();
            }
            const token = authorizationHeader.split(' ')[1];
            if (!token) {
                return next();
            }

            let decodedToken = verifyToken(token, jwtSecret);
            if (decodedToken) {
                req.headers.userId = decodedToken._id;
                req.headers.userType = decodedToken.userType;
            }
            return next();
        }

        // Extract token from Authorization header
        const authorizationHeader = req.headers.authorization;
        if (!authorizationHeader) {
            return sendUnauthorizedResponse(res, 'Authorization header is missing');
        }

        const token = authorizationHeader.split(' ')[1];
        if (!token) {
            return sendUnauthorizedResponse(res, 'Token is not provided');
        }

        // Verify token using single JWT secret
        let decodedToken = verifyToken(token, jwtSecret);
        let userType: UserType = UserType.PRIVATE; // Default to private
        let userId: string | undefined;

        if (decodedToken) {
            userType = (decodedToken.userType as UserType) || UserType.PRIVATE;
            userId = decodedToken._id || decodedToken.userId;

            // Set appropriate headers based on user type
            if (userType === UserType.PUBLIC) {
                req.headers.guestId = userId;
                req.headers.userType = userType;
            } else {
                req.headers.userId = userId;
                req.headers.userType = userType;
            }

            // Set admin role if present
            if (decodedToken.role === 'admin') {
                req.headers.isAdmin = 'true';
                req.headers.userRole = 'admin';
            }
        } else {
            return sendUnauthorizedResponse(res, 'Invalid or expired token');
        }

        // Check if user type is allowed for this route
        const allowedUserTypes = routeConfig.value;

        // Check if user has admin role and admin access is allowed
        if (decodedToken.role === 'admin' && allowedUserTypes.includes(RouteAccessLevel.ADMIN)) {
            return next();
        }

        // Check if user type is allowed for this route
        if (allowedUserTypes.includes(userType)) {
            return next();
        }

        // User type not allowed for this route
        return sendForbiddenResponse(
            res,
            `Access denied. Required user type: ${allowedUserTypes.join(' or ')}`,
        );
    };
};


