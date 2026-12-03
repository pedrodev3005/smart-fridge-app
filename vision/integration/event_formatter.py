import unicodedata
import uuid
from datetime import datetime, timezone


def normalizar_texto(texto):
    if not isinstance(texto, str):
        return ""

    texto = texto.strip().lower()

    texto = unicodedata.normalize("NFD", texto)

    return "".join(
        caractere
        for caractere in texto
        if unicodedata.category(caractere) != "Mn"
    )


def limpar_campo(valor):
    if not isinstance(valor, str):
        return None

    valor = " ".join(valor.split())

    if normalizar_texto(valor) in {
        "",
        "nao identificado",
        "nao identificada",
        "desconhecido",
        "desconhecida",
        "nao informado",
        "nao informada",
        "nenhum",
        "nenhuma",
    }:
        return None

    return valor


def converter_produto(produto):
    if not isinstance(produto, dict):
        return None

    nome = limpar_campo(produto.get("produto"))
    marca = limpar_campo(produto.get("marca"))
    categoria = limpar_campo(produto.get("categoria"))

    if nome is None:
        return None

    return {
        "name": nome,
        "brand": marca,
        "category": categoria,
    }

def converter_confianca(confianca):
    valor = normalizar_texto(confianca)

    mapa_confianca = {
        "alta": "high",
        "media": "medium",
        "baixa": "low",
        "nao informada": "not_informed",
        "nao informado": "not_informed",
    }

    return mapa_confianca.get(
        valor,
        "not_informed"
    )
def criar_evento(tipo, produto):
    if tipo not in {"entry", "exit"}:
        raise ValueError(
            f"Tipo de movimentação inválido: {tipo}"
        )

    produto_convertido = converter_produto(produto)

    confianca = converter_confianca(
        produto.get("confianca")
        if isinstance(produto, dict)
        else None
    )

    requer_confirmacao = (
        produto_convertido is None
        or produto_convertido["brand"] is None
        or confianca != "high"
    )

    return {
        "movement_type": tipo,
        "product": produto_convertido,
        "confidence": confianca,
        "quantity": 1,
        "requires_confirmation": requer_confirmacao,
    }

def converter_eventos(eventos_finais):
    eventos_api = []

    for evento in eventos_finais:
        tipo = evento["tipo"]

        if tipo == "Entrada":
            eventos_api.append(
                criar_evento(
                    "entry",
                    evento["produto"]
                )
            )

        elif tipo == "Retirada":
            eventos_api.append(
                criar_evento(
                    "exit",
                    evento["produto"]
                )
            )

        elif tipo == "Substituição":
            eventos_api.append(
                criar_evento(
                    "exit",
                    evento["antes"]
                )
            )

            eventos_api.append(
                criar_evento(
                    "entry",
                    evento["depois"]
                )
            )

        elif tipo == "Movimento":
            continue

        else:
            raise ValueError(
                f"Tipo de evento desconhecido: {tipo}"
            )

    return eventos_api

def montar_interacao(eventos_finais):
    eventos_api = converter_eventos(eventos_finais)

    if not eventos_api:
        return None

    return {
        "interaction_id": str(uuid.uuid4()),
        "timestamp": datetime.now(
            timezone.utc
        ).isoformat(),
        "events": eventos_api,
    }
