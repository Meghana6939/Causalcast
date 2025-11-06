import React, { useState, useRef, useEffect } from "react";

const Chatbot: React.FC = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ sender: string; text: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Simple Stock-related question detector
  const isStockQuery = (text: string) => /stock|price|quote|ticker|symbol/i.test(text);

  // Extract stock symbol (1-5 uppercase letters)
  const extractSymbol = (text: string) => {
    const match = text.match(/\b[A-Z]{1,5}\b/);
    return match ? match[0] : null;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async () => {
    if (!input.trim()) return;

    setMessages((prev) => [...prev, { sender: "user", text: input }]);
    setLoading(true);

    try {
      if (isStockQuery(input)) {
        const symbol = extractSymbol(input) || "AAPL";

        const res = await fetch(`/api/finnhub?symbol=${symbol}`);
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        const reply = `Latest price for ${symbol} is $${data.c}. Open: $${data.o}, High: $${data.h}, Low: $${data.l}, Prev Close: $${data.pc}.`;
        setMessages((prev) => [...prev, { sender: "bot", text: reply }]);
      } else {
        const res = await fetch("/api/openai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ prompt: input }),
        });

        const data = await res.json();

        if (data.error) throw new Error(data.error);

        setMessages((prev) => [...prev, { sender: "bot", text: data.response }]);
      }
    } catch (error) {
      setMessages((prev) => [...prev, { sender: "bot", text: "Sorry, something went wrong." }]);
    }

    setInput("");
    setLoading(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !loading) {
      handleSend();
    }
  };

  return (
    <>
      <div
        style={{
          position: "fixed",
          right: 20,
          bottom: 20,
          zIndex: 9999,
          fontFamily: "Arial, sans-serif",
        }}
      >
        {open ? (
          <div
            style={{
              width: 320,
              height: 420,
              boxShadow: "0 10px 30px rgba(16,185,129,0.08)",
              borderRadius: 12,
              overflow: "hidden",
              background: "#ecfdf5",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                padding: "8px 12px",
                borderBottom: "1px solid #eee",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: "#16a34a",
                color: "white",
              }}
            >
              <strong>Assistant</strong>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Minimize chat"
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    border: "none",
                    color: "white",
                    padding: "6px 8px",
                    borderRadius: 6,
                    cursor: "pointer",
                  }}
                >
                  _
                </button>
              </div>
            </div>

            <div
              ref={scrollRef}
              style={{
                padding: 10,
                flex: 1,
                overflowY: "auto",
                backgroundColor: "#ecfdf5",
              }}
            >
              {messages.length === 0 && <p>Ask me about stocks, prices, or fintech topics.</p>}
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    textAlign: msg.sender === "user" ? "right" : "left",
                    marginBottom: 8,
                    fontWeight: msg.sender === "user" ? "bold" : "normal",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      borderRadius: 15,
                      backgroundColor: msg.sender === "user" ? "#16a34a" : "#d1fae5",
                      color: msg.sender === "user" ? "white" : "black",
                      maxWidth: "80%",
                      wordWrap: "break-word",
                    }}
                  >
                    {msg.text}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ padding: 10, borderTop: "1px solid #e6f4ea", display: "flex" }}>
              <input
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={loading}
                  style={{
                  flex: 1,
                  padding: "8px 10px",
                  fontSize: "0.95rem",
                  borderRadius: 6,
                  border: "1px solid #bbf7d0",
                }}
              />
              <button
                onClick={handleSend}
                disabled={loading}
                style={{
                  marginLeft: 8,
                  padding: "8px 12px",
                  borderRadius: 6,
                  backgroundColor: "#16a34a",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {loading ? "..." : "Send"}
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setOpen(true)}
            aria-label="Open chat assistant"
            style={{
              height: 42,
              borderRadius: 999,
              backgroundColor: "#16a34a",
              border: "none",
              color: "#04251b",
              boxShadow: "0 6px 18px rgba(16,185,129,0.12)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 12px",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: "50%",
                background: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#10b981",
                  display: "block",
                }}
              />
            </span>
            <span style={{ lineHeight: 1 }}>Assistant</span>
          </button>
        )}
      </div>
    </>
  );
};

export default Chatbot;
