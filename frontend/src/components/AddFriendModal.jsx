import { useState } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { X } from "lucide-react";

const AddFriendModal = ({ isOpen, onClose }) => {
  const { searchUserByCode, sendFriendRequest, searchedUser, isSearching, isSending, clearSearchedUser } = useFriendStore();
  const [friendCodeInput, setFriendCodeInput] = useState("");

  const handleSearchUser = async (e) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    await searchUserByCode(friendCodeInput.trim());
  };

  const handleSendFriendRequest = async () => {
    if (searchedUser) {
      await sendFriendRequest(friendCodeInput.trim());
      setFriendCodeInput("");
      clearSearchedUser();
    }
  };

  const handleClose = () => {
    setFriendCodeInput("");
    clearSearchedUser();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-base-100 rounded-lg p-6 w-96 max-w-full mx-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Add Friend</h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-base-300 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSearchUser} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-zinc-400">Friend Code</label>
            <input
              type="text"
              placeholder="Enter friend code (e.g., ABC123)"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
              className="w-full px-4 py-2 rounded-lg bg-base-200 border border-base-300 focus:outline-none focus:border-primary"
            />
            <p className="text-xs text-zinc-400">Ask your friend for their code from their profile</p>
          </div>

          <button
            type="submit"
            disabled={isSearching || !friendCodeInput.trim()}
            className="w-full px-4 py-2 bg-primary rounded-lg hover:bg-primary/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </form>

        {/* Search Result */}
        {searchedUser && (
          <div className="mt-6 border-t border-base-300 pt-6 space-y-4">
            <div className="bg-base-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={searchedUser.profilePic || "/avatar.png"}
                  alt={searchedUser.fullName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <p className="font-semibold">{searchedUser.fullName}</p>
                  <p className="text-sm text-zinc-400">{searchedUser.email}</p>
                </div>
              </div>
              <button
                onClick={handleSendFriendRequest}
                disabled={isSending}
                className="w-full px-4 py-2 bg-primary rounded-lg hover:bg-primary/80 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSending ? "Sending..." : "Send Friend Request"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddFriendModal;
