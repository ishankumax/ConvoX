import User from "../models/user.model.js";
import crypto from "crypto";

// Generate a unique friend code for user
export const generateFriendCode = async (req, res) => {
  try {
    const userId = req.user._id;
    let user = await User.findById(userId);

    if (!user.friendCode) {
      // Generate a unique 6-character alphanumeric code
      user.friendCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      await user.save();
    }

    res.status(200).json({ friendCode: user.friendCode });
  } catch (error) {
    console.error("Error in generateFriendCode:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get user's friend code
export const getFriendCode = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user.friendCode) {
      // Generate if doesn't exist
      user.friendCode = crypto.randomBytes(3).toString("hex").toUpperCase();
      await user.save();
    }

    res.status(200).json({ friendCode: user.friendCode });
  } catch (error) {
    console.error("Error in getFriendCode:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Send friend request using friend code
export const sendFriendRequest = async (req, res) => {
  try {
    const { friendCode } = req.body;
    const senderId = req.user._id;

    if (!friendCode) {
      return res.status(400).json({ error: "Friend code is required" });
    }

    // Find user by friend code
    const receiverUser = await User.findOne({ friendCode: friendCode.toUpperCase() });
    if (!receiverUser) {
      return res.status(404).json({ error: "User not found" });
    }

    if (receiverUser._id.toString() === senderId.toString()) {
      return res.status(400).json({ error: "Cannot add yourself as a friend" });
    }

    // Check if already friends
    if (receiverUser.friends.includes(senderId)) {
      return res.status(400).json({ error: "Already friends with this user" });
    }

    // Check if request already sent
    const existingRequest = receiverUser.friendRequests.find(
      (req) => req.senderId.toString() === senderId.toString() && req.status === "pending"
    );

    if (existingRequest) {
      return res.status(400).json({ error: "Friend request already sent" });
    }

    // Add friend request
    receiverUser.friendRequests.push({
      senderId,
      status: "pending",
    });

    await receiverUser.save();

    res.status(200).json({
      message: "Friend request sent successfully",
      receiverId: receiverUser._id,
    });
  } catch (error) {
    console.error("Error in sendFriendRequest:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get pending friend requests
export const getPendingFriendRequests = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).populate("friendRequests.senderId", "-password");

    const pendingRequests = user.friendRequests.filter((req) => req.status === "pending");

    res.status(200).json(pendingRequests);
  } catch (error) {
    console.error("Error in getPendingFriendRequests:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Accept friend request
export const acceptFriendRequest = async (req, res) => {
  try {
    const { senderId } = req.body;
    const userId = req.user._id;

    if (!senderId) {
      return res.status(400).json({ error: "Sender ID is required" });
    }

    // Find the current user and update the friend request status
    const user = await User.findById(userId);
    const requestIndex = user.friendRequests.findIndex(
      (req) => req.senderId.toString() === senderId && req.status === "pending"
    );

    if (requestIndex === -1) {
      return res.status(404).json({ error: "Friend request not found" });
    }

    // Update request status to accepted
    user.friendRequests[requestIndex].status = "accepted";

    // Add sender to friends
    if (!user.friends.includes(senderId)) {
      user.friends.push(senderId);
    }

    await user.save();

    // Add current user to sender's friends
    const senderUser = await User.findById(senderId);
    if (!senderUser.friends.includes(userId)) {
      senderUser.friends.push(userId);
    }
    await senderUser.save();

    res.status(200).json({ message: "Friend request accepted" });
  } catch (error) {
    console.error("Error in acceptFriendRequest:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Reject friend request
export const rejectFriendRequest = async (req, res) => {
  try {
    const { senderId } = req.body;
    const userId = req.user._id;

    if (!senderId) {
      return res.status(400).json({ error: "Sender ID is required" });
    }

    const user = await User.findById(userId);
    const requestIndex = user.friendRequests.findIndex(
      (req) => req.senderId.toString() === senderId && req.status === "pending"
    );

    if (requestIndex === -1) {
      return res.status(404).json({ error: "Friend request not found" });
    }

    // Remove the request
    user.friendRequests.splice(requestIndex, 1);
    await user.save();

    res.status(200).json({ message: "Friend request rejected" });
  } catch (error) {
    console.error("Error in rejectFriendRequest:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get friends list
export const getFriends = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).populate("friends", "-password");

    res.status(200).json(user.friends);
  } catch (error) {
    console.error("Error in getFriends:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Remove friend
export const removeFriend = async (req, res) => {
  try {
    const { friendId } = req.body;
    const userId = req.user._id;

    if (!friendId) {
      return res.status(400).json({ error: "Friend ID is required" });
    }

    // Remove friend from current user's friends list
    const user = await User.findById(userId);
    user.friends = user.friends.filter((id) => id.toString() !== friendId);
    await user.save();

    // Remove current user from friend's friends list
    const friend = await User.findById(friendId);
    friend.friends = friend.friends.filter((id) => id.toString() !== userId.toString());
    await friend.save();

    res.status(200).json({ message: "Friend removed successfully" });
  } catch (error) {
    console.error("Error in removeFriend:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get user by friend code (to display user info before sending request)
export const getUserByFriendCode = async (req, res) => {
  try {
    const { friendCode } = req.params;

    const user = await User.findOne({ friendCode: friendCode.toUpperCase() }).select(
      "-password -friendRequests"
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error in getUserByFriendCode:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
