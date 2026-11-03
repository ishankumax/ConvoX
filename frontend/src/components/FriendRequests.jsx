import { useEffect } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { Check, X } from "lucide-react";

const FriendRequests = ({ onRequestHandled }) => {
  const {
    pendingRequests, getPendingRequests,
    acceptFriendRequest, rejectFriendRequest, isLoadingRequests,
  } = useFriendStore();

  useEffect(() => { getPendingRequests(); }, []);

  const handleAccept = async (senderId) => {
    await acceptFriendRequest(senderId);
    if (onRequestHandled) onRequestHandled();
  };

  if (isLoadingRequests)
    return <div className="text-center text-zinc-500 text-xs py-8">Loading requests…</div>;

  if (pendingRequests.length === 0)
    return <div className="text-center text-zinc-500 text-xs py-8">No pending requests</div>;

  return (
    <div className="flex flex-col gap-1.5">
      {pendingRequests.map((req) => (
        <div key={req._id} className="flex items-center gap-2.5 bg-zinc-900/80 border border-zinc-800 rounded-lg p-2.5">
          <img
            src={req.senderId.profilePic || "/avatar.png"}
            alt={req.senderId.fullName}
            className="w-8 h-8 rounded-full object-cover border border-zinc-800 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-zinc-200 text-xs font-medium truncate">{req.senderId.fullName}</p>
            <p className="text-zinc-500 text-[11px] truncate">{req.senderId.email}</p>
          </div>
          <div className="flex gap-1 shrink-0">
            <button
              onClick={() => handleAccept(req.senderId._id)}
              className="w-6 h-6 flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 rounded-md transition-colors"
              title="Accept"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => rejectFriendRequest(req.senderId._id)}
              className="w-6 h-6 flex items-center justify-center bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 rounded-md transition-colors"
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
