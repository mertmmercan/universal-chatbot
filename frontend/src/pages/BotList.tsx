import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus, Trash2, MessageSquare, Database, Code,
  Settings, Eye, ChevronRight, Bot, Search, Filter
} from "lucide-react";
import { api } from "../api";

const SECTOR_ICONS: Record<string, string> = {
  ecommerce: "🛒", healthcare: "🏥", education: "📚", restaurant: "🍽️",
  realestate: "🏠", finance: "💰", travel: "✈️", support: "🔧",
  legal: "⚖️", custom: "⚙️",
};

const SECTOR_LABELS: Record<string, string> = {
  ecommerce: "E-Ticaret", healthcare: "Sağlık", education: "Eğitim",
  restaurant: "Restoran", realestate: "Emlak", finance: "Finans",
  travel: "Seyahat", support: "Teknik Destek", legal: "Hukuk", custom: "Özel",
};

export default function BotList() {
  const [bots, setBots] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    api.listBots().then(setBots).catch(() => {});
  }, []);

  async function handleDelete(id: string, name: string) {
    if (!confirm(`"${name}" botunu silmek istediğinize emin misiniz?`)) return;
    setDeleting(id);
    try {
      await api.deleteBot(id);
      setBots(bots.filter((b) => b.id !== id));
    } finally {
      setDeleting(null);
    }
  }

  const filtered = bots.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()) ||
    (SECTOR_LABELS[b.sector] || b.sector).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Botlar</h2>
          <p className="text-slate-500 text-sm mt-1">{bots.length} bot yapılandırıldı</p>
        </div>
        <Link
          to="/bots/create"
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Yeni Bot
        </Link>
      </div>

      {/* Search */}
      {bots.length > 0 && (
        <div className="relative mb-6">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Bot ara... (isim veya sektör)"
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none shadow-sm"
          />
        </div>
      )}

      {/* Bot Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((bot: any, i: number) => (
            <div
              key={bot.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden hover:shadow-lg hover:border-slate-300/80 transition-all duration-200 group animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              {/* Color Strip */}
              <div className="h-1.5 bg-gradient-to-r" style={{ background: `linear-gradient(90deg, ${bot.primary_color}, ${bot.primary_color}99)` }} />

              <div className="p-5">
                {/* Bot Info */}
                <div className="flex items-start gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-bold shadow-sm shrink-0"
                    style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}cc)` }}
                  >
                    {bot.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-800 truncate">{bot.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-sm">{SECTOR_ICONS[bot.sector] || "⚙️"}</span>
                      <span className="text-xs text-slate-500">{SECTOR_LABELS[bot.sector] || bot.sector}</span>
                    </div>
                  </div>
                </div>

                {/* Welcome Message */}
                <p className="text-sm text-slate-500 mb-4 line-clamp-2 leading-relaxed">{bot.welcome_message}</p>

                {/* Model Badge */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg">{bot.ollama_model}</span>
                  <span className="text-xs text-slate-400">
                    {new Date(bot.created_at).toLocaleDateString("tr-TR")}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-1.5 pt-3 border-t border-slate-100">
                  <Link
                    to={`/bots/${bot.id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium hover:bg-indigo-100 transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5" /> Düzenle
                  </Link>
                  <Link
                    to={`/bots/${bot.id}/data`}
                    className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                    title="Veri Kaynakları"
                  >
                    <Database className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/bots/${bot.id}/chat`}
                    className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                    title="Chat Önizleme"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </Link>
                  <Link
                    to={`/bots/${bot.id}/embed`}
                    className="p-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                    title="Embed Kodu"
                  >
                    <Code className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(bot.id, bot.name)}
                    disabled={deleting === bot.id}
                    className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                    title="Sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : bots.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-12 text-center">
          <Search className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">"{search}" ile eşleşen bot bulunamadı</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-12 text-center animate-slide-up">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mx-auto mb-5">
            <Bot className="w-10 h-10 text-indigo-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Henüz bot yok</h3>
          <p className="text-slate-500 mb-6 max-w-sm mx-auto text-sm">
            İlk chatbotunuzu oluşturarak başlayın. 10 farklı sektör şablonu hazır.
          </p>
          <Link
            to="/bots/create"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all font-medium"
          >
            <Plus className="w-5 h-5" /> İlk Botunuzu Oluşturun
          </Link>
        </div>
      )}
    </div>
  );
}
