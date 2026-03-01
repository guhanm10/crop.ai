import React, { useState, useRef, useEffect } from 'react';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  const suggestions = [
    { title: "Disease Identification", text: "Identify diseases from crop leaf images" },
    { title: "Crop Recommendation", text: "Which crops are best for my soil and climate?" },
    { title: "Weather Forecasting", text: "Get weather predictions for farming" },
    { title: "Fertilizer Recommendation", text: "What fertilizers should I use for my crops?" },
    { title: "Soil Recommendation", text: "Analyze soil health and get recommendations" }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse = {
        role: 'assistant',
        content: generateResponse(input)
      };
      setMessages(prev => [...prev, aiResponse]);
      setLoading(false);
    }, 1500);
  };

  const generateResponse = (query) => {
    const responses = {
      default: `Based on your query about "${query}", here are my recommendations:\n\n1. Conduct a thorough assessment of your crop conditions\n2. Monitor weather patterns and soil moisture levels\n3. Apply appropriate fertilizers based on soil testing\n4. Implement integrated pest management strategies\n5. Maintain proper crop rotation practices\n\nWould you like more specific guidance on any of these points?`
    };
    return responses.default;
  };

  const handleSuggestion = (text) => {
    setInput(text);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleVoiceInput = () => {
    if (recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop();
      } else {
        recognitionRef.current.start();
        setIsListening(true);
      }
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageMsg = { role: 'user', content: `[Image uploaded: ${file.name}]`, image: reader.result };
        setMessages(prev => [...prev, imageMsg]);
        setLoading(true);
        setTimeout(() => {
          const aiResponse = {
            role: 'assistant',
            content: 'I can see the image you uploaded. Based on the crop image, I can help identify diseases, pests, or provide care recommendations. What would you like to know about this plant?'
          };
          setMessages(prev => [...prev, aiResponse]);
          setLoading(false);
        }, 1500);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="app">
      <div className="chat-card">
        <div className="header">
          <h1>🌾 Crop.ai</h1>
        </div>

      <div className="chat-container">
        {messages.length === 0 ? (
          <div className="welcome">
            <h2>How can I help you with your crops today?</h2>
            <div className="suggestions">
              {suggestions.map((s, i) => (
                <div key={i} className="suggestion-card" onClick={() => handleSuggestion(s.text)}>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="avatar">{msg.role === 'user' ? '👤' : '🌾'}</div>
                <div className="message-content">
                  {msg.image && <img src={msg.image} alt="Uploaded" className="uploaded-image" />}
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="message assistant">
                <div className="avatar">🌾</div>
                <div className="typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="input-container">
        <div className="input-wrapper">
          <button className="icon-btn mic-btn" onClick={handleVoiceInput} title="Voice input">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
          </button>
          <button className="icon-btn image-btn" onClick={() => fileInputRef.current.click()} title="Upload image">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
            </svg>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about crops, farming, diseases, pests..."
            rows="1"
          />
          <button className="send-btn" onClick={handleSend} disabled={!input.trim() || loading}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
            </svg>
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}

export default App;
