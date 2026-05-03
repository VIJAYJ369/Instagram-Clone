import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiSend, FiEdit } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';
import { getConversations, getMessages, sendMessage } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './MessagesPage.css';

const MessagesPage = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef();

  const roomId = activeUser ? [user._id, activeUser._id].sort().join('_') : null;

  useEffect(() => {
    getConversations().then(({ data }) => setConversations(data.conversations)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeUser) return;
    setLoading(true);
    getMessages(activeUser._id).then(({ data }) => {
      setMessages(data.messages);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [activeUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!socket || !roomId) return;
    socket.emit('joinRoom', roomId);
    socket.on('receiveMessage', (msg) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => {
      socket.emit('leaveRoom', roomId);
      socket.off('receiveMessage');
    };
  }, [socket, roomId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeUser) return;
    const msgText = text;
    setText('');
    try {
      await sendMessage(activeUser._id, { text: msgText });
    } catch {}
  };

  return (
    <div className="messages-page">
      {/* Conversations list */}
      <aside className="messages-page__sidebar">
        <div className="messages-page__sidebar-header">
          <span className="messages-page__sidebar-title">{user.username}</span>
          <FiEdit size={22} />
        </div>
        <div className="messages-page__conversations">
          {conversations.map((conv, i) => (
            <button
              key={i}
              className={`messages-page__conv ${activeUser?._id === conv.otherUser?._id ? 'messages-page__conv--active' : ''}`}
              onClick={() => setActiveUser(conv.otherUser)}
            >
              <img src={conv.otherUser?.profilePicture} alt="" className="avatar" width={56} height={56} />
              <div className="messages-page__conv-info">
                <p className="messages-page__conv-name">{conv.otherUser?.username}</p>
                <p className="messages-page__conv-last">
                  {conv.text?.substring(0, 30)}{conv.text?.length > 30 ? '…' : ''}
                  {' · '}{formatDistanceToNow(new Date(conv.createdAt), { addSuffix: true })}
                </p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="messages-page__unread">{conv.unreadCount}</span>
              )}
            </button>
          ))}
          {conversations.length === 0 && (
            <p className="messages-page__empty-convs">No conversations yet</p>
          )}
        </div>
      </aside>

      {/* Chat area */}
      <main className="messages-page__chat">
        {activeUser ? (
          <>
            <div className="messages-page__chat-header">
              <Link to={`/${activeUser.username}`} className="messages-page__chat-user">
                <img src={activeUser.profilePicture} alt="" className="avatar" width={44} height={44} />
                <div>
                  <p className="messages-page__chat-username">{activeUser.username}</p>
                  <p className="messages-page__chat-fullname">{activeUser.fullName}</p>
                </div>
              </Link>
            </div>

            <div className="messages-page__messages">
              {loading ? (
                <div className="messages-page__loading"><div className="spinner dark" /></div>
              ) : (
                messages.map((msg, i) => (
                  <div key={i} className={`messages-page__message ${msg.sender?._id === user._id || msg.sender === user._id ? 'messages-page__message--mine' : ''}`}>
                    <div className="messages-page__bubble">{msg.text}</div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form className="messages-page__input-bar" onSubmit={handleSend}>
              <input
                type="text"
                className="messages-page__input"
                placeholder="Message…"
                value={text}
                onChange={e => setText(e.target.value)}
              />
              {text.trim() && (
                <button type="submit" className="messages-page__send-btn">
                  <FiSend size={20} />
                </button>
              )}
            </form>
          </>
        ) : (
          <div className="messages-page__placeholder">
            <FiSend size={60} strokeWidth={1} />
            <h3>Your messages</h3>
            <p>Send a message to start a conversation.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default MessagesPage;
