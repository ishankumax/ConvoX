import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  getMessages,
  getUsersForSidebar,
  sendMessage,
  markMessagesSeen,
  addReaction,
  getUnreadCounts,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/unread-counts", protectRoute, getUnreadCounts);
router.get("/:id", protectRoute, getMessages);
router.post("/send/:id", protectRoute, sendMessage);

// Mark all messages from :senderId as seen
router.put("/:senderId/seen", protectRoute, markMessagesSeen);

// Add/update emoji reaction to a message
router.post("/:messageId/react", protectRoute, addReaction);

export default router;
