import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { useSocket } from "../context/SocketContext";
import { UserData } from "../context/UserContext";
import axios from "axios";
import {
  FiSend,
  FiSearch,
  FiMessageSquare,
  FiUser,
  FiCircle,
  FiCheck,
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

    socket.on("userTyping", ({ conversationId, userName }) => {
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
      <div className="glass-card rounded-3xl border border-slate-800 shadow-2xl h-[calc(100vh-140px)] flex overflow-hidden">
        
        {/* Sidebar Conversations */}
        <div className="w-full md:w-80 lg:w-96 border-r border-slate-800 flex flex-col bg-slate-950/40">
          
          {/* Search Bar Header */}
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-lg font-extrabold text-white mb-3 flex items-center gap-2">
              <FiMessageSquare className="text-purple-400" /> Messages
            </h2>
            <div className="relative">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Search people to message..."
                value={searchQuery}
                onChange={(e) => handleUserSearch(e.target.value)}
                className="common-input py-2 pl-10 text-xs rounded-full bg-slate-900/80"
              />
            </div>
          </div>

          {/* Search Results list or Conversations list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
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
                    className="w-full p-3 rounded-2xl flex items-center gap-3 hover:bg-slate-800/60 transition text-left"
                  >
                    {u.userPic?.url ? (
                      <img src={u.userPic.url} alt={u.name} className="w-10 h-10 rounded-full object-cover ring-1 ring-purple-500/40" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-xs">
                        {u.name?.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-white">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-xs text-slate-500 p-4 text-center">No users found</p>
              )
            ) : conversations.length === 0 ? (
              <p className="text-xs text-slate-500 p-8 text-center">
                No conversations yet. Search users above to start chatting!
              </p>
            ) : (
              conversations.map((conv) => {
                const isOnline = onlineUsers.includes(conv.otherUser?._id);
                const isActive = activeConversation?._id === conv._id;

                return (
                  <button
                    key={conv._id}
                    onClick={() => setActiveConversation(conv)}
                    className={`w-full p-3 rounded-2xl flex items-center gap-3 transition text-left ${
                      isActive
                        ? "bg-purple-600/20 border border-purple-500/40"
                        : "hover:bg-slate-800/40 border border-transparent"
                    }`}
                  >
                    <div className="relative">
                      {conv.otherUser?.userPic?.url ? (
                        <img
                          src={conv.otherUser.userPic.url}
                          alt={conv.otherUser.name}
                          className="w-11 h-11 rounded-full object-cover ring-1 ring-purple-500/40"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm">
                          {conv.otherUser?.name?.charAt(0) || "U"}
                        </div>
                      )}
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-2 ring-slate-950"></span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <h4 className="text-xs font-bold text-white truncate">
                          {conv.otherUser?.name || "User"}
                        </h4>
                        {conv.updatedAt && (
                          <span className="text-[10px] text-slate-400">
                            {new Date(conv.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {conv.lastMessage || "Started conversation"}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-600 text-white rounded-full">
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
          <div className="flex-1 flex flex-col bg-slate-900/30">
            {/* Active User Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {activeConversation.otherUser?.userPic?.url ? (
                    <img
                      src={activeConversation.otherUser.userPic.url}
                      alt={activeConversation.otherUser.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/40"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center font-bold text-white text-sm">
                      {activeConversation.otherUser?.name?.charAt(0)}
                    </div>
                  )}
                  {onlineUsers.includes(activeConversation.otherUser?._id) && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-slate-950"></span>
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
                      className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isSentByMe
                          ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-none shadow-md shadow-purple-600/20"
                          : "bg-slate-800 text-slate-200 border border-slate-700/60 rounded-bl-none"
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
                <div className="flex items-center gap-2 text-xs text-purple-400 italic bg-purple-950/40 p-2.5 rounded-2xl max-w-xs border border-purple-500/20 animate-pulse">
                  <span>Typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Send Input Form */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-slate-950/80 flex gap-2">
              <input
                type="text"
                placeholder="Write a message..."
                value={newMessageText}
                onChange={handleInputChange}
                className="common-input py-2.5 text-xs"
              />
              <button
                type="submit"
                className="common-btn py-2.5 px-5 text-xs font-bold shrink-0"
              >
                <FiSend size={15} />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-500">
            <FiMessageSquare size={48} className="text-slate-700 mb-3" />
            <h3 className="text-lg font-bold text-slate-300 mb-1">
              Select a conversation
            </h3>
            <p className="text-xs max-w-xs">
              Choose a contact from the sidebar or search a creator to start messaging.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
