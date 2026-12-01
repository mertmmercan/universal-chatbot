# Universal Chatbot Platform

Sektör-bağımsız, self-hosted, herhangi bir web sitesine tek satır kod ile entegre edilebilen chatbot platformu.

Tamamen local çalışır — **Ollama** ile kendi sunucunuzda yapay zeka modeli çalıştırır, verileriniz dışarı çıkmaz, API maliyeti yoktur.

---

## Özellikler

- **10 Sektör Şablonu**: E-Ticaret, Sağlık, Eğitim, Restoran, Emlak, Finans, Seyahat, Teknik Destek, Hukuk + Özel
- **Local AI (Ollama)**: Tamamen yerelde çalışan LLM — API key gerekmez
- **RAG Pipeline**: Dosya yükleme (PDF/CSV/TXT/DOCX/JSON) ve veritabanı bağlantısı ile chatbot'a bilgi öğretme
- **Veritabanı Bağlantısı**: MySQL, PostgreSQL, SQLite direkt bağlantı desteği
- **Embed Widget**: Tek satır `<script>` ile herhangi bir web sitesine entegrasyon
- **Admin Paneli**: Botları yönetin, veri kaynakları ekleyin, chat önizleme, embed kodu alma
- **Çoklu Bot Desteği**: Tek sunucuda birden fazla bot oluşturup farklı sitelere entegre edebilirsiniz

---

## Ekran Görüntüleri

### Admin Panel — Dashboard
Admin panelin ana sayfası. Toplam bot sayısı, Ollama durumu ve aktif sektörler görünür.

![Dashboard](docs/screenshots/dashboard.png)

### Bot Oluşturma
Sektör seçimi, renk ve dil ayarları ile yeni bot oluşturma ekranı.

![Bot Oluşturma](docs/screenshots/bot-create.png)

### Veri Kaynakları
Dosya yükleme ve veritabanı bağlantı ekranı. Her veritabanı türü için adım adım bağlantı rehberi içerir.

![Veri Kaynakları](docs/screenshots/data-sources.png)

### Chat Önizleme
Bot'u yayınlamadan önce admin panelinde test edin.

![Chat Önizleme](docs/screenshots/chat-preview.png)

### Embed Kodu
Tek satır kopyala-yapıştır ile herhangi bir siteye entegrasyon.

![Embed Kodu](docs/screenshots/embed-code.png)

### Demo Site — Widget Entegrasyonu
Chatbot widget'ının bir web sitesinde nasıl göründüğü.

![Demo Site](docs/screenshots/demo-site.png)

---

## Model Seçim Rehberi

Ollama üzerinde çalışan modeller donanımınıza göre performans ve kalite açısından farklılık gösterir. Aşağıdaki tablo, donanımınıza uygun modeli seçmenize yardımcı olacaktır.

### Varsayılan Model: `qwen2.5:7b` (Dengeli Tier)

| Tier | Model | Min VRAM | Min RAM | Yanıt Süresi | Kalite |
|------|-------|----------|---------|---------------|--------|
| **Hafif** | `qwen2.5:1.5b` | 2 GB (veya CPU) | 4 GB | 1-3 sn | Temel |
| **Dengeli** ⭐ | `qwen2.5:7b` | 6 GB | 8 GB | 5-15 sn | İyi |
| **Yüksek** | `qwen2.5:14b` | 12 GB | 16 GB | 10-30 sn | Çok İyi |
| **Maksimum** | `qwen2.5:32b` | 24 GB+ | 32 GB | 30-60+ sn | Mükemmel |

### Tier Detayları

#### Hafif (Düşük GPU / Sadece CPU)
**Önerilen model:** `qwen2.5:1.5b` | Alternatifler: `gemma2:2b`, `phi3:mini`

| Avantajlar | Dezavantajlar |
|------------|---------------|
| Çok hızlı yanıt (1-3 sn) | Karmaşık soruları tam anlayamayabilir |
| Düşük RAM/VRAM tüketimi | Uzun ve detaylı yanıtlar üretemez |
| CPU üzerinde bile çalışır | Türkçe dil kalitesi orta seviye |
| Birden fazla eşzamanlı istek kaldırır | |

