import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useFriendStore } from "../store/useFriendStore";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import FriendRequests from "./FriendRequests";
import AddFriendModal from "./AddFriendModal";
import CallHistoryPanel from "./CallHistoryPanel";
import { Users, Mail, Plus, Phone, Search } from "lucide-react";

const TAB = { FRIENDS: "friends", CALLS: "calls" };

const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading, unreadCounts, fetchUnreadCounts } = useChatStore();
  const { pendingRequests, getPendingRequests } = useFriendStore();
  const { onlineUsers, socket } = useAuthStore();
  const { missedCallCount } = useCallStore();
  const { accentColor } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  const [showFriendRequests, setShowFriendRequests] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);
  const [activeTab, setActiveTab] = useState(TAB.FRIENDS);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getUsers();
    getPendingRequests();
    fetchUnreadCounts();
  }, []);

  // Global listener: increment unread badge for messages from non-selected users
  useEffect(() => {
    if (!socket) return;
    const handler = (newMessage) => {
      const currentSelected = useChatStore.getState().selectedUser;
      if (currentSelected?._id === newMessage.senderId) return;
      useChatStore.setState((state) => ({
        unreadCounts: {
          ...state.unreadCounts,
          [newMessage.senderId]: (state.unreadCounts[newMessage.senderId] || 0) + 1,
        },
      }));
    };
    socket.on("newMessage", handler);
    return () => socket.off("newMessage", handler);
  }, [socket]);

  if (isUsersLoading) return <SidebarSkeleton />;

  const filteredUsers = users.filter((u) =>
    u.fullName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <aside className="w-20 md:w-80 flex-shrink-0 border-r border-zinc-800/80 bg-[var(--bg-base)] flex flex-col overflow-hidden transition-all duration-150">
        {/* Top Header & Actions */}
        <div className="p-3 border-b border-zinc-800/80 flex flex-col gap-2.5 flex-shrink-0">
          <div className="flex items-center justify-between">
            <span className="hidden md:inline text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Conversations
            </span>
            <div className="flex items-center gap-1 mx-auto md:mx-0">
              <button
                onClick={() => setShowAddFriendModal(true)}
                className="w-7 h-7 rounded-md hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors flex items-center justify-center cursor-pointer"
                title="Add Friend"
              >
                <Plus className="w-4 h-4" />
              </button>
              {pendingRequests.length > 0 && (
                <button
                  onClick={() => setShowFriendRequests(!showFriendRequests)}
                  className="relative w-7 h-7 rounded-md hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 transition-colors flex items-center justify-center cursor-pointer"
                  title="Friend Requests"
                >
                  <Mail className="w-4 h-4" />
                  <span
                    className="absolute -top-0.5 -right-0.5 text-white text-[9px] rounded-full w-3.5 h-3.5 flex items-center justify-center font-bold"
                    style={{ backgroundColor: accent.value }}
                  >
                    {pendingRequests.length}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Minimal segmented control */}
          <div className="bg-zinc-900/90 p-0.5 rounded-lg border border-zinc-800/90 flex gap-0.5">
            <button
              onClick={() => { setActiveTab(TAB.FRIENDS); setShowFriendRequests(false); }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs transition-colors cursor-pointer ${
                activeTab === TAB.FRIENDS
                  ? "bg-zinc-800 text-zinc-100 font-medium shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{showFriendRequests ? "Requests" : "Chats"}</span>
            </button>

            <button
              onClick={() => setActiveTab(TAB.CALLS)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs transition-colors cursor-pointer relative ${
                activeTab === TAB.CALLS
                  ? "bg-zinc-800 text-zinc-100 font-medium shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Calls</span>
              {missedCallCount > 0 && (
                <span className="ml-1 bg-red-500 text-white text-[9px] rounded-full px-1.5 py-0.2 font-mono font-semibold">
                  {missedCallCount > 9 ? "9+" : missedCallCount}
                </span>
              )}
            </button>
          </div>

          {/* Search input (Chats tab only) */}
          {activeTab === TAB.FRIENDS && !showFriendRequests && (
            <div className="hidden md:flex items-center gap-2 bg-zinc-900/60 border border-zinc-800/80 rounded-lg px-2.5 py-1.5 focus-within:border-zinc-700 transition-colors">
              <Search className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="flex-1 bg-transparent text-xs text-zinc-200 placeholder:text-zinc-500 outline-none"
              />
            </div>
          )}
        </div>

        {/* Content stream */}
        <div className="overflow-y-auto no-scrollbar flex-1 py-1.5">
          {activeTab === TAB.CALLS ? (
            <CallHistoryPanel onClose={() => setActiveTab(TAB.FRIENDS)} />
          ) : showFriendRequests ? (
            <div className="p-2">
              <FriendRequests onRequestHandled={() => setShowFriendRequests(false)} />
            </div>
          ) : (
            <div className="px-1.5 flex flex-col gap-0.5">
              {filteredUsers.map((user) => {
                const isOnline = onlineUsers.includes(user._id);
                const isSelected = selectedUser?._id === user._id;
                const unreadCount = unreadCounts[user._id] || 0;

                return (
                  <button
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg transition-colors text-left relative group cursor-pointer ${
                      isSelected
                        ? "bg-zinc-800/70 text-zinc-100"
                        : "hover:bg-zinc-900/70 text-zinc-300"
                    }`}
                  >
                    {/* Selected accent pill on left */}
                    {isSelected && (
                      <span
                        className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r-full"
                        style={{ backgroundColor: accent.value }}
                      />
                    )}

                    {/* Avatar */}
                    <div className="relative shrink-0 mx-auto md:mx-0">
                      <img
                        src={user.profilePic || "/avatar.png"}
                        alt={user.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-800/80"
                      />
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-[var(--bg-base)]" />
                      )}
                      {/* Mobile unread badge */}
                      {unreadCount > 0 && (
                        <span
                          className="absolute -top-1 -right-1 md:hidden text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center"
                          style={{ backgroundColor: accent.value }}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </div>

                    {/* Info */}
                    <div className="hidden md:flex min-w-0 flex-1 items-center justify-between gap-1.5">
                      <div className="min-w-0 flex-1">
                        <div className={`text-[13px] font-medium truncate ${isSelected ? "text-zinc-100" : "text-zinc-200"}`}>
                          {user.fullName}
                        </div>
                        <div className="text-[11px] text-zinc-500 truncate mt-0.5">
                          {isOnline ? "Active now" : user.email || "Offline"}
                        </div>
                      </div>
                      {unreadCount > 0 && (
                        <span
                          className="text-white text-[10px] font-semibold rounded-full px-1.5 py-0.2 shrink-0"
                          style={{ backgroundColor: accent.value }}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}

              {filteredUsers.length === 0 && (
                <div className="text-center text-zinc-500 text-xs py-10">
                  {search ? "No matches found" : "No contacts available"}
                </div>
              )}
            </div>
          )}
        </div>
      </aside>

      <AddFriendModal isOpen={showAddFriendModal} onClose={() => setShowAddFriendModal(false)} />
    </>
  );
};

export default Sidebar;
