import { useChatStore } from "../store/useChatStore";
import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser } = useChatStore();

  return (
    <div className="h-screen pt-12 flex overflow-hidden bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="flex-1 flex overflow-hidden w-full">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-[var(--bg-surface)]">
          {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
        </main>
      </div>
    </div>
  );
};

export default HomePage;
