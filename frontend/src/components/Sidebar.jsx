import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useFriendStore } from "../store/useFriendStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import FriendRequests from "./FriendRequests";
import AddFriendModal from "./AddFriendModal";
import { Users, Mail, Plus } from "lucide-react";


const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading } = useChatStore();
  const { pendingRequests, getPendingRequests } = useFriendStore();

  const { onlineUsers } = useAuthStore();
  const [showFriendRequests, setShowFriendRequests] = useState(false);
  const [showAddFriendModal, setShowAddFriendModal] = useState(false);

  useEffect(() => {
    getUsers();
    getPendingRequests();
  }, []);

    
  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <>
      <aside className="h-full w-20 lg:w-72 border-r border-base-300 flex flex-col transition-all duration-200">
        <div className="border-b border-base-300 w-full p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="size-6" />
              <span className="font-medium hidden lg:block">
                {showFriendRequests ? "Requests" : "Friends"}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddFriendModal(true)}
                className="p-1.5 hover:bg-base-300 rounded-lg transition hidden lg:flex items-center justify-center"
                title="Add Friend"
              >
                <Plus className="size-5" />
              </button>
              {pendingRequests.length > 0 && (
                <button
                  onClick={() => setShowFriendRequests(!showFriendRequests)}
                  className="relative p-1.5 hover:bg-base-300 rounded-lg transition"
                  title="Friend Requests"
                >
                  <Mail className="size-5" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {pendingRequests.length}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-y-auto w-full py-3 px-3">
          {showFriendRequests ? (
            <FriendRequests onRequestHandled={() => setShowFriendRequests(false)} />
          ) : (
            <>
              {users.map((user) => (
                <button
                  key={user._id}
                  onClick={() => setSelectedUser(user)}
                  className={`
                    w-full p-3 flex items-center gap-3
                    hover:bg-base-300 transition-colors rounded-lg
                    ${selectedUser?._id === user._id ? "bg-base-300 ring-1 ring-base-300" : ""}
                  `}
                >
                  <div className="relative mx-auto lg:mx-0">
                    <img
                      src={user.profilePic || "/avatar.png"}
                      alt={user.name}
                      className="size-12 object-cover rounded-full"
                    />
                    {onlineUsers.includes(user._id) && (
                      <span
                        className="absolute bottom-0 right-0 size-3 bg-green-500 
                        rounded-full ring-2 ring-zinc-900"
                      />
                    )}
                  </div>

                  {/* User info - only visible on larger screens */}
                  <div className="hidden lg:block text-left min-w-0">
                    <div className="font-medium truncate">{user.fullName}</div>
                    <div className="text-sm text-zinc-400">
                      {onlineUsers.includes(user._id) ? "Online" : "Offline"}
                    </div>
                  </div>
                </button>
              ))}

              {users.length === 0 && (
                <div className="text-center text-zinc-500 py-4">
                  No friends yet
                </div>
              )}
            </>
          )}
        </div>
      </aside>

      {/* Add Friend Modal */}
      <AddFriendModal isOpen={showAddFriendModal} onClose={() => setShowAddFriendModal(false)} />
    </>
  );
};
export default Sidebar;
