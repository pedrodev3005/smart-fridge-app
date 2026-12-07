import pytest
from sqlalchemy import select, func

from app.models import VisionInteraction


KNOWN_PRODUCT = {
    "name": "Piracanjuba Integral",
    "brand": "Piracanjuba",
    "category": "Laticínios",
}

UNKNOWN_PRODUCT = {
    "name": "Iogurte Natural",
    "brand": "Nestlé",
    "category": "Laticínios",
}


@pytest.fixture
def product_id(client):
    response = client.post(
        "/products",
        json=KNOWN_PRODUCT,
    )

    assert response.status_code == 201

    return response.json()["id"]


def make_event(
    product=None,
    confidence="high",
    requires_confirmation=False,
    movement_type="entry",
    quantity=1,
):
    return {
        "movement_type": movement_type,
        "product": product,
        "confidence": confidence,
        "quantity": quantity,
        "requires_confirmation": requires_confirmation,
    }


def make_interaction(events, interaction_id="interaction-001"):
    return {
        "interaction_id": interaction_id,
        "timestamp": "2026-12-01T15:00:00Z",
        "events": events,
    }


def send_interaction(client, events, interaction_id="interaction-001"):
    return client.post(
        "/vision/interactions",
        json=make_interaction(events, interaction_id),
    )


def check_pending_without_movement(client, response):
    assert response.status_code == 201

    result = response.json()["results"][0]

    assert result["status"] == "pending"
    assert result["pending"]["status"] == "pending"
    assert result["inventory_item"] is None
    assert result["event"] is None

    assert client.get("/inventory").json() == []
    assert client.get("/events").json() == []

    pendings = client.get(
        "/unknown-products?status=pending"
    ).json()

    assert len(pendings) == 1
    assert pendings[0]["id"] == result["pending"]["id"]

    return result


# CT17 - Processamento automático
def test_ct17_automatic_entry(client, product_id):
    response = send_interaction(
        client,
        [make_event(KNOWN_PRODUCT)],
    )

    assert response.status_code == 201

    result = response.json()["results"][0]

    assert result["status"] == "processed"
    assert result["product_id"] == product_id
    assert result["pending"] is None

    inventory = client.get("/inventory").json()

    assert len(inventory) == 1
    assert inventory[0]["product_id"] == product_id
    assert inventory[0]["quantity"] == 1

    events = client.get("/events").json()

    assert len(events) == 1
    assert events[0]["product_id"] == product_id
    assert events[0]["event_type"] == "entry"
    assert events[0]["quantity"] == 1
    assert events[0]["vision_interaction_id"] is not None

    assert client.get("/unknown-products").json() == []


# CT18 - Produto desconhecido
def test_ct18_unknown_product_pending(client, product_id):
    response = send_interaction(
        client,
        [make_event(UNKNOWN_PRODUCT)],
    )

    result = check_pending_without_movement(
        client, response
    )

    assert result["product_id"] is None
    assert result["pending"]["detected_name"] == "Iogurte Natural"
    assert result["pending"]["detected_brand"] == "Nestlé"


# CT19 - Confirmação obrigatória
def test_ct19_confirmation_required(client, product_id):
    response = send_interaction(
        client,
        [
            make_event(
                KNOWN_PRODUCT,
                requires_confirmation=True,
            )
        ],
    )

    result = check_pending_without_movement(
        client, response
    )

    assert result["product_id"] == product_id


# CT20 - Interação duplicada
def test_ct20_duplicate_interaction(client, product_id, db):
    payload = make_interaction(
        [make_event(KNOWN_PRODUCT)]
    )

    first = client.post(
        "/vision/interactions", json=payload
    )

    assert first.status_code == 201

    inventory_before = client.get("/inventory").json()
    events_before = client.get("/events").json()
    pending_before = client.get("/unknown-products").json()

    second = client.post(
        "/vision/interactions", json=payload
    )

    assert second.status_code == 409

    assert client.get("/inventory").json() == inventory_before
    assert client.get("/events").json() == events_before
    assert client.get("/unknown-products").json() == pending_before

    interaction_count = db.scalar(
        select(func.count()).select_from(VisionInteraction)
    )

    assert interaction_count == 1


