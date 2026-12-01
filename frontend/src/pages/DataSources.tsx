import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Upload, Database, Trash2, ArrowLeft, Loader2,
  Info, HelpCircle, FileText, CheckCircle2, AlertCircle, ChevronDown, ChevronUp
} from "lucide-react";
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
  const [uploadedCount, setUploadedCount] = useState(0);
  const [showDBForm, setShowDBForm] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [dbForm, setDbForm] = useState({
    db_type: "postgresql", host: "localhost", port: 5432,
    database: "", username: "", password: "", description: "",
  });
  const [connecting, setConnecting] = useState(false);
  const [connectResult, setConnectResult] = useState<{ success: boolean; message: string } | null>(null);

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
    setDbForm({
      ...dbForm, db_type: type, port: help.defaultPort,
      host: type === "sqlite" ? "" : "localhost", username: "", password: "",
    });
    setConnectResult(null);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0 || !id) return;
    setUploading(true);
    setUploadedCount(0);
    try {
      for (let i = 0; i < files.length; i++) {
        await api.uploadFile(id, files[i]);
        setUploadedCount(i + 1);
      }
      loadSources();
    } catch (err: any) {
      alert(err.message || "Upload hatası");
    } finally {
      setUploading(false);
      setUploadedCount(0);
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
      setConnectResult({
        success: true,
        message: `${result.tables?.length || 0} tablo bulundu, ${result.chunks_indexed || 0} veri parçası indexlendi.`,
      });
      setShowDBForm(false);
      loadSources();
    } catch (err: any) {
      setConnectResult({
        success: false,
        message: err.message || "Bağlantı başarısız",
      });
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
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/bots/${id}`} className="p-2.5 hover:bg-white rounded-xl transition-colors">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </Link>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Veri Kaynakları</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {totalChunks > 0
              ? `${totalChunks} veri parçası indexlendi • ${sources.length} kaynak`
              : "Chatbot'unuza bilgi öğretmek için veri ekleyin"}
          </p>
        </div>
      </div>

      {/* Upload & DB Connect Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <label
          className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200 ${
            uploading
              ? "border-indigo-400 bg-indigo-50/50"
              : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 bg-white"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mb-2" />
              <span className="font-medium text-indigo-700 text-sm">Yükleniyor... ({uploadedCount})</span>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="font-semibold text-slate-700 text-sm">Dosya Yükle</span>
              <span className="text-xs text-slate-400 mt-1">PDF, CSV, TXT, DOCX, JSON</span>
              <span className="text-[10px] text-slate-300 mt-1">Birden fazla dosya seçebilirsiniz</span>
            </>
          )}
          <input
            type="file"
            className="hidden"
            accept=".pdf,.csv,.txt,.docx,.json"
            onChange={handleFileUpload}
            disabled={uploading}
            multiple
          />
        </label>

        <button
          onClick={() => { setShowDBForm(!showDBForm); setConnectResult(null); }}
          className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all duration-200 ${
            showDBForm
              ? "border-indigo-400 bg-indigo-50/50"
              : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/30 bg-white"
          }`}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${showDBForm ? "bg-indigo-200" : "bg-purple-100"}`}>
            <Database className={`w-6 h-6 ${showDBForm ? "text-indigo-700" : "text-purple-600"}`} />
          </div>
          <span className="font-semibold text-slate-700 text-sm">Veritabanı Bağla</span>
          <span className="text-xs text-slate-400 mt-1">MySQL, PostgreSQL, SQLite</span>
        </button>
      </div>

      {/* Connection Result */}
      {connectResult && (
        <div className={`flex items-start gap-3 p-4 rounded-xl mb-6 text-sm animate-slide-up ${
          connectResult.success ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"
        }`}>
          {connectResult.success
            ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            : <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
          <div>
            <p className={`font-medium ${connectResult.success ? "text-emerald-800" : "text-red-800"}`}>
              {connectResult.success ? "Başarılı!" : "Hata"}
            </p>
            <p className={`text-xs mt-0.5 ${connectResult.success ? "text-emerald-600" : "text-red-600"}`}>
              {connectResult.message}
            </p>
          </div>
        </div>
      )}

      {/* DB Connection Form */}
      {showDBForm && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 mb-6 animate-slide-up">
          <h3 className="font-semibold text-slate-800 mb-5">Veritabanı Bağlantısı</h3>

          {/* DB Type */}
          <div className="mb-5">
            <label className="block text-sm font-semibold text-slate-700 mb-2">Veritabanı Türü</label>
            <div className="grid grid-cols-3 gap-2.5">
              {Object.entries({ postgresql: "PostgreSQL", mysql: "MySQL", sqlite: "SQLite" }).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleDbTypeChange(key)}
                  className={`p-3 rounded-xl border-2 text-sm font-medium transition-all duration-200 ${
                    dbForm.db_type === key
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm"
                      : "border-slate-100 hover:border-slate-200 text-slate-600"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Help Toggle */}
          <button
            onClick={() => setShowHelp(!showHelp)}
            className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 mb-4 font-medium"
          >
            <HelpCircle className="w-4 h-4" />
            Nasıl Bağlanılır?
            {showHelp ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {showHelp && (
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 mb-5 animate-slide-up">
              <ol className="text-sm text-indigo-700/80 space-y-1.5 list-decimal list-inside">
                {dbHelp.steps.map((step, i) => <li key={i}>{step}</li>)}
              </ol>
              <div className="mt-3 bg-white/80 rounded-lg px-3 py-2">
                <span className="text-xs font-medium text-indigo-800">Bağlantı formatı: </span>
                <code className="text-xs text-indigo-900 break-all font-mono">{dbHelp.example}</code>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleDBConnect} className="space-y-4">
            {dbForm.db_type !== "sqlite" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Host <span className="text-slate-400 font-normal text-xs">(sunucu adresi)</span>
                  </label>
                  <input
                    type="text"
                    value={dbForm.host}
                    onChange={(e) => setDbForm({ ...dbForm, host: e.target.value })}
                    placeholder="localhost veya IP"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Port <span className="text-slate-400 font-normal text-xs">(varsayılan: {dbHelp.defaultPort})</span>
                  </label>
                  <input
                    type="number"
                    value={dbForm.port}
                    onChange={(e) => setDbForm({ ...dbForm, port: parseInt(e.target.value) || 0 })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                {dbForm.db_type === "sqlite" ? "Veritabanı Dosya Yolu" : "Veritabanı Adı"}
              </label>
              <input
                type="text"
                required
                value={dbForm.database}
                onChange={(e) => setDbForm({ ...dbForm, database: e.target.value })}
                placeholder={dbForm.db_type === "sqlite" ? "C:/data/myapp.db" : "my_database"}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              />
            </div>

            {dbForm.db_type !== "sqlite" && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Kullanıcı Adı</label>
                  <input
                    type="text"
                    value={dbForm.username}
                    onChange={(e) => setDbForm({ ...dbForm, username: e.target.value })}
                    placeholder={dbForm.db_type === "mysql" ? "root" : "postgres"}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Şifre</label>
                  <input
                    type="password"
                    value={dbForm.password}
                    onChange={(e) => setDbForm({ ...dbForm, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
            )}

            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-700/80">
                  Verileriniz sadece kendi sunucunuzda kalır, dışarı gönderilmez.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={connecting}
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white px-6 py-3 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 font-medium text-sm transition-all"
              >
                {connecting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Bağlanıyor...</>
                ) : (
                  <><Database className="w-4 h-4" /> Bağlan ve İndexle</>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowDBForm(false)}
                className="px-5 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors text-sm"
              >
                İptal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sources List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden animate-slide-up" style={{ animationDelay: "50ms" }}>
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800 text-sm">Mevcut Kaynaklar</h3>
        </div>
        {sources.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-slate-300" />
            </div>
            <p className="text-slate-600 font-medium text-sm mb-1">Henüz veri kaynağı eklenmemiş</p>
            <p className="text-xs text-slate-400">Dosya yükleyin veya veritabanı bağlayarak chatbot'unuza bilgi öğretin</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {sources.map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    s.source_type === "file" ? "bg-blue-50" : "bg-emerald-50"
                  }`}>
                    {s.source_type === "file"
                      ? <Upload className="w-5 h-5 text-blue-600" />
                      : <Database className="w-5 h-5 text-emerald-600" />}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{s.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {s.chunks_count} parça • {s.source_type === "file" ? "Dosya" : "Veritabanı"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Kaynağı sil"
                >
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
