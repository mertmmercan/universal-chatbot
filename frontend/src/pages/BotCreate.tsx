import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

const SECTOR_LABELS: Record<string, string> = {
  ecommerce: "E-Ticaret",
  healthcare: "Sağlık",
  education: "Eğitim",
  restaurant: "Restoran",
  realestate: "Emlak",
  finance: "Finans",
  travel: "Seyahat",
  support: "Teknik Destek",
  legal: "Hukuk",
  custom: "Özel",
};

export default function BotCreate() {
  const navigate = useNavigate();
  const [sectors, setSectors] = useState<Record<string, any>>({});
  const [form, setForm] = useState({ name: "", sector: "custom", primary_color: "#6366f1", language: "tr", welcome_message: "", system_prompt: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.listSectors().then(setSectors).catch(() => {});
  }, []);

  function handleSectorChange(sector: string) {
    const template = sectors[sector];
    setForm({
      ...form,
      sector,
      welcome_message: template?.welcome_message || "",
    });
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
    <div className="max-w-2xl">
      <h2 className="text-3xl font-bold text-slate-800 mb-8">Yeni Bot Oluştur</h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bot Adı</label>
          <input
            type="text" required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            placeholder="Örn: Mağaza Asistanı"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Sektör</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {Object.keys(SECTOR_LABELS).map((key) => (
              <button
                key={key} type="button"
                onClick={() => handleSectorChange(key)}
                className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                  form.sector === key ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 hover:border-slate-300 text-slate-600"
                }`}
              >
                {SECTOR_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Karşılama Mesajı</label>
          <input
            type="text" value={form.welcome_message}
            onChange={(e) => setForm({ ...form, welcome_message: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            placeholder="Boş bırakırsanız sektör şablonu kullanılır"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Ana Renk</label>
            <div className="flex gap-2">
              <input
                type="color" value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="w-12 h-10 rounded cursor-pointer border border-slate-300"
              />
              <input
                type="text" value={form.primary_color}
                onChange={(e) => setForm({ ...form, primary_color: e.target.value })}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Dil</label>
            <select
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5"
            >
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="fr">Français</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Özel Sistem Promptu (opsiyonel)</label>
          <textarea
            value={form.system_prompt}
            onChange={(e) => setForm({ ...form, system_prompt: e.target.value })}
            rows={4}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            placeholder="Boş bırakırsanız sektör şablonu kullanılır"
          />
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "Oluşturuluyor..." : "Bot Oluştur"}
        </button>
      </form>
    </div>
  );
}
