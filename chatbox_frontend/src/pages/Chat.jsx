import { useEffect, useState, useRef } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

function Chat() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const chatEndRef = useRef(null);

    const navigate = useNavigate();

    // ✅ get username
    const username = localStorage.getItem("username");

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typing]);

    // ✅ load history (NO AUTH)
    useEffect(() => {
        if (!username) {
            navigate("/login");
            return;
        }

        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await api.post("/history/", { username }); // ✅ FIX
            setMessages(res.data);
        } catch (err) {
            console.log(err);
        }
    };

    // ✅ send message
    const sendMessage = async () => {
        if (!input.trim()) return;

        const timeNow = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });

        const userMsg = {
            message: input,
            response: "",
            is_read: false,
            time: timeNow,
        };

        setMessages((prev) => [...prev, userMsg]);

        setInput("");
        setTyping(true);

        try {
            const res = await api.post("/chat/", {
                username,        // ✅ FIX
                message: input,
            });

            setTimeout(() => {
                setTyping(false);

                setMessages((prev) => [
                    ...prev.slice(0, -1),
                    {
                        message: res.data.message,
                        response: res.data.response,
                        is_read: true,
                        time: timeNow,
                    },
                ]);
            }, 1000);

        } catch (err) {
            console.log(err);
            setTyping(false);
        }
    };

    // ✅ logout (simple)
    const handleLogout = () => {
        localStorage.removeItem("username"); // ✅ FIX
        navigate("/login");
    };

    return (
        <div className="chat-container">

            {/* Header */}
            <div className="chat-header d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                    <h5 className="mb-0 chat-title">TinyCare AI</h5>
                </div>

                <button className="logout-btn" onClick={handleLogout}>
                    Logout
                </button>
            </div>

            {/* Chat Area */}
            <div className="chat-body">
                {messages.map((msg, index) => (
                    <div key={index}>

                        {/* User Message */}
                        <div className="user-msg">
                            <div className="bubble-user">
                                <span>{msg.message}</span>

                                <div className="msg-meta">
                                    <span className="msg-time">{msg.time}</span>
                                    <span className={`tick ${msg.is_read ? "read" : ""}`}>
                                        {msg.is_read ? "✔✔" : "✔"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Bot Response */}
                        {msg.response && (
                            <div className="bot-msg">
                                <div className="bubble-bot">
                                    <span>{msg.response}</span>
                                    <div className="msg-time">{msg.time}</div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {/* Typing */}
                {typing && (
                    <div className="bot-msg">
                        <span className="bubble-bot typing">Typing...</span>
                    </div>
                )}

                <div ref={chatEndRef}></div>
            </div>

            {/* Input */}
            <div className="chat-input">
                <input
                    type="text"
                    placeholder="Type a message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />

                <button className="chat-send-btn" onClick={sendMessage}>
                    ➤
                </button>
            </div>
        </div>
    );
}

export default Chat;