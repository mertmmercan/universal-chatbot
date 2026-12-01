import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bot, Zap, MessageSquare, Plus, ArrowRight,
  TrendingUp, Database, Globe, Clock, ChevronRight, Activity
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

export default function Dashboard() {
  const [bots, setBots] = useState<any[]>([]);
  const [ollamaStatus, setOllamaStatus] = useState<string>("checking");

  useEffect(() => {
    api.listBots().then(setBots).catch(() => {});
    api.ollamaHealth()
      .then((d: any) => setOllamaStatus(d.status))
      .catch(() => setOllamaStatus("offline"));
  }, []);

  const sectorCounts = bots.reduce((acc: Record<string, number>, bot: any) => {
    acc[bot.sector] = (acc[bot.sector] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>
          <p className="text-slate-500 text-sm mt-1">Chatbot platformunuza genel bakış</p>
        </div>
        <Link
          to="/bots/create"
          className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-200 text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> Yeni Bot
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow animate-slide-up">
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-indigo-50 rounded-xl">
              <Bot className="w-5 h-5 text-indigo-600" />
            </div>
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">Toplam</span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{bots.length}</p>
          <p className="text-sm text-slate-500 mt-1">Aktif Bot</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow animate-slide-up" style={{ animationDelay: "50ms" }}>
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${ollamaStatus === "online" ? "bg-emerald-50" : "bg-red-50"}`}>
              <Activity className={`w-5 h-5 ${ollamaStatus === "online" ? "text-emerald-600" : "text-red-500"}`} />
            </div>
            <div className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${
              ollamaStatus === "online" ? "text-emerald-600 bg-emerald-50" : ollamaStatus === "checking" ? "text-amber-600 bg-amber-50" : "text-red-600 bg-red-50"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${
                ollamaStatus === "online" ? "bg-emerald-500 animate-pulse" : ollamaStatus === "checking" ? "bg-amber-500 animate-pulse" : "bg-red-500"
              }`} />
              {ollamaStatus === "online" ? "Çevrimiçi" : ollamaStatus === "checking" ? "Kontrol..." : "Çevrimdışı"}
            </div>
          </div>
          <p className="text-lg font-bold text-slate-800">Ollama</p>
          <p className="text-sm text-slate-500 mt-1">AI Motor Durumu</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow animate-slide-up" style={{ animationDelay: "100ms" }}>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-purple-50 rounded-xl">
              <Globe className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-xs font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-full">Sektör</span>
          </div>
          <p className="text-3xl font-bold text-slate-800">{Object.keys(sectorCounts).length}</p>
          <p className="text-sm text-slate-500 mt-1">Aktif Sektör</p>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow animate-slide-up" style={{ animationDelay: "150ms" }}>
          <div className="flex items-center justify-between mb-3">
            <div className="p-2.5 bg-amber-50 rounded-xl">
              <Database className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-xs font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-full">Platform</span>
          </div>
          <p className="text-lg font-bold text-slate-800">v1.0</p>
          <p className="text-sm text-slate-500 mt-1">Universal Chatbot</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bot List */}
        <div className="lg:col-span-2">
          {bots.length > 0 ? (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden animate-slide-up">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-800">Botlarınız</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{bots.length} bot yapılandırıldı</p>
                </div>
                <Link to="/bots" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
                  Tümünü Gör <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="divide-y divide-slate-50">
                {bots.slice(0, 5).map((bot: any) => (
                  <Link
                    key={bot.id}
                    to={`/bots/${bot.id}`}
                    className="flex items-center justify-between p-4 hover:bg-slate-50/80 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}dd)` }}
                      >
                        {bot.name[0]}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{bot.name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <span>{SECTOR_ICONS[bot.sector] || "⚙️"}</span>
                          {SECTOR_LABELS[bot.sector] || bot.sector}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(bot.created_at).toLocaleDateString("tr-TR")}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-12 text-center animate-slide-up">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mx-auto mb-5">
                <Bot className="w-10 h-10 text-indigo-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">İlk Botunuzu Oluşturun</h3>
              <p className="text-slate-500 mb-6 max-w-sm mx-auto text-sm">
                Birkaç adımda sektörünüze özel chatbot oluşturun ve web sitenize entegre edin
              </p>
              <Link
                to="/bots/create"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all font-medium"
              >
                <Plus className="w-5 h-5" /> Bot Oluştur
              </Link>
            </div>
          )}
        </div>

        {/* Sidebar - Sector Distribution & Quick Actions */}
        <div className="space-y-6">
          {/* Sector Distribution */}
          {Object.keys(sectorCounts).length > 0 && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 animate-slide-up" style={{ animationDelay: "100ms" }}>
              <h3 className="font-semibold text-slate-800 mb-4 text-sm">Sektör Dağılımı</h3>
              <div className="space-y-3">
                {Object.entries(sectorCounts).map(([sector, count]) => (
                  <div key={sector} className="flex items-center gap-3">
                    <span className="text-lg">{SECTOR_ICONS[sector] || "⚙️"}</span>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm text-slate-700 font-medium">{SECTOR_LABELS[sector] || sector}</span>
                        <span className="text-xs text-slate-400">{count as number} bot</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                          style={{ width: `${((count as number) / bots.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 animate-slide-up" style={{ animationDelay: "150ms" }}>
            <h3 className="font-semibold text-slate-800 mb-4 text-sm">Hızlı İşlemler</h3>
            <div className="space-y-2">
              <Link
                to="/bots/create"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-indigo-50 transition-colors group"
              >
                <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors">
                  <Plus className="w-4 h-4 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">Yeni Bot Oluştur</p>
                  <p className="text-xs text-slate-400">10 sektör şablonu</p>
                </div>
              </Link>
              <Link
                to="/bots"
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-purple-50 transition-colors group"
              >
                <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                  <Bot className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-700">Botları Yönet</p>
                  <p className="text-xs text-slate-400">Düzenle, test et, entegre et</p>
                </div>
              </Link>
            </div>
          </div>

          {/* System Info */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 text-white animate-slide-up" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <h3 className="font-semibold text-sm">Sistem Bilgisi</h3>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">AI Motor</span>
                <span className="text-slate-200 font-medium">Ollama (Local)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Model</span>
                <span className="text-slate-200 font-mono text-xs">qwen2.5:7b</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Platform</span>
                <span className="text-slate-200 font-medium">v1.0.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
