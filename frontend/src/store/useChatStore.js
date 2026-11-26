import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";
import {
  DEMO_USERS as SEEDED_USERS,
  DEMO_MESSAGES_BY_USER,
  DEMO_PINNED_USER_IDS,
  DEMO_UNREAD_COUNTS,
  DEMO_REPLIES_POOL,
} from "../data/demoData";

export const DEMO_USERS = SEEDED_USERS;

const cloneSeededMessages = () => {
  const copy = {};
  Object.entries(DEMO_MESSAGES_BY_USER).forEach(([uid, msgs]) => {
    copy[uid] = msgs.map((m) => ({
      ...m,
      reactions: m.reactions ? [...m.reactions] : [],
    }));
  });
  return copy;
};

const initialMessagesByUser = cloneSeededMessages();

export const useChatStore = create((set, get) => ({
  messages: initialMessagesByUser[DEMO_USERS[0]._id] || [],
  messagesByUser: initialMessagesByUser,
  users: DEMO_USERS,
  selectedUser: DEMO_USERS[0],
  pinnedUserIds: DEMO_PINNED_USER_IDS,
  replyingTo: null,
  isUsersLoading: false,
  isMessagesLoading: false,
  typingUsers: {},
  unreadCounts: { ...DEMO_UNREAD_COUNTS },

  resetDemoChats: () => {
    const fresh = cloneSeededMessages();
    set({
      users: DEMO_USERS,
      messagesByUser: fresh,
      selectedUser: DEMO_USERS[0],
      messages: fresh[DEMO_USERS[0]._id] || [],
      pinnedUserIds: [...DEMO_PINNED_USER_IDS],
      unreadCounts: { ...DEMO_UNREAD_COUNTS },
      typingUsers: {},
      replyingTo: null,
    });
  },

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      if (Array.isArray(res.data) && res.data.length > 0) {
        set({ users: res.data });
      }
    } catch {
      // Keep existing demo users (preserves any newly accepted demo friends)
      if (get().users.length === 0) {
        set({ users: DEMO_USERS });
      }
    } finally {
      set({ isUsersLoading: false });
    }
  },

  fetchUnreadCounts: async () => {
    try {
      const res = await axiosInstance.get("/messages/unread-counts");
      if (res.data && Object.keys(res.data).length > 0) {
        set({ unreadCounts: res.data });
      }
    } catch {
      // Keep seeded unread counts in demo mode
    }
  },

  getMessages: async (userId) => {
    const cached = get().messagesByUser[userId] || [];
    set({ messages: cached, isMessagesLoading: cached.length === 0 });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      if (Array.isArray(res.data)) {
        set((state) => ({
          messages: res.data,
          messagesByUser: { ...state.messagesByUser, [userId]: res.data },
        }));
      }
    } catch {
      // Serve persistent in-memory demo conversation thread
      const thread = get().messagesByUser[userId] || [];
      set({ messages: thread });
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  setReplyingTo: (message) => set({ replyingTo: message }),
  clearReplyingTo: () => set({ replyingTo: null }),

  togglePinConversation: (userId) => {
    const isPinned = get().pinnedUserIds.includes(userId);
    set((state) => ({
      pinnedUserIds: isPinned
        ? state.pinnedUserIds.filter((id) => id !== userId)
        : [userId, ...state.pinnedUserIds],
    }));
    toast.success(isPinned ? "Conversation unpinned" : "Conversation pinned");
  },

  sendMessage: async (messageData) => {
    const { selectedUser, messages, replyingTo } = get();
    if (!selectedUser) return;

    const targetId = selectedUser._id;
    const replyPayload = replyingTo
      ? {
          _id: replyingTo._id,
          senderName:
            replyingTo.senderId === selectedUser._id
              ? selectedUser.fullName
              : useAuthStore.getState().authUser?.fullName || "You",
          text: replyingTo.text || (replyingTo.image ? "Photo attachment" : ""),
        }
      : undefined;

    try {
      const res = await axiosInstance.post(`/messages/send/${targetId}`, messageData);
      const saved = replyPayload ? { ...res.data, replyTo: replyPayload } : res.data;
      const updated = [...messages, saved];
      set((state) => ({
        messages: updated,
        messagesByUser: { ...state.messagesByUser, [targetId]: updated },
        replyingTo: null,
      }));
    } catch {
      const currentAuthId = useAuthStore.getState().authUser?._id || "demo_user_1";
      const demoMsg = {
        _id: `msg_${Date.now()}`,
        senderId: currentAuthId,
        receiverId: targetId,
        text: messageData.text || "",
        image: messageData.image || null,
        replyTo: replyPayload,
        createdAt: new Date().toISOString(),
        status: "sent",
        reactions: [],
      };

      const existing = get().messagesByUser[targetId] || messages;
      const updated = [...existing, demoMsg];
      set((state) => ({
        messages: state.selectedUser?._id === targetId ? updated : state.messages,
        messagesByUser: { ...state.messagesByUser, [targetId]: updated },
        replyingTo: null,
      }));

      // Interactive real-time simulation for demo contacts who are online or recently active
      const peer = get().users.find((u) => u._id === targetId);
      const isResponsive = peer?.presence === "online" || peer?.presence === "recent";

      if (isResponsive) {
        // 1. Mark as delivered
        setTimeout(() => {
          set((state) => {
            const thread = (state.messagesByUser[targetId] || []).map((m) =>
              m._id === demoMsg._id && m.status === "sent" ? { ...m, status: "delivered" } : m
            );
            return {
              messages: state.selectedUser?._id === targetId ? thread : state.messages,
              messagesByUser: { ...state.messagesByUser, [targetId]: thread },
            };
          });
        }, 350);

        // 2. Show typing indicator
        setTimeout(() => {
          set((state) => ({
            typingUsers: { ...state.typingUsers, [targetId]: true },
          }));
        }, 700);

        // 3. Mark seen & deliver contextual reply
        setTimeout(() => {
          const replyText =
            DEMO_REPLIES_POOL[Math.floor(Math.random() * DEMO_REPLIES_POOL.length)];
          const peerReply = {
            _id: `reply_${Date.now()}`,
            senderId: targetId,
            receiverId: currentAuthId,
            text: replyText,
            createdAt: new Date().toISOString(),
            status: get().selectedUser?._id === targetId ? "seen" : "delivered",
            reactions: [],
          };

          set((state) => {
            const currentThread = (state.messagesByUser[targetId] || []).map((m) =>
              m.senderId === currentAuthId && m.status !== "seen"
                ? { ...m, status: "seen" }
                : m
            );
            const nextThread = [...currentThread, peerReply];
            const isViewingPeer = state.selectedUser?._id === targetId;

            return {
              typingUsers: { ...state.typingUsers, [targetId]: false },
              messages: isViewingPeer ? nextThread : state.messages,
              messagesByUser: { ...state.messagesByUser, [targetId]: nextThread },
              unreadCounts: isViewingPeer
                ? { ...state.unreadCounts, [targetId]: 0 }
                : { ...state.unreadCounts, [targetId]: (state.unreadCounts[targetId] || 0) + 1 },
            };
          });
        }, 1850);
      }
    }
  },

  deleteMessage: async (messageId) => {
    const { selectedUser } = get();
    const targetId = selectedUser?._id;
    if (!targetId) return;

    try {
      await axiosInstance.delete(`/messages/${messageId}`);
    } catch {
      // Demo fallback
    }

    set((state) => {
      const nextThread = (state.messagesByUser[targetId] || state.messages).filter(
        (m) => m._id !== messageId
      );
      return {
        messages: state.selectedUser?._id === targetId ? nextThread : state.messages,
        messagesByUser: { ...state.messagesByUser, [targetId]: nextThread },
      };
    });
    toast.success("Message deleted");
  },

  markMessagesAsSeen: async (senderId) => {
    const updateLocal = () => {
      set((state) => {
        const nextThread = (state.messagesByUser[senderId] || state.messages).map((msg) =>
          msg.senderId === senderId && msg.status !== "seen"
            ? { ...msg, status: "seen" }
            : msg
        );
        return {
          messages: state.selectedUser?._id === senderId ? nextThread : state.messages,
          messagesByUser: { ...state.messagesByUser, [senderId]: nextThread },
          unreadCounts: { ...state.unreadCounts, [senderId]: 0 },
        };
      });
    };

    try {
      await axiosInstance.put(`/messages/${senderId}/seen`);
      updateLocal();
      const socket = useAuthStore.getState().socket;
      if (socket) socket.emit("messages:seen", { senderId });
    } catch {
      updateLocal();
    }
  },

  addReaction: async (messageId, emoji) => {
    const authUser = useAuthStore.getState().authUser;
    const targetId = get().selectedUser?._id;

    const applyToggle = (list) =>
      list.map((msg) => {
        if (msg._id !== messageId) return msg;
        const existing = msg.reactions || [];
        const hasSame = existing.some(
          (r) =>
            (r.userId === authUser._id || r.userId?._id === authUser._id) &&
            r.emoji === emoji
        );
        const filtered = existing.filter(
          (r) => r.userId !== authUser._id && r.userId?._id !== authUser._id
        );
        return {
          ...msg,
          reactions: !hasSame && emoji ? [...filtered, { userId: authUser._id, emoji }] : filtered,
        };
      });

    try {
      await axiosInstance.post(`/messages/${messageId}/react`, { emoji });
    } catch {
      // Demo fallback
    }

    set((state) => {
      const nextMessages = applyToggle(state.messages);
      const nextThread = targetId
        ? applyToggle(state.messagesByUser[targetId] || state.messages)
        : nextMessages;
      return {
        messages: nextMessages,
        messagesByUser: targetId
          ? { ...state.messagesByUser, [targetId]: nextThread }
          : state.messagesByUser,
      };
    });
  },

  subscribeToMessages: () => {
    const { selectedUser } = get();
    if (!selectedUser) return;

    const socket = useAuthStore.getState().socket;
    if (!socket) return;

    socket.on("newMessage", (newMessage) => {
      if (newMessage.senderId === selectedUser._id) {
        set((state) => {
          const next = [...state.messages, newMessage];
          return {
            messages: next,
            messagesByUser: { ...state.messagesByUser, [selectedUser._id]: next },
          };
        });
        get().markMessagesAsSeen(selectedUser._id);
      }
    });

    socket.on("messages:seen", ({ seenBy }) => {
      if (seenBy !== selectedUser._id) return;
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.status !== "seen" ? { ...msg, status: "seen" } : msg
        ),
      }));
    });

    socket.on("message:status-update", ({ messageId, status }) => {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === messageId ? { ...msg, status } : msg
        ),
      }));
    });

    socket.on("message:react", ({ messageId, reactions }) => {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg._id === messageId ? { ...msg, reactions } : msg
        ),
      }));
    });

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
    set({ selectedUser, replyingTo: null });
    if (selectedUser) {
      set((state) => ({
        unreadCounts: { ...state.unreadCounts, [selectedUser._id]: 0 },
      }));
    }
  },
}));
