import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';

// Extend FastifyRequest to include user property
declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      role: UserRole;
      [key: string]: any;
    };
  }
}

// Define roles based on the ZTalk security model
export type UserRole = 'ADMIN' | 'OPERATOR' | 'OBSERVER';

// Role hierarchy for permission checks
const ROLE_HIERARCHY: Record<UserRole, number> = {
  ADMIN: 3,
  OPERATOR: 2,
  OBSERVER: 1
};

// Middleware to check if user has required role
export const checkRole = (requiredRole: UserRole) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    // In a real implementation, this would come from authenticated session
    const userRole: UserRole = 'OPERATOR'; // Placeholder - in production, get from token/session
    
    // Check if user has required role or higher
    if (ROLE_HIERARCHY[userRole] < ROLE_HIERARCHY[requiredRole]) {
      return reply.status(403).send({
        error: 'Forbidden',
        message: `Required role: ${requiredRole}`
      });
    }
    
    // Add user role to request for downstream handlers
    request.user = {
      role: userRole,
      ...request.user
    };
  };
};

// Helper function to check if user has admin privileges
export const isAdmin = checkRole('ADMIN');

// Example usage in routes:
// app.get('/admin/users', { preHandler: isAdmin }, async (req, reply) => { ... });
