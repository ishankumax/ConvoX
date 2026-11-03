import { useState, useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useFriendStore } from "../store/useFriendStore";
import { Camera, Mail, User, Copy, Check, Plus, X, Search, UserPlus } from "lucide-react";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const {
    friendCode, getFriendCode, searchUserByCode, sendFriendRequest,
    searchedUser, isSearching, isSending, clearSearchedUser,
  } = useFriendStore();
  const [selectedImg, setSelectedImg]         = useState(null);
  const [showAddFriend, setShowAddFriend]     = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [copied, setCopied]                   = useState(false);

  useEffect(() => { getFriendCode(); }, []);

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

  const copyToClipboard = () => {
    navigator.clipboard.writeText(friendCode || "DEMO123");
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
      await sendFriendRequest(friendCodeInput.trim());
      setFriendCodeInput("");
      setShowAddFriend(false);
      clearSearchedUser();
    }
  };

  const inputCls = "w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 text-xs placeholder:text-zinc-500 outline-none focus:border-zinc-700 transition-colors";
  const btnPrimary = "flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer";
  const fieldBox = "px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-200 text-xs";

  return (
    <div className="min-h-screen bg-[#09090b] pt-12 text-zinc-100">
      <div className="max-w-lg mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Account Profile</h1>
          <p className="text-zinc-500 text-xs mt-0.5">Manage your identity and friend code.</p>
        </div>

        <div className="flex flex-col gap-4">
          {/* Avatar card */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col items-center gap-3">
            <div className="relative">
              <img
                src={selectedImg || authUser?.profilePic || "/avatar.png"}
                alt="Profile"
                className="w-20 h-20 rounded-full object-cover border-2 border-zinc-700"
              />
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 p-1.5 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-600 cursor-pointer transition-colors shadow-sm ${
                  isUpdatingProfile ? "animate-pulse pointer-events-none" : ""
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <input type="file" id="avatar-upload" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={isUpdatingProfile} />
              </label>
            </div>
            <p className="text-xs text-zinc-500">
              {isUpdatingProfile ? "Updating photo…" : "Click camera icon to change profile photo"}
            </p>
          </div>

          {/* User info */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3.5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                <User className="w-3.5 h-3.5" /> Full Name
              </div>
              <p className={fieldBox}>{authUser?.fullName || "Demo User"}</p>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                <Mail className="w-3.5 h-3.5" /> Email Address
              </div>
              <p className={fieldBox}>{authUser?.email || "demo@sockettalk.com"}</p>
            </div>

            {/* Friend code */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                <User className="w-3.5 h-3.5" /> Friend Code
              </div>
              <div className="flex gap-2">
                <p className={`${fieldBox} flex-1 font-mono font-bold tracking-widest text-zinc-300`}>
                  {friendCode || "DEMO-USER"}
                </p>
                <button onClick={copyToClipboard} className={btnPrimary + " px-3"} title="Copy code">
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {copied && <p className="text-[11px] text-emerald-400">Copied to clipboard!</p>}
              <p className="text-[11px] text-zinc-500">Share this code with friends so they can add you.</p>
            </div>
          </div>

          {/* Add friend panel */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-5 flex flex-col gap-3">
            <button
              onClick={() => { setShowAddFriend(!showAddFriend); clearSearchedUser(); }}
              className={`${btnPrimary} w-full py-2.5`}
            >
              {showAddFriend ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              {showAddFriend ? "Cancel" : "Add Friend by Code"}
            </button>

            {showAddFriend && (
              <div className="flex flex-col gap-2.5 mt-1">
                <form onSubmit={handleSearchUser} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter friend code"
                    value={friendCodeInput}
                    onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
                    className={`${inputCls} flex-1 font-mono`}
                  />
                  <button
                    type="submit"
                    disabled={isSearching || !friendCodeInput.trim()}
                    className={btnPrimary}
                  >
                    <Search className="w-3.5 h-3.5" />
                    {isSearching ? "Searching…" : "Search"}
                  </button>
                </form>

                {searchedUser && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-3 flex flex-col gap-2.5 mt-2">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={searchedUser.profilePic || "/avatar.png"}
                        alt={searchedUser.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-zinc-800"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-zinc-200 text-xs font-medium truncate">{searchedUser.fullName}</p>
                        <p className="text-zinc-500 text-[11px] truncate">{searchedUser.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleSendFriendRequest}
                      disabled={isSending}
                      className="w-full py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isSending ? "Sending…" : "Send Request"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
