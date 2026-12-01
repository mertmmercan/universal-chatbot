MODEL_TIERS = {
    "lightweight": {
        "name": "Hafif (Düşük GPU / CPU)",
        "models": ["qwen2.5:1.5b", "gemma2:2b", "phi3:mini"],
        "recommended": "qwen2.5:1.5b",
        "min_ram": "4 GB",
        "min_vram": "2 GB (veya sadece CPU)",
        "response_time": "1-3 saniye",
        "quality": "Temel sorulara yeterli, kısa yanıtlar",
        "description": "Düşük donanımlı sistemler veya hızlı yanıt öncelikli senaryolar için. "
                       "Basit soru-cevap, karşılama ve yönlendirme işlemleri için yeterli.",
        "pros": [
            "Çok hızlı yanıt süresi (1-3 sn)",
            "Düşük RAM/VRAM tüketimi",
            "CPU üzerinde bile çalışabilir",
            "Aynı anda birden fazla istek kaldırabilir",
        ],
        "cons": [
            "Karmaşık soruları tam anlayamayabilir",
            "Uzun ve detaylı yanıtlar üretemez",
            "Türkçe dil kalitesi orta seviye",
        ],
    },
    "balanced": {
        "name": "Dengeli (Orta GPU)",
        "models": ["qwen2.5:7b", "llama3.2:latest", "mistral:7b", "gemma2:9b"],
        "recommended": "qwen2.5:7b",
        "min_ram": "8 GB",
        "min_vram": "6 GB",
        "response_time": "5-15 saniye",
        "quality": "İyi kalitede, detaylı yanıtlar",
        "description": "Çoğu kullanım senaryosu için ideal denge. "
                       "Müşteri desteği, ürün bilgilendirme ve genel sorular için önerilir.",
        "pros": [
            "İyi Türkçe dil desteği",
            "Detaylı ve bağlama uygun yanıtlar",
            "RAG verileriyle iyi çalışır",
            "Çoğu sektör için yeterli kalite",
        ],
        "cons": [
            "Orta GPU gerektirir (6GB+ VRAM)",
            "Yanıt süresi 5-15 saniye arası",
            "Çok teknik sorularda yetersiz kalabilir",
        ],
    },
    "performance": {
        "name": "Yüksek Performans (Güçlü GPU)",
        "models": ["qwen2.5:14b", "llama3.1:13b", "mistral-nemo:12b", "gemma2:27b"],
        "recommended": "qwen2.5:14b",
        "min_ram": "16 GB",
        "min_vram": "12 GB",
        "response_time": "10-30 saniye",
        "quality": "Yüksek kalitede, profesyonel yanıtlar",
        "description": "Profesyonel kullanım için. Hukuk, finans, sağlık gibi hassas sektörlerde "
                       "detaylı ve doğru yanıtlar üretir.",
        "pros": [
            "Mükemmel Türkçe dil kalitesi",
            "Karmaşık soruları anlayabilir",
            "Uzun ve tutarlı konuşmalar sürdürür",
            "Teknik ve sektörel terimlere hakimiyet",
        ],
        "cons": [
            "Güçlü GPU gerektirir (12GB+ VRAM)",
            "Yanıt süresi nispeten uzun",
            "Yüksek RAM tüketimi",
        ],
    },
    "maximum": {
        "name": "Maksimum Kalite (Sunucu GPU)",
        "models": ["qwen2.5:32b", "llama3.1:70b", "mixtral:8x7b", "command-r:35b"],
        "recommended": "qwen2.5:32b",
        "min_ram": "32 GB",
        "min_vram": "24 GB+",
        "response_time": "30-60+ saniye",
        "quality": "En yüksek kalite, insan benzeri yanıtlar",
        "description": "Sunucu ortamları ve yüksek kapasiteli GPU'lar için. "
                       "En doğal ve kapsamlı yanıtları üretir.",
        "pros": [
            "İnsan benzeri doğal dil kalitesi",
            "En karmaşık soruları bile anlayabilir",
            "Çok dilli destek (TR/EN/DE/FR)",
            "En yüksek doğruluk oranı",
        ],
        "cons": [
            "Sunucu sınıfı GPU gerektirir (24GB+ VRAM)",
            "Yavaş yanıt süresi",
            "Yüksek elektrik ve donanım maliyeti",
            "Ev kullanımı için uygun değil",
        ],
    },
}

DEFAULT_TIER = "balanced"
DEFAULT_MODEL = MODEL_TIERS[DEFAULT_TIER]["recommended"]


def get_recommended_model(vram_gb: int = 0) -> dict:
    if vram_gb >= 24:
        tier = "maximum"
    elif vram_gb >= 12:
        tier = "performance"
    elif vram_gb >= 6:
        tier = "balanced"
    else:
        tier = "lightweight"
    return {"tier": tier, **MODEL_TIERS[tier]}


def get_all_tiers() -> dict:
    return MODEL_TIERS
