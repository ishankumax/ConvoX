import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useFriendStore } from "../store/useFriendStore";
import { useChatStore } from "../store/useChatStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import {
  Camera,
  Mail,
  User,
  Copy,
  Check,
  Plus,
  X,
  Search,
  UserPlus,
  KeyRound,
  MessageSquare,
  UserMinus,
  Save,
} from "lucide-react";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const {
    friendCode,
    getFriendCode,
    searchUserByCode,
    sendFriendRequest,
    searchedUser,
    friends,
    removeFriend,
    isSearching,
    isSending,
    clearSearchedUser,
  } = useFriendStore();
  const { setSelectedUser } = useChatStore();
  const { accentColor } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;

  const [selectedImg, setSelectedImg] = useState(null);
  const [fullName, setFullName] = useState(authUser?.fullName || "");
  const [bio, setBio] = useState(authUser?.bio || "");
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getFriendCode();
  }, []);

  useEffect(() => {
    setFullName(authUser?.fullName || "");
    setBio(authUser?.bio || "");
  }, [authUser]);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      setSelectedImg(reader.result);
      await updateProfile({ profilePic: reader.result });
    };
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    await updateProfile({ fullName: fullName.trim(), bio: bio.trim() });
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(friendCode || "CNVX-8492");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSearchUser = async (e) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    await searchUserByCode(friendCodeInput.trim());
  };

  const handleSendFriendRequest = async () => {
    if (searchedUser) {
      await sendFriendRequest(searchedUser.friendCode || friendCodeInput.trim());
      setFriendCodeInput("");
      setShowAddFriend(false);
      clearSearchedUser();
    }
  };

  const inputCls =
    "w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-default)] text-[var(--text-primary)] text-[13px] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-strong)] focus:ring-2 focus:ring-[var(--accent-ring)] transition-all";
  const btnPrimary =
    "flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] text-[12.5px] font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const fieldBox =
    "px-3.5 py-2.5 bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-xl text-[var(--text-primary)] text-[13px]";

  const hasChanges =
    fullName.trim() !== (authUser?.fullName || "") || bio.trim() !== (authUser?.bio || "");

  return (
    <div className="min-h-screen bg-[var(--bg-base)] pt-12 text-[var(--text-primary)] transition-colors duration-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-[20px] font-semibold text-[var(--text-primary)] tracking-[-0.02em]">
            Profile &amp; Connections
          </h1>
          <p className="text-[var(--text-muted)] text-[13px] mt-1">
            Manage your identity, shareable friend code, and active contacts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          {/* Left column: Identity + Friend Code */}
          <div className="md:col-span-6 flex flex-col gap-4">
            {/* Avatar card */}
            <div
              className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-6 flex flex-col items-center gap-3"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="relative">
                <img
                  src={selectedImg || authUser?.profilePic || "/avatar.png"}
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border-2 border-[var(--border-default)]"
                />
                <label
                  htmlFor="avatar-upload"
                  className={`absolute bottom-0 right-0 p-1.5 rounded-full bg-[var(--bg-elevated)] hover:bg-[var(--bg-panel)] text-[var(--text-primary)] border border-[var(--border-strong)] cursor-pointer transition-colors shadow-sm ${
                    isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    id="avatar-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={isUpdatingProfile}
                  />
                </label>
              </div>
              <div className="text-center">
                <p className="text-[14px] font-semibold text-[var(--text-primary)]">
                  {authUser?.fullName || "Ishan Kumar"}
                </p>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                  {isUpdatingProfile ? "Updating photo…" : "Click camera icon to update avatar"}
                </p>
              </div>
            </div>

            {/* Editable details + Friend Code */}
            <form
              onSubmit={handleSaveDetails}
              className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col gap-3.5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] font-medium">
                  <User className="w-3.5 h-3.5" /> Display Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] font-medium">
                  Bio / Role
                </label>
                <input
                  type="text"
                  value={bio}
                  placeholder="Add a short role or status..."
                  onChange={(e) => setBio(e.target.value)}
                  className={inputCls}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] font-medium">
                  <Mail className="w-3.5 h-3.5" /> Email
                </div>
                <p className={`${fieldBox} text-[var(--text-secondary)]`}>
                  {authUser?.email || "ishan@convox.app"}
                </p>
              </div>

              {hasChanges && (
                <button
                  type="submit"
                  disabled={isUpdatingProfile}
                  className="w-full py-2 rounded-xl text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: accent.value }}
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              )}

              <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-[11.5px] text-[var(--text-muted)] font-medium">
                  <KeyRound className="w-3.5 h-3.5" /> Your Friend Code
                </div>
                <div className="flex gap-2">
                  <p className={`${fieldBox} flex-1 font-mono font-semibold tracking-widest`}>
                    {friendCode || "CNVX-8492"}
                  </p>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className={`${btnPrimary} px-3.5`}
                    title="Copy code"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                {copied && (
                  <p className="text-[11.5px] text-emerald-500 font-medium">Copied to clipboard</p>
                )}
              </div>
            </form>
          </div>

          {/* Right column: Add Friend + Connected Friends */}
          <div className="md:col-span-6 flex flex-col gap-4">
            {/* Add friend panel */}
            <div
              className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col gap-3"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <button
                onClick={() => {
                  setShowAddFriend(!showAddFriend);
                  clearSearchedUser();
                }}
                className={`${btnPrimary} w-full py-2.5`}
              >
                {showAddFriend ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {showAddFriend ? "Close Search" : "Find & Add Friend"}
              </button>

              {showAddFriend && (
                <div className="flex flex-col gap-3 mt-1">
                  <form onSubmit={handleSearchUser} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Enter code (e.g. ZOE404) or name"
                      value={friendCodeInput}
                      onChange={(e) => setFriendCodeInput(e.target.value)}
                      className={`${inputCls} flex-1`}
                    />
                    <button
                      type="submit"
                      disabled={isSearching || !friendCodeInput.trim()}
                      className={btnPrimary}
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  {searchedUser && (
                    <div className="bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl p-3 flex flex-col gap-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={searchedUser.profilePic || "/avatar.png"}
                          alt={searchedUser.fullName}
                          className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)]"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[var(--text-primary)] text-[13px] font-medium truncate">
                            {searchedUser.fullName}
                          </p>
                          <p className="text-[var(--text-muted)] text-[11px] truncate font-mono">
                            {searchedUser.friendCode} · {searchedUser.email}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleSendFriendRequest}
                        disabled={isSending}
                        className="w-full py-2 rounded-lg text-white text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90 cursor-pointer"
                        style={{ backgroundColor: accent.value }}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        {isSending ? "Sending…" : "Send Request"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Friends list */}
            <div
              className="bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Contacts ({friends.length})
                </h2>
              </div>

              <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto no-scrollbar">
                {friends.map((friend) => (
                  <div
                    key={friend._id}
                    className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-[var(--bg-input)]/60 border border-[var(--border-subtle)]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={friend.profilePic || "/avatar.png"}
                        alt={friend.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {friend.fullName}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {friend.role || friend.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          setSelectedUser(friend);
                          navigate("/");
                        }}
                        className="w-7 h-7 rounded-lg flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-selected)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                        title="Open chat"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeFriend(friend._id)}
                        className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                        title="Remove contact"
                      >
                        <UserMinus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
