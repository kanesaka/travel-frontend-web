import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "こんにちは！AIトラベルエージェントです。どのような旅行をご希望ですか？（例：来週末、温泉があって静かな場所へ行きたい）", sender: 'bot' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Add a temporary loading message from the bot
    const loadingMessageId = Date.now() + 1;
    setMessages(prev => [...prev, { id: loadingMessageId, text: "...", sender: 'bot' }]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'An error occurred');
      }

      const data = await response.json();
      const markdownText = data.response_markdown || "回答の生成に失敗しました。";

      const botResponse = {
        id: Date.now() + 2,
        text: markdownText,
        isMarkdown: true,
        sender: 'bot',
      };
      
      // Replace the loading message with the actual response
      setMessages(prev => prev.map(msg => msg.id === loadingMessageId ? botResponse : msg));

    } catch (error) {
      const errorMessage = { id: Date.now() + 2, text: `Error: ${error.message}`, sender: 'bot', isError: true };
      // Replace the loading message with the error message
      setMessages(prev => prev.map(msg => msg.id === loadingMessageId ? errorMessage : msg));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Travel Chat Agent</h1>
      </header>
      <div className="message-list">
        {messages.map(message => (
          <div key={message.id} className={`message ${message.sender} ${message.isError ? 'error' : ''}`}>
            {message.isMarkdown ? <ReactMarkdown>{message.text}</ReactMarkdown> : message.text}
          </div>
        ))}
      </div>
      <form className="message-form" onSubmit={handleSubmit}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  )
}

export default App;
