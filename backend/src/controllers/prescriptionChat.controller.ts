import { Request, Response } from 'express';
import PrescriptionChat from '../models/PrescriptionChat';

export const getMessages = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userId = (req as any).user?._id || (req as any).user?.id;
    
    await PrescriptionChat.updateMany(
      { prescriptionId: id, 'readBy.user': { $ne: userId } },
      { $push: { readBy: { user: userId, readAt: new Date() } } }
    );

    const messages = await PrescriptionChat.find({ prescriptionId: id })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('sender', 'name role avatar')
      .lean();

    res.json({ success: true, data: messages.reverse() });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to fetch messages' });
  }
};

export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content, imageUrl, messageType = 'text' } = req.body;
    const senderId = (req as any).user?._id || (req as any).user?.id;
    const senderRole = (req as any).user?.role || 'user';

    const message = await PrescriptionChat.create({
      prescriptionId: id,
      sender: senderId,
      senderRole,
      content,
      imageUrl,
      messageType,
      readBy: [{ user: senderId, readAt: new Date() }]
    });

    const populatedMessage = await message.populate('sender', 'name role avatar');
    res.status(201).json({ success: true, data: populatedMessage });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to send message' });
  }
};
