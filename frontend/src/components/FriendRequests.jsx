import { useEffect } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { Check, X } from "lucide-react";

const FriendRequests = ({ onRequestHandled }) => {
  const {
    pendingRequests, getPendingRequests,
    acceptFriendRequest, rejectFriendRequest, isLoadingRequests,
  } = useFriendStore();

  useEffect(() => {
    getPendingRequests();
  }, []);

  const handleAccept = async (senderId) => {
    await acceptFriendRequest(senderId);
    if (onRequestHandled) onRequestHandled();
  };

  if (isLoadingRequests) {
    return (
      <div className="text-center text-[var(--text-muted)] text-[12px] py-8">
        Loading requests…
      </div>
    );
  }

  if (pendingRequests.length === 0) {
    return (
      <div className="text-center text-[var(--text-muted)] text-[12px] py-8">
        No pending requests
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {pendingRequests.map((req) => (
        <div
          key={req._id}
          className="flex items-center gap-2.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl p-2.5"
        >
          <img
            src={req.senderId.profilePic || "/avatar.png"}
            alt={req.senderId.fullName}
            className="w-9 h-9 rounded-full object-cover border border-[var(--border-subtle)] shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[var(--text-primary)] text-[13px] font-medium truncate">
              {req.senderId.fullName}
            </p>
            <p className="text-[var(--text-muted)] text-[11px] truncate">
              {req.senderId.email}
            </p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => handleAccept(req.senderId._id)}
              className="w-7 h-7 flex items-center justify-center bg-emerald-500/12 border border-emerald-500/25 hover:bg-emerald-500/20 text-emerald-500 rounded-lg transition-colors cursor-pointer"
              title="Accept"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => rejectFriendRequest(req.senderId._id)}
              className="w-7 h-7 flex items-center justify-center bg-rose-500/12 border border-rose-500/25 hover:bg-rose-500/20 text-rose-500 rounded-lg transition-colors cursor-pointer"
              title="Reject"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FriendRequests;
