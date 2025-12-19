import axios from "axios";
import {
  APIError,
  asyncHandler,
} from "../middleware/errorHandlerMiddleware.js";
import { AuthenticatedRequest } from "../middleware/isAuthMiddleware.js";
import { Chat } from "../models/chat.js";
import { Messages } from "../models/messages.js";
import { getReceiverSocketId, io } from "../config/socket.js";
import cloudinary from "../config/clodinary.js";

export const createNewChat = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { otherUserId } = req.body;

    if (!otherUserId) {
      throw new APIError("Other userid is required", 400);
    }
    const existingChat = await Chat.findOne({
      users: { $all: [userId, otherUserId], $size: 2 },
    });
    if (existingChat) {
      res.json({
        message: "Chat already exists",
        chatId: existingChat._id,
      });
      return;
    }
    const newChat = await Chat.create({
      users: [userId, otherUserId],
    });
    res.status(201).json({
      message: "New chat created",
      chatId: newChat._id,
    });
  }
);

export const getAllChats = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;

    if (!userId) {
      throw new APIError("User ID missing", 400);
    }
    const chats = await Chat.find({ users: userId }).sort({ updatedAt: -1 });
    const chatWithUser = await Promise.all(
      chats.map(async (chat) => {
        const otherUserId = chat.users.find((id) => id != userId);
        const clearRecord = chat.chatClearedAt?.find(c => c.userId === userId.toString());
        const countQuery: any = {
          chatId: chat._id,
          sender: { $ne: userId },
          seen: false,
        };
        if (clearRecord) {
             countQuery.createdAt = { $gt: clearRecord.clearedAt };
        }

        const unSeenCount = await Messages.countDocuments(countQuery);

        try {
          const { data } = await axios.get(
            `${process.env.USER_SERVICES}/api/v1/user/${otherUserId}`
          );
          return {
            user: data,
            chat: {
              ...chat.toObject(),
              latestMessage: chat.latestMessage || null,
              unSeenCount,
            },
          };
        } catch (error) {
          console.log(error);
          return {
            user: { _id: otherUserId, name: "Unknown User" },
            chat: {
              ...chat.toObject(),
              latestMessage: chat.latestMessage || null,
              unSeenCount,
            },
          };
        }
      })
    );
    res.status(200).json({
      chats: chatWithUser,
    });
  }
);

export const sendMessage = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const senderId = req.user?._id;
    const { chatId, text, replyTo } = req.body;
    const imageFile = req.file;

    if (!senderId) {
      throw new APIError("Unauthorized", 401);
    }

    if (!chatId) {
      throw new APIError("ChatId Required", 400);
    }

    // Allow sending if just replyTo is present? No, usually needs text/image.
    if (!text && !imageFile) {
      throw new APIError("Either Text or Image is Required", 400);
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      throw new APIError("Chat not found!", 404);
    }

    const isUserInChat = chat?.users.some(
      (userId) => userId.toString() === senderId.toString()
    );

    if (!isUserInChat) {
      throw new APIError("You are not a participant of this chat", 403);
    }

    const otherUserId = chat?.users.find(
      (userId) => userId.toString() !== senderId.toString()
    );

    if (!otherUserId) {
      throw new APIError("No other user", 401);
    }

    // SOCKET SETUP

    const receiverSocketId = getReceiverSocketId(otherUserId.toString());
    let isReceiverInChatRoom = false;

    if (receiverSocketId) {
      const receiverSocket = io.sockets.sockets.get(receiverSocketId);
      if (receiverSocket && receiverSocket.rooms.has(chatId)) {
        isReceiverInChatRoom = true;
      }
    }

    let messageData: any = {
      chatId: chatId,
      sender: senderId,
      seen: isReceiverInChatRoom,
      seenAt: isReceiverInChatRoom ? new Date() : undefined,
      replyTo: replyTo || null,
    };

    if (imageFile) {
      messageData.image = {
        url: imageFile.path,
        publicId: imageFile.filename,
      };
      messageData.messageType = "image";
      messageData.text = text || "";
    } else {
      messageData.text = text;
      messageData.messageType = "text";
    }

    const message = new Messages(messageData);

    const savedMessage = await message.save();
    
    // Populate replyTo if it exists before sending via socket
    if (savedMessage.replyTo) {
        await savedMessage.populate("replyTo");
    }

    const latestMessageText = imageFile ? "📷 Image" : text;

    await Chat.findByIdAndUpdate(
      chatId,
      {
        latestMessage: {
          text: latestMessageText,
          sender: senderId,
        },
        updatedAt: new Date(),
      },
      { new: true }
    );

    // Remove recipient from deletedFor if present (so chat reappears)
    if (chat.deletedFor.includes(otherUserId.toString())) {
        await Chat.findByIdAndUpdate(chatId, {
            $pull: { deletedFor: otherUserId.toString() }
        });
    }

    //emit to sockets
    io.to(chatId).emit("newMessage", savedMessage);

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", savedMessage);
    }

    const senderSocketId = getReceiverSocketId(senderId.toString());
    if (senderSocketId) {
      io.to(senderSocketId).emit("newMessage", savedMessage);
    }

    if (isReceiverInChatRoom && senderSocketId) {
      io.to(senderSocketId).emit("messagesSeen", {
        chatId: chatId,
        seenBy: otherUserId,
        messageIds: [savedMessage._id],
      });
    }

    res.status(201).json({
      message: savedMessage,
      sender: senderId,
    });
  }
);