**En uygun senaryo:** Basit soru-cevap, karşılama, yönlendirme. Düşük bütçeli sunucular.

#### Dengeli (Orta Seviye GPU) — Varsayılan
**Önerilen model:** `qwen2.5:7b` | Alternatifler: `llama3.2`, `mistral:7b`, `gemma2:9b`

| Avantajlar | Dezavantajlar |
|------------|---------------|
| İyi Türkçe dil desteği | 6GB+ VRAM gerektirir |
| Detaylı ve bağlama uygun yanıtlar | Yanıt süresi 5-15 saniye |
| RAG verileriyle iyi çalışır | Çok teknik sorularda sınırlı |
| Çoğu sektör için yeterli | |

**En uygun senaryo:** Müşteri desteği, ürün bilgilendirme, genel sorular. Çoğu kullanım için ideal.

#### Yüksek Performans (Güçlü GPU)
**Önerilen model:** `qwen2.5:14b` | Alternatifler: `llama3.1:13b`, `mistral-nemo:12b`

| Avantajlar | Dezavantajlar |
|------------|---------------|
| Mükemmel Türkçe kalitesi | 12GB+ VRAM gerektirir |
| Karmaşık soruları anlayabilir | Yanıt süresi nispeten uzun |
| Uzun ve tutarlı konuşmalar | Yüksek RAM tüketimi |
| Teknik terimlere hakimiyet | |

**En uygun senaryo:** Hukuk, finans, sağlık gibi hassas sektörler. Profesyonel kullanım.

#### Maksimum Kalite (Sunucu Sınıfı GPU)
**Önerilen model:** `qwen2.5:32b` | Alternatifler: `llama3.1:70b`, `mixtral:8x7b`

| Avantajlar | Dezavantajlar |
|------------|---------------|
| İnsan benzeri doğal dil kalitesi | 24GB+ VRAM gerektirir (sunucu GPU) |
| En karmaşık soruları anlayabilir | Yavaş yanıt süresi |
| Çok dilli destek | Yüksek donanım maliyeti |
| En yüksek doğruluk | Ev kullanımı için uygun değil |

**En uygun senaryo:** Kurumsal kullanım, yüksek hacimli müşteri hizmeti, çok dilli destek.

### Model Nasıl Değiştirilir?

```bash
# Yeni model indirin
ollama pull qwen2.5:14b

# .env dosyasında varsayılanı değiştirin
OLLAMA_MODEL=qwen2.5:14b

# Veya admin panelinden bot bazında model seçin
```

---

## Hızlı Başlangıç

### Gereksinimler

- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.ai) yüklü ve çalışıyor olmalı

### 1. Ollama Kurulumu

```bash
# Ollama'yı yükleyin: https://ollama.ai
# Varsayılan modeli indirin:
ollama pull qwen2.5:7b

# (Opsiyonel) Düşük donanım için hafif model:
# ollama pull qwen2.5:1.5b

# (Opsiyonel) Yüksek donanım için güçlü model:
# ollama pull qwen2.5:14b
```

### 2. Backend

```bash
cd backend

# Sanal ortam oluşturun (önerilir)
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

pip install -r requirements.txt

# .env dosyası oluşturun
cp .env.example .env
# .env içinde ADMIN_TOKEN ve model ayarlarını düzenleyin

uvicorn main:app --reload --port 8000
```

> `ADMIN_TOKEN` boş bırakılırsa ilk açılışta rastgele bir anahtar üretilir, `backend/database/admin_token.txt` dosyasına yazılır ve konsola basılır. Admin paneline bu anahtarla giriş yapılır.

### 3. Frontend (Geliştirme)

```bash
cd frontend
npm install
npm run dev
```

Admin panel: `http://localhost:3000`

### 4. Docker ile (Önerilen)

