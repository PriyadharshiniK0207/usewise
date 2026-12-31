import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { ApiError } from '../utils/apiError';
import { verifyAccessToken } from '../utils/tokens';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  tokenVersion: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Please sign in to continue.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw ApiError.unauthorized('Please sign in to continue.');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw ApiError.unauthorized('Your session has expired. Please sign in again.', 'TOKEN_EXPIRED');
    }

    const user = await User.findById(payload.sub).select('email name tokenVersion').lean();
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      throw ApiError.unauthorized('Your session is no longer valid. Please sign in again.', 'TOKEN_INVALID');
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      tokenVersion: user.tokenVersion
    };

    next();
  } catch (error) {
    next(error);
  }
}
