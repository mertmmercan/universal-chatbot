import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, MessageSquare, Database, Code } from "lucide-react";
import { api } from "../api";

export default function BotList() {
  const [bots, setBots] = useState<any[]>([]);

  useEffect(() => {
    api.listBots().then(setBots).catch(() => {});
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Bu botu silmek istediğinize emin misiniz?")) return;
    await api.deleteBot(id);
    setBots(bots.filter((b) => b.id !== id));
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Botlar</h2>
        <Link to="/bots/create" className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700">
          <Plus className="w-5 h-5" /> Yeni Bot
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bots.map((bot: any) => (
          <div key={bot.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="h-2" style={{ background: bot.primary_color }} />
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-bold" style={{ background: bot.primary_color }}>
                  {bot.name[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{bot.name}</h3>
                  <span className="text-sm text-slate-500 capitalize">{bot.sector}</span>
                </div>
              </div>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">{bot.welcome_message}</p>
              <div className="flex gap-2">
                <Link to={`/bots/${bot.id}`} className="flex-1 text-center py-2 bg-slate-100 text-slate-700 rounded-lg text-sm hover:bg-slate-200 transition-colors">
                  Düzenle
                </Link>
                <Link to={`/bots/${bot.id}/data`} className="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200" title="Veri Kaynakları">
                  <Database className="w-4 h-4" />
                </Link>
                <Link to={`/bots/${bot.id}/preview`} className="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200" title="Önizleme">
                  <MessageSquare className="w-4 h-4" />
                </Link>
                <Link to={`/bots/${bot.id}/embed`} className="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200" title="Embed Kodu">
                  <Code className="w-4 h-4" />
                </Link>
                <button onClick={() => handleDelete(bot.id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100" title="Sil">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