```bash
# Admin anahtarını proje kökündeki .env dosyasına yazın
echo "ADMIN_TOKEN=$(python -c 'import secrets; print(secrets.token_urlsafe(32))')" > .env

docker-compose up -d

# İlk çalıştırmada model indirin:
docker exec -it chatbot-ollama-1 ollama pull qwen2.5:7b
```

---

## Kullanım

### 1. Bot Oluşturma
- Admin panelinde **"Yeni Bot"** butonuna tıklayın
- Sektör seçin — otomatik olarak o sektöre uygun sistem prompt'u ve karşılama mesajı yüklenir
- Bot adı, renk ve dil belirleyin

### 2. Veri Ekleme
Chatbot'un doğru yanıt verebilmesi için işletmenizin bilgilerini öğretmeniz gerekir:

**Dosya Yükleme:**
- PDF, CSV, TXT, DOCX veya JSON formatında dosyalarınızı yükleyin
- Ürün katalogları, SSS dokümanları, fiyat listeleri vb.

**Veritabanı Bağlantısı:**
- MySQL, PostgreSQL veya SQLite veritabanınızı doğrudan bağlayın
- Admin panelinde adım adım bağlantı rehberi mevcuttur
- Tablolarınızdaki veriler otomatik olarak indexlenir

### 3. Web Sitesine Ekleme
Bot'un **"Embed"** sekmesinden kodu kopyalayın ve sitenizin `</body>` etiketinden önce yapıştırın:

```html
<script src="https://YOUR-SERVER/widget/chatbot.js" data-bot-id="BOT-ID"></script>
```

**Opsiyonel parametreler:**
```html
<script
  src="https://YOUR-SERVER/widget/chatbot.js"
  data-bot-id="BOT-ID"
  data-position="bottom-left"
></script>
```

---

## API Endpoints

`/api/admin/*`, `/api/upload/` ve `/api/chat/history/*` için `Authorization: Bearer <ADMIN_TOKEN>` başlığı gerekir. Widget'ın kullandığı `/api/chat/`, `/widget/*` ve `/api/health` herkese açıktır.

| Endpoint | Metod | Açıklama |
|----------|-------|----------|
| `/api/health` | GET | Sunucu durumu |
| `/api/admin/bots` | GET/POST | Bot listele / oluştur |
| `/api/admin/bots/{id}` | GET/PUT/DELETE | Bot detay / güncelle / sil |
| `/api/admin/sectors` | GET | Sektör şablonlarını listele |
| `/api/admin/models/tiers` | GET | Model tier bilgileri |
| `/api/admin/models/recommend?vram_gb=X` | GET | Donanıma uygun model önerisi |
| `/api/upload/` | POST | Dosya yükle (multipart/form-data) |
| `/api/admin/bots/{id}/db-connect` | POST | Veritabanı bağla |
| `/api/admin/bots/{id}/sources` | GET | Veri kaynaklarını listele |
| `/api/chat/` | POST | Mesaj gönder |
| `/api/admin/ollama/models` | GET | Mevcut Ollama modellerini listele |
| `/api/admin/translate` | POST | Metinleri otomatik çevir |
| `/api/admin/ollama/health` | GET | Ollama durumu |
| `/widget/chatbot.js` | GET | Embed widget script |
| `/widget/config/{bot_id}` | GET | Widget konfigürasyonu |

---

## Proje Yapısı

