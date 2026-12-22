import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect, useRef } from "react";
import { sendMessage } from "../api/chat";
import "./AICoach.css";
import { useAuth } from "../context/AuthContext";


function normalizeMarkdown(text) {
    return text.replace(
        /```(?:markdown|md)?[ \t]*\r?\n(\|[\s\S]*?)```/gi,
        "\n\n$1\n\n"
    );
}

export default function AICoach() {
    const { token, user, logout } = useAuth();
    const historyKey = `ai-coach-history:${user.id}`;
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const chatRef = useRef(null);
    const abortControllerRef = useRef(null);
    const [messages, setMessages] = useState(() => {
        try {
            const saved = localStorage.getItem("historyKey");
            const parsed = saved ? JSON.parse(saved) : [];

            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
        if (!loading) {
            localStorage.setItem("historyKey", JSON.stringify(messages));
        }
    }, [messages, loading, error, historyKey]);

    function clearHistory() {
        if (loading) return;

        setMessages([]);
        setError("");
        localStorage.removeItem(historyKey);
    }
    
    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort();
        };
    }, []);

    async function handleSend(e) {
        e.preventDefault();

        if (!input.trim() || loading) return;

        const newMessages = [
            ...messages,
            {
                role: "user",
                content: input.trim()
            }
        ];
    

        setMessages(newMessages);
        setInput("");
        setLoading(true);
        setError("");

        const controller = new AbortController();
            abortControllerRef.current = controller;

            try {
                await sendMessage(newMessages, (text) => {
                    setMessages([
                        ...newMessages,
                        {
                            role: "assistant",
                            content: text
                        }
                    ]);
                }, controller.signal, token);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError("Failed to connect to AI Coach.");
                }
            } finally {
                setLoading(false);
                abortControllerRef.current = null;
            }

    }
    function stopGeneration() {
        abortControllerRef.current?.abort();
    }
    return (
        <section className="ai-coach">
            <div className="ai-coach-header">
                <h1>AI Coach</h1>

                <button
                    className="new-chat-button"
                    onClick={clearHistory}
                    disabled={loading}
                >
                    + New Chat
                </button>
            </div>
            <p>Your personal fitness assistant</p>

            <div className="chat-messages" ref={chatRef}>
                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`message ${message.role}`}
                    >
                        <strong>
                            {message.role === "user"
                                ? "You"
                                : "AI Coach"}
                        </strong>

                        <div className="message-content">
                            {message.role === "assistant" ? (
                                <ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>
                                    {normalizeMarkdown(message.content)}
                                </ReactMarkdown>
                            ) : (
                                message.content
                            )}
                        </div>
                    </div>
                ))}

                {loading && <p>Thinking...</p>}
                {error && <p className="chat-error">{error}</p>}
            </div>

            <form className="chat-form" onSubmit={handleSend}>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask your fitness coach..."
                    disabled={loading}
                />

                {loading ? (
                    <button
                        type="button"
                        className="stop-button"
                        onClick={stopGeneration}
                    >
                        ■ Stop
                    </button>
                ) : (
                    <button
                        type="submit"
                        disabled={!input.trim()}
                    >
                        Send
                    </button>
                )}
            </form>
        </section>
    );
}