"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";

export default function Chat() {
  const { messages, error, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
  });
  const [input, setInput] = useState("");
  const [thinkingExpanded, setThinkingExpanded] = useState(false);

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  return (
    <main className="bg-neutral-300 flex min-h-screen flex-col items-center justify-between p-24">
      <div>
        {messages.map((message, index) => (
          <div key={index}>
            <div>
              <strong>{message.role}:</strong>
            </div>
            {message.parts.map((part, partIndex) => {
              switch (part.type) {
                case "text":
                  return <div key={partIndex}>{part.text}</div>;
                case "step-start":
                  return null;
                case "reasoning":
                  return (
                    <div key={partIndex}>
                      <strong
                        onClick={() => setThinkingExpanded((prev) => !prev)}
                      >
                        Reasoning:
                      </strong>
                      <div
                        className={`bg-neutral-400 p-4 rounded-md transition-all duration-300 ${thinkingExpanded ? "max-h-96 overflow-auto" : "max-h-0 overflow-hidden"}`}
                      >
                        {part.text}
                      </div>
                    </div>
                  );
                default:
                  return null;
              }
            })}
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage({ text: input });
          setInput("");
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
        />
        <button type="submit">Send</button>
      </form>
    </main>
  );
}
