import './App.css';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import axios from 'axios';

function App() {
  const [messages, setMessages] = useState([
    {
      role: "system",
      content:
        "You are a helpful and modern coding assistant. Always respond with clean, well-formatted code using markdown (```) and Tailwind or React when appropriate. Also include clear and concise explanations or descriptions of what the code does and how it works. Be stylish, modern, and easy to understand."
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const chatContainerRef = useRef(null);
  const endOfMessagesRef = useRef(null);

  const scrollToBottom = () => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    const newMessages = [...messages, userMessage];

    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:3000/api/chatBot', {
        messages: newMessages,
      });
      const aiMessage = res.data;
      setMessages([...newMessages, aiMessage]);
    } catch (err) {
      console.error(err);
      alert("Something went wrong with the chatbot.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-start bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white overflow-hidden">
      <header className="sticky top-0 z-10 w-full max-w-4xl px-4 py-5 bg-gray-950/70 backdrop-blur-md border-b border-gray-800 shadow-sm rounded-b-md">
        <h1 className="text-2xl sm:text-3xl font-bold text-center bg-gradient-to-r from-sky-400 via-purple-400 to-pink-500 text-transparent bg-clip-text">
          💬 Code Support Bot
        </h1>
        <p className="text-sm text-center text-gray-400 mt-1">Smart, elegant, and helpful assistant for all things code.</p>
      </header>

      <main className="flex-1 w-full max-w-4xl px-4 py-4 overflow-hidden">
        <div
          ref={chatContainerRef}
          className="h-[calc(100vh-200px)] overflow-y-auto space-y-4 px-2 pb-6 custom-scroll rounded-lg"
        >
          {messages.slice(1).map((msg, i) => (
            <div
              key={i}
              className={`w-fit max-w-[90%] sm:max-w-[75%] p-4 rounded-xl transition-all duration-300 ${msg.role === "user"
                ? "ml-auto bg-gradient-to-br from-blue-700 to-blue-500 text-white shadow"
                : "mr-auto bg-gradient-to-br from-gray-800 to-gray-700 text-green-300 shadow"
                }`}
            >
              <div className="text-xs mb-2 font-semibold opacity-70">
                {msg.role === "user" ? "You" : "Code Suggestion...."}
              </div>
              <ReactMarkdown
                components={{
                  p({ children }) {
                    return (
                      <div className="bg-gradient-to-br from-[#1f2937] to-[#111827] border border-blue-500 rounded-xl p-5 my-4 shadow-lg transition-all">
                        <p className="text-gray-200 text-sm leading-relaxed tracking-wide">
                          {children}
                        </p>
                      </div>
                    );
                  },
                  ul({ children }) {
                    return (
                      <div className="bg-indigo-900/40 border border-indigo-700 rounded-lg px-4 py-3 mb-4 shadow">
                        <div className="text-indigo-300 text-sm mb-2 font-semibold">📝 Steps:</div>
                        <ul className="list-disc pl-5 text-sm text-indigo-100">{children}</ul>
                      </div>
                    );
                  },
                  code({ inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const codeText = String(children).replace(/\n$/, '');

                    if (!inline && match) {
                      return (
                        <div className="relative my-4 overflow-hidden rounded-lg shadow border border-gray-700 group">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(codeText);
                              setCopiedIndex(i);
                              setTimeout(() => setCopiedIndex(null), 2000);
                            }}
                            className="absolute top-2 right-2 bg-gray-800 text-xs px-2 py-1 rounded text-white opacity-0 group-hover:opacity-100 transition"
                          >
                            {copiedIndex === i ? "Copied!" : "Copy"}
                          </button>
                          <SyntaxHighlighter
                            style={oneDark}
                            language={match[1]}
                            PreTag="div"
                            {...props}
                          >
                            {codeText}
                          </SyntaxHighlighter>
                        </div>
                      );
                    } else {
                      return (
                        <code className="bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono text-blue-300" {...props}>
                          {children}
                        </code>
                      );
                    }
                  },
                  li({ children }) {
                    return <li className="mb-1">{children}</li>;
                  },
                  strong({ children }) {
                    return <strong className="text-blue-400 font-semibold">{children}</strong>;
                  }
                }}
              >
                {typeof msg.content === "string" ? msg.content : String(msg.content)}
              </ReactMarkdown>
            </div>
          ))}
          {loading && (
            <div className="flex items-center space-x-2 text-sm text-gray-400 italic px-4">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>AI is thinking...</span>
            </div>
          )}
          <div ref={endOfMessagesRef} />
        </div>
      </main>

      <footer className="w-full max-w-4xl px-4 pb-4">
        <div className="flex items-center gap-3">
          <textarea
            rows={1}
            placeholder="Ask me something..."
            className="flex-1 resize-none bg-gray-800 text-white border border-gray-600 px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className={`bg-blue-600 hover:bg-blue-700 transition px-4 py-2 rounded-lg text-white font-medium ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
