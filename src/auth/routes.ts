import { FastifyInstance } from 'fastify';
import argon2 from 'argon2';

export default async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (req, reply) => {
    const { username, password } = req.body as { username: string; password: string };
    
    // In a real implementation, you'd fetch the user from the database
    // This is a placeholder for the actual user lookup
    const user = { 
      id: 1,
      username: 'admin',
      passwordHash: await argon2.hash('secure-password')
    };

    if (username !== user.username) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const passwordMatch = await argon2.verify(user.passwordHash, password);
    if (!passwordMatch) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    // In a real app, generate a secure session token
    return reply.send({ 
      success: true,
      token: 'dummy-session-token'
    });
  });
}