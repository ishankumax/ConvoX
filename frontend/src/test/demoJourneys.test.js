import { describe, it, expect, beforeEach, vi } from "vitest";
import { useChatStore } from "../store/useChatStore";
import { useFriendStore } from "../store/useFriendStore";
import { useCallStore } from "../store/useCallStore";
import {
  useThemeStore,
  ACCENT_COLORS,
  WALLPAPERS,
  BUBBLE_STYLES,
} from "../store/useThemeStore";
import { DEMO_USERS, DEMO_MESSAGES_BY_USER, DEMO_CALL_HISTORY } from "../data/demoData";

vi.mock("react-hot-toast", () => ({
  default: Object.assign(vi.fn(), {
    error: vi.fn(),
    success: vi.fn(),
  }),
}));

vi.mock("../lib/axios", () => ({
  axiosInstance: {
    get: vi.fn().mockRejectedValue(new Error("Offline demo mode")),
    post: vi.fn().mockRejectedValue(new Error("Offline demo mode")),
    put: vi.fn().mockRejectedValue(new Error("Offline demo mode")),
    delete: vi.fn().mockRejectedValue(new Error("Offline demo mode")),
  },
}));

describe("ConvoX Evaluation-Ready Demo Journeys", () => {
  beforeEach(() => {
    useChatStore.getState().resetDemoChats();
    useFriendStore.getState().resetDemoFriends();
    useCallStore.getState().resetDemoCalls();
  });

  it("seeds 10 demo contacts each with 10+ rich messages and varied presence states", () => {
    expect(DEMO_USERS.length).toBeGreaterThanOrEqual(8);
    expect(DEMO_USERS.length).toBeLessThanOrEqual(12);

    const presences = new Set(DEMO_USERS.map((u) => u.presence));
    expect(presences.has("online")).toBe(true);
    expect(presences.has("recent")).toBe(true);
    expect(presences.has("offline")).toBe(true);

    DEMO_USERS.forEach((user) => {
      const thread = DEMO_MESSAGES_BY_USER[user._id];
      expect(Array.isArray(thread)).toBe(true);
      expect(thread.length).toBeGreaterThanOrEqual(10);
    });

    expect(DEMO_CALL_HISTORY.length).toBeGreaterThanOrEqual(5);
  });

  it("persists sent messages, replies, reaction toggles, pinning, and deletion across chat switches", async () => {
    const chat = useChatStore.getState();
    const firstUser = DEMO_USERS[0];
    const secondUser = DEMO_USERS[1];

    // Send a message with a quoted reply to Sarah
    chat.setReplyingTo(chat.messages[0]);
    await useChatStore.getState().sendMessage({ text: "Evaluation test message" });

    let currentMsgs = useChatStore.getState().messages;
    const added = currentMsgs[currentMsgs.length - 1];
    expect(added.text).toBe("Evaluation test message");
    expect(added.replyTo).toBeTruthy();

    // Toggle emoji reaction on and off
    await useChatStore.getState().addReaction(added._id, "🔥");
    expect(
      useChatStore.getState().messages.find((m) => m._id === added._id).reactions
    ).toHaveLength(1);

    await useChatStore.getState().addReaction(added._id, "🔥");
    expect(
      useChatStore.getState().messages.find((m) => m._id === added._id).reactions
    ).toHaveLength(0);

    // Switch to another contact and back — verify persistence
    useChatStore.getState().setSelectedUser(secondUser);
    await useChatStore.getState().getMessages(secondUser._id);
    expect(useChatStore.getState().selectedUser._id).toBe(secondUser._id);

    useChatStore.getState().setSelectedUser(firstUser);
    await useChatStore.getState().getMessages(firstUser._id);
    expect(
      useChatStore.getState().messages.some((m) => m._id === added._id)
    ).toBe(true);

    // Delete message
    await useChatStore.getState().deleteMessage(added._id);
    expect(
      useChatStore.getState().messages.some((m) => m._id === added._id)
    ).toBe(false);

    // Pin toggle
    const initialPinned = useChatStore.getState().pinnedUserIds.includes(secondUser._id);
    useChatStore.getState().togglePinConversation(secondUser._id);
    expect(useChatStore.getState().pinnedUserIds.includes(secondUser._id)).toBe(!initialPinned);
  });

  it("supports friend discovery search, sending requests, and accepting/rejecting pending requests", async () => {
    const friendsStore = useFriendStore.getState();
    expect(friendsStore.pendingRequests.length).toBe(2);

    // Search discoverable user by friend code
    const found = await friendsStore.searchUserByCode("ZOE404");
    expect(found?.fullName).toBe("Zoe Martinez");

    // Send friend request
    await useFriendStore.getState().sendFriendRequest("ZOE404");
    expect(useFriendStore.getState().sentRequestIds).toContain(found._id);

    // Accept first pending request -> adds to chat sidebar users
    const firstPending = useFriendStore.getState().pendingRequests[0];
    await useFriendStore.getState().acceptFriendRequest(firstPending.senderId._id);
    expect(
      useChatStore.getState().users.some((u) => u._id === firstPending.senderId._id)
    ).toBe(true);

    // Reject second pending request -> clears remaining pending request
    const remaining = useFriendStore.getState().pendingRequests[0];
    await useFriendStore.getState().rejectFriendRequest(remaining.senderId._id);
    expect(useFriendStore.getState().pendingRequests).toHaveLength(0);
  });

  it("supports interactive demo incoming & outgoing call simulation and logs to callHistory", async () => {
    const initialCount = useCallStore.getState().callHistory.length;

    // Simulate incoming call and decline it
    useCallStore.getState().simulateIncomingCall(DEMO_USERS[0], "video");
    expect(useCallStore.getState().callStatus).toBe("ringing");
    expect(useCallStore.getState().incomingCall?.isDemo).toBe(true);

    await useCallStore.getState().rejectCall();
    expect(useCallStore.getState().callStatus).toBe("idle");
    expect(useCallStore.getState().callHistory.length).toBe(initialCount + 1);
    expect(useCallStore.getState().callHistory[0].status).toBe("rejected");

    // Simulate incoming call, accept, mute, toggle video, and end
    useCallStore.getState().simulateIncomingCall(DEMO_USERS[1], "video");
    await useCallStore.getState().answerCall();
    expect(useCallStore.getState().callStatus).toBe("connected");

    useCallStore.getState().toggleMute();
    useCallStore.getState().toggleVideo();
    expect(useCallStore.getState().isMuted).toBe(true);
    expect(useCallStore.getState().isVideoOff).toBe(true);

    await useCallStore.getState().endCall();
    expect(useCallStore.getState().callStatus).toBe("idle");
    expect(useCallStore.getState().callHistory.length).toBe(initialCount + 2);
    expect(useCallStore.getState().callHistory[0].status).toBe("completed");
  });

  it("exposes all 8 accent colors, 6 wallpapers, 3 bubble styles, and persists theme preferences", () => {
    expect(Object.keys(ACCENT_COLORS)).toHaveLength(8);
    expect(Object.keys(WALLPAPERS)).toHaveLength(6);
    expect(Object.keys(BUBBLE_STYLES)).toHaveLength(3);

    const themeStore = useThemeStore.getState();
    themeStore.setTheme("light");
    themeStore.setAccentColor("purple");
    themeStore.setChatWallpaper("doodle");
    themeStore.setBubbleStyle("pill");

    const updated = useThemeStore.getState();
    expect(updated.theme).toBe("light");
    expect(updated.accentColor).toBe("purple");
    expect(updated.chatWallpaper).toBe("doodle");
    expect(updated.bubbleStyle).toBe("pill");
  });
});
