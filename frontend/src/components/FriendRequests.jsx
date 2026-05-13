import { useEffect } from "react";
import { useFriendStore } from "../store/useFriendStore";
import { Check, X } from "lucide-react";

const FriendRequests = ({ onRequestHandled }) => {
  const { pendingRequests, getPendingRequests, acceptFriendRequest, rejectFriendRequest, isLoadingRequests } = useFriendStore();

  useEffect(() => {
    getPendingRequests();
  }, []);

  const handleAccept = async (senderId) => {
    await acceptFriendRequest(senderId);
    // Close the requests view after accepting
    if (onRequestHandled) {
      onRequestHandled();
    }
  };

  const handleReject = async (senderId) => {
    await rejectFriendRequest(senderId);
  };

  if (isLoadingRequests) {
    return <div className="text-center text-zinc-400">Loading friend requests...</div>;
  }

  if (pendingRequests.length === 0) {
    return <div className="text-center text-zinc-400">No pending friend requests</div>;
  }

  return (
    <div className="space-y-3">
      {pendingRequests.map((request) => (
        <div key={request._id} className="bg-base-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <img
              src={request.senderId.profilePic || "/avatar.png"}
              alt={request.senderId.fullName}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <p className="font-semibold">{request.senderId.fullName}</p>
              <p className="text-sm text-zinc-400">{request.senderId.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleAccept(request.senderId._id)}
              className="p-2 bg-green-600 hover:bg-green-700 rounded-lg transition"
              title="Accept"
            >
              <Check className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleReject(request.senderId._id)}
              className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition"
              title="Reject"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default FriendRequests;
