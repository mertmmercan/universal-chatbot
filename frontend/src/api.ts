const BASE = "/api";
const TOKEN_KEY = "admin_token";

export const auth = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new Event("auth-change"));
  },
};

function authHeaders(): Record<string, string> {
  const token = auth.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(url: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${url}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...authHeaders() },
  });
  if (res.status === 401) {
    auth.logout();
    throw new Error("Oturum geçersiz, tekrar giriş yapın");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Bir hata oluştu" }));
    throw new Error(err.detail || "Bir hata oluştu");
  }
  return res.json();
}

export const api = {
  // Bots
  listBots: () => request("/admin/bots"),
  getBot: (id: string) => request(`/admin/bots/${id}`),
  createBot: (data: any) => request("/admin/bots", { method: "POST", body: JSON.stringify(data) }),
  updateBot: (id: string, data: any) => request(`/admin/bots/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteBot: (id: string) => request(`/admin/bots/${id}`, { method: "DELETE" }),

  // Sectors
  listSectors: () => request("/admin/sectors"),

  // Sources
  listSources: (botId: string) => request(`/admin/bots/${botId}/sources`),
  deleteSource: (botId: string, sourceId: string) => request(`/admin/bots/${botId}/sources/${sourceId}`, { method: "DELETE" }),

  // File Upload
  uploadFile: (botId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bot_id", botId);
    return fetch(`${BASE}/upload/`, { method: "POST", body: formData, headers: authHeaders() }).then(async (r) => {
      if (r.status === 401) auth.logout();
      if (!r.ok) {
        const err = await r.json().catch(() => ({}));
        throw new Error(err.detail || "Dosya yüklenemedi");
      }
      return r.json();
    });
  },

  verifyToken: (token: string) =>
    fetch(`${BASE}/admin/ollama/health`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.ok),

  // DB Connect
  connectDB: (botId: string, data: any) => request(`/admin/bots/${botId}/db-connect`, { method: "POST", body: JSON.stringify(data) }),

  // Ollama
  ollamaHealth: () => request("/admin/ollama/health"),
  ollamaModels: () => request("/admin/ollama/models"),

  // Widget
  getWidgetCode: (botId: string) => request(`/admin/bots/${botId}/widget-code`),

  // Translate
  translate: (texts: Record<string, string>, targetLanguage: string) =>
    request("/admin/translate", { method: "POST", body: JSON.stringify({ texts, target_language: targetLanguage }) }),

  // Chat (for preview)
  sendMessage: (botId: string, message: string, sessionId?: string) =>
    request("/chat/", { method: "POST", body: JSON.stringify({ bot_id: botId, message, session_id: sessionId }) }),
};
