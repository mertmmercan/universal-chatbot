import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Upload, Database, Trash2, ArrowLeft, Loader2, Info, HelpCircle } from "lucide-react";
import { api } from "../api";

const DB_HELP: Record<string, { defaultPort: number; example: string; steps: string[] }> = {
  postgresql: {
    defaultPort: 5432,
    example: "postgresql://kullanici:sifre@localhost:5432/veritabani_adi",
    steps: [
      "PostgreSQL sunucunuzun çalıştığından emin olun",
      "Uzak erişim için pg_hba.conf dosyasında izin verin",
      "Host: Sunucu IP adresi veya 'localhost' (aynı makinede ise)",
      "Port: Varsayılan 5432",
      "Kullanıcı: PostgreSQL kullanıcı adınız (genellikle 'postgres')",
      "Şifre: Kullanıcının şifresi",
    ],
  },
  mysql: {
    defaultPort: 3306,
    example: "mysql://kullanici:sifre@localhost:3306/veritabani_adi",
    steps: [
      "MySQL sunucunuzun çalıştığından emin olun",
      "Uzak erişim için kullanıcıya GRANT ile yetki verin",
      "Host: Sunucu IP adresi veya 'localhost'",
      "Port: Varsayılan 3306",
      "Kullanıcı: MySQL kullanıcı adınız (genellikle 'root')",
      "Şifre: Kullanıcının şifresi",
    ],
  },
  sqlite: {
    defaultPort: 0,
    example: "/path/to/database.db",
    steps: [
      "SQLite dosyasının yolunu 'Veritabanı Adı' alanına yazın",
      "Host, Port, Kullanıcı ve Şifre alanlarını boş bırakabilirsiniz",
      "Örnek: C:/data/myapp.db veya /var/lib/data.db",
    ],
  },
};

