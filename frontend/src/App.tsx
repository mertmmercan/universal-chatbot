import { Routes, Route, Link, useLocation } from "react-router-dom";
import { Bot, Database, MessageSquare, Settings, Upload, Code, Home } from "lucide-react";
import Dashboard from "./pages/Dashboard";
import BotList from "./pages/BotList";
import BotEdit from "./pages/BotEdit";
import BotCreate from "./pages/BotCreate";
import DataSources from "./pages/DataSources";
import ChatPreview from "./pages/ChatPreview";
import EmbedCode from "./pages/EmbedCode";

const navItems = [
  { path: "/", icon: Home, label: "Ana Sayfa" },
  { path: "/bots", icon: Bot, label: "Botlar" },
];

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex">
      <aside className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-indigo-400" />
            Chatbot Panel
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                location.pathname === item.path
                  ? "bg-indigo-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-700 text-xs text-slate-500">
          Universal Chatbot v1.0
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bots" element={<BotList />} />
          <Route path="/bots/create" element={<BotCreate />} />
          <Route path="/bots/:id" element={<BotEdit />} />
          <Route path="/bots/:id/data" element={<DataSources />} />
          <Route path="/bots/:id/preview" element={<ChatPreview />} />
          <Route path="/bots/:id/embed" element={<EmbedCode />} />
        </Routes>
      </main>
    </div>
  );
}
