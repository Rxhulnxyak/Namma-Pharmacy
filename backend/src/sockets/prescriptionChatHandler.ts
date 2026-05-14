import { Socket, Server } from 'socket.io';
import { logger } from '../utils/logger';
import PrescriptionChat from '../models/PrescriptionChat';

export const setupPrescriptionChatHandlers = (io: Server, socket: Socket) => {
  const { userId, role } = socket.data;

  socket.on('subscribe:prescription', (data: { prescriptionId: string }) => {
    socket.join(`prescription:${data.prescriptionId}`);
    logger.info(`💬 User ${userId} joined chat for prescription: ${data.prescriptionId}`);
  });

  socket.on('prescription:message', async (data: { prescriptionId: string, content: string, messageType?: string, imageUrl?: string }) => {
    try {
      const message = await PrescriptionChat.create({
        prescriptionId: data.prescriptionId,
        sender: userId,
        senderRole: role,
        content: data.content,
        messageType: data.messageType || 'text',
        imageUrl: data.imageUrl,
        readBy: [{ user: userId, readAt: new Date() }]
      });

      const populatedMsg = await message.populate('sender', 'name role avatar');
      
      io.to(`prescription:${data.prescriptionId}`).emit('prescription:newMessage', populatedMsg);
    } catch (error) {
      logger.error('Error handling prescription message:', error);
    }
  });

  socket.on('prescription:typing', (data: { prescriptionId: string, isTyping: boolean }) => {
    socket.to(`prescription:${data.prescriptionId}`).emit('prescription:userTyping', {
      isTyping: data.isTyping,
      userId
    });
  });

  socket.on('prescription:read', async (data: { prescriptionId: string, messageIds: string[] }) => {
    try {
      await PrescriptionChat.updateMany(
        { _id: { $in: data.messageIds }, 'readBy.user': { $ne: userId } },
        { $push: { readBy: { user: userId, readAt: new Date() } } }
      );
      io.to(`prescription:${data.prescriptionId}`).emit('prescription:messagesRead', {
        prescriptionId: data.prescriptionId,
        readByUserId: userId
      });
    } catch (error) {
      logger.error('Error handling prescription message read:', error);
    }
  });
};
