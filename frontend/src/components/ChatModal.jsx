// components/ChatModal.jsx
import React, { useState, useEffect, useRef } from 'react';

const ChatModal = ({ isOpen, onClose, onSendMessage, response, isLoading }) => {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([]);
  const bodyRef = useRef(null);

  // When a new response arrives, add it to the messages
  useEffect(() => {
    if (response) {
      setMessages((prev) => [...prev, { type: 'bot', text: response }]);
    }
  }, [response]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!query) return;

    // Add user's message to chat
    setMessages((prev) => [...prev, { type: 'user', text: query }]);

    // Send the query to App.jsx to call the backend
    onSendMessage(query);

    // Clear the input
    setQuery('');
  };

  if (!isOpen) return null;

  return (
    <div className="chat-modal-overlay" onClick={onClose}>
      <div className="chat-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="chat-modal-header">
          <h2>Chat with Stack</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </div>

        <div className="chat-modal-body" ref={bodyRef}>
          {messages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.type}`}>
              {msg.text}
            </div>
          ))}
          {isLoading && (
            <div className="chat-message bot">
              <em>Thinking...</em>
            </div>
          )}
        </div>

        <div className="chat-modal-footer">
          <input 
            type="text" 
            placeholder="Ask a follow-up question..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button onClick={handleSend}>Send</button>
        </div>
      </div>
    </div>
  );
};

export default ChatModal;