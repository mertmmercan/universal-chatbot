import { useEffect, useState } from "react";
import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Bot, ChevronLeft, ChevronRight, LayoutDashboard, PlusCircle, Sparkles, LogOut
} from "lucide-react";
import { auth } from "./api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BotList from "./pages/BotList";
import BotEdit from "./pages/BotEdit";
import BotCreate from "./pages/BotCreate";
import DataSources from "./pages/DataSources";
import ChatPreview from "./pages/ChatPreview";
import EmbedCode from "./pages/EmbedCode";

const navItems = [
  { path: "/", icon: LayoutDashboard, label: "Dashboard" },
  { path: "/bots", icon: Bot, label: "Botlar" },
];

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [loggedIn, setLoggedIn] = useState(() => !!auth.getToken());

  useEffect(() => {
    const sync = () => setLoggedIn(!!auth.getToken());
    window.addEventListener("auth-change", sync);
    return () => window.removeEventListener("auth-change", sync);
  }, []);

  if (!loggedIn) return <Login onLogin={() => setLoggedIn(true)} />;

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex bg-slate-100">
      <aside
        className={`${collapsed ? "w-[72px]" : "w-64"} bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white flex flex-col transition-all duration-300 ease-in-out relative`}
      >
        <div className={`p-4 ${collapsed ? "px-3" : "px-5"} border-b border-white/10`}>
          <div className="flex items-center gap-2.5 h-12">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/25">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="animate-fade-in">
                <h1 className="text-[15px] font-bold tracking-tight">Chatbot Panel</h1>
                <p className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">Universal Platform</p>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${
                isActive(item.path)
                  ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg shadow-indigo-600/30"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${isActive(item.path) ? "" : "group-hover:scale-110"} transition-transform`} />
              {!collapsed && <span className="text-sm font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        {!collapsed && (
          <div className="p-4 mx-3 mb-3 rounded-xl bg-gradient-to-r from-indigo-600/20 to-purple-600/20 border border-indigo-500/20 animate-fade-in">
            <p className="text-xs text-indigo-300 font-medium mb-2">Hemen Başlayın</p>
            <button
              onClick={() => navigate("/bots/create")}
              className="flex items-center gap-2 w-full text-xs text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-2 rounded-lg transition-colors font-medium"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Yeni Bot Oluştur
            </button>
          </div>
        )}

        <div className="p-3 border-t border-white/10 space-y-1">
          <button
            onClick={auth.logout}
            title={collapsed ? "Çıkış Yap" : undefined}
            className="w-full flex items-center justify-center gap-2 py-2 text-slate-500 hover:text-red-300 rounded-lg hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span className="text-xs">Çıkış Yap</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center justify-center gap-2 py-2 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-white/5 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : (
              <>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-xs">Daralt</span>
              </>
            )}
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-[1400px] mx-auto p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/bots" element={<BotList />} />
            <Route path="/bots/create" element={<BotCreate />} />
            <Route path="/bots/:id" element={<BotEdit />} />
            <Route path="/bots/:id/data" element={<DataSources />} />
            <Route path="/bots/:id/chat" element={<ChatPreview />} />
            <Route path="/bots/:id/preview" element={<ChatPreview />} />
            <Route path="/bots/:id/embed" element={<EmbedCode />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
