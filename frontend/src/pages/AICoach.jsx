import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    Sparkles,
    Plus,
    Send,
    Square,
    Dumbbell,
    Utensils,
    Activity,
    UserRound,
    ArrowUpRight
} from "lucide-react";

import { sendMessage } from "../api/chat";
import { useAuth } from "../context/AuthContext";

import "./AICoach.css";

const suggestions = [
    {
        label: "My fitness profile",
        prompt: "Summarize my fitness profile and goals.",
        icon: UserRound
    },
    {
        label: "Review workouts",
        prompt: "Analyze my recent workouts.",
        icon: Dumbbell
    },
    {
        label: "Nutrition insights",
        prompt: "Summarize my recent meal records.",
        icon: Utensils
    },
    {
        label: "My progress",
        prompt: "Analyze my recorded weight progress.",
        icon: Activity
    }
];

function normalizeMarkdown(text) {
    return text.replace(
        /```(?:markdown|md)?[ \t]*\r?\n(\|[\s\S]*?)```/gi,
        "\n\n$1\n\n"
    );
}

function loadHistory(historyKey) {
    try {
        const saved = localStorage.getItem(historyKey);
        const parsed = saved ? JSON.parse(saved) : [];

        return Array.isArray(parsed)
            ? parsed.filter(message =>
                message &&
                ["user", "assistant"].includes(message.role) &&
                typeof message.content === "string"
            )
            : [];
    } catch {
        return [];
    }
}

export default function AICoach() {
    const { token, user } = useAuth();

    if (!user) return null;

    return (
        <CoachChat
            key={user.id}
            token={token}
            historyKey={`ai-coach-history:${user.id}`}
        />
    );
}

function CoachChat({ token, historyKey }) {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const chatRef = useRef(null);
    const abortControllerRef = useRef(null);

    const [messages, setMessages] = useState(
        () => loadHistory(historyKey)
    );

    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
    }, [messages, loading, error]);

    useEffect(() => {
        if (!loading) {
            try {
                localStorage.setItem(
                    historyKey,
                    JSON.stringify(messages)
                );
            } catch {
                // Chat remains available if storage is unavailable.
            }
        }
    }, [messages, loading, historyKey]);

    useEffect(() => {
        return () => {
            const controller = abortControllerRef.current;
            abortControllerRef.current = null;
            controller?.abort();
        };
    }, []);

    function clearHistory() {
        if (loading) return;

        if (
            messages.length &&
            !window.confirm("Start a new chat? Current history will be cleared.")
        ) return;

        setMessages([]);
        setInput("");
        setError("");

        try {
            localStorage.removeItem(historyKey);
        } catch {
            // History is still cleared in the current session.
        }
    }

    async function sendText(text) {
        const content = text.trim();

        if (!content || abortControllerRef.current) return;

        const newMessages = [
            ...messages,
            {
                role: "user",
                content
            }
        ];

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setMessages(newMessages);
        setInput("");
        setLoading(true);
        setError("");

        try {
            await sendMessage(
                newMessages,
                text => {
                    if (
                        !controller.signal.aborted &&
                        abortControllerRef.current === controller
                    ) {
                        setMessages([
                            ...newMessages,
                            {
                                role: "assistant",
                                content: text
                            }
                        ]);
                    }
                },
                controller.signal,
                token
            );
        } catch (err) {
            if (!controller.signal.aborted) {
                setError(
                    err.code === "max_output_tokens"
                        ? "Response length limit reached. Ask me to continue."
                        : "Failed to complete the AI response."
                );
            }
        } finally {
            if (abortControllerRef.current === controller) {
                abortControllerRef.current = null;
                setLoading(false);
            }
        }
    }

    function handleSend(e) {
        e.preventDefault();
        sendText(input);
    }

    function stopGeneration() {
        abortControllerRef.current?.abort();
    }

    function handleKeyDown(e) {
        if (
            e.key === "Enter" &&
            !e.shiftKey &&
            !e.nativeEvent.isComposing
        ) {
            e.preventDefault();

            if (!loading) sendText(input);
        }
    }

    return (
        <section className="ai-coach">
            <header className="ai-coach-header">
                <div className="coach-identity">
                    <div className="coach-avatar coach-avatar-large">
                        <Sparkles size={26} />
                    </div>

                    <div>
                        <h1>AI Coach</h1>
                        <p>Your personal fitness assistant</p>
                    </div>
                </div>

                <button
                    type="button"
                    className="new-chat-button"
                    onClick={clearHistory}
                    disabled={loading}
                >
                    <Plus size={18} />
                    New chat
                </button>
            </header>

            <div className="coach-panel">
                <div className="chat-messages" ref={chatRef}>
                    {messages.length === 0 && (
                        <div className="coach-welcome">
                            <div className="coach-orb">
                                <Sparkles size={40} strokeWidth={1.6} />
                            </div>

                            <h2>How can I help you?</h2>

                            <p>
                                Ask about your workouts, nutrition,
                                fitness goals or progress.
                            </p>

                            <div className="coach-suggestions">
                                {suggestions.map(({ label, prompt, icon: Icon }) => (
                                    <button
                                        type="button"
                                        className="coach-suggestion"
                                        key={label}
                                        onClick={() => sendText(prompt)}
                                        disabled={loading}
                                    >
                                        <Icon size={20} />

                                        <span>{label}</span>

                                        <ArrowUpRight size={16} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((message, index) => (
                        <div
                            className={`coach-message-row ${message.role}`}
                            key={index}
                        >
                            {message.role === "assistant" && (
                                <div className="coach-avatar">
                                    <Sparkles size={18} />
                                </div>
                            )}

                            <div className="coach-bubble">
                                <span className="coach-message-author">
                                    {message.role === "user"
                                        ? "You"
                                        : "AI Coach"}
                                </span>

                                <div className="coach-message-content">
                                    {message.role === "assistant" ? (
                                        <ReactMarkdown
                                            remarkPlugins={[remarkGfm]}
                                            skipHtml
                                        >
                                            {normalizeMarkdown(message.content)}
                                        </ReactMarkdown>
                                    ) : (
                                        message.content
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="coach-loading" role="status">
                            <span />
                            <span />
                            <span />

                            {messages.at(-1)?.role === "assistant"
                                ? "Generating..."
                                : "Thinking..."}
                        </div>
                    )}

                    {error && (
                        <p className="coach-error" role="alert">
                            {error}
                        </p>
                    )}
                </div>

                <div className="coach-composer-area">
                    <form
                        className="coach-composer"
                        onSubmit={handleSend}
                    >
                        <textarea
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask your fitness coach..."
                            aria-label="Message for AI Coach"
                            rows={2}
                            disabled={loading}
                        />

                        {loading ? (
                            <button
                                type="button"
                                className="coach-stop"
                                onClick={stopGeneration}
                            >
                                <Square size={16} />
                                Stop
                            </button>
                        ) : (
                            <button
                                type="submit"
                                className="coach-send"
                                disabled={!input.trim()}
                            >
                                <Send size={18} />
                                Send
                            </button>
                        )}
                    </form>

                    <p className="coach-hint">
                        Enter to send · Shift + Enter for a new line
                    </p>
                </div>
            </div>
        </section>
    );
}