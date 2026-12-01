import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Sparkles, Loader2, Languages } from "lucide-react";
import { api } from "../api";

const SECTOR_CONFIG: Record<string, { label: string; icon: string; desc: string }> = {
  ecommerce: { label: "E-Ticaret", icon: "🛒", desc: "Ürün bilgi, sipariş takibi" },
  healthcare: { label: "Sağlık", icon: "🏥", desc: "Randevu, bilgilendirme" },
  education: { label: "Eğitim", icon: "📚", desc: "Ders, kayıt, danışmanlık" },
  restaurant: { label: "Restoran", icon: "🍽️", desc: "Menü, rezervasyon" },
  realestate: { label: "Emlak", icon: "🏠", desc: "İlan, randevu, bilgi" },
  finance: { label: "Finans", icon: "💰", desc: "Hesap, işlem, danışmanlık" },
  travel: { label: "Seyahat", icon: "✈️", desc: "Rezervasyon, bilgi" },
  support: { label: "Teknik Destek", icon: "🔧", desc: "Sorun giderme, yardım" },
  legal: { label: "Hukuk", icon: "⚖️", desc: "Danışmanlık, bilgi" },
  custom: { label: "Özel", icon: "⚙️", desc: "Kendi şablonunuz" },
};

export default function BotCreate() {
  const navigate = useNavigate();
  const [sectors, setSectors] = useState<Record<string, any>>({});
  const [form, setForm] = useState({
    name: "", sector: "custom", primary_color: "#6366f1",
    language: "tr", welcome_message: "", system_prompt: "",
  });
  const [loading, setLoading] = useState(false);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    api.listSectors().then(setSectors).catch(() => {});
  }, []);

  function handleSectorChange(sector: string) {
    const template = sectors[sector];
    const newForm = { ...form, sector, welcome_message: template?.welcome_message || "" };
    setForm(newForm);
    if (newForm.language !== "tr" && newForm.welcome_message) {
      translateTexts({ welcome_message: newForm.welcome_message }, newForm.language);
    }
  }

  async function handleLanguageChange(newLang: string) {
    if (newLang === form.language) return;
    setForm((prev) => ({ ...prev, language: newLang }));

    const textsToTranslate: Record<string, string> = {};
    if (form.welcome_message?.trim()) textsToTranslate.welcome_message = form.welcome_message;
    if (form.system_prompt?.trim()) textsToTranslate.system_prompt = form.system_prompt;

    if (Object.keys(textsToTranslate).length === 0) return;
    await translateTexts(textsToTranslate, newLang);
  }

  async function translateTexts(texts: Record<string, string>, targetLang: string) {
    setTranslating(true);
    try {
      const translated = await api.translate(texts, targetLang);
      setForm((prev) => ({
        ...prev,
        ...(translated.welcome_message && { welcome_message: translated.welcome_message }),
        ...(translated.system_prompt && { system_prompt: translated.system_prompt }),
      }));
    } catch {
      // keep originals
    } finally {
      setTranslating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const bot = await api.createBot(form);
      navigate(`/bots/${bot.id}`);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/bots" className="p-2.5 hover:bg-white rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Yeni Bot Oluştur</h2>
          <p className="text-slate-500 text-sm mt-0.5">Sektör seçin, yapılandırın, yayınlayın</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Bot Name */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up">
          <label className="block text-sm font-semibold text-slate-700 mb-3">Bot Adı</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm transition-shadow"
            placeholder="Örn: Mağaza Asistanı, Destek Botu..."
          />
        </div>

        {/* Sector Selection */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 animate-slide-up" style={{ animationDelay: "50ms" }}>
          <label className="block text-sm font-semibold text-slate-700 mb-3">Sektör</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {Object.entries(SECTOR_CONFIG).map(([key, config]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSectorChange(key)}
                className={`flex flex-col items-center p-3 rounded-xl border-2 transition-all duration-200 ${
                  form.sector === key
                    ? "border-indigo-500 bg-indigo-50 shadow-sm shadow-indigo-100"
                    : "border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                <span className="text-2xl mb-1.5">{config.icon}</span>
                <span className={`text-xs font-semibold ${form.sector === key ? "text-indigo-700" : "text-slate-700"}`}>
                  {config.label}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 text-center leading-tight">{config.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 space-y-5 animate-slide-up" style={{ animationDelay: "100ms" }}>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Karşılama Mesajı</label>
            <div className="relative">
              <input
                type="text"
                value={form.welcome_message}
                onChange={(e) => setForm({ ...form, welcome_message: e.target.value })}
                disabled={translating}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="Boş bırakırsanız sektör şablonu kullanılır"
              />
              {translating && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Ana Renk</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form.primary_color}
                  onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                  className="w-12 h-11 rounded-lg cursor-pointer border border-slate-200"
                />
                <input
                  type="text"
                  value={form.primary_color}
                  onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                  className="flex-1 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                <span className="flex items-center gap-2">
                  Dil
                  <Languages className="w-4 h-4 text-indigo-500" />
                </span>
              </label>
              <select
                value={form.language}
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
          </div>

          {translating && (
            <div className="flex items-center gap-2 p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-sm text-indigo-700 animate-slide-up">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              Metinler çevriliyor...
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Özel Sistem Promptu
              <span className="text-xs font-normal text-slate-400 ml-1">(opsiyonel)</span>
            </label>
            <div className="relative">
              <textarea
                value={form.system_prompt}
                onChange={(e) => setForm({ ...form, system_prompt: e.target.value })}
                disabled={translating}
                rows={4}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-sm resize-none disabled:bg-slate-50 disabled:text-slate-400"
                placeholder="Boş bırakırsanız sektör şablonu kullanılır"
              />
              {translating && (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg text-xs font-medium">
                  <Loader2 className="w-3 h-3 animate-spin" /> Çevriliyor...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || translating || !form.name.trim()}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white py-3.5 rounded-xl font-medium hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-sm animate-slide-up"
          style={{ animationDelay: "150ms" }}
        >
          <Sparkles className="w-4 h-4" />
          {loading ? "Oluşturuluyor..." : "Bot Oluştur"}
        </button>
      </form>
    </div>
  );
}
