import { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import './index.css';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMessage = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      if (!response.ok) throw new Error('Network response was not ok');

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      
      let aiResponseText = '';
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              aiResponseText += data.content;
              
              setMessages(prev => {
                const newMessages = [...prev];
                newMessages[newMessages.length - 1].content = aiResponseText;
                return newMessages;
              });
            } catch (e) {
              console.error('Error parsing SSE data:', e, 'Line:', line);
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to get response:', error);
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', content: '*Oops, I encountered an error connecting to the backend. Please ensure the backend Python server is running.*' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <Sparkles size={24} color="var(--accent-primary)" />
        <span className="brand-text">Aura AI</span>
      </header>

      <div className="chat-container">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <Sparkles size={48} color="var(--accent-primary)" style={{ marginBottom: '16px' }} />
            <h1>Hello, Student.</h1>
            <p>How can I help you today?</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div key={index} className={`message ${msg.role}`}>
              <div className="avatar">
                {msg.role === 'user' ? <User size={20} color="#e3e3e3"/> : <Sparkles size={20} color="#131314" />}
              </div>
              <div className="bubble">
                {msg.role === 'user' ? (
                  msg.content
                ) : (
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                )}
              </div>
            </div>
          ))
        )}
        {isLoading && messages.length > 0 && messages[messages.length-1].role === 'user' && (
          <div className="message assistant">
            <div className="avatar">
               <Sparkles size={20} color="#131314" />
            </div>
            <div className="bubble" style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '36px' }}>
               <div className="typing-dot" style={{width: 6, height: 6, backgroundColor: 'var(--text-secondary)', borderRadius: '50%', animation: 'pulse 1s infinite alternate'}}></div>
               <div className="typing-dot" style={{width: 6, height: 6, backgroundColor: 'var(--text-secondary)', borderRadius: '50%', animation: 'pulse 1s infinite alternate 0.2s'}}></div>
               <div className="typing-dot" style={{width: 6, height: 6, backgroundColor: 'var(--text-secondary)', borderRadius: '50%', animation: 'pulse 1s infinite alternate 0.4s'}}></div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      
      <div className="input-area">
        <div className="input-box">
          <textarea 
            placeholder="Ask Aura AI for help..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            rows={1}
          />
          <button 
            className="send-btn" 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