export default function DataSources() {
  const { id } = useParams<{ id: string }>();
  const [sources, setSources] = useState<any[]>([]);
  const [totalChunks, setTotalChunks] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [showDBForm, setShowDBForm] = useState(false);
  const [dbForm, setDbForm] = useState({ db_type: "postgresql", host: "localhost", port: 5432, database: "", username: "", password: "", description: "" });
  const [connecting, setConnecting] = useState(false);
  const [connectResult, setConnectResult] = useState<string | null>(null);

  const dbHelp = DB_HELP[dbForm.db_type] || DB_HELP.postgresql;

  function loadSources() {
    if (!id) return;
    api.listSources(id).then((data: any) => {
      setSources(data.sources || []);
      setTotalChunks(data.total_chunks || 0);
    }).catch(() => {});
  }

  useEffect(() => { loadSources(); }, [id]);

  function handleDbTypeChange(type: string) {
    const help = DB_HELP[type] || DB_HELP.postgresql;
    setDbForm({ ...dbForm, db_type: type, port: help.defaultPort, host: type === "sqlite" ? "" : "localhost", username: "", password: "" });
    setConnectResult(null);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !id) return;
    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        await api.uploadFile(id, files[i]);
      }
      loadSources();
    } catch (err: any) {
      alert(err.message || "Upload hatası");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleDBConnect(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    setConnecting(true);
    setConnectResult(null);
    try {
      const result = await api.connectDB(id, { ...dbForm, bot_id: id });
      setConnectResult(`Başarılı! ${result.tables?.length || 0} tablo bulundu, ${result.chunks_indexed || 0} veri parçası indexlendi.`);
      setShowDBForm(false);
      loadSources();
    } catch (err: any) {
      setConnectResult(`Hata: ${err.message || "Bağlantı başarısız"}`);
    } finally {
      setConnecting(false);
    }
  }

  async function handleDelete(sourceId: string) {
    if (!id || !confirm("Bu kaynağı silmek istediğinize emin misiniz?")) return;
    await api.deleteSource(id, sourceId);
    loadSources();
  }

  return (
    <div className="max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/bots/${id}`} className="p-2 hover:bg-slate-100 rounded-lg"><ArrowLeft className="w-5 h-5" /></Link>
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Veri Kaynakları</h2>
          <p className="text-slate-500">Toplam {totalChunks} veri parçası indexlendi</p>
        </div>
      </div>

      {/* Upload & DB Connect Cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <label className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${uploading ? "border-indigo-400 bg-indigo-50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"}`}>
          {uploading ? <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" /> : <Upload className="w-8 h-8 text-slate-400 mb-2" />}
          <span className="font-medium text-slate-700">{uploading ? "Yükleniyor..." : "Dosya Yükle"}</span>
          <span className="text-sm text-slate-500 mt-1">PDF, CSV, TXT, DOCX, JSON</span>
          <span className="text-xs text-slate-400 mt-1">Birden fazla dosya seçebilirsiniz</span>
          <input type="file" className="hidden" accept=".pdf,.csv,.txt,.docx,.json" onChange={handleFileUpload} disabled={uploading} multiple />
        </label>

        <button onClick={() => { setShowDBForm(!showDBForm); setConnectResult(null); }}
          className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors ${showDBForm ? "border-indigo-500 bg-indigo-50" : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50"}`}>
          <Database className="w-8 h-8 text-slate-400 mb-2" />
          <span className="font-medium text-slate-700">Veritabanı Bağla</span>
          <span className="text-sm text-slate-500 mt-1">MySQL, PostgreSQL, SQLite</span>
        </button>
      </div>

      {/* Connection Result */}
      {connectResult && (
        <div className={`p-4 rounded-lg mb-6 text-sm ${connectResult.startsWith("Başarılı") ? "bg-green-50 border border-green-200 text-green-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {connectResult}
        </div>
      )}

      {/* DB Connection Form */}
      {showDBForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-6">
          <h3 className="font-semibold text-slate-800 text-lg mb-4">Veritabanı Bağlantısı</h3>

          {/* DB Type Selection */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">Veritabanı Türü</label>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries({ postgresql: "PostgreSQL", mysql: "MySQL", sqlite: "SQLite" }).map(([key, label]) => (
                <button key={key} type="button" onClick={() => handleDbTypeChange(key)}
                  className={`p-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                    dbForm.db_type === key ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-200 hover:border-slate-300 text-slate-600"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Help Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-5">
            <div className="flex items-start gap-2">
              <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-800 text-sm mb-2">Nasıl Bağlanılır?</h4>
                <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  {dbHelp.steps.map((step, i) => <li key={i}>{step}</li>)}
                </ol>
                <div className="mt-3 bg-blue-100 rounded px-3 py-2">
                  <span className="text-xs font-medium text-blue-800">Bağlantı formatı: </span>
                  <code className="text-xs text-blue-900 break-all">{dbHelp.example}</code>
                </div>
              </div>
            </div>
          </div>

          {/* Connection Form */}
          <form onSubmit={handleDBConnect} className="space-y-4">
            {dbForm.db_type !== "sqlite" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Host <span className="text-slate-400 font-normal">(Sunucu adresi)</span>
                  </label>
                  <input type="text" value={dbForm.host} onChange={(e) => setDbForm({ ...dbForm, host: e.target.value })}
                    placeholder="localhost veya 192.168.1.100"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Port <span className="text-slate-400 font-normal">(Varsayılan: {dbHelp.defaultPort})</span>
                  </label>
                  <input type="number" value={dbForm.port} onChange={(e) => setDbForm({ ...dbForm, port: parseInt(e.target.value) || 0 })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {dbForm.db_type === "sqlite" ? "Veritabanı Dosya Yolu" : "Veritabanı Adı"}
              </label>
              <input type="text" required value={dbForm.database}
                onChange={(e) => setDbForm({ ...dbForm, database: e.target.value })}
                placeholder={dbForm.db_type === "sqlite" ? "C:/data/myapp.db" : "my_database"}
                className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
            </div>

            {dbForm.db_type !== "sqlite" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Kullanıcı Adı
                  </label>
                  <input type="text" value={dbForm.username} onChange={(e) => setDbForm({ ...dbForm, username: e.target.value })}
                    placeholder={dbForm.db_type === "mysql" ? "root" : "postgres"}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Şifre</label>
                  <input type="password" value={dbForm.password} onChange={(e) => setDbForm({ ...dbForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none" />
                </div>
              </div>
            )}

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700">
                  Bağlandığınızda tablolarınızdaki veriler okunup chatbot'un bilgi tabanına eklenir.
                  Chatbot bu verileri kullanarak müşteri sorularını yanıtlar.
                  Verileriniz sadece kendi sunucunuzda kalır, dışarı gönderilmez.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button type="submit" disabled={connecting}
                className="flex-1 bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 disabled:opacity-50 font-medium transition-colors">
                {connecting ? "Bağlanıyor ve veriler indexleniyor..." : "Bağlan ve Verileri İndexle"}
              </button>
              <button type="button" onClick={() => setShowDBForm(false)}
                className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                İptal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sources List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">Mevcut Kaynaklar</h3>
        </div>
        {sources.length === 0 ? (
          <div className="p-12 text-center">
            <Database className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500 mb-1">Henüz veri kaynağı eklenmemiş</p>
            <p className="text-sm text-slate-400">Dosya yükleyin veya veritabanı bağlayarak chatbot'unuza bilgi öğretin</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {sources.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  {s.source_type === "file" ? <Upload className="w-5 h-5 text-blue-500" /> : <Database className="w-5 h-5 text-green-500" />}
                  <div>
                    <p className="font-medium text-slate-800">{s.name}</p>
                    <p className="text-sm text-slate-500">{s.chunks_count} parça indexlendi • {s.source_type === "file" ? "Dosya" : "Veritabanı"}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(s.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg" title="Kaynağı sil">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
