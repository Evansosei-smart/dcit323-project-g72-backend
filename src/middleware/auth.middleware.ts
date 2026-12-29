import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/user.model";
import { env } from "../config/env";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: "student" | "staff" | "admin";
  };
}

interface TokenPayload extends jwt.JwtPayload {
  sub: string;
  role: "student" | "staff" | "admin";
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authorization = req.headers.authorization;
    if (!authorization?.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication required. Provide a Bearer token." });
    }

    const token = authorization.slice(7);
    const decoded = jwt.verify(token, env.jwtSecret) as TokenPayload;
    if (!decoded.sub) {
      return res.status(401).json({ message: "Invalid authentication token." });
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Account not found or deactivated." });
    }

    req.user = {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
    };
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired authentication token." });
  }
}

export function allowRoles(...roles: Array<"student" | "staff" | "admin">) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to perform this action." });
    }
    return next();
  };
}
