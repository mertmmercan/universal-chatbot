import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Send, RotateCcw, Maximize2 } from "lucide-react";
import { api } from "../api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPreview() {
  const { id } = useParams<{ id: string }>();
  const [bot, setBot] = useState<any>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const messagesEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id)
      api.getBot(id).then((b: any) => {
        setBot(b);
        setMessages([{ role: "assistant", content: b.welcome_message }]);
      }).catch(() => {});
  }, [id]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend() {
    if (!input.trim() || loading || !id) return;
    const text = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);
    try {
      const data = await api.sendMessage(id, text, sessionId);
      setSessionId(data.session_id);
      setMessages((prev) => [...prev, { role: "assistant", content: data.response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Hata oluştu. Ollama'nın çalıştığından emin olun." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    if (!bot) return;
    setMessages([{ role: "assistant", content: bot.welcome_message }]);
    setSessionId(undefined);
  }

  if (!bot) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/bots/${id}`} className="p-2.5 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div>
            <h2 className="text-xl font-bold text-slate-800">Chat Önizleme</h2>
            <p className="text-xs text-slate-500 mt-0.5">{bot.name} — {bot.ollama_model}</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-2 text-xs text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Sıfırla
        </button>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden" style={{ height: "650px", display: "flex", flexDirection: "column" }}>
        {/* Chat Header */}
        <div className="px-5 py-3.5 text-white flex items-center gap-3" style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}dd)` }}>
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold backdrop-blur-sm">
            {bot.name[0]}
          </div>
          <div>
            <p className="font-semibold text-sm">{bot.name}</p>
            <p className="text-[11px] text-white/70 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              Çevrimiçi
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-slate-50/50">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slide-up`}>
              {msg.role === "assistant" && (
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mr-2 mt-1"
                  style={{ background: bot.primary_color }}
                >
                  {bot.name[0]}
                </div>
              )}
              <div
                className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "text-white rounded-2xl rounded-br-md shadow-sm"
                    : "bg-white text-slate-700 rounded-2xl rounded-bl-md shadow-sm border border-slate-100"
                }`}
                style={msg.role === "user" ? { background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}dd)` } : {}}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-slide-up">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 mr-2 mt-1"
                style={{ background: bot.primary_color }}
              >
                {bot.name[0]}
              </div>
              <div className="bg-white px-4 py-3 rounded-2xl rounded-bl-md shadow-sm border border-slate-100">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Mesajınızı yazın..."
              className="flex-1 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="p-3 rounded-xl text-white disabled:opacity-40 transition-all shadow-sm hover:shadow-md"
              style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}dd)` }}
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
