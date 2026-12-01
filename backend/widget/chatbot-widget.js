(function () {
  "use strict";

  const script = document.currentScript;
  const BOT_ID = script.getAttribute("data-bot-id");
  const SERVER_URL = script.src.replace("/widget/chatbot.js", "");
  const POSITION = script.getAttribute("data-position") || "bottom-right";

  if (!BOT_ID) {
    console.error("Chatbot Widget: data-bot-id attribute is required");
    return;
  }

  let config = null;
  let sessionId = localStorage.getItem(`chatbot_session_${BOT_ID}`) || null;
  let isOpen = false;
  let isLoading = false;

  const styles = document.createElement("style");
  styles.textContent = `
    #chatbot-widget-container * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    #chatbot-widget-btn {
      position: fixed; ${POSITION.includes("right") ? "right: 20px" : "left: 20px"}; bottom: 20px;
      width: 60px; height: 60px; border-radius: 50%; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 4px 16px rgba(0,0,0,0.2); z-index: 999998; transition: transform 0.2s;
    }
    #chatbot-widget-btn:hover { transform: scale(1.1); }
    #chatbot-widget-btn svg { width: 28px; height: 28px; fill: white; }
    #chatbot-widget-panel {
      position: fixed; ${POSITION.includes("right") ? "right: 20px" : "left: 20px"}; bottom: 90px;
      width: 380px; height: 520px; border-radius: 16px; overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.15); z-index: 999999;
      display: none; flex-direction: column; background: #fff;
      animation: chatbot-slide-up 0.3s ease;
    }
    @keyframes chatbot-slide-up { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
    #chatbot-widget-header {
      padding: 16px 20px; color: white; display: flex; align-items: center; justify-content: space-between;
    }
    #chatbot-widget-header-left { display: flex; align-items: center; gap: 10px; }
    #chatbot-widget-avatar {
      width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 16px;
    }
    #chatbot-widget-header-info h3 { font-size: 16px; font-weight: 600; }
    #chatbot-widget-header-info span { font-size: 11px; opacity: 0.8; }
    #chatbot-widget-close { background: none; border: none; color: white; font-size: 22px; cursor: pointer; padding: 0 4px; }
    #chatbot-widget-messages {
      flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px;
    }
    .chatbot-msg-wrapper { display: flex; flex-direction: column; gap: 2px; }
    .chatbot-msg-wrapper.user { align-items: flex-end; }
    .chatbot-msg-wrapper.bot { align-items: flex-start; }
    .chatbot-msg-name { font-size: 11px; font-weight: 600; padding: 0 6px; }
    .chatbot-msg-name.bot-name { color: #6b7280; }
    .chatbot-msg-name.user-name { color: #9ca3af; }
    .chatbot-msg { max-width: 85%; padding: 10px 14px; border-radius: 12px; font-size: 14px; line-height: 1.6; word-wrap: break-word; }
    .chatbot-msg-user { color: white; border-bottom-right-radius: 4px; }
    .chatbot-msg-bot { background: #f1f3f5; color: #333; border-bottom-left-radius: 4px; }
    .chatbot-typing-wrapper { display: flex; flex-direction: column; gap: 2px; align-items: flex-start; }
    .chatbot-typing { background: #f1f3f5; border-radius: 12px; padding: 12px 18px; }
    .chatbot-typing span { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #999; margin: 0 2px; animation: chatbot-bounce 1.4s infinite both; }
    .chatbot-typing span:nth-child(2) { animation-delay: 0.16s; }
    .chatbot-typing span:nth-child(3) { animation-delay: 0.32s; }
    @keyframes chatbot-bounce { 0%,80%,100%{transform:scale(0)} 40%{transform:scale(1)} }
    #chatbot-widget-input-area {
      padding: 12px 16px; border-top: 1px solid #e9ecef; display: flex; gap: 8px; background: #fff;
    }
    #chatbot-widget-input {
      flex: 1; border: 1px solid #dee2e6; border-radius: 24px; padding: 10px 16px; font-size: 14px;
      outline: none; transition: border-color 0.2s;
    }
    #chatbot-widget-input:focus { border-color: var(--chatbot-primary); }
    #chatbot-widget-send {
      width: 40px; height: 40px; border-radius: 50%; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center; transition: opacity 0.2s;
    }
    #chatbot-widget-send:disabled { opacity: 0.5; cursor: not-allowed; }
    #chatbot-widget-send svg { width: 18px; height: 18px; fill: white; }
    .chatbot-powered { text-align: center; padding: 6px; font-size: 11px; color: #aaa; background: #fafafa; }
    @media (max-width: 440px) {
      #chatbot-widget-panel { width: calc(100vw - 20px); ${POSITION.includes("right") ? "right: 10px" : "left: 10px"}; height: 70vh; bottom: 80px; }
    }
  `;
  document.head.appendChild(styles);

  const container = document.createElement("div");
  container.id = "chatbot-widget-container";
  container.innerHTML = `
    <button id="chatbot-widget-btn" aria-label="Chat">
      <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/></svg>
    </button>
    <div id="chatbot-widget-panel">
      <div id="chatbot-widget-header">
        <div id="chatbot-widget-header-left">
          <div id="chatbot-widget-avatar">?</div>
          <div id="chatbot-widget-header-info">
            <h3 id="chatbot-widget-title">Chat</h3>
            <span>Çevrimiçi</span>
          </div>
        </div>
        <button id="chatbot-widget-close">&times;</button>
      </div>
      <div id="chatbot-widget-messages"></div>
      <div id="chatbot-widget-input-area">
        <input id="chatbot-widget-input" type="text" placeholder="Mesajınızı yazın..." autocomplete="off" />
        <button id="chatbot-widget-send" aria-label="Gönder">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
      <div class="chatbot-powered">Powered by Universal Chatbot</div>
    </div>
  `;
  document.body.appendChild(container);

  const btn = document.getElementById("chatbot-widget-btn");
  const panel = document.getElementById("chatbot-widget-panel");
  const closeBtn = document.getElementById("chatbot-widget-close");
  const messages = document.getElementById("chatbot-widget-messages");
  const input = document.getElementById("chatbot-widget-input");
  const sendBtn = document.getElementById("chatbot-widget-send");

  let botName = "Asistan";

  function applyColor(color) {
    document.documentElement.style.setProperty("--chatbot-primary", color);
    btn.style.background = color;
    document.getElementById("chatbot-widget-header").style.background = color;
    sendBtn.style.background = color;
  }

  function addMessage(text, isUser) {
    const wrapper = document.createElement("div");
    wrapper.className = `chatbot-msg-wrapper ${isUser ? "user" : "bot"}`;

    const nameEl = document.createElement("div");
    nameEl.className = `chatbot-msg-name ${isUser ? "user-name" : "bot-name"}`;
    nameEl.textContent = isUser ? "Siz" : botName;

    const msgEl = document.createElement("div");
    msgEl.className = `chatbot-msg ${isUser ? "chatbot-msg-user" : "chatbot-msg-bot"}`;
    if (isUser) msgEl.style.background = config?.primary_color || "#6366f1";
    msgEl.textContent = text;

    wrapper.appendChild(nameEl);
    wrapper.appendChild(msgEl);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  function showTyping() {
    const wrapper = document.createElement("div");
    wrapper.className = "chatbot-typing-wrapper";
    wrapper.id = "chatbot-typing-wrapper";

    const nameEl = document.createElement("div");
    nameEl.className = "chatbot-msg-name bot-name";
    nameEl.textContent = botName;

    const typingEl = document.createElement("div");
    typingEl.className = "chatbot-typing";
    typingEl.innerHTML = "<span></span><span></span><span></span>";

    wrapper.appendChild(nameEl);
    wrapper.appendChild(typingEl);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;
  }

  function removeTyping() {
    const el = document.getElementById("chatbot-typing-wrapper");
    if (el) el.remove();
  }

  async function loadConfig() {
    try {
      const res = await fetch(`${SERVER_URL}/widget/config/${BOT_ID}`);
      if (!res.ok) throw new Error("Config load failed");
      config = await res.json();
      botName = config.bot_name || "Asistan";
      applyColor(config.primary_color);
      document.getElementById("chatbot-widget-title").textContent = botName;
      document.getElementById("chatbot-widget-avatar").textContent = botName.charAt(0).toUpperCase();
      addMessage(config.welcome_message, false);
    } catch (e) {
      console.error("Chatbot Widget: Failed to load config", e);
      applyColor("#6366f1");
      addMessage("Merhaba! Size nasıl yardımcı olabilirim?", false);
    }
  }

  async function sendMessage(text) {
    if (!text.trim() || isLoading) return;
    addMessage(text, true);
    input.value = "";
    isLoading = true;
    sendBtn.disabled = true;
    showTyping();

    try {
      const res = await fetch(`${SERVER_URL}/api/chat/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, bot_id: BOT_ID, session_id: sessionId }),
      });
      const data = await res.json();
      removeTyping();
      if (res.ok) {
        sessionId = data.session_id;
        localStorage.setItem(`chatbot_session_${BOT_ID}`, sessionId);
        addMessage(data.response, false);
      } else {
        addMessage("Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.", false);
      }
    } catch (e) {
      removeTyping();
      addMessage("Bağlantı hatası. Sunucu çalıştığından emin olun.", false);
    } finally {
      isLoading = false;
      sendBtn.disabled = false;
    }
  }

  btn.addEventListener("click", function () {
    isOpen = !isOpen;
    panel.style.display = isOpen ? "flex" : "none";
    if (isOpen && !config) loadConfig();
    if (isOpen) input.focus();
  });

  closeBtn.addEventListener("click", function () {
    isOpen = false;
    panel.style.display = "none";
  });

  sendBtn.addEventListener("click", function () {
    sendMessage(input.value);
  });

  input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") sendMessage(input.value);
  });
})();
