import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { DEMO_AUTH_USER, DEMO_ONLINE_USER_IDS } from "../data/demoData.js";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001" : "/";

export const DEMO_USER = DEMO_AUTH_USER;

const mergeDemoOnline = (ids = [], isDemo = true) => {
  if (!isDemo) return ids;
  return Array.from(new Set([...ids, ...DEMO_ONLINE_USER_IDS]));
};

export const useAuthStore = create((set, get) => ({
  authUser: DEMO_USER,
  isDemoMode: true,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: false,
  onlineUsers: DEMO_ONLINE_USER_IDS,
  socket: null,

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data, isDemoMode: false });
      get().connectSocket();
    } catch {
      // Fallback to populated demo mode so the app works immediately without DB/login
      set({
        authUser: get().authUser || DEMO_USER,
        isDemoMode: true,
        onlineUsers: mergeDemoOnline(get().onlineUsers, true),
      });
      get().connectSocket();
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data, isDemoMode: false });
      toast.success("Account created successfully");
      get().connectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Sign up failed");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data, isDemoMode: false });
      toast.success("Logged in successfully");
      get().connectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
    } catch {
      // Ignore in demo mode
    } finally {
      await get().resetDemoWorkspace();
    }
  },

  resetDemoWorkspace: async () => {
    set({
      authUser: DEMO_USER,
      isDemoMode: true,
      onlineUsers: DEMO_ONLINE_USER_IDS,
    });

    const [{ useChatStore }, { useFriendStore }, { useCallStore }] = await Promise.all([
      import("./useChatStore.js"),
      import("./useFriendStore.js"),
      import("./useCallStore.js"),
    ]);

    useChatStore.getState().resetDemoChats();
    useFriendStore.getState().resetDemoFriends();
    useCallStore.getState().resetDemoCalls();
    toast.success("Demo workspace reset");
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.put("/auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch {
      // Allow demo user to preview profile updates locally
      set((state) => ({
        authUser: {
          ...state.authUser,
          ...(data.profilePic !== undefined ? { profilePic: data.profilePic } : {}),
          ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
          ...(data.bio !== undefined ? { bio: data.bio } : {}),
        },
      }));
      toast.success("Profile updated (Demo Mode)");
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser) return;

    if (get().socket?.connected) return;

    if (get().socket) {
      get().socket.disconnect();
    }

    const socket = io(BASE_URL, {
      query: { userId: authUser._id },
      reconnectionAttempts: 2,
    });
    socket.connect();
    set({ socket });

    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: mergeDemoOnline(userIds, get().isDemoMode) });
    });

    import("./useCallStore.js").then(({ useCallStore }) => {
      useCallStore.getState().subscribeToCallEvents(socket);
      useCallStore.getState().fetchMissedCallCount();
    });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket?.connected) {
      import("./useCallStore.js").then(({ useCallStore }) => {
        useCallStore.getState().unsubscribeFromCallEvents(socket);
      });
      socket.disconnect();
    }
    set({ socket: null });
  },
}));
