import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";

export const useFriendStore = create((set, get) => ({
  friends: [],
  pendingRequests: [],
  friendCode: "",
  searchedUser: null,
  isLoadingFriends: false,
  isLoadingRequests: false,
  isSearching: false,
  isSending: false,

  // Get current user's friend code
  getFriendCode: async () => {
    try {
      const res = await axiosInstance.get("/friends/code");
      set({ friendCode: res.data.friendCode });
      return res.data.friendCode;
    } catch (error) {
      console.error("Error getting friend code:", error);
    }
  },

  // Get list of friends
  getFriends: async () => {
    set({ isLoadingFriends: true });
    try {
      const res = await axiosInstance.get("/friends/list");
      set({ friends: res.data });
    } catch (error) {
      console.error("Error fetching friends:", error);
      toast.error(error.response?.data?.error || "Failed to fetch friends");
    } finally {
      set({ isLoadingFriends: false });
    }
  },

  // Get pending friend requests
  getPendingRequests: async () => {
    set({ isLoadingRequests: true });
    try {
      const res = await axiosInstance.get("/friends/requests/pending");
      set({ pendingRequests: res.data });
    } catch (error) {
      console.error("Error fetching pending requests:", error);
      toast.error(error.response?.data?.error || "Failed to fetch requests");
    } finally {
      set({ isLoadingRequests: false });
    }
  },

  // Search user by friend code
  searchUserByCode: async (friendCode) => {
    set({ isSearching: true, searchedUser: null });
    try {
      const res = await axiosInstance.get(`/friends/user/${friendCode}`);
      set({ searchedUser: res.data });
      return res.data;
    } catch (error) {
      console.error("Error searching user:", error);
      toast.error(error.response?.data?.error || "User not found");
      set({ searchedUser: null });
      return null;
    } finally {
      set({ isSearching: false });
    }
  },

  // Send friend request
  sendFriendRequest: async (friendCode) => {
    set({ isSending: true });
    try {
      const res = await axiosInstance.post("/friends/send-request", { friendCode });
      toast.success("Friend request sent!");
      set({ searchedUser: null });
      return res.data;
    } catch (error) {
      console.error("Error sending friend request:", error);
      toast.error(error.response?.data?.error || "Failed to send friend request");
      return null;
    } finally {
      set({ isSending: false });
    }
  },

  // Accept friend request
  acceptFriendRequest: async (senderId) => {
    try {
      const res = await axiosInstance.post("/friends/accept-request", { senderId });
      // Refresh friends and pending requests
      await get().getFriends();
      await get().getPendingRequests();
      
      // Refresh chat users list
      const { useChatStore } = await import("./useChatStore.js");
      useChatStore.getState().getUsers();
      
      toast.success("Friend request accepted!");
      return res.data;
    } catch (error) {
      console.error("Error accepting friend request:", error);
      toast.error(error.response?.data?.error || "Failed to accept friend request");
      return null;
    }
  },

  // Reject friend request
  rejectFriendRequest: async (senderId) => {
    try {
      const res = await axiosInstance.post("/friends/reject-request", { senderId });
      // Refresh pending requests
      get().getPendingRequests();
      toast.success("Friend request rejected");
      return res.data;
    } catch (error) {
      console.error("Error rejecting friend request:", error);
      toast.error(error.response?.data?.error || "Failed to reject friend request");
      return null;
    }
  },

  // Remove friend
  removeFriend: async (friendId) => {
    try {
      const res = await axiosInstance.post("/friends/remove", { friendId });
      // Refresh friends list
      get().getFriends();
      toast.success("Friend removed");
      return res.data;
    } catch (error) {
      console.error("Error removing friend:", error);
      toast.error(error.response?.data?.error || "Failed to remove friend");
      return null;
    }
  },

  // Clear searched user
  clearSearchedUser: () => set({ searchedUser: null }),
}));
