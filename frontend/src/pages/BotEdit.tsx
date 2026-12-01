import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Database, MessageSquare, Code, Save, ArrowLeft,
  CheckCircle, Settings, Cpu, Loader2, Languages
} from "lucide-react";
import { api } from "../api";

const LANG_LABELS: Record<string, string> = {
  tr: "Türkçe", en: "English", de: "Deutsch", fr: "Français",
};

export default function BotEdit() {
  const { id } = useParams<{ id: string }>();
  const [bot, setBot] = useState<any>(null);
  const [models, setModels] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "prompt" | "model">("general");

  useEffect(() => {
    if (id) {
      api.getBot(id).then(setBot).catch(() => {});
      api.ollamaModels().then(setModels).catch(() => {});
    }
  }, [id]);

  async function handleLanguageChange(newLang: string) {
    if (!bot || newLang === bot.language) return;

    const oldLang = bot.language;
    setBot({ ...bot, language: newLang });
    setTranslating(true);

    try {
      const textsToTranslate: Record<string, string> = {};
      if (bot.welcome_message?.trim()) textsToTranslate.welcome_message = bot.welcome_message;
      if (bot.system_prompt?.trim()) textsToTranslate.system_prompt = bot.system_prompt;

      if (Object.keys(textsToTranslate).length === 0) {
        setTranslating(false);
        return;
      }

      const translated = await api.translate(textsToTranslate, newLang);
      setBot((prev: any) => ({
        ...prev,
        welcome_message: translated.welcome_message || prev.welcome_message,
        system_prompt: translated.system_prompt || prev.system_prompt,
      }));
    } catch {
      // Translation failed, keep original text
    } finally {
      setTranslating(false);
    }
  }

  async function handleSave() {
    if (!id || !bot) return;
    setSaving(true);
    try {
      const updated = await api.updateBot(id, {
        name: bot.name,
        welcome_message: bot.welcome_message,
        system_prompt: bot.system_prompt,
        primary_color: bot.primary_color,
        language: bot.language,
        ollama_model: bot.ollama_model,
      });
      setBot(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!bot) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full" />
      </div>
    );
  }

  const tabs = [
    { key: "general" as const, label: "Genel", icon: Settings },
    { key: "prompt" as const, label: "Sistem Promptu", icon: MessageSquare },
    { key: "model" as const, label: "Model & Renk", icon: Cpu },
  ];

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Link to="/bots" className="p-2.5 hover:bg-white rounded-xl transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold shadow-sm"
              style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}cc)` }}
            >
              {bot.name[0]}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">{bot.name}</h2>
              <p className="text-xs text-slate-500 capitalize">{bot.sector} sektörü</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Link to={`/bots/${id}/data`} className="flex items-center gap-1.5 px-3.5 py-2 bg-white text-slate-600 rounded-xl text-xs font-medium hover:bg-slate-50 border border-slate-200 transition-colors">
            <Database className="w-3.5 h-3.5" /> Veri
          </Link>
          <Link to={`/bots/${id}/chat`} className="flex items-center gap-1.5 px-3.5 py-2 bg-white text-slate-600 rounded-xl text-xs font-medium hover:bg-slate-50 border border-slate-200 transition-colors">
            <MessageSquare className="w-3.5 h-3.5" /> Test
          </Link>
          <Link to={`/bots/${id}/embed`} className="flex items-center gap-1.5 px-3.5 py-2 bg-white text-slate-600 rounded-xl text-xs font-medium hover:bg-slate-50 border border-slate-200 transition-colors">
            <Code className="w-3.5 h-3.5" /> Embed
          </Link>
        </div>
      </div>

      {/* Translation Banner */}
      {translating && (
        <div className="flex items-center gap-3 p-4 bg-indigo-50 border border-indigo-200 rounded-xl mb-6 animate-slide-up">
          <Loader2 className="w-5 h-5 text-indigo-600 animate-spin shrink-0" />
          <div>
            <p className="text-sm font-medium text-indigo-800">
              Çevriliyor — {LANG_LABELS[bot.language] || bot.language}
            </p>
            <p className="text-xs text-indigo-600">Karşılama mesajı ve sistem promptu çevriliyor...</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-white rounded-xl border border-slate-200/80 shadow-sm mb-6">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? "bg-indigo-50 text-indigo-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5 animate-slide-up">
        {activeTab === "general" && (
          <>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Bot Adı</label>
              <input
                type="text"
                value={bot.name}
                onChange={(e) => setBot({ ...bot, name: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Karşılama Mesajı</label>
              <div className="relative">
                <input
                  type="text"
                  value={bot.welcome_message}
                  onChange={(e) => setBot({ ...bot, welcome_message: e.target.value })}
                  disabled={translating}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm disabled:bg-slate-50 disabled:text-slate-400"
                />
                {translating && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                  </div>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <span className="flex items-center gap-2">
                  Dil
                  <Languages className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-normal text-slate-400">— değiştirince tüm metinler otomatik çevrilir</span>
                </span>
              </label>
              <select
                value={bot.language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                disabled={translating}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none disabled:opacity-60"
              >
                <option value="tr">🇹🇷 Türkçe</option>
                <option value="en">🇬🇧 English</option>
                <option value="de">🇩🇪 Deutsch</option>
                <option value="fr">🇫🇷 Français</option>
              </select>
            </div>
          </>
        )}

        {activeTab === "prompt" && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Sistem Promptu</label>
            <p className="text-xs text-slate-400 mb-3">Bot'un davranışını ve kişiliğini belirler</p>
            <div className="relative">
              <textarea
                value={bot.system_prompt}
                onChange={(e) => setBot({ ...bot, system_prompt: e.target.value })}
                disabled={translating}
                rows={14}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-mono leading-relaxed resize-none disabled:bg-slate-50 disabled:text-slate-400"
              />
              {translating && (
                <div className="absolute top-3 right-3 flex items-center gap-2 bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-medium">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Çevriliyor...
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "model" && (
          <>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Ollama Model</label>
              <p className="text-xs text-slate-400 mb-3">Daha güçlü model = daha iyi yanıt kalitesi, ancak daha yavaş</p>
              <select
                value={bot.ollama_model}
                onChange={(e) => setBot({ ...bot, ollama_model: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              >
                <option value={bot.ollama_model}>{bot.ollama_model}</option>
                {models
                  .filter((m: any) => m.name !== bot.ollama_model)
                  .map((m: any) => (
                    <option key={m.name} value={m.name}>{m.name}</option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Ana Renk</label>
              <div className="flex gap-3 items-center">
                <input
                  type="color"
                  value={bot.primary_color}
                  onChange={(e) => setBot({ ...bot, primary_color: e.target.value })}
                  className="w-14 h-12 rounded-xl cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={bot.primary_color}
                  onChange={(e) => setBot({ ...bot, primary_color: e.target.value })}
                  className="w-32 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
                <div className="flex-1 h-12 rounded-xl shadow-inner" style={{ background: `linear-gradient(135deg, ${bot.primary_color}, ${bot.primary_color}99)` }} />
              </div>
            </div>
          </>
        )}
      </div>

      {/* Save Button */}
      <div className="mt-5 flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving || translating}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
            saved
              ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/25"
              : "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50"
          }`}
        >
          {saved ? (
            <><CheckCircle className="w-4 h-4" /> Kaydedildi!</>
          ) : saving ? (
            <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Kaydediliyor...</>
          ) : (
            <><Save className="w-4 h-4" /> Değişiklikleri Kaydet</>
          )}
        </button>
      </div>
    </div>
  );
}