export const getMessagesByChat = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user._id;
    const { chatId } = req.params;
    const { limit = "20", before } = req.query; // Pagination params

    if (!userId) {
      throw new APIError("Unauthorized", 401);
    }
    if (!chatId) {
      throw new APIError("ChatId required!", 400);
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      throw new APIError("Chat not found!", 404);
    }
    
    // Check if user is participant
    const isUserInChat = chat.users.some(
      (id) => id.toString() === userId.toString()
    );

    if (!isUserInChat) {
      throw new APIError("You are not a participant of this chat", 403);
    }

    // Mark unseen messages as seen (only if fetching latest messages i.e. no 'before' cursor)
    // Actually, we should probably mark them seen anyway if we are opening the chat.
    // However, if we scroll up, we don't need to re-mark. 
    // Let's keep logic: if no 'before', it means we actally opened the chat => mark seen.
    if (!before) {
        await Messages.updateMany(
            {
                chatId: chatId,
                sender: { $ne: userId },
                seen: false,
            },
            {
                seen: true,
                seenAt: new Date(),
            }
        );
    }

    // Pagination Logic
    const query: any = { chatId };
    
    if (before) {
        // Fetch messages OLDER than the 'before' message ID (or timestamp if we used that)
        // Using _id is efficient for Mongo if creation is roughly sequential, but better safely use createdAt + _id for stable sort.
        // Actually, standardized way: use _id lt.
        // But to be safe with sorting:
        const beforeMessage = await Messages.findById(before);
        if(beforeMessage) {
            query.createdAt = { ...query.createdAt, $lt: beforeMessage.createdAt };
        }
    }

    // Filter by chatClearedAt
    const clearRecord = chat.chatClearedAt?.find(c => c.userId === userId.toString());
    if (clearRecord) {
        query.createdAt = { ...query.createdAt, $gt: clearRecord.clearedAt };
    }

    const messages = await Messages.find(query)
        .sort({ createdAt: -1 }) // Get latest first for pagination
        .limit(Number(limit))
        .populate("replyTo");

    // Reverse to show in chronological order on client
    const reversedMessages = messages.reverse();

    const otherUserId = chat.users.find((id) => id != userId);
    try {
      // Only fetch user data if it's the first page/load
      let userData = null;
      if (!before) {
          const { data } = await axios.get(
            `${process.env.USER_SERVICES}/api/v1/user/${otherUserId}`
          );
          userData = data;
          
           // Emit 'messagesSeen' event if we marked messages as seen
             const messagesToMarkSeen = await Messages.find({
                chatId: chatId,
                sender: { $ne: userId },
                seen: false, // Wait, we just updated them. We should have captured IDs before update or just emit for all unread.
                // Re-querying IS redundancy. Better optimization:
            });
            // Actually, we updated them above. 
            // Let's emit for the whole chat "seen" event or simpler: just notify other user we opened the chat. 
            // For now, let's keep it simple: if we are loading fresh (!before), we emit seen.
            const otherUserSocketId = getReceiverSocketId(otherUserId?.toString() || "");
            if (otherUserSocketId) {
                 io.to(otherUserSocketId).emit("messagesSeen", {
                    chatId: chatId,
                    seenBy: userId,
                    // If we want specific IDs we'd need to track them.
                    // For now, let's just say "all in this chat seen by user". 
                    // The client can update all delivered double ticks to blue.
                 });
            }
      }

      res.json({
        messages: reversedMessages,
        user: userData,
        hasMore: messages.length === Number(limit), // Simple check
      });
    } catch (error) {
      console.log(error);
      res.json({
        messages: reversedMessages,
        user: { _id: otherUserId, name: "Unknown user" },
        hasMore: messages.length === Number(limit),
      });
    }
  }
);

