import { useState } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { X, Search, UserPlus } from "lucide-react";

const AddFriendModal = ({ isOpen, onClose }) => {
  const {
    searchUserByCode, sendFriendRequest, searchedUser,
    isSearching, isSending, clearSearchedUser,
  } = useFriendStore();
  const [friendCodeInput, setFriendCodeInput] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    await searchUserByCode(friendCodeInput.trim());
  };

  const handleSend = async () => {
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
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div className="bg-[#121215] border border-zinc-800 rounded-xl p-5 w-96 max-w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-zinc-100 font-semibold text-sm">Add Friend</h2>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-zinc-400 font-medium">Friend Code</label>
            <input
              type="text"
              placeholder="e.g. ABC123"
              value={friendCodeInput}
              onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 text-xs placeholder:text-zinc-500 outline-none focus:border-zinc-700 transition-colors font-mono"
            />
            <p className="text-[11px] text-zinc-500">Find code on your friend's profile page</p>
          </div>

          <button
            type="submit"
            disabled={isSearching || !friendCodeInput.trim()}
            className="w-full py-2 rounded-lg bg-zinc-100 text-zinc-950 hover:bg-white text-xs font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            {isSearching ? "Searching…" : "Find User"}
          </button>
        </form>

        {/* Result */}
        {searchedUser && (
          <div className="mt-4 pt-4 border-t border-zinc-800/80">
            <div className="bg-zinc-900/80 border border-zinc-800 rounded-lg p-3 flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={searchedUser.profilePic || "/avatar.png"}
                  alt={searchedUser.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-zinc-800"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-zinc-100 font-medium text-xs truncate">{searchedUser.fullName}</p>
                  <p className="text-zinc-500 text-[11px] truncate">{searchedUser.email}</p>
                </div>
              </div>
              <button
                onClick={handleSend}
                disabled={isSending}
                className="w-full py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {isSending ? "Sending…" : "Send Request"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddFriendModal;
