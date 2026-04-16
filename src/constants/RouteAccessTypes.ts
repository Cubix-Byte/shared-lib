// Route access levels for authentication and authorization
export enum RouteAccessLevel {
    PUBLIC = 'public',           // No authentication required
    PRIVATE = 'private',          // Authentication required (any logged-in user)
    INTERNAL = 'internal',        // Internal microservice API key required
    ADMIN = 'admin',              // Admin role required
    ROLE_BASED = 'role_based'     // Specific role(s) required (defined per route)
}

// Route access level array for validation
export const ROUTE_ACCESS_LEVEL_ARRAY = [
    RouteAccessLevel.PUBLIC,
    RouteAccessLevel.PRIVATE,
    RouteAccessLevel.INTERNAL,
    RouteAccessLevel.ADMIN,
    RouteAccessLevel.ROLE_BASED
] as const;