import User from "../models/user.model.js";
import Message from "../models/message.model.js";

import cloudinary from "../lib/cloudinary.js";
import { getReceiverSocketId, getReceiverSocketIds, io } from "../lib/socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user._id;
    const user = await User.findById(loggedInUserId).populate("friends", "-password");
    res.status(200).json(user.friends || []);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Returns { [senderId]: unreadCount } for all friends with unseen messages
export const getUnreadCounts = async (req, res) => {
  try {
    const myId = req.user._id;

    const counts = await Message.aggregate([
      {
        $match: {
          receiverId: myId,
          status: { $ne: "seen" },
        },
      },
      {
        $group: {
          _id: "$senderId",
          count: { $sum: 1 },
        },
      },
    ]);

    // Convert array to { senderId: count } map
    const result = {};
    counts.forEach(({ _id, count }) => {
      result[_id.toString()] = count;
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Error in getUnreadCounts:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user._id;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });

    // Mark messages FROM the other user as delivered when fetched
    await Message.updateMany(
      { senderId: userToChatId, receiverId: myId, status: "sent" },
      { $set: { status: "delivered" } }
    );

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user._id;

    // Check if sender and receiver are friends
    const sender = await User.findById(senderId);
    if (!sender.friends.includes(receiverId)) {
      return res.status(403).json({ error: "You can only message your friends" });
    }

    let imageUrl;
    if (image) {
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    // Determine initial status: if receiver is online, set delivered immediately
    const receiverSocketIds = getReceiverSocketIds(receiverId);
    const initialStatus = receiverSocketIds.length > 0 ? "delivered" : "sent";

    const newMessage = new Message({
      senderId,
      receiverId,
      text,
      image: imageUrl,
      status: initialStatus,
    });

    await newMessage.save();

    // Real-time: emit new message to all receiver sockets
    receiverSocketIds.forEach((sid) => {
      io.to(sid).emit("newMessage", newMessage);
    });

    // Notify sender that message was delivered (if receiver is online)
    if (initialStatus === "delivered") {
      const senderSocketIds = getReceiverSocketIds(senderId.toString());
      senderSocketIds.forEach((sid) => {
        io.to(sid).emit("message:status-update", {
          messageId: newMessage._id,
          status: "delivered",
        });
      });
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const markMessagesSeen = async (req, res) => {
  try {
    const { senderId } = req.params;
    const myId = req.user._id;

    // Mark all messages from senderId to myId as seen
    const result = await Message.updateMany(
      {
        senderId: senderId,
        receiverId: myId,
        status: { $ne: "seen" },
      },
      { $set: { status: "seen" } }
    );

    if (result.modifiedCount > 0) {
      // Notify the sender that their messages were seen
      const senderSocketIds = getReceiverSocketIds(senderId);
      senderSocketIds.forEach((sid) => {
        io.to(sid).emit("messages:seen", { seenBy: myId.toString() });
      });
    }

    res.status(200).json({ message: "Messages marked as seen" });
  } catch (error) {
    console.log("Error in markMessagesSeen controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const addReaction = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { emoji } = req.body;
    const userId = req.user._id;

    const message = await Message.findById(messageId);
    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Remove existing reaction from this user (toggle or replace)
    message.reactions = message.reactions.filter(
      (r) => r.userId.toString() !== userId.toString()
    );

    // Add the new reaction (if emoji is empty string, it means "remove reaction")
    if (emoji) {
      message.reactions.push({ userId, emoji });
    }

    await message.save();

    // Broadcast to both participants
    const otherUserId =
      message.senderId.toString() === userId.toString()
        ? message.receiverId.toString()
        : message.senderId.toString();

    const otherSocketIds = getReceiverSocketIds(otherUserId);
    otherSocketIds.forEach((sid) => {
      io.to(sid).emit("message:react", {
        messageId,
        reactions: message.reactions,
      });
    });

    // Also update the reacting user's other sockets
    const mySocketIds = getReceiverSocketIds(userId.toString());
    mySocketIds.forEach((sid) => {
      io.to(sid).emit("message:react", {
        messageId,
        reactions: message.reactions,
      });
    });

    res.status(200).json(message);
  } catch (error) {
    console.log("Error in addReaction controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