```
├── backend/
│   ├── main.py                   # FastAPI uygulaması
│   ├── auth.py                   # Admin token doğrulama
│   ├── config.py                 # Konfigürasyon (.env desteği)
│   ├── requirements.txt          # Python bağımlılıkları
│   ├── .env.example              # Ortam değişkenleri şablonu
│   ├── routers/
│   │   ├── admin.py              # Admin & model tier API
│   │   ├── chat.py               # Chat API (RAG + Ollama)
│   │   ├── upload.py             # Dosya yükleme API
│   │   └── widget.py             # Widget sunucu
│   ├── services/
│   │   ├── ollama_service.py     # Ollama LLM entegrasyonu
│   │   ├── rag_service.py        # RAG pipeline (SQLite FTS5)
│   │   ├── db_connector.py       # MySQL/PostgreSQL/SQLite bağlayıcı
│   │   ├── file_processor.py     # PDF/CSV/TXT/DOCX/JSON işleyici
│   │   ├── sector_templates.py   # 10 sektör şablonu
│   │   └── model_config.py       # GPU/RAM bazlı model önerileri
│   ├── widget/
│   │   └── chatbot-widget.js     # Embeddable chat widget
│   ├── models/
│   │   └── schemas.py            # Pydantic şemaları
│   └── database/
│       └── db.py                 # SQLAlchemy modelleri (SQLite)
├── frontend/                     # React + TailwindCSS admin paneli
│   ├── src/
│   │   ├── App.tsx               # Ana uygulama & routing
│   │   ├── api.ts                # Backend API istemcisi
│   │   └── pages/
│   │       ├── Login.tsx         # Admin girişi
│   │       ├── Dashboard.tsx     # Ana sayfa
│   │       ├── BotList.tsx       # Bot listesi
│   │       ├── BotCreate.tsx     # Bot oluşturma
│   │       ├── BotEdit.tsx       # Bot düzenleme
│   │       ├── DataSources.tsx   # Veri kaynakları yönetimi
│   │       ├── ChatPreview.tsx   # Chat önizleme
│   │       └── EmbedCode.tsx     # Embed kodu
│   └── package.json
├── test-site/
│   └── index.html                # Demo web sitesi (widget test)
├── docs/
│   └── screenshots/              # Ekran görüntüleri
├── docker-compose.yml            # Docker Compose (Ollama + Backend)
├── Dockerfile                    # Multi-stage build
└── .gitignore
```

---

## Ortam Değişkenleri

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `ADMIN_TOKEN` | otomatik üretilir | Admin paneli ve admin API erişim anahtarı |
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama sunucu adresi |
| `OLLAMA_MODEL` | `qwen2.5:7b` | Varsayılan LLM modeli |
| `DATABASE_URL` | `sqlite+aiosqlite:///...` | Uygulama veritabanı |
| `CORS_ORIGINS` | `["*"]` | İzin verilen originler |

---

## Sık Sorulan Sorular

**Ollama'yı GPU olmadan kullanabilir miyim?**
Evet. `qwen2.5:1.5b` modeli CPU üzerinde de çalışır ancak yanıt süresi uzar (5-10 sn). GPU olan sistemlerde 1-3 saniyede yanıt alırsınız.

**Birden fazla bot oluşturabilir miyim?**
Evet. Her bot farklı sektör, renk, dil ve model ile yapılandırılabilir. Her biri kendi veri kaynağına sahiptir.

**Verilerim güvende mi?**
Tüm veriler kendi sunucunuzda kalır. Ollama local çalışır, hiçbir veri dış servislere gönderilmez. Admin paneli ve yönetim API'si `ADMIN_TOKEN` ile korunur; bot veya veri kaynağı silindiğinde yüklenen dosyalar ve sohbet geçmişi de silinir.

**Sunucuyu internete açarken nelere dikkat etmeliyim?**
- Güçlü bir `ADMIN_TOKEN` kullanın ve HTTPS arkasında (ör. Nginx, Caddy) yayınlayın — token düz HTTP'de açık metin gider.
- Ollama portunu (11434) dışarı açmayın.
- `/api/chat/` herkese açıktır; yoğun trafik bekliyorsanız reverse proxy'de rate limit tanımlayın.

**Hangi dosya formatlarını yükleyebilirim?**
PDF, CSV, TXT, DOCX ve JSON formatları desteklenir.

**Widget'ı özelleştirebilir miyim?**
Admin panelinden bot'un rengini, karşılama mesajını, dilini ve widget pozisyonunu (sağ alt / sol alt) değiştirebilirsiniz.

---

## Lisans

[MIT](LICENSE)
