import { FastifyInstance } from 'fastify';
import { Buffer } from 'buffer';

const usersInChannel = new Map<string, Set<string>>();

export default async function radioRoutes(app: FastifyInstance) {
  app.get('/ws', { websocket: true }, (connection, req) => {
    let currentChannel: string | null = null;
    
    connection.socket.on('message', (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'JOIN' && data.channel) {
          // Clean up previous channel
          if (currentChannel !== null) {
            const channelUsers = usersInChannel.get(currentChannel as string) || new Set();
            channelUsers.delete(connection.id);
            if (channelUsers.size === 0) {
              usersInChannel.delete(currentChannel as string);
            }
          }
          
          // Join new channel
          currentChannel = data.channel;
          if (!usersInChannel.has(currentChannel)) {
            usersInChannel.set(currentChannel, new Set());
          }
          usersInChannel.get(currentChannel)!.add(connection.id);
          
          // Notify all users in channel
          if (currentChannel !== null) {
            usersInChannel.get(currentChannel as string)!.forEach((id) => {
              if (id !== connection.id) {
                app.websocketServer.send(id, JSON.stringify({
                  type: 'USER_JOINED',
                  userId: connection.id
                }));
              }
            });
          }
        }
        
        if (data.type === 'TRANSMIT' && currentChannel !== null) {
          // Broadcast to all users in channel
          usersInChannel.get(currentChannel as string)!.forEach((id) => {
            if (id !== connection.id) {
              app.websocketServer.send(id, JSON.stringify({
                type: 'TRANSMIT',
                sender: connection.id,
                content: data.content
              }));
            }
          });
        }
        
        if (data.type === 'RELEASE' && currentChannel !== null) {
          // Notify all users in channel
          usersInChannel.get(currentChannel as string)!.forEach((id) => {
            if (id !== connection.id) {
              app.websocketServer.send(id, JSON.stringify({
                type: 'TRANSMIT_RELEASED',
                userId: connection.id
              }));
            }
          });
        }
      } catch (err) {
        console.error('Error processing message:', err);
      }
    });
    
    connection.socket.on('close', () => {
      if (currentChannel !== null) {
        const channelUsers = usersInChannel.get(currentChannel as string) || new Set();
        channelUsers.delete(connection.id);
        if (channelUsers.size === 0) {
          usersInChannel.delete(currentChannel as string);
        }
      }
    });
  });
}
