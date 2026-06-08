import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, X, Send, MessageSquareCode } from 'lucide-react';
import { ChatMessage } from '../types.ts';

export default function ChefAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Namaste! Main hoon aapka Pizza Chef AI. 🍕 Aaj aap kya order karenge? Humara special Paneer Tikka try kiya?',
      timestamp: new Date().toISOString(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // API request to server.ts
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-5).map((m) => ({
            sender: m.sender,
            text: m.text,
          }))
        })
      });

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'bot',
        text: data.text || 'Maaf kijiye, main abhi busy hoon. Kuch der baad kijiye!',
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Failed to communicate with Pizza Chef AI:', err);
      const errMsg: ChatMessage = {
        id: String(Date.now() + 1),
        sender: 'bot',
        text: 'Dost, connection issue hai! Hume direct +91 98765-XXXXX par call kijiye par pizza ready hai!',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const currentHours = new Date().getHours();
  const isOpenNow = currentHours >= 11 && currentHours < 23;

  return (
    <>
      {/* Floating Toggle Button */}
      <div className="fixed bottom-8 right-8 z-[100]">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-16 h-16 rounded-full bg-primary text-neutral-900 shadow-2xl flex items-center justify-center transition-transform hover:scale-105 active:scale-95 cursor-pointer group relative overflow-visible"
        >
          {isOpen ? (
            <X className="w-7 h-7" />
          ) : (
            <Bot className="w-7 h-7 animate-pulse text-neutral-900" />
          )}

          {/* Alert badge */}
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-secondary text-neutral-900 border-2 border-neutral-950 font-bold text-[10px] rounded-full flex items-center justify-center animate-bounce shadow">
            1
          </span>
        </button>
      </div>

      {/* Chat Window Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed bottom-28 right-8 w-80 sm:w-[380px] h-[520px] glass-card rounded-2xl flex flex-col z-[100] border border-primary/20 overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="p-5 bg-primary/10 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/20 flex items-center justify-center text-primary">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold font-serif text-white text-sm">Pizza Chef AI</h4>
                  <span className="text-[10px] text-accent-green flex items-center gap-1 font-semibold mt-0.5 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-green"></span>
                    {isOpenNow ? 'Online & Baking' : 'Taking Pre-orders info'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/5 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Thread */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4 bg-neutral-950/40"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col max-w-[85%] ${
                    m.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                  }`}
                >
                  <div
                    className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-primary text-neutral-900 rounded-tr-none font-medium'
                        : 'bg-neutral-900 text-neutral-200 border border-white/5 rounded-tl-none font-normal'
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                  <span className="text-[10px] text-neutral-500 mt-1 font-mono">
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}

              {isTyping && (
                <div className="flex items-center gap-2 text-neutral-400 text-xs py-1">
                  <span className="loader w-2.5 h-2.5 border-2 border-primary border-t-transparent rounded-full animate-spin"></span>
                  <span className="font-medium animate-pulse italic">Pizza Chef is thinking...</span>
                </div>
              )}
            </div>

            {/* Quick Replies & Footer Input */}
            <div className="p-4 bg-neutral-950 border-t border-white/5 space-y-3">
              {/* Quick Reply Scroll */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide scroll-smooth no-scrollbar select-none">
                <button
                  type="button"
                  onClick={() => handleSendMessage('Menu dikhao')}
                  className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-3 py-1.5 rounded-full text-xs font-medium border border-white/5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Menu dikhao 📋
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('Best Offers?')}
                  className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-3 py-1.5 rounded-full text-xs font-medium border border-white/5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  Best Offers? 🎁
                </button>
                <button
                  type="button"
                  onClick={() => handleSendMessage('SCO 106 kahan hai?')}
                  className="bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-3 py-1.5 rounded-full text-xs font-medium border border-white/5 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  SCO 106 kahan hai? 📍
                </button>
              </div>

              {/* Text Input Row */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputValue);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask something delicious..."
                  className="flex-1 bg-neutral-900 border border-white/5 rounded-full px-4 text-xs sm:text-sm text-white focus:outline-none focus:border-primary transition-colors py-2.5"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className="bg-primary text-neutral-950 w-10.5 h-10.5 rounded-full flex items-center justify-center transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-neutral-950" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
