import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Database, MessageSquare, Code, Save } from "lucide-react";
import { api } from "../api";

export default function BotEdit() {
  const { id } = useParams<{ id: string }>();
  const [bot, setBot] = useState<any>(null);
  const [models, setModels] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (id) {
      api.getBot(id).then(setBot).catch(() => {});
      api.ollamaModels().then(setModels).catch(() => {});
    }
  }, [id]);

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
      setTimeout(() => setSaved(false), 2000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!bot) return <div className="text-slate-500">Yükleniyor...</div>;

  return (
    <div className="max-w-3xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">{bot.name}</h2>
          <p className="text-slate-500 capitalize">{bot.sector} sektörü</p>
        </div>
        <div className="flex gap-2">
          <Link to={`/bots/${id}/data`} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
            <Database className="w-4 h-4" /> Veri Kaynakları
          </Link>
          <Link to={`/bots/${id}/preview`} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
            <MessageSquare className="w-4 h-4" /> Önizleme
          </Link>
          <Link to={`/bots/${id}/embed`} className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">
            <Code className="w-4 h-4" /> Embed
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Bot Adı</label>
          <input type="text" value={bot.name} onChange={(e) => setBot({ ...bot, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Karşılama Mesajı</label>
          <input type="text" value={bot.welcome_message} onChange={(e) => setBot({ ...bot, welcome_message: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Sistem Promptu</label>
          <textarea value={bot.system_prompt} onChange={(e) => setBot({ ...bot, system_prompt: e.target.value })}
            rows={8} className="w-full border border-slate-300 rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Ollama Model</label>
            <select value={bot.ollama_model} onChange={(e) => setBot({ ...bot, ollama_model: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5">
              <option value={bot.ollama_model}>{bot.ollama_model}</option>
              {models.filter((m: any) => m.name !== bot.ollama_model).map((m: any) => (
                <option key={m.name} value={m.name}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Ana Renk</label>
            <div className="flex gap-2">
              <input type="color" value={bot.primary_color} onChange={(e) => setBot({ ...bot, primary_color: e.target.value })}
                className="w-12 h-10 rounded cursor-pointer border border-slate-300" />
              <input type="text" value={bot.primary_color} onChange={(e) => setBot({ ...bot, primary_color: e.target.value })}
                className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Dil</label>
            <select value={bot.language} onChange={(e) => setBot({ ...bot, language: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5">
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="fr">Français</option>
            </select>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors">
          <Save className="w-5 h-5" />
          {saving ? "Kaydediliyor..." : saved ? "Kaydedildi!" : "Kaydet"}
        </button>
      </div>
    </div>
  );
}
