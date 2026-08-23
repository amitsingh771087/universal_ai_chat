import ChatWindow from "../components/Chat/ChatWindow.jsx";

export default function ChatPage({ projectId, sessionId, onSessionCreated }) {
  return (
    <div className="h-full">
      <ChatWindow projectId={projectId} sessionId={sessionId} onSessionCreated={onSessionCreated} />
    </div>
  );
}
