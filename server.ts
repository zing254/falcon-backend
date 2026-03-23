import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import authRoutes from './src/auth/routes';
import radioRoutes from './src/radio/routes';

const app = Fastify({ logger: true });
app.register(websocket);

app.register(authRoutes, { prefix: '/auth' });
app.register(radioRoutes, { prefix: '/radio' });

app.listen({ port: 3000, host: '0.0.0.0' });