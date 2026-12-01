import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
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
    if (id) api.getBot(id).then((b: any) => {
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
      setMessages((prev) => [...prev, { role: "assistant", content: "Hata oluştu. Ollama'nın çalıştığından emin olun." }]);
    } finally {
      setLoading(false);
    }
  }

  if (!bot) return <div className="text-slate-500">Yükleniyor...</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/bots/${id}`} className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
        <h2 className="text-2xl font-bold text-slate-800">Chat Önizleme — {bot.name}</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden" style={{ height: "600px", display: "flex", flexDirection: "column" }}>
        <div className="p-4 text-white font-semibold" style={{ background: bot.primary_color }}>{bot.name}</div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user" ? "text-white rounded-br-sm" : "bg-slate-100 text-slate-800 rounded-bl-sm"
                }`}
                style={msg.role === "user" ? { background: bot.primary_color } : {}}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-bl-sm">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        <div className="p-4 border-t border-slate-200 flex gap-2">
          <input
            type="text" value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Mesajınızı yazın..."
            className="flex-1 border border-slate-300 rounded-full px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button onClick={handleSend} disabled={loading}
            className="p-3 rounded-full text-white disabled:opacity-50"
            style={{ background: bot.primary_color }}>
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
