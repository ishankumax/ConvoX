import { useState, useEffect } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { useFriendStore } from "../store/useFriendStore";
import { Camera, Mail, User, Copy, Plus, X } from "lucide-react";

const ProfilePage = () => {
  const { authUser, isUpdatingProfile, updateProfile } = useAuthStore();
  const { friendCode, getFriendCode, searchUserByCode, sendFriendRequest, searchedUser, isSearching, isSending, clearSearchedUser } = useFriendStore();
  const [selectedImg, setSelectedImg] = useState(null);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getFriendCode();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = async () => {
      const base64Image = reader.result;
      setSelectedImg(base64Image);
      await updateProfile({ profilePic: base64Image });
    };
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(friendCode);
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
    }
  };

  return (
    <div className="h-screen pt-20">
      <div className="max-w-2xl mx-auto p-4 py-8">
        <div className="bg-base-300 rounded-xl p-6 space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-semibold ">Profile</h1>
            <p className="mt-2">Your profile information</p>
          </div>

          {/* avatar upload section */}

          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <img
                src={selectedImg || authUser.profilePic || "/avatar.png"}
                alt="Profile"
                className="size-32 rounded-full object-cover border-4 "
              />
              <label
                htmlFor="avatar-upload"
                className={`
                  absolute bottom-0 right-0 
                  bg-base-content hover:scale-105
                  p-2 rounded-full cursor-pointer 
                  transition-all duration-200
                  ${isUpdatingProfile ? "animate-pulse pointer-events-none" : ""}
                `}
              >
                <Camera className="w-5 h-5 text-base-200" />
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
            <p className="text-sm text-zinc-400">
              {isUpdatingProfile ? "Uploading..." : "Click the camera icon to update your photo"}
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-1.5">
              <div className="text-sm text-zinc-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                Full Name
              </div>
              <p className="px-4 py-2.5 bg-base-200 rounded-lg border">{authUser?.fullName}</p>
            </div>

            <div className="space-y-1.5">
              <div className="text-sm text-zinc-400 flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Email Address
              </div>
              <p className="px-4 py-2.5 bg-base-200 rounded-lg border">{authUser?.email}</p>
            </div>

            {/* Friend Code Section */}
            <div className="space-y-1.5">
              <div className="text-sm text-zinc-400 flex items-center gap-2">
                <User className="w-4 h-4" />
                Your Friend Code
              </div>
              <div className="flex gap-2">
                <p className="px-4 py-2.5 bg-base-200 rounded-lg border flex-1 font-mono font-bold">
                  {friendCode || "Loading..."}
                </p>
                <button
                  onClick={copyToClipboard}
                  className="px-4 py-2.5 bg-primary rounded-lg hover:bg-primary/80 transition"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-zinc-400">Share this code with others to receive friend requests</p>
              {copied && <p className="text-xs text-green-500">Copied to clipboard!</p>}
            </div>

            {/* Add Friend Button */}
            <button
              onClick={() => setShowAddFriend(!showAddFriend)}
              className="w-full px-4 py-2.5 bg-primary rounded-lg hover:bg-primary/80 transition flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Friend
            </button>

            {/* Add Friend Form */}
            {showAddFriend && (
              <div className="border border-primary/50 rounded-lg p-4 space-y-4">
                <form onSubmit={handleSearchUser} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter friend code..."
                    value={friendCodeInput}
                    onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
                    className="flex-1 px-4 py-2 rounded-lg bg-base-200 border border-base-300 focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="px-4 py-2 bg-primary rounded-lg hover:bg-primary/80 transition disabled:opacity-50"
                  >
                    {isSearching ? "Searching..." : "Search"}
                  </button>
                </form>

                {/* Search Result */}
                {searchedUser && (
                  <div className="bg-base-200 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={searchedUser.profilePic || "/avatar.png"}
                        alt={searchedUser.fullName}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-semibold">{searchedUser.fullName}</p>
                        <p className="text-sm text-zinc-400">{searchedUser.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleSendFriendRequest}
                      disabled={isSending}
                      className="w-full px-4 py-2 bg-primary rounded-lg hover:bg-primary/80 transition disabled:opacity-50"
                    >
                      {isSending ? "Sending..." : "Send Friend Request"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>


          <div className="mt-6 bg-base-300 rounded-xl p-6">
            <h2 className="text-lg font-medium  mb-4">Account Information</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-zinc-700">
                <span>Member Since</span>
                <span>{authUser.createdAt?.split("T")[0]}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span>Account Status</span>
                <span className="text-green-500">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ProfilePage;
