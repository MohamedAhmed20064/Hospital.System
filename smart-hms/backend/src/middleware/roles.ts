import { Request, Response, NextFunction } from 'express';

/**
 * Log unauthorized access attempts for security auditing.
 */
function logUnauthorizedAccess(
  req: Request,
  reason: 'UNAUTHENTICATED' | 'FORBIDDEN',
  allowedRoles: string[],
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    event: `AUTH_${reason}`,
    method: req.method,
    path: req.originalUrl,
    ip: req.ip || req.socket?.remoteAddress || 'unknown',
    userId: req.user?.userId ?? null,
    userRole: req.user?.role ?? null,
    requiredRoles: allowedRoles,
  };
  // Structured JSON log — easy to pipe to ELK / CloudWatch / any SIEM
  console.warn('[RBAC]', JSON.stringify(entry));
}

export function authorize(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      logUnauthorizedAccess(req, 'UNAUTHENTICATED', allowedRoles);
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      logUnauthorizedAccess(req, 'FORBIDDEN', allowedRoles);
      res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
      });
      return;
    }

    next();
  };
}
