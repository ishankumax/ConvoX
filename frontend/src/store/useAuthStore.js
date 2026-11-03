import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const BASE_URL = import.meta.env.MODE === "development" ? "http://localhost:5001" : "/";

export const DEMO_USER = {
  _id: "demo_user_1",
  fullName: "Demo User",
  email: "demo@sockettalk.com",
  profilePic: "",
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const useAuthStore = create((set, get) => ({
  authUser: DEMO_USER,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: false,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");
      set({ authUser: res.data });
      get().connectSocket();
    } catch (error) {
      // Fallback to demo user so the app is immediately usable without a login wall
      set({ authUser: DEMO_USER });
      get().connectSocket();
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data });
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
      set({ authUser: res.data });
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
    } catch (error) {
      // ignore
    } finally {
      set({ authUser: DEMO_USER });
      toast.success("Reset session to Demo user");
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.put("/auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      // Allow demo user to preview profile updates locally
      set((state) => ({
        authUser: {
          ...state.authUser,
          ...(data.profilePic ? { profilePic: data.profilePic } : {}),
        },
      }));
      toast.success("Profile photo updated locally");
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser) return;

    // If socket is already connected, don't recreate it
    if (get().socket?.connected) return;

    // Clean up any existing socket to avoid memory/socket leak
    if (get().socket) {
      get().socket.disconnect();
    }

    const socket = io(BASE_URL, {
      query: { userId: authUser._id },
    });
    socket.connect();
    set({ socket });

    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: userIds });
    });

    // Wire up call events
    import("./useCallStore.js").then(({ useCallStore }) => {
      useCallStore.getState().subscribeToCallEvents(socket);
    });

    // Fetch missed call count on connect
    import("./useCallStore.js").then(({ useCallStore }) => {
      useCallStore.getState().fetchMissedCallCount();
    });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket?.connected) {
      // Unsubscribe call events
      import("./useCallStore.js").then(({ useCallStore }) => {
        useCallStore.getState().unsubscribeFromCallEvents(socket);
      });
      socket.disconnect();
    }
    set({ socket: null });
  },
}));
