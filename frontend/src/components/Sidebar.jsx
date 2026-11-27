import { useEffect, useState, useMemo } from "react";
import { useChatStore } from "../store/useChatStore";
import { useFriendStore } from "../store/useFriendStore";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import FriendRequests from "./FriendRequests";
import AddFriendModal from "./AddFriendModal";
import CallHistoryPanel from "./CallHistoryPanel";
import { Users, Mail, Plus, Phone, Search, X, Pin, Image as ImageIcon } from "lucide-react";

const TAB = { FRIENDS: "friends", CALLS: "calls" };

const formatCompactTime = (isoStr) => {
  if (!isoStr) return "";
  const date = new Date(isoStr);
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return "now";
  if (diffMin < 60) return `${diffMin}m`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24 && date.getDate() === new Date().getDate()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  }
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays <= 1) return "1d";
  return `${diffDays}d`;
};

const Sidebar = () => {
  const {
    getUsers, users, selectedUser, setSelectedUser, isUsersLoading,
    unreadCounts, fetchUnreadCounts, messagesByUser, pinnedUserIds,
    togglePinConversation, typingUsers,
  } = useChatStore();
  const { pendingRequests, getPendingRequests } = useFriendStore();
  const { onlineUsers, socket, authUser } = useAuthStore();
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

  const sortedAndFilteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      if (!q) return true;
      const thread = messagesByUser[u._id] || [];
      const lastMsg = thread[thread.length - 1];
      return (
        u.fullName.toLowerCase().includes(q) ||
        (u.role && u.role.toLowerCase().includes(q)) ||
        (lastMsg?.text && lastMsg.text.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      const aPinned = pinnedUserIds.includes(a._id);
      const bPinned = pinnedUserIds.includes(b._id);
      if (aPinned !== bPinned) return aPinned ? -1 : 1;

      const aMsgs = messagesByUser[a._id] || [];
      const bMsgs = messagesByUser[b._id] || [];
      const aTime = aMsgs.length ? new Date(aMsgs[aMsgs.length - 1].createdAt).getTime() : 0;
      const bTime = bMsgs.length ? new Date(bMsgs[bMsgs.length - 1].createdAt).getTime() : 0;
      return bTime - aTime;
    });
  }, [users, search, messagesByUser, pinnedUserIds]);

  if (isUsersLoading && users.length === 0) return <SidebarSkeleton />;

  return (
    <>
      <aside className="w-[76px] md:w-[324px] lg:w-[348px] flex-shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-base)] flex flex-col overflow-hidden transition-all duration-150">
        {/* Top Header & Controls */}
        <div className="px-3.5 pt-3.5 pb-3 border-b border-[var(--border-subtle)] flex flex-col gap-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="hidden md:flex items-center gap-2">
              <h2 className="text-[13px] font-semibold tracking-tight text-[var(--text-primary)]">
                Messages
              </h2>
              <span className="text-[11px] font-medium tabular-nums text-[var(--text-muted)] bg-[var(--bg-panel)] px-1.5 py-0.5 rounded-md border border-[var(--border-subtle)]">
                {users.length}
              </span>
            </div>

            <div className="flex items-center gap-1 mx-auto md:mx-0">
              <button
                id="open-add-friend-btn"
                onClick={() => setShowAddFriendModal(true)}
                className="w-8 h-8 rounded-lg hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center cursor-pointer"
                title="Discover & Add Friends"
                aria-label="Discover & Add Friends"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                id="toggle-requests-btn"
                onClick={() => {
                  setActiveTab(TAB.FRIENDS);
                  setShowFriendRequests((prev) => !prev);
                }}
                className={`relative w-8 h-8 rounded-lg transition-colors flex items-center justify-center cursor-pointer ${
                  showFriendRequests
                    ? "bg-[var(--bg-selected)] text-[var(--text-primary)]"
                    : "hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
                title="Friend Requests"
                aria-label="Friend Requests"
              >
                <Mail className="w-4 h-4" />
                {pendingRequests.length > 0 && (
                  <span
                    className="absolute top-0.5 right-0.5 text-white text-[9px] rounded-full min-w-[14px] h-[14px] px-1 flex items-center justify-center font-bold tabular-nums shadow-sm"
                    style={{ backgroundColor: accent.value }}
                  >
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Linear-style segmented control */}
          <div className="bg-[var(--bg-segmented)] p-[3px] rounded-[10px] border border-[var(--border-subtle)] flex gap-1">
            <button
              onClick={() => {
                setActiveTab(TAB.FRIENDS);
                setShowFriendRequests(false);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[7px] text-[12px] transition-all duration-150 cursor-pointer ${
                activeTab === TAB.FRIENDS && !showFriendRequests
                  ? "bg-[var(--bg-segmented-active)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.2)] border border-[var(--border-subtle)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent"
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Chats</span>
            </button>

            <button
              onClick={() => {
                setActiveTab(TAB.CALLS);
                setShowFriendRequests(false);
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[7px] text-[12px] transition-all duration-150 cursor-pointer relative ${
                activeTab === TAB.CALLS
                  ? "bg-[var(--bg-segmented-active)] text-[var(--text-primary)] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.2)] border border-[var(--border-subtle)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent"
              }`}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Calls</span>
              {missedCallCount > 0 && (
                <span className="ml-0.5 bg-rose-500 text-white text-[9.5px] rounded-full px-1.5 py-0.2 font-semibold tabular-nums">
                  {missedCallCount > 9 ? "9+" : missedCallCount}
                </span>
              )}
            </button>
          </div>

          {/* Search input (Chats tab only) */}
          {activeTab === TAB.FRIENDS && !showFriendRequests && (
            <div className="hidden md:flex items-center gap-2 h-9 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-[10px] px-3 focus-within:border-[var(--border-strong)] focus-within:ring-2 focus-within:ring-[var(--accent-ring)] transition-all duration-150">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search contacts or messages..."
                className="flex-1 bg-transparent text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none min-w-0"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Content stream */}
        <div className="overflow-y-auto no-scrollbar flex-1 py-2">
          {activeTab === TAB.CALLS ? (
            <CallHistoryPanel onClose={() => setActiveTab(TAB.FRIENDS)} />
          ) : showFriendRequests ? (
            <div className="p-2.5">
              <div className="hidden md:flex items-center justify-between px-1 pb-2 mb-2 border-b border-[var(--border-subtle)]">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Pending Requests ({pendingRequests.length})
                </span>
                <button
                  onClick={() => setShowFriendRequests(false)}
                  className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Back to chats
                </button>
              </div>
              <FriendRequests onRequestHandled={() => {}} />
            </div>
          ) : (
            <div className="px-2 flex flex-col gap-0.5">
              {sortedAndFilteredUsers.map((user) => {
                const isOnline = onlineUsers.includes(user._id) || user.presence === "online";
                const isRecent = !isOnline && user.presence === "recent";
                const isSelected = selectedUser?._id === user._id;
                const isPinned = pinnedUserIds.includes(user._id);
                const unreadCount = unreadCounts[user._id] || 0;
                const isTyping = Boolean(typingUsers[user._id]);

                const thread = messagesByUser[user._id] || [];
                const lastMsg = thread[thread.length - 1];
                const isLastMine = lastMsg && lastMsg.senderId === authUser?._id;

                return (
                  <div
                    key={user._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedUser(user)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedUser(user);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-[11px] transition-all duration-150 text-left relative group cursor-pointer ${
                      isSelected
                        ? "bg-[var(--bg-selected)] text-[var(--text-primary)]"
                        : "hover:bg-[var(--bg-hover)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {/* Active left pill indicator */}
                    <span
                      className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full transition-all duration-150 ${
                        isSelected ? "h-6 opacity-100" : "h-0 opacity-0"
                      }`}
                      style={{ backgroundColor: accent.value }}
                    />

                    {/* Avatar */}
                    <div className="relative shrink-0 mx-auto md:mx-0">
                      <img
                        src={user.profilePic || "/avatar.png"}
                        alt={user.fullName}
                        className={`w-10 h-10 rounded-full object-cover border transition-colors ${
                          isSelected
                            ? "border-[var(--border-strong)]"
                            : "border-[var(--border-subtle)] group-hover:border-[var(--border-default)]"
                        }`}
                      />
                      {isOnline && (
                        <span
                          title="Active now"
                          className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-[var(--bg-base)]"
                        />
                      )}
                      {isRecent && (
                        <span
                          title={user.lastSeenText || "Recently online"}
                          className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-amber-400 rounded-full ring-2 ring-[var(--bg-base)]"
                        />
                      )}
                      {unreadCount > 0 && (
                        <span
                          className="absolute -top-1 -right-1 md:hidden text-white text-[9.5px] font-bold rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center tabular-nums shadow-sm"
                          style={{ backgroundColor: accent.value }}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </div>

                    {/* Contact details & last message preview */}
                    <div className="hidden md:flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`text-[13.5px] font-medium tracking-[-0.01em] truncate transition-colors ${
                              isSelected || unreadCount > 0
                                ? "text-[var(--text-primary)]"
                                : "text-[var(--text-primary)]/90 group-hover:text-[var(--text-primary)]"
                            }`}
                          >
                            {user.fullName}
                          </span>
                          {isPinned && (
                            <Pin className="w-3 h-3 shrink-0 text-[var(--text-muted)] rotate-45" />
                          )}
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinConversation(user._id);
                            }}
                            className={`opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[var(--bg-selected)] transition-all cursor-pointer ${
                              isPinned ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                            }`}
                            title={isPinned ? "Unpin conversation" : "Pin conversation"}
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                          {lastMsg && (
                            <span className="text-[10.5px] tabular-nums text-[var(--text-muted)]">
                              {formatCompactTime(lastMsg.createdAt)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="text-[12px] truncate flex items-center gap-1 min-w-0">
                          {isTyping ? (
                            <span className="font-medium" style={{ color: accent.light }}>
                              typing…
                            </span>
                          ) : lastMsg ? (
                            <span
                              className={`truncate flex items-center gap-1 ${
                                unreadCount > 0
                                  ? "text-[var(--text-primary)] font-medium"
                                  : "text-[var(--text-muted)]"
                              }`}
                            >
                              {isLastMine && <span className="text-[var(--text-muted)]">You:</span>}
                              {lastMsg.image && !lastMsg.text && (
                                <span className="inline-flex items-center gap-1">
                                  <ImageIcon className="w-3 h-3" /> Photo
                                </span>
                              )}
                              {lastMsg.text || ""}
                            </span>
                          ) : (
                            <span className="text-[var(--text-muted)]">
                              {user.lastSeenText || "Start a conversation"}
                            </span>
                          )}
                        </div>

                        {unreadCount > 0 && (
                          <span
                            className="text-white text-[10px] font-semibold rounded-full min-w-[19px] h-[19px] px-1.5 flex items-center justify-center tabular-nums shrink-0 shadow-xs"
                            style={{ backgroundColor: accent.value }}
                          >
                            {unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {sortedAndFilteredUsers.length === 0 && (
                <div className="text-center text-[var(--text-muted)] text-[12px] py-12 px-4">
                  {search ? `No matches for "${search}"` : "No conversations yet"}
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
