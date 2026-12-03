import os
import requests

API_BASE_URL = os.environ.get(
    "SMART_FRIDGE_API_URL",
    "http://127.0.0.1:8000"
)

def enviar_interacao(interacao):
    if interacao is None:
        print("Nenhum evento para enviar ao backend.")
        return None

    url = f"{API_BASE_URL}/vision/interactions"

    try:
        resposta = requests.post(
            url,
            json=interacao,
            timeout=30,
        )

        resposta.raise_for_status()

        return resposta.json()

    except requests.RequestException as erro:
        print(f"Erro ao comunicar com o backend: {erro}")
        return None