# Teste complementar - Confiança insuficiente
@pytest.mark.parametrize(
    "confidence",
    ["medium", "low", "not_informed"],
)
def test_insufficient_confidence(
    client, product_id, confidence
):
    response = send_interaction(
        client,
        [
            make_event(
                KNOWN_PRODUCT,
                confidence=confidence,
            )
        ],
    )

    result = check_pending_without_movement(
        client, response
    )

    assert result["pending"]["confidence"] == confidence


# Teste complementar - Retirada automática
def test_automatic_exit(client, product_id):
    entry = send_interaction(
        client,
        [make_event(KNOWN_PRODUCT, quantity=3)],
        interaction_id="entry-001",
    )

    assert entry.status_code == 201

    response = send_interaction(
        client,
        [
            make_event(
                KNOWN_PRODUCT,
                movement_type="exit",
                quantity=2,
            )
        ],
        interaction_id="exit-001",
    )

    assert response.status_code == 201
    assert response.json()["results"][0]["status"] == "processed"

    inventory = client.get("/inventory").json()

    assert len(inventory) == 1
    assert inventory[0]["quantity"] == 1

    events = client.get("/events").json()

    assert len(events) == 2
    assert events[0]["event_type"] == "exit"
    assert events[0]["quantity"] == 2


# Teste complementar - Retirada sem estoque
def test_automatic_exit_without_inventory(client, product_id):
    response = send_interaction(
        client,
        [
            make_event(
                KNOWN_PRODUCT,
                movement_type="exit",
            )
        ],
    )

    result = check_pending_without_movement(
        client, response
    )

    assert result["pending"]["movement_type"] == "exit"


# Teste complementar - Retirada com estoque insuficiente
def test_automatic_exit_insufficient_inventory(client, product_id):
    entry = send_interaction(
        client,
        [make_event(KNOWN_PRODUCT, quantity=1)],
        interaction_id="entry-001",
    )

    assert entry.status_code == 201

    inventory_before = client.get("/inventory").json()
    events_before = client.get("/events").json()

    response = send_interaction(
        client,
        [
            make_event(
                KNOWN_PRODUCT,
                movement_type="exit",
                quantity=2,
            )
        ],
        interaction_id="exit-001",
    )

    assert response.status_code == 201

    result = response.json()["results"][0]

    assert result["status"] == "pending"
    assert result["pending"]["quantity"] == 2

    assert client.get("/inventory").json() == inventory_before
    assert client.get("/events").json() == events_before


# Teste complementar - Múltiplos eventos
def test_multiple_events_in_interaction(client, product_id):
    response = send_interaction(
        client,
        [
            make_event(KNOWN_PRODUCT, quantity=2),
            make_event(UNKNOWN_PRODUCT),
        ],
    )

    assert response.status_code == 201

    results = response.json()["results"]

    assert len(results) == 2
    assert results[0]["status"] == "processed"
    assert results[1]["status"] == "pending"

    inventory = client.get("/inventory").json()
    events = client.get("/events").json()
    pendings = client.get("/unknown-products").json()

    assert len(inventory) == 1
    assert inventory[0]["quantity"] == 2

    assert len(events) == 1
    assert len(pendings) == 1

    assert (
        events[0]["vision_interaction_id"]
        == pendings[0]["vision_interaction_id"]
    )


# Teste complementar - Ausência de identificação
def test_event_without_product_information(client):
    response = send_interaction(
        client,
        [make_event(product=None)],
    )

    result = check_pending_without_movement(
        client, response
    )

    assert result["pending"]["detected_name"] is None
    assert result["product_id"] is None
