import Call from "../models/call.model.js";

// Log a completed/missed/rejected call to DB
export const logCall = async (req, res) => {
  try {
    const { callId, recipientId, callType, status, duration, startTime, endTime, endReason } =
      req.body;
    const callerId = req.user._id;

    if (!callId || !recipientId || !callType || !status || !startTime) {
      return res.status(400).json({ error: "Missing required call fields" });
    }

    // Upsert to avoid duplicate logs if both sides try to save
    const call = await Call.findOneAndUpdate(
      { callId },
      {
        callId,
        callerId,
        recipientId,
        callType,
        status,
        duration: duration || 0,
        startTime: new Date(startTime),
        endTime: endTime ? new Date(endTime) : undefined,
        endReason: endReason || "normal",
      },
      { upsert: true, new: true }
    );

    res.status(201).json(call);
  } catch (error) {
    console.error("Error in logCall controller:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get call history between logged-in user and another user
export const getCallHistory = async (req, res) => {
  try {
    const myId = req.user._id;
    const { userId } = req.params;

    const calls = await Call.find({
      $or: [
        { callerId: myId, recipientId: userId },
        { callerId: userId, recipientId: myId },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("callerId", "fullName profilePic")
      .populate("recipientId", "fullName profilePic");

    res.status(200).json(calls);
  } catch (error) {
    console.error("Error in getCallHistory controller:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get all calls for the logged-in user (for call log tab)
export const getAllCalls = async (req, res) => {
  try {
    const myId = req.user._id;

    const calls = await Call.find({
      $or: [{ callerId: myId }, { recipientId: myId }],
    })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate("callerId", "fullName profilePic")
      .populate("recipientId", "fullName profilePic");

    res.status(200).json(calls);
  } catch (error) {
    console.error("Error in getAllCalls controller:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Mark missed calls as seen
export const markCallsSeen = async (req, res) => {
  try {
    const myId = req.user._id;

    await Call.updateMany(
      { recipientId: myId, status: "missed", isSeen: false },
      { $set: { isSeen: true } }
    );

    res.status(200).json({ message: "Calls marked as seen" });
  } catch (error) {
    console.error("Error in markCallsSeen controller:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get unseen missed call count
export const getMissedCallCount = async (req, res) => {
  try {
    const myId = req.user._id;

    const count = await Call.countDocuments({
      recipientId: myId,
      status: "missed",
      isSeen: false,
    });

    res.status(200).json({ count });
  } catch (error) {
    console.error("Error in getMissedCallCount controller:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};
