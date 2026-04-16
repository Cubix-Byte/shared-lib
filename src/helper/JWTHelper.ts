import jwt from 'jsonwebtoken';

// JWT payload interface for token data
export interface JWTPayload {
  userId: string;
  email: string;
  roleId: string;
  roleName: string;
  userAccessType: string;
  tenantId?: string;
  tenantName?: string;
  [key: string]: any; // Allow additional custom fields
}

// Token pair interface for access and refresh tokens
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * JWT Helper class for token generation and verification
 * Can be configured with custom secrets and expiration times
 */
export class JWTHelper {
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private jwtExpiresIn: string;
  private jwtRefreshExpiresIn: string;
  private issuer: string;
  private audience: string;

  constructor(config: {
    jwtSecret: string;
    jwtRefreshSecret: string;
    jwtExpiresIn?: string;
    jwtRefreshExpiresIn?: string;
    issuer?: string;
    audience?: string;
  }) {
    this.jwtSecret = config.jwtSecret;
    this.jwtRefreshSecret = config.jwtRefreshSecret;
    this.jwtExpiresIn = config.jwtExpiresIn || '2h';
    this.jwtRefreshExpiresIn = config.jwtRefreshExpiresIn || '7d';
    this.issuer = config.issuer || 'api-service';
    this.audience = config.audience || 'api-users';
  }

  // Generate access token for user authentication
  generateAccessToken(payload: JWTPayload): string {
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
      issuer: this.issuer,
      audience: this.audience
    } as jwt.SignOptions);
  }

  // Generate refresh token for token renewal
  generateRefreshToken(payload: Pick<JWTPayload, 'userId' | 'email'>): string {
    return jwt.sign(payload, this.jwtRefreshSecret, {
      expiresIn: this.jwtRefreshExpiresIn,
      issuer: this.issuer,
      audience: this.audience
    } as jwt.SignOptions);
  }

  // Generate both access and refresh tokens
  generateTokenPair(payload: JWTPayload): TokenPair {
    const accessToken = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken({
      userId: payload.userId,
      email: payload.email
    });

    return { accessToken, refreshToken };
  }

  // Verify and decode access token
  verifyAccessToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret, {
        issuer: this.issuer,
        audience: this.audience
      }) as JWTPayload;
      
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('TOKEN_EXPIRED');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('INVALID_TOKEN');
      } else {
        throw new Error('TOKEN_VERIFICATION_FAILED');
      }
    }
  }

  // Verify and decode refresh token
  verifyRefreshToken(token: string): Pick<JWTPayload, 'userId' | 'email'> {
    try {
      const decoded = jwt.verify(token, this.jwtRefreshSecret, {
        issuer: this.issuer,
        audience: this.audience
      }) as Pick<JWTPayload, 'userId' | 'email'>;
      
      return decoded;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('REFRESH_TOKEN_EXPIRED');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error('INVALID_REFRESH_TOKEN');
      } else {
        throw new Error('REFRESH_TOKEN_VERIFICATION_FAILED');
      }
    }
  }

  // Extract token from Authorization header (Bearer format)
  static extractTokenFromHeader(authHeader: string): string | null {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    
    return authHeader.substring(7);
  }
}

// Legacy function exports for backward compatibility
export const extractTokenFromHeader = JWTHelper.extractTokenFromHeader;

