const BASE = "/api";

async function request(url: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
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
    return fetch(`${BASE}/upload/`, { method: "POST", body: formData }).then(r => {
      if (!r.ok) throw new Error("Upload failed");
      return r.json();
    });
  },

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
