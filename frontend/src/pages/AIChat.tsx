import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, User, Sparkles } from 'lucide-react';
import { scoreProfile, computeContributions, buildNarrative } from '../lib/scoring';
import type { Profile, Consent } from '../lib/scoring';

interface AIChatProps {
  consent: Consent;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const DEFAULT_PROFILE: Profile = {
  income: 60000,
  debt: 200000,
  late_payments: 1,
  credit_util: 45,
  age: 30,
  region_risk: 0.5,
  txn_score: 0.6,
};

const SUGGESTED_QUESTIONS = [
  "Why was my loan application denied?",
  "What factors are most important for approval?",
  "How can I improve my credit score?",
  "What data are you using to make decisions?",
  "Can you explain my current profile?",
];

export default function AIChat({ consent }: AIChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your AI banking advocate. I can help explain loan decisions, answer questions about your profile, and clarify how our AI models work. What would you like to know?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [profile] = useState<Profile>(DEFAULT_PROFILE);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const generateResponse = async (userMessage: string): Promise<string> => {
    // Simulate AI thinking
    await new Promise(resolve => setTimeout(resolve, 1000));

    const lowerMessage = userMessage.toLowerCase();

    // Decision-related questions
    if (lowerMessage.includes('denied') || lowerMessage.includes('rejected') || lowerMessage.includes('approval')) {
      const result = scoreProfile(profile, consent);
      const contributions = computeContributions(profile, consent);
      const narrative = buildNarrative(result.status, result.probability, contributions, consent);
      
      return `Based on your current profile, your application has a ${(result.probability * 100).toFixed(1)}% probability of approval. ${narrative}\n\nThe top factors affecting your decision are:\n${contributions.slice(0, 3).map((c, i) => `${i + 1}. ${c.feature}: ${c.contribution > 0 ? '+' : ''}${c.contribution.toFixed(3)}`).join('\n')}`;
    }

    // Factor-related questions
    if (lowerMessage.includes('factor') || lowerMessage.includes('important') || lowerMessage.includes('matter')) {
      const contributions = computeContributions(profile, consent);
      const topFactors = contributions.slice(0, 3);
      
      return `The most important factors for loan approval are:\n\n${topFactors.map((c, i) => 
        `${i + 1}. **${c.feature}** - Currently contributing ${c.contribution > 0 ? '+' : ''}${c.contribution.toFixed(3)} points\n   Your value: ${c.value.toLocaleString()}\n`
      ).join('\n')}\n\nWould you like suggestions on how to improve any of these?`;
    }

    // Improvement questions
    if (lowerMessage.includes('improve') || lowerMessage.includes('better') || lowerMessage.includes('increase')) {
      const contributions = computeContributions(profile, consent);
      const weaknesses = contributions.filter(c => c.contribution < 0).slice(0, 3);
      
      if (weaknesses.length === 0) {
        return "Great news! Your profile looks strong. To maintain it, keep making on-time payments and maintain a low credit utilization ratio.";
      }
      
      return `Here are the top areas to improve:\n\n${weaknesses.map((c, i) => {
        let suggestion = '';
        if (c.feature === 'debt') suggestion = 'Consider paying down debt to reduce your debt-to-income ratio.';
        else if (c.feature === 'late_payments') suggestion = 'Make all payments on time going forward.';
        else if (c.feature === 'credit_util') suggestion = 'Aim to keep credit utilization below 30%.';
        else if (c.feature === 'region_risk') suggestion = 'This is based on your location and cannot be easily changed.';
        else suggestion = 'Work on improving this aspect of your financial profile.';
        
        return `${i + 1}. **${c.feature}** (Current impact: ${c.contribution.toFixed(3)})\n   ${suggestion}\n`;
      }).join('\n')}`;
    }

    // Data usage questions
    if (lowerMessage.includes('data') || lowerMessage.includes('using') || lowerMessage.includes('information')) {
      const used = [];
      if (consent.transactions) used.push('transaction data');
      if (consent.location) used.push('location information');
      if (consent.behavior) used.push('behavioral history');
      
      return `We use the following data categories for decision-making:\n\n${used.length > 0 ? used.map((d, i) => `✓ ${d}`).join('\n') : 'No data categories enabled'}\n\nYou can control which data we use in the Consent Center. Your privacy is important to us!`;
    }

    // Profile explanation
    if (lowerMessage.includes('profile') || lowerMessage.includes('see') || lowerMessage.includes('think')) {
      const result = scoreProfile(profile, consent);
      return `Here's what I see in your profile:\n\n• Income: ₹${profile.income.toLocaleString()}\n• Debt: ₹${profile.debt.toLocaleString()}\n• Late Payments: ${profile.late_payments}\n• Credit Utilization: ${profile.credit_util}%\n• Age: ${profile.age}\n• Region Risk: ${profile.region_risk}\n• Transaction Score: ${profile.txn_score}\n\nBased on this, your approval probability is ${(result.probability * 100).toFixed(1)}%. Visit "Explain My Profile" for a detailed breakdown!`;
    }

    // Default response
    return "I can help you understand:\n\n• Why decisions were made\n• What factors matter most\n• How to improve your profile\n• What data we're using\n• Your current profile status\n\nTry asking: 'Why was my loan denied?' or 'How can I improve my approval chances?'";
  };

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const response = await generateResponse(input);
    
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMessage]);
    setLoading(false);
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
          <MessageCircle className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Ask Questions</h2>
          <p className="text-sm text-gray-600 mt-1">
            Ask anything about your loan decision and get instant, easy-to-understand answers
          </p>
        </div>
      </div>

      {messages.length === 1 && (
        <div className="glass rounded-xl border border-purple-200 p-4 bg-purple-50/50 mb-4">
          <p className="text-sm text-gray-700 mb-3 font-medium flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Try asking one of these questions:</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => setInput(q)}
                className="text-xs px-3 py-1.5 bg-white border border-purple-200 rounded-lg hover:bg-purple-50 hover:border-purple-300 transition-all hover:scale-105 text-gray-700"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <div className="glass rounded-2xl border border-white/30 overflow-hidden card-hover">
            {/* Messages */}
            <div className="h-[600px] overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-white/50 to-white/30">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white'
                        : 'bg-white/80 text-gray-900 border border-gray-200'
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</div>
                    <div className={`text-xs mt-2 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                      {message.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  {message.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5 text-white" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white/80 rounded-2xl px-4 py-3 border border-gray-200">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-gray-200 bg-white/50 p-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !loading && handleSend()}
                  placeholder="Ask me anything about your loan decision..."
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all hover:border-gray-400"
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Suggested Questions */}
        <div className="lg:col-span-1">
          <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-semibold text-gray-900">Suggested Questions</h3>
            </div>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((question, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestedQuestion(question)}
                  className="w-full text-left px-4 py-3 rounded-lg bg-white/80 hover:bg-white border border-gray-200 hover:border-purple-300 hover:shadow-md transition-all text-sm text-gray-700"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

