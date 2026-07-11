import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
})
export class TaskGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private userSockets = new Map<string, Set<string>>();

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      if (!this.userSockets.has(userId)) {
        this.userSockets.set(userId, new Set());
      }
      this.userSockets.get(userId)!.add(client.id);
      client.join(`user:${userId}`);
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, sockets] of this.userSockets.entries()) {
      if (sockets.delete(client.id)) {
        if (sockets.size === 0) {
          this.userSockets.delete(userId);
        }
        break;
      }
    }
  }

  @SubscribeMessage('joinWorkspace')
  handleJoinWorkspace(client: Socket, workspaceId: string) {
    client.join(`workspace:${workspaceId}`);
  }

  @SubscribeMessage('leaveWorkspace')
  handleLeaveWorkspace(client: Socket, workspaceId: string) {
    client.leave(`workspace:${workspaceId}`);
  }

  notifyTaskCreated(workspaceId: string, task: any) {
    this.server.to(`workspace:${workspaceId}`).emit('taskCreated', task);
  }

  notifyTaskUpdated(workspaceId: string, task: any) {
    this.server.to(`workspace:${workspaceId}`).emit('taskUpdated', task);
  }

  notifyTaskDeleted(workspaceId: string, taskId: string) {
    this.server.to(`workspace:${workspaceId}`).emit('taskDeleted', taskId);
  }

  notifyCommentAdded(taskId: string, comment: any) {
    this.server.to(`workspace:${taskId}`).emit('commentAdded', comment);
  }

  notifyUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }
}
