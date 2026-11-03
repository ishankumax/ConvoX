import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

export const DEMO_USERS = [
  {
    _id: "demo_user_sarah",
    fullName: "Sarah Connor",
    email: "sarah@example.com",
    profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
  },
  {
    _id: "demo_user_alex",
    fullName: "Alex Rivera",
    email: "alex@example.com",
    profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
  },
  {
    _id: "demo_user_elena",
    fullName: "Elena Rostova",
    email: "elena@example.com",
    profilePic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  },
];

export const useChatStore = create((set, get) => ({
  messages: [],
  users: DEMO_USERS,
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  typingUsers: {},          // { userId: true/false }
  unreadCounts: {},         // { userId: count }

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data && res.data.length > 0 ? res.data : DEMO_USERS });
    } catch (error) {
      set({ users: DEMO_USERS });
    } finally {
      set({ isUsersLoading: false });
    }
  },

  // Fetch initial unread counts from the backend
  fetchUnreadCounts: async () => {
    try {
      const res = await axiosInstance.get("/messages/unread-counts");
      set({ unreadCounts: res.data });
    } catch (error) {
      // Non-blocking in demo mode
    }
  },

  getMessages: async (userId) => {
    set({ isMessagesLoading: true });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      set({ messages: res.data });
    } catch (error) {
      const currentAuthId = useAuthStore.getState().authUser?._id || "demo_user_1";
      set({
        messages: [
          {
            _id: `msg_1_${userId}`,
            senderId: userId,
            receiverId: currentAuthId,
            text: "Hey! Welcome to Socket Talk 👋",
            createdAt: new Date(Date.now() - 3600000).toISOString(),
            status: "seen",
          },
          {
            _id: `msg_2_${userId}`,
            senderId: currentAuthId,
            receiverId: userId,
            text: "Hello! Testing the chat.",
            createdAt: new Date(Date.now() - 1800000).toISOString(),
            status: "seen",
          },
        ],
      });
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages } = get();
    try {
      const res = await axiosInstance.post(`/messages/send/${selectedUser._id}`, messageData);
      set({ messages: [...messages, res.data] });
    } catch (error) {
      const currentAuthId = useAuthStore.getState().authUser?._id || "demo_user_1";
      const demoMsg = {
        _id: `msg_${Date.now()}`,
        senderId: currentAuthId,
        receiverId: selectedUser._id,
        text: messageData.text || "",
        image: messageData.image || null,
        createdAt: new Date().toISOString(),
        status: "sent",
      };
      set({ messages: [...messages, demoMsg] });
    }
  },

  // Mark messages from selectedUser as seen + clear their unread badge
  markMessagesAsSeen: async (senderId) => {
    try {
      await axiosInstance.put(`/messages/${senderId}/seen`);

      // Update local message statuses
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.senderId === senderId && msg.status !== "seen"
            ? { ...msg, status: "seen" }
            : msg
        ),
        // Clear unread count for this sender
        unreadCounts: { ...state.unreadCounts, [senderId]: 0 },
      }));

      // Emit socket event so the sender knows
      const socket = useAuthStore.getState().socket;
      if (socket) {
        socket.emit("messages:seen", { senderId });
      }
    } catch (error) {
      // Local fallback
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.senderId === senderId && msg.status !== "seen"
            ? { ...msg, status: "seen" }
            : msg
        ),
        unreadCounts: { ...state.unreadCounts, [senderId]: 0 },
      }));
    }
  },

  // Add/update emoji reaction
  addReaction: async (messageId, emoji) => {
    const authUser = useAuthStore.getState().authUser;
    try {
      await axiosInstance.post(`/messages/${messageId}/react`, { emoji });

      set((state) => ({
        messages: state.messages.map((msg) => {
          if (msg._id !== messageId) return msg;
          const existing = msg.reactions || [];
          const filtered = existing.filter(
            (r) => r.userId !== authUser._id && r.userId?._id !== authUser._id
          );
          return {
            ...msg,
            reactions: emoji ? [...filtered, { userId: authUser._id, emoji }] : filtered,
          };
        }),
      }));
    } catch (error) {
      set((state) => ({
        messages: state.messages.map((msg) => {
          if (msg._id !== messageId) return msg;
          const existing = msg.reactions || [];
          const filtered = existing.filter(
            (r) => r.userId !== authUser._id && r.userId?._id !== authUser._id
          );
          return {
            ...msg,
            reactions: emoji ? [...filtered, { userId: authUser._id, emoji }] : filtered,
          };
        }),
      }));
    }
  },

  // Real-time subscriptions
  subscribeToMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    // New incoming message
    socket.on("newMessage", (newMessage) => {
      const isFromSelected = newMessage.senderId === selectedUser._id;

      if (isFromSelected) {
        // Chat is open — append and auto-mark seen
        set({ messages: [...get().messages, newMessage] });
        get().markMessagesAsSeen(selectedUser._id);
      }
    });

    // Our sent message was seen by peer
    socket.on("messages:seen", ({ seenBy }) => {
      if (seenBy !== selectedUser._id) return;
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.status !== "seen" ? { ...msg, status: "seen" } : msg
        ),
      }));
    });

    // Message status update (delivered)
    socket.on("message:status-update", ({ messageId, status }) => {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === messageId ? { ...msg, status } : msg
        ),
      }));
    });

    // Emoji reaction update from peer
    socket.on("message:react", ({ messageId, reactions }) => {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === messageId ? { ...msg, reactions } : msg
        ),
      }));
    });

    // Typing indicators
    socket.on("typing:start", ({ senderId }) => {
      if (senderId !== selectedUser._id) return;
      set((state) => ({
        typingUsers: { ...state.typingUsers, [senderId]: true },
      }));
    });

    socket.on("typing:stop", ({ senderId }) => {
      if (senderId !== selectedUser._id) return;
      set((state) => ({
        typingUsers: { ...state.typingUsers, [senderId]: false },
      }));
    });
  },

  unsubscribeFromMessages: () => {
    const socket = useAuthStore.getState().socket;
    if (!socket) return;
    socket.off("newMessage");
    socket.off("messages:seen");
    socket.off("message:status-update");
    socket.off("message:react");
    socket.off("typing:start");
    socket.off("typing:stop");
  },

  setSelectedUser: (selectedUser) => {
    set({ selectedUser });
    // Clear unread badge immediately when opening a chat
    if (selectedUser) {
      set((state) => ({
        unreadCounts: { ...state.unreadCounts, [selectedUser._id]: 0 },
      }));
    }
  },
}));
