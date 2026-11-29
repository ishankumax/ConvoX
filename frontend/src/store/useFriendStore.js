import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import {
  DEMO_AUTH_USER,
  DEMO_DISCOVERABLE_USERS,
  DEMO_PENDING_REQUESTS,
  DEMO_USERS,
} from "../data/demoData";

export const useFriendStore = create((set, get) => ({
  friends: DEMO_USERS,
  pendingRequests: DEMO_PENDING_REQUESTS,
  discoverableUsers: DEMO_DISCOVERABLE_USERS,
  sentRequestIds: [],
  friendCode: DEMO_AUTH_USER.friendCode,
  searchedUser: null,
  isLoadingFriends: false,
  isLoadingRequests: false,
  isSearching: false,
  isSending: false,

  resetDemoFriends: () =>
    set({
      friends: DEMO_USERS,
      pendingRequests: DEMO_PENDING_REQUESTS,
      discoverableUsers: DEMO_DISCOVERABLE_USERS,
      sentRequestIds: [],
      friendCode: DEMO_AUTH_USER.friendCode,
      searchedUser: null,
    }),

  getFriendCode: async () => {
    try {
      const res = await axiosInstance.get("/friends/code");
      set({ friendCode: res.data.friendCode });
      return res.data.friendCode;
    } catch {
      const code = get().friendCode || DEMO_AUTH_USER.friendCode;
      set({ friendCode: code });
      return code;
    }
  },

  getFriends: async () => {
    set({ isLoadingFriends: true });
    try {
      const res = await axiosInstance.get("/friends/list");
      if (Array.isArray(res.data)) {
        set({ friends: res.data });
      }
    } catch {
      if (get().friends.length === 0) {
        set({ friends: DEMO_USERS });
      }
    } finally {
      set({ isLoadingFriends: false });
    }
  },

  getPendingRequests: async () => {
    set({ isLoadingRequests: true });
    try {
      const res = await axiosInstance.get("/friends/requests/pending");
      if (Array.isArray(res.data)) {
        set({ pendingRequests: res.data });
      }
    } catch {
      // Keep demo pending requests cleanly without error noise
    } finally {
      set({ isLoadingRequests: false });
    }
  },

  searchUserByCode: async (query) => {
    const clean = query.trim();
    if (!clean) return null;
    set({ isSearching: true, searchedUser: null });
    try {
      const res = await axiosInstance.get(`/friends/user/${clean}`);
      set({ searchedUser: res.data });
      return res.data;
    } catch {
      const q = clean.toLowerCase();
      const pool = [...get().discoverableUsers, ...get().friends];
      const match = pool.find(
        (u) =>
          u.friendCode?.toLowerCase() === q ||
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );

      if (match) {
        set({ searchedUser: match });
        return match;
      }

      toast.error("No user found matching that code or name");
      set({ searchedUser: null });
      return null;
    } finally {
      set({ isSearching: false });
    }
  },

  sendFriendRequest: async (friendCode) => {
    set({ isSending: true });
    try {
      const res = await axiosInstance.post("/friends/send-request", { friendCode });
      toast.success("Friend request sent!");
      set({ searchedUser: null });
      return res.data;
    } catch {
      const target = get().discoverableUsers.find(
        (u) => u.friendCode.toLowerCase() === friendCode.trim().toLowerCase()
      ) || get().searchedUser;

      if (!target) {
        toast.error("User not found");
        return null;
      }

      if (get().friends.some((f) => f._id === target._id)) {
        toast.error("Already friends with " + target.fullName);
        return null;
      }

      if (get().sentRequestIds.includes(target._id)) {
        toast.error("Friend request already sent");
        return null;
      }

      set((state) => ({
        sentRequestIds: [...state.sentRequestIds, target._id],
        searchedUser: null,
      }));
      toast.success(`Friend request sent to ${target.fullName} (Demo Mode)`);
      return { message: "Demo friend request sent", receiverId: target._id };
    } finally {
      set({ isSending: false });
    }
  },

  acceptFriendRequest: async (senderId) => {
    try {
      const res = await axiosInstance.post("/friends/accept-request", { senderId });
      await get().getFriends();
      await get().getPendingRequests();

      const { useChatStore } = await import("./useChatStore.js");
      useChatStore.getState().getUsers();

      toast.success("Friend request accepted!");
      return res.data;
    } catch {
      const req = get().pendingRequests.find((r) => r.senderId._id === senderId);
      if (!req) return null;

      const newFriend = {
        ...req.senderId,
        presence: "online",
        lastSeenText: "Active now",
      };

      set((state) => ({
        pendingRequests: state.pendingRequests.filter((r) => r.senderId._id !== senderId),
        friends: [newFriend, ...state.friends],
        discoverableUsers: state.discoverableUsers.filter((u) => u._id !== senderId),
      }));

      const { useChatStore } = await import("./useChatStore.js");
      const { useAuthStore } = await import("./useAuthStore.js");
      const myId = useAuthStore.getState().authUser?._id || DEMO_AUTH_USER._id;

      useChatStore.setState((state) => {
        const welcomeMsg = {
          _id: `welcome_${senderId}_${Date.now()}`,
          senderId,
          receiverId: myId,
          text: `Hey ${useAuthStore.getState().authUser?.fullName?.split(" ")[0] || "there"}! Thanks for connecting on ConvoX 👋`,
          createdAt: new Date().toISOString(),
          status: "delivered",
          reactions: [],
        };
        return {
          users: state.users.some((u) => u._id === senderId)
            ? state.users
            : [newFriend, ...state.users],
          messagesByUser: {
            ...state.messagesByUser,
            [senderId]: state.messagesByUser[senderId] || [welcomeMsg],
          },
          unreadCounts: {
            ...state.unreadCounts,
            [senderId]: 1,
          },
        };
      });

      toast.success(`${newFriend.fullName} added to your chats!`);
      return { message: "Accepted in demo mode" };
    }
  },

  rejectFriendRequest: async (senderId) => {
    try {
      const res = await axiosInstance.post("/friends/reject-request", { senderId });
      get().getPendingRequests();
      toast.success("Friend request declined");
      return res.data;
    } catch {
      set((state) => ({
        pendingRequests: state.pendingRequests.filter((r) => r.senderId._id !== senderId),
      }));
      toast.success("Friend request declined");
      return { message: "Rejected in demo mode" };
    }
  },

  removeFriend: async (friendId) => {
    try {
      const res = await axiosInstance.post("/friends/remove", { friendId });
      get().getFriends();
      toast.success("Friend removed");
      return res.data;
    } catch {
      set((state) => ({
        friends: state.friends.filter((f) => f._id !== friendId),
      }));
      const { useChatStore } = await import("./useChatStore.js");
      useChatStore.setState((state) => ({
        users: state.users.filter((u) => u._id !== friendId),
        selectedUser: state.selectedUser?._id === friendId ? null : state.selectedUser,
      }));
      toast.success("Contact removed (Demo Mode)");
      return { message: "Removed in demo mode" };
    }
  },

  clearSearchedUser: () => set({ searchedUser: null }),
}));
