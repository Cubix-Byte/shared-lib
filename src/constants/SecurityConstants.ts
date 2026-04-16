/**
 * Security Constants
 * 
 * This file contains security-related constants used across all microservices
 * to ensure consistency in security implementations.
 */

// Password hashing configuration
export const PASSWORD_CONFIG = {
  // Salt rounds for bcrypt hashing
  // 12 rounds is recommended for production (balance between security and performance)
  SALT_ROUNDS: 12,
  
  // Minimum password length
  MIN_LENGTH: 6,
  
  // Password complexity regex
  // Must contain at least one lowercase, one uppercase, and one number
  COMPLEXITY_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  
  // Password complexity error message
  COMPLEXITY_MESSAGE: 'Password must contain at least one lowercase letter, one uppercase letter, and one number'
} as const;

// JWT Configuration
export const JWT_CONFIG = {
  // Default token expiration times (in seconds)
  ACCESS_TOKEN_EXPIRY: 15 * 60, // 15 minutes
  REFRESH_TOKEN_EXPIRY: 7 * 24 * 60 * 60, // 7 days
  
  // Token types
  ACCESS_TOKEN_TYPE: 'access',
  REFRESH_TOKEN_TYPE: 'refresh'
} as const;

// Account lockout configuration
export const ACCOUNT_LOCKOUT_CONFIG = {
  // Maximum login attempts before lockout
  MAX_ATTEMPTS: 5,
  
  // Lockout duration in milliseconds (2 hours)
  LOCKOUT_DURATION: 2 * 60 * 60 * 1000,
  
  // Reset attempts after successful login
  RESET_ON_SUCCESS: true
} as const;

// Export all security constants
export const SECURITY_CONSTANTS = {
  PASSWORD: PASSWORD_CONFIG,
  JWT: JWT_CONFIG,
  ACCOUNT_LOCKOUT: ACCOUNT_LOCKOUT_CONFIG
} as const;
