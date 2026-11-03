import { X, Phone, Video } from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import { useCallStore } from "../store/useCallStore";

const ChatHeader = () => {
  const { selectedUser, setSelectedUser } = useChatStore();
  const { onlineUsers } = useAuthStore();
  const { initiateCall, callStatus } = useCallStore();

  const isOnline = onlineUsers.includes(selectedUser._id);
  const canCall = isOnline && callStatus === "idle";

  return (
    <div className="h-14 px-4 border-b border-zinc-800/80 bg-[#0c0c0e]/90 backdrop-blur flex items-center justify-between flex-shrink-0">
      {/* Left: contact info */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={selectedUser.profilePic || "/avatar.png"}
            alt={selectedUser.fullName}
            className="w-8 h-8 rounded-full object-cover border border-zinc-800/80"
          />
          {isOnline && (
            <span className="absolute bottom-0 right-0 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-[#0c0c0e]" />
          )}
        </div>
        <div>
          <h3 className="text-zinc-100 font-medium text-[13px] leading-tight">{selectedUser.fullName}</h3>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            {isOnline ? (
              <span className="text-emerald-400 font-medium">Active now</span>
            ) : (
              "Offline"
            )}
          </p>
        </div>
      </div>

      {/* Right: call & close buttons */}
      <div className="flex items-center gap-1">
        <button
          id="audio-call-btn"
          onClick={() => initiateCall(selectedUser, "audio")}
          disabled={!canCall}
          title={canCall ? "Voice call" : isOnline ? "Already in a call" : "User is offline"}
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            canCall
              ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70"
              : "text-zinc-600 cursor-not-allowed opacity-50"
          }`}
        >
          <Phone className="w-4 h-4" />
        </button>

        <button
          id="video-call-btn"
          onClick={() => initiateCall(selectedUser, "video")}
          disabled={!canCall}
          title={canCall ? "Video call" : isOnline ? "Already in a call" : "User is offline"}
          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
            canCall
              ? "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70"
              : "text-zinc-600 cursor-not-allowed opacity-50"
          }`}
        >
          <Video className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-zinc-800 mx-1" />

        <button
          id="close-chat-btn"
          onClick={() => setSelectedUser(null)}
          title="Close chat"
          className="w-8 h-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ChatHeader;
