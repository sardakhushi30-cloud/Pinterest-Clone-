import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { UserData } from "../context/UserContext";
import axios from "axios";
import {
  FiSend,
  FiSearch,
  FiMessageSquare,
  FiArrowLeft,
} from "react-icons/fi";
import toast from "react-hot-toast";

const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const directUserId = searchParams.get("userId");

  const { socket, onlineUsers } = useSocket();
  const { user: currentUser } = UserData();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessageText, setNewMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [loading, setLoading] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (directUserId && currentUser) {
      startDirectChat(directUserId);
    }
  }, [directUserId, currentUser?._id]);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation._id);
    }
  }, [activeConversation?._id]);

  // Socket listener for new messages & typing
  useEffect(() => {
    if (!socket) return;

    socket.on("newMessage", (msg) => {
      if (
        activeConversation &&
        (msg.conversationId === activeConversation._id ||
          msg.sender._id === activeConversation.otherUser?._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
      fetchConversations();
    });

    socket.on("userTyping", ({ conversationId }) => {
      if (activeConversation && conversationId === activeConversation._id) {
        setOtherUserTyping(true);
      }
    });

    socket.on("userStoppedTyping", ({ conversationId }) => {
      if (activeConversation && conversationId === activeConversation._id) {
        setOtherUserTyping(false);
      }
    });

    return () => {
      socket.off("newMessage");
      socket.off("userTyping");
      socket.off("userStoppedTyping");
    };
  }, [socket, activeConversation?._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, otherUserTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchConversations = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/chat/conversations");
      setConversations(data);
      if (data.length > 0 && !activeConversation && !directUserId) {
        setActiveConversation(data[0]);
      }
    } catch (error) {
      console.error("Failed to load conversations", error);
    } finally {
      setLoading(false);
    }
  };

  const startDirectChat = async (receiverId) => {
    try {
      const { data } = await axios.post("/api/chat/conversation", {
        receiverId,
      });
      setActiveConversation(data);
      fetchConversations();
    } catch (error) {
      console.error("Failed to start chat", error);
    }
  };

  const fetchMessages = async (convId) => {
    try {
      const { data } = await axios.get(`/api/chat/messages/${convId}`);
      setMessages(data);
    } catch (error) {
      console.error("Failed to load messages", error);
    }
  };

  const handleUserSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await axios.get(
        `/api/user/search?query=${encodeURIComponent(query)}`
      );
      setSearchResults(data.filter((u) => u._id !== currentUser._id));
    } catch (error) {
      console.error("Search error", error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessageText.trim() || !activeConversation) return;

    const textToSend = newMessageText;
    setNewMessageText("");

    // Emit stop typing
    if (socket) {
      socket.emit("stopTyping", {
        conversationId: activeConversation._id,
        receiverId: activeConversation.otherUser._id,
      });
    }

    try {
      const { data } = await axios.post("/api/chat/send", {
        conversationId: activeConversation._id,
        receiverId: activeConversation.otherUser._id,
        text: textToSend,
      });

      setMessages((prev) => [...prev, data]);
      fetchConversations();
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleInputChange = (e) => {
    setNewMessageText(e.target.value);

    if (!socket || !activeConversation) return;

    if (!isTyping) {
      setIsTyping(true);
      socket.emit("typing", {
        conversationId: activeConversation._id,
        receiverId: activeConversation.otherUser._id,
        userName: currentUser.name,
      });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      socket.emit("stopTyping", {
        conversationId: activeConversation._id,
        receiverId: activeConversation.otherUser._id,
      });
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="glass-card rounded-3xl border border-white/10 shadow-2xl h-[calc(100vh-140px)] flex overflow-hidden backdrop-blur-2xl">
        
        {/* Sidebar Conversations */}
        <div className={`w-full md:w-80 lg:w-96 border-r border-white/[0.08] flex flex-col bg-slate-950/40 ${activeConversation ? "hidden md:flex" : "flex"}`}>
          
          {/* Search Bar Header */}
          <div className="p-4 border-b border-white/[0.08]">
            <h2 className="text-lg font-extrabold text-white mb-3.5 flex items-center gap-2">
              <FiMessageSquare className="text-purple-400" /> Messages
            </h2>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10 flex items-center">
                <FiSearch size={15} />
              </span>
              <input
                type="text"
                placeholder="Search people to message..."
                value={searchQuery}
                onChange={(e) => handleUserSearch(e.target.value)}
                className="common-input has-icon-left py-2 text-xs rounded-full bg-slate-900/80 border-white/10"
              />
            </div>
          </div>

          {/* Search Results list or Conversations list */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
            {searchQuery.trim() ? (
              searchResults.length > 0 ? (
                searchResults.map((u) => (
                  <button
                    key={u._id}
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults([]);
                      startDirectChat(u._id);
                    }}
                    className="w-full p-3 rounded-2xl flex items-center gap-3 hover:bg-white/[0.06] transition text-left cursor-pointer"
                  >
                    {u.userPic?.url ? (
                      <img src={u.userPic.url} alt={u.name} className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/40 shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow">
                        {u.name?.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{u.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{u.email}</p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-xs text-slate-500 p-4 text-center">No users found</p>
              )
            ) : conversations.length === 0 ? (
              <p className="text-xs text-slate-400 p-8 text-center leading-relaxed">
                No conversations yet. Search creators above to start chatting!
              </p>
            ) : (
              conversations.map((conv) => {
                const isOnline = onlineUsers.includes(conv.otherUser?._id);
                const isActive = activeConversation?._id === conv._id;

                return (
                  <button
                    key={conv._id}
                    onClick={() => setActiveConversation(conv)}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 transition text-left cursor-pointer ${
                      isActive
                        ? "bg-purple-600/20 border border-purple-500/40 shadow-sm"
                        : "hover:bg-white/[0.04] border border-transparent"
                    }`}
                  >
                    <div className="relative shrink-0">
                      {conv.otherUser?.userPic?.url ? (
                        <img
                          src={conv.otherUser.userPic.url}
                          alt={conv.otherUser.name}
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-500/30"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center font-bold text-white text-sm shadow">
                          {conv.otherUser?.name?.charAt(0) || "U"}
                        </div>
                      )}
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-400 rounded-full ring-2 ring-[#0b0f19]"></span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <h4 className="text-xs font-bold text-white truncate">
                          {conv.otherUser?.name || "User"}
                        </h4>
                        {conv.updatedAt && (
                          <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                            {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {conv.lastMessage || "Started conversation"}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-600 text-white rounded-full shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Active Chat Area */}
        {activeConversation ? (
          <div className={`flex-1 flex flex-col bg-slate-900/20 ${!activeConversation ? "hidden md:flex" : "flex"}`}>
            {/* Active User Header */}
            <div className="p-3.5 sm:p-4 border-b border-white/[0.08] flex items-center justify-between bg-slate-950/60 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveConversation(null)}
                  className="md:hidden p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] cursor-pointer mr-1"
                >
                  <FiArrowLeft size={18} />
                </button>
                <div className="relative shrink-0">
                  {activeConversation.otherUser?.userPic?.url ? (
                    <img
                      src={activeConversation.otherUser.userPic.url}
                      alt={activeConversation.otherUser.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/40"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm shadow">
                      {activeConversation.otherUser?.name?.charAt(0)}
                    </div>
                  )}
                  {onlineUsers.includes(activeConversation.otherUser?._id) && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-400 rounded-full ring-2 ring-[#0b0f19]"></span>
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">
                    {activeConversation.otherUser?.name}
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {onlineUsers.includes(activeConversation.otherUser?._id)
                      ? "Online now"
                      : "Offline"}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => {
                const isSentByMe = (msg.sender?._id || msg.sender) === currentUser?._id;

                return (
                  <div
                    key={msg._id}
                    className={`flex flex-col ${
                      isSentByMe ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-md ${
                        isSentByMe
                          ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-xs shadow-purple-600/20"
                          : "bg-slate-800/90 text-slate-100 border border-white/10 rounded-bl-xs"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 px-1">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}

              {otherUserTyping && (
                <div className="flex items-center gap-2 text-xs text-purple-300 bg-purple-950/40 px-3.5 py-2 rounded-2xl max-w-[130px] border border-purple-500/20 shadow-sm">
                  <span className="text-[11px] font-semibold">Typing</span>
                  <div className="flex items-center gap-1 pt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 typing-dot-1"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 typing-dot-2"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 typing-dot-3"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Send Input Form (placement preserved) */}
            <form onSubmit={handleSendMessage} className="p-3 sm:p-3.5 border-t border-white/[0.08] bg-slate-950/80 flex gap-2">
              <input
                type="text"
                placeholder="Write a message..."
                value={newMessageText}
                onChange={handleInputChange}
                className="common-input py-2.5 text-xs sm:text-sm"
              />
              <button
                type="submit"
                className="common-btn py-2.5 px-5 text-xs font-bold shrink-0 shadow-lg shadow-purple-600/30 cursor-pointer"
              >
                <FiSend size={15} />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 hidden md:flex flex-col items-center justify-center p-8 text-center text-slate-500">
            <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center mb-4 text-slate-400 border border-white/10">
              <FiMessageSquare size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-1">
              Select a conversation
            </h3>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              Choose a contact from the sidebar or search a creator above to start chatting in real-time.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
