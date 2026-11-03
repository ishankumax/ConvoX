import { useChatStore } from "../store/useChatStore";
import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser } = useChatStore();

  return (
    <div className="h-screen pt-12 flex overflow-hidden bg-[#09090b] text-zinc-100">
      <div className="flex-1 flex overflow-hidden w-full">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0c0c0e]">
          {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
        </main>
      </div>
    </div>
  );
};

export default HomePage;
