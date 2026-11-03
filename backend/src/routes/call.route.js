import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  logCall,
  getCallHistory,
  getAllCalls,
  markCallsSeen,
  getMissedCallCount,
} from "../controllers/call.controller.js";

const router = express.Router();

// Log a call (called by client after call ends)
router.post("/log", protectRoute, logCall);

// Get call history with a specific user
router.get("/history/:userId", protectRoute, getCallHistory);

// Get all calls for current user (for the calls tab)
router.get("/all", protectRoute, getAllCalls);

// Missed call management
router.get("/missed/count", protectRoute, getMissedCallCount);
router.put("/missed/seen", protectRoute, markCallsSeen);

export default router;
