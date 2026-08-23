import { useEffect, useRef, useState } from "react";
import ChatMessage from "./ChatMessage.jsx";
import ChatInput from "./ChatInput.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import SuggestedPrompts from "./SuggestedPrompts.jsx";
import { sendMessage, fetchSession } from "../../services/chatService.js";

function toDisplayMessage(result) {
  return {
    role: "assistant",
    content: result.message,
    responseType: result.responseType,
    data: result.data,
    title: result.title,
    value: result.value,
    changeLabel: result.changeLabel,
    action: result.action,
    createdAt: new Date().toISOString(),
  };
}

// Rehydrates a persisted ChatSession message (where table/chart/card/confirmation
// fields are all bundled under a single `data` bag) back into the flat shape
// ChatMessage expects.
function fromStoredMessage(stored) {
  if (stored.role === "user") {
    return { role: "user", content: stored.content, createdAt: stored.createdAt };
  }
  const bag = stored.data || {};
  return {
    role: "assistant",
    content: stored.content,
    responseType: stored.responseType,
    data: Array.isArray(bag) ? bag : bag.data,
    title: bag.title,
    value: bag.value,
    changeLabel: bag.changeLabel,
    action: bag.action,
    createdAt: stored.createdAt,
  };
}

export default function ChatWindow({ projectId, sessionId, onSessionCreated }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pendingConfirmId, setPendingConfirmId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    setPendingConfirmId(null);

    if (!sessionId) {
      setMessages([]);
      return;
    }

    fetchSession(sessionId)
      .then((session) => {
        if (cancelled) return;
        const hydrated = (session?.messages || []).map(fromStoredMessage);
        setMessages(hydrated);
        const lastConfirmIdx = [...hydrated].reverse().findIndex((m) => m.responseType === "confirmation");
        // Only treat the trailing confirmation as still-pending if it's the very last message.
        if (lastConfirmIdx === 0) setPendingConfirmId(hydrated.length - 1);
      })
      .catch(() => {
        if (!cancelled) setMessages([]);
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function submit(text) {
    setMessages((m) => [...m, { role: "user", content: text, createdAt: new Date().toISOString() }]);
    setLoading(true);
    setPendingConfirmId(null);
    try {
      const result = await sendMessage({ message: text, sessionId, projectId });
      if (!sessionId && result.sessionId) onSessionCreated?.(result.sessionId);
      const displayMsg = toDisplayMessage(result);
      setMessages((m) => {
        const next = [...m, displayMsg];
        if (result.responseType === "confirmation") setPendingConfirmId(next.length - 1);
        return next;
      });
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          responseType: "error",
          content:
            err.response?.data?.message ||
            "Something went wrong reaching the server. Check that the API is running.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleConfirm() {
    submit("confirm");
  }
  function handleCancelConfirmation() {
    submit("cancel");
  }

  return (
    <div className="flex h-full flex-col">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-8">
        {messages.length === 0 && !loading && (
          <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
            <div>
              <h2 className="font-display text-xl font-semibold text-text">One chat window for your project</h2>
              <p className="mt-1.5 max-w-md text-sm text-text-muted">
                Data, actions and analytics — ask in plain language and Universal AI will figure out the rest.
              </p>
            </div>
            <SuggestedPrompts onPick={submit} />
          </div>
        )}

        {messages.map((msg, i) => (
          <ChatMessage
            key={i}
            msg={msg}
            isPendingConfirmation={pendingConfirmId === i}
            onConfirm={handleConfirm}
            onCancelConfirmation={handleCancelConfirmation}
          />
        ))}

        {loading && <TypingIndicator />}
      </div>

      <div className="border-t border-border-soft px-4 py-3 sm:px-8">
        <ChatInput onSend={submit} disabled={loading} />
        <p className="mt-1.5 text-center text-[10px] text-text-dim">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
}
