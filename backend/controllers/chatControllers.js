import { Conversation, Message } from "../models/chatModels.js";
import { User } from "../models/userModels.js";
import { Notification } from "../models/notificationModels.js";
import TryCatch from "../utils/TryCatch.js";
import { getReceiverSocketId, io } from "../index.js";

// Get all conversations for current user
export const getConversations = TryCatch(async (req, res) => {
  const userId = req.user._id;

  const conversations = await Conversation.find({
    participants: userId,
  })
    .sort({ updatedAt: -1 })
    .populate("participants", "name email userPic bio");

  // Format response to identify the other user in the conversation
  const formattedConversations = await Promise.all(
    conversations.map(async (conv) => {
      const otherUser = conv.participants.find(
        (p) => p._id.toString() !== userId.toString()
      );

      const unreadCount = await Message.countDocuments({
        conversationId: conv._id,
        receiver: userId,
        read: false,
      });

      return {
        _id: conv._id,
        otherUser,
        lastMessage: conv.lastMessage,
        lastMessageSender: conv.lastMessageSender,
        unreadCount,
        updatedAt: conv.updatedAt,
      };
    })
  );

  res.json(formattedConversations);
});

// Get or Create conversation with specific user
export const getOrCreateConversation = TryCatch(async (req, res) => {
  const senderId = req.user._id;
  const { receiverId } = req.body;

  if (senderId.toString() === receiverId.toString()) {
    return res.status(400).json({ message: "Cannot chat with yourself" });
  }

  let conversation = await Conversation.findOne({
    participants: { $all: [senderId, receiverId] },
  }).populate("participants", "name email userPic bio");

  if (!conversation) {
    conversation = await Conversation.create({
      participants: [senderId, receiverId],
    });
    conversation = await conversation.populate(
      "participants",
      "name email userPic bio"
    );
  }

  const otherUser = conversation.participants.find(
    (p) => p._id.toString() !== senderId.toString()
  );

  res.json({
    _id: conversation._id,
    otherUser,
    lastMessage: conversation.lastMessage,
    updatedAt: conversation.updatedAt,
  });
});

// Get message thread for a conversation
export const getMessages = TryCatch(async (req, res) => {
  const { conversationId } = req.params;

  const messages = await Message.find({ conversationId })
    .sort({ createdAt: 1 })
    .populate("sender", "name userPic");

  // Mark unread messages as read
  await Message.updateMany(
    { conversationId, receiver: req.user._id, read: false },
    { read: true }
  );

  res.json(messages);
});

// Send message
export const sendMessage = TryCatch(async (req, res) => {
  const senderId = req.user._id;
  const { conversationId, receiverId, text } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ message: "Message text is required" });
  }

  let convId = conversationId;
  if (!convId) {
    let conv = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    });
    if (!conv) {
      conv = await Conversation.create({
        participants: [senderId, receiverId],
      });
    }
    convId = conv._id;
  }

  const message = await Message.create({
    conversationId: convId,
    sender: senderId,
    receiver: receiverId,
    text,
  });

  // Update conversation lastMessage
  await Conversation.findByIdAndUpdate(convId, {
    lastMessage: text,
    lastMessageSender: senderId,
  });

  const populatedMessage = await message.populate("sender", "name userPic");

  // Trigger Notification for Receiver
  const notification = await Notification.create({
    recipient: receiverId,
    sender: senderId,
    type: "message",
    messageText: text.length > 30 ? text.substring(0, 30) + "..." : text,
  });

  // Socket IO Realtime dispatch
  const receiverSocketId = getReceiverSocketId(receiverId);
  if (receiverSocketId && io) {
    io.to(receiverSocketId).emit("newMessage", populatedMessage);
    io.to(receiverSocketId).emit("newNotification", notification);
  }

  res.status(201).json(populatedMessage);
});
