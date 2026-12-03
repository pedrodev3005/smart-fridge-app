import requests

API_BASE_URL = "https://smart-fridge-api-n4wo.onrender.com"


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