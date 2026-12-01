import httpx
from config import settings


class OllamaService:
    def __init__(self, base_url: str = None, model: str = None):
        self.base_url = base_url or settings.OLLAMA_BASE_URL
        self.model = model or settings.OLLAMA_MODEL

    async def generate(self, prompt: str, system_prompt: str = "", context: str = "") -> str:
        full_prompt = ""
        if context:
            full_prompt += f"Bağlam bilgisi:\n{context}\n\n"
        full_prompt += f"Kullanıcı sorusu: {prompt}"

        payload = {
            "model": self.model,
            "prompt": full_prompt,
            "system": system_prompt or "",
            "stream": False,
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{self.base_url}/api/generate",
                json=payload,
            )
            response.raise_for_status()
            data = response.json()
            return data["response"]

    async def list_models(self) -> list[dict]:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(f"{self.base_url}/api/tags")
            response.raise_for_status()
            data = response.json()
            return [
                {"name": m["name"], "size": m.get("size", 0)}
                for m in data.get("models", [])
            ]

    async def health_check(self) -> bool:
        try:
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(f"{self.base_url}/api/tags")
                return response.status_code == 200
        except Exception:
            return False
