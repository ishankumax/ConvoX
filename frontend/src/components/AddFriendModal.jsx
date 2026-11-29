import { useState } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { useThemeStore, ACCENT_COLORS } from "../store/useThemeStore";
import { X, Search, UserPlus, Check } from "lucide-react";

const AddFriendModal = ({ isOpen, onClose }) => {
  const {
    searchUserByCode,
    sendFriendRequest,
    searchedUser,
    discoverableUsers,
    sentRequestIds,
    isSearching,
    isSending,
    clearSearchedUser,
  } = useFriendStore();
  const { accentColor } = useThemeStore();
  const accent = ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue;
  const [friendCodeInput, setFriendCodeInput] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    await searchUserByCode(friendCodeInput.trim());
  };

  const handleSend = async (codeOverride) => {
    const code = codeOverride || searchedUser?.friendCode || friendCodeInput.trim();
    if (!code) return;
    await sendFriendRequest(code);
    if (!codeOverride) {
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
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div
        className="bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-2xl p-5 w-[420px] max-w-full max-h-[85vh] flex flex-col"
        style={{ boxShadow: "var(--shadow-popover)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[var(--text-primary)] font-semibold text-[15px] tracking-tight">
              Discover &amp; Add Friends
            </h2>
            <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
              Search by friend code or name, or pick from suggested people.
            </p>
          </div>
          <button
            onClick={handleClose}
            className="w-7 h-7 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Code (e.g. ZOE404) or name..."
            value={friendCodeInput}
            onChange={(e) => setFriendCodeInput(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-input)] border border-[var(--border-default)] text-[var(--text-primary)] text-[13px] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-strong)] focus:ring-2 focus:ring-[var(--accent-ring)] transition-all"
          />
          <button
            type="submit"
            disabled={isSearching || !friendCodeInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] text-[12.5px] font-semibold transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            {isSearching ? "…" : "Find"}
          </button>
        </form>

        {/* Search Result */}
        {searchedUser && (
          <div className="mt-3 pt-3 border-t border-[var(--border-subtle)]">
            <div className="bg-[var(--bg-input)] border border-[var(--border-default)] rounded-xl p-3 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={searchedUser.profilePic || "/avatar.png"}
                  alt={searchedUser.fullName}
                  className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)]"
                />
                <div className="min-w-0">
                  <p className="text-[var(--text-primary)] font-medium text-[13px] truncate">
                    {searchedUser.fullName}
                  </p>
                  <p className="text-[var(--text-muted)] text-[11px] truncate font-mono">
                    {searchedUser.friendCode || searchedUser.email}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleSend()}
                disabled={isSending || sentRequestIds.includes(searchedUser._id)}
                className="px-3 py-1.5 rounded-lg text-white text-[12px] font-medium transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center gap-1 cursor-pointer shrink-0"
                style={{ backgroundColor: accent.value }}
              >
                {sentRequestIds.includes(searchedUser._id) ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Sent
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" /> Add
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Suggested Discoverable People */}
        {discoverableUsers.length > 0 && (
          <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] overflow-y-auto no-scrollbar">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)] mb-2">
              People on ConvoX
            </p>
            <div className="flex flex-col gap-2">
              {discoverableUsers.map((person) => {
                const alreadySent = sentRequestIds.includes(person._id);
                return (
                  <div
                    key={person._id}
                    className="flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-[var(--bg-input)]/70 border border-[var(--border-subtle)]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={person.profilePic || "/avatar.png"}
                        alt={person.fullName}
                        className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {person.fullName}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {person.role} · <span className="font-mono">{person.friendCode}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={alreadySent || isSending}
                      onClick={() => handleSend(person.friendCode)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11.5px] font-medium flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                        alreadySent
                          ? "bg-emerald-500/12 text-emerald-500 border border-emerald-500/25 cursor-default"
                          : "text-white hover:opacity-90"
                      }`}
                      style={!alreadySent ? { backgroundColor: accent.value } : undefined}
                    >
                      {alreadySent ? (
                        <>
                          <Check className="w-3 h-3" /> Sent
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" /> Add
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddFriendModal;
