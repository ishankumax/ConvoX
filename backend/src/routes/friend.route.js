import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  generateFriendCode,
  getFriendCode,
  sendFriendRequest,
  getPendingFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriends,
  removeFriend,
  getUserByFriendCode,
} from "../controllers/friend.controller.js";

const router = express.Router();

// Get or generate friend code
router.get("/code", protectRoute, getFriendCode);
router.post("/generate-code", protectRoute, generateFriendCode);

// Friend request operations
router.post("/send-request", protectRoute, sendFriendRequest);
router.get("/requests/pending", protectRoute, getPendingFriendRequests);
router.post("/accept-request", protectRoute, acceptFriendRequest);
router.post("/reject-request", protectRoute, rejectFriendRequest);

// Friends list
router.get("/list", protectRoute, getFriends);
router.post("/remove", protectRoute, removeFriend);

// Get user by friend code
router.get("/user/:friendCode", protectRoute, getUserByFriendCode);

export default router;