export const reactToMessage = asyncHandler(
    async (req: AuthenticatedRequest, res) => {
        const userId = req.user?._id;
        const { messageId } = req.params;
        const { emoji } = req.body;

        if (!userId) throw new APIError("Unauthorized", 401);
        
        const message = await Messages.findById(messageId);
        if(!message) throw new APIError("Message not found", 404);

        // Check if user already reacted with this emoji
        const existingReactionIndex = message.reactions.findIndex(
            (r: any) => r.userId === userId.toString() && r.emoji === emoji
        );

        if (existingReactionIndex > -1) {
            // Remove reaction (toggle)
            message.reactions.splice(existingReactionIndex, 1);
        } else {
            // Add reaction
            // Optional: Limit to 1 reaction per user? Or allow multiple? Whatsapp allows one per emoji essentially or replaces.
            // Let's assume we remove any other reaction by this user and add the new one, similar to many apps, OR just push.
            // For now, let's just push, but if we want toggle behavior, we might want to remove ANY previous reaction by this user if we want single reaction.
            // Let's go with: Remove *any* reaction by this user, then add new one (if it was different).
            // Actually, WhatsApp allows multiple reactions on some platforms, but usually it's one.
            // Let's implement: Toggle if same emoji. Replace if different emoji.
            
            const userReactionIndex = message.reactions.findIndex((r: any) => r.userId === userId.toString());
            if (userReactionIndex > -1) {
                message.reactions.splice(userReactionIndex, 1);
            }
            message.reactions.push({ userId: userId.toString(), emoji });
        }

        await message.save();

        // Emit socket event
        io.to(message.chatId.toString()).emit("messageReaction", {
            messageId,
            reactions: message.reactions,
        });

        res.json({ success: true, reactions: message.reactions });
    }
);


export const deleteMessageForMe = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { messageIds } = req.body;

    if (!userId) throw new APIError("Unauthorized", 404);

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      throw new APIError("messageIds must be a non-empty array", 400);
    }
    await Messages.updateMany(
      {
        _id: { $in: messageIds },
        deletedFor: { $ne: userId },
      },
      {
        $addToSet: { deletedFor: userId },
      }
    );

    res.json({
      success: true,
      message: "Messages deleted for you",
    });
  }
);

export const deleteMessageForEveryone = asyncHandler(
  async (req: AuthenticatedRequest, res) => {
    const userId = req.user?._id;
    const { messageIds } = req.body;

    if (!userId) throw new APIError("Unauthorized", 401);
    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      throw new APIError("Message IDs are required", 400);
    }

    const messages = await Messages.find({
      _id: { $in: messageIds },
      sender: userId,
      deletedForEveryone: false,
    });

    if (!messages.length) {
      throw new APIError("No messages found to delete", 404);
    }

    const imagePublicIds = messages
      .filter((msg) => msg.image?.publicId)
      .map((msg) => msg.image!.publicId);

    if (imagePublicIds.length) {
      await Promise.all(
      imagePublicIds.map((id: string) => cloudinary.uploader.destroy(id))
      );
    }

    await Messages.updateMany(
      { _id: { $in: messages.map((m: any) => m._id) } },
      {
        $set: {
          deletedForEveryone: true,
          text: "This message was deleted",
          image: undefined,
        },
      }
    );
    const chatId = messages[0].chatId.toString();

    io.to(chatId).emit("messagesDeleted", {
      messageIds: messages.map((m: any) => m._id),
      chatId,
    });

    res.json({
      success: true,
      deletedCount: messages.length,
    });
  }
);

export const deleteChatForMe = asyncHandler(async (req:AuthenticatedRequest, res) => {
  const userId = req.user?._id;
  const { chatId } = req.params;

  if (!userId) throw new APIError("Unauthorized", 401);

  const chat = await Chat.findById(chatId);
  if (!chat) throw new APIError("Chat not found", 404);

  // Update chatClearedAt
  const existingClearIndex = chat.chatClearedAt?.findIndex(c => c.userId === userId.toString());
  if (existingClearIndex !== undefined && existingClearIndex > -1) {
      chat.chatClearedAt[existingClearIndex].clearedAt = new Date();
  } else {
      if(!chat.chatClearedAt) chat.chatClearedAt = [];
      chat.chatClearedAt.push({ userId: userId.toString(), clearedAt: new Date() });
  }

  // Add to deletedFor (to hide from sidebar)
  if (!chat.deletedFor.includes(userId)) {
    chat.deletedFor.push(userId);
  }
  
  await chat.save();

  res.json({ success: true });
});

export const deleteChatForever = asyncHandler(async (req, res) => {
  const { chatId } = req.params;

  const messages = await Messages.find({ chatId });

  for (const msg of messages) {
    if (msg.image?.publicId) {
      await cloudinary.uploader.destroy(msg.image.publicId);
    }
  }

  await Messages.deleteMany({ chatId });
  await Chat.findByIdAndDelete(chatId);

  io.to(chatId).emit("chatDeleted", { chatId });

  res.json({ success: true });
});

