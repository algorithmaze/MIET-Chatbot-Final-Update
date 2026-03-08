import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MessageSquare, Send, X, Bot, User, RefreshCcw, Mic, Paperclip, Download, Speaker, Zap, CheckCircle, Clock, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'framer-motion';
import { saveAs } from 'file-saver';
import './Chatbot.css';

const QUICK_QUERIES = [
  "About MIET", "Courses Offered", "Admissions", "Scholarships", "Training & Placement", "Facilities", "Contact Details"
];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "### Welcome to M.I.E.T Arts & Science College 🎓\n\nI am your **AI Support Agent**. I can help you with details about our institution. Please select an option below or type your query:", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [isConnected, setIsConnected] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [attachedImage, setAttachedImage] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  // Setup Voice Recognition
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
  }

  const toggleListen = () => {
    if (!recognition) return alert("Speech recognition not supported in this browser.");
    if (isListening) {
      recognition.stop();
    } else {
      setIsListening(true);
      recognition.start();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    let storedSessionId = localStorage.getItem('chatbot_session_id');
    // If no session ID, or if we want to force a new one on refresh if desired (but user requested inactive/termination)
    // For now, we persist until explicit clear or timeout.
    if (!storedSessionId) {
      storedSessionId = 'session_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chatbot_session_id', storedSessionId);
    }
    setSessionId(storedSessionId);

    const checkStatus = async () => {
      try {
        await axios.get('http://localhost:8000/status');
        setIsConnected(true);
      } catch (e) {
        setIsConnected(false);
      }
    };
    checkStatus();
  }, []);

  // Session Timeout Logic (2 minutes)
  useEffect(() => {
    let timeout;
    const resetTimer = () => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (messages.length > 1) {
          // Session INACTIVE: Rotate Session ID
          const newSessionId = 'session_' + Math.random().toString(36).substr(2, 9);
          localStorage.setItem('chatbot_session_id', newSessionId);
          setSessionId(newSessionId);

          setMessages(prev => [...prev, { text: "### Session Ended due to Inactivity \n\nI've started a fresh session for you. How can I help?", sender: 'bot' }]);
        }
      }, 120000); // 2 minutes inactivity logic as requested (or match backend 120s)
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keypress', resetTimer);

    resetTimer();

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
    };
  }, [messages]);

  const navigate = useNavigate();

  const handleSend = async (textOverride) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() && !attachedImage) return;

    const userMessage = {
      text: textToSend,
      sender: 'user',
      image: attachedImage
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    const imageDataToSend = attachedImage;
    setAttachedImage(null);
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/chat', {
        query: textToSend || "Analyze this image",
        session_id: sessionId,
        image_data: imageDataToSend
      });

      // Handle structured response (JSON) or fallback text
      let botText = "";
      let action = null;
      let buttons = [];

      if (typeof response.data.answer === 'object') {
        botText = JSON.stringify(response.data.answer);
      } else {
        botText = response.data.answer;
        action = response.data.action;
        buttons = response.data.buttons || [];
      }

      const botMessage = {
        text: botText,
        sender: 'bot',
        action: action,
        buttons: buttons
      };
      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      console.error("Chat Error:", error);
      const errorMessage = { text: "Connection error. Please try again.", sender: 'bot' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };


  // New Action Tracking Capability
  const trackAction = async (actionType, payload, label) => {
    try {
      await axios.post('http://localhost:8000/track-action', {
        session_id: sessionId,
        action_type: actionType,
        action_payload: payload,
        label: label
      });
    } catch (e) {
      console.error("Tracking failed", e);
    }
  };

  const handleAction = (action) => {
    console.log("Executing Action:", action);
    trackAction(action.type, action.payload, action.label || "Action Button");

    if (action.type === 'NAVIGATE') {
      if (action.payload) {
        navigate(action.payload);
      }
    } else if (action.type === 'OPEN_MODAL') {
      if (action.payload === 'ADMISSION_FORM') {
        navigate('/admissions');
      }
    }
  };

  const clearChat = () => {
    if (window.confirm("Start a new conversation?")) {
      const newSessionId = 'session_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('chatbot_session_id', newSessionId);
      setSessionId(newSessionId);
      setMessages([{ text: "Conversation cleared. How can I help you achieve your goals today?", sender: 'bot' }]);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const exportChat = () => {
    const chatText = messages.map(m => `[${m.sender.toUpperCase()}]: ${m.text}`).join('\n\n');
    const blob = new Blob([chatText], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, `miet_chat_log_${Date.now()}.txt`);
  };

  const speakMessage = (text) => {
    const msg = new SpeechSynthesisUtterance();
    msg.text = text;
    msg.lang = 'en-US';
    window.speechSynthesis.speak(msg);
  };

  return (
    <div className="chatbot-container">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="chat-window"
          >
            {/* Cleaner Header - No X button */}
            <div className="chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: '#e0f2fe', padding: '8px', borderRadius: '50%', color: '#0284c7' }}>
                  <Sparkles size={20} className="pulse-anim" />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '-0.02em', color: '#0f172a' }}>AI Support Agent</h4>
                  <span style={{ fontSize: '11px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: 6, height: 6, background: '#10b981', borderRadius: '50%' }}></span> Online
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={exportChat} className="header-icon-btn-minimal" title="Save Chat"><Download size={16} /></button>
                <button onClick={clearChat} className="header-icon-btn-minimal" title="New Chat"><RefreshCcw size={16} /></button>
                <button onClick={() => setIsOpen(false)} className="header-icon-btn-minimal" title="Close Chat"><X size={16} /></button>
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  key={idx}
                  className={`message ${msg.sender}`}
                >
                  {msg.action && msg.action.type === 'SHOW_STATUS' ? (
                    <div className={`status-card ${msg.action.payload.status === 'Accepted' ? 'accepted' : msg.action.payload.status === 'Rejected' ? 'rejected' : 'review'}`}>
                      <div className="status-header">
                        <div className="status-icon">
                          {msg.action.payload.status === 'Accepted' ? <CheckCircle size={24} /> : msg.action.payload.status === 'Rejected' ? <X size={24} /> : <Clock size={24} />}
                        </div>
                        <div>
                          <h5 style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Application Status</h5>
                          <h4 style={{ margin: 0, fontSize: '18px', color: '#0f172a' }}>{msg.action.payload.status}</h4>
                        </div>
                      </div>

                      <div className="status-grid">
                        <div className="status-row">
                          <span className="status-label">ID:</span>
                          <span className="status-value">#{msg.action.payload.id}</span>
                        </div>
                        <div className="status-row">
                          <span className="status-label">Applicant:</span>
                          <span className="status-value">{msg.action.payload.name}</span>
                        </div>
                        <div className="status-row">
                          <span className="status-label">Course:</span>
                          <span className="status-value" style={{ color: 'var(--primary)' }}>{msg.action.payload.course}</span>
                        </div>

                        {msg.action.payload.reason && (
                          <div className="status-badge reason">
                            <X size={16} />
                            <span><strong>Rejection Reason:</strong> {msg.action.payload.reason}</span>
                          </div>
                        )}
                        {msg.action.payload.status === 'Accepted' && (
                          <div className="status-badge next-step">
                            <CheckCircle size={16} />
                            <span><strong>Next Step:</strong> Please visit the college admin office with original documents.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <ReactMarkdown>{msg.text}</ReactMarkdown>

                      {msg.buttons && msg.buttons.length > 0 && (
                        <div className="bot-actions">
                          {msg.buttons.map((btn, bIdx) => (
                            <button
                              key={bIdx}
                              className="redirect-btn"
                              onClick={() => handleAction(btn)}
                            >
                              {btn.label} <Zap size={12} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {msg.sender === 'bot' && (
                    <button onClick={() => speakMessage(msg.text)} className="speak-btn">
                      <Speaker size={12} />
                    </button>
                  )}
                  {msg.image && (
                    <img src={msg.image} alt="User Upload" className="message-image" />
                  )}
                </motion.div>
              ))}
              {loading && (
                <div className="typing-indicator-container">
                  <div className="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="quick-queries">
              {QUICK_QUERIES.map(q => (
                <button key={q} onClick={() => { handleSend(q); trackAction('QUICK_QUERY', q, q); }} className="quick-query-chip">
                  {q}
                </button>
              ))}
            </div>

            <div className="chat-input-wrapper">
              {attachedImage && (
                <div className="image-preview-bar">
                  <img src={attachedImage} alt="Preview" />
                  <button onClick={() => setAttachedImage(null)}><X size={12} /></button>
                </div>
              )}
              <div className="chat-input">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: 'none' }}
                  onChange={handleImageUpload}
                />
                <button onClick={() => fileInputRef.current?.click()} className="btn-clip">
                  <Paperclip size={18} />
                </button>
                <button className={`btn-mic ${isListening ? 'active' : ''}`} onClick={toggleListen}>
                  <Mic size={18} />
                </button>
                <input
                  type="text"
                  placeholder="Ask anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                />
                <button onClick={() => handleSend()} className="send-btn">
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="chat-button"
            onClick={() => setIsOpen(true)}
          >
            <MessageSquare size={28} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;
