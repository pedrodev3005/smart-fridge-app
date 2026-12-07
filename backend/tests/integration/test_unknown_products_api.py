import pytest


@pytest.fixture
def product_id(client):
    response = client.post(
        "/products",
        json={
            "name": "Piracanjuba Integral",
            "brand": "Piracanjuba",
            "category": "Laticínios",
        },
    )

    assert response.status_code == 201

    return response.json()["id"]


def create_pending(client, quantity=2, movement_type="entry"):
    response = client.post(
        "/unknown-products",
        json={
            "image_path": "vision/captures/unknown_001.jpg",
            "movement_type": movement_type,
            "quantity": quantity,
        },
    )

    assert response.status_code == 201

    return response.json()


def resolve_pending(client, pending_id, product_id, quantity=2):
    return client.post(
        f"/unknown-products/{pending_id}/resolve",
        json={
            "resolved_product_id": product_id,
            "resolved_quantity": quantity,
        },
    )


def dismiss_pending(client, pending_id):
    return client.post(
        f"/unknown-products/{pending_id}/dismiss"
    )


def check_empty_inventory_and_history(client):
    inventory = client.get("/inventory")
    events = client.get("/events")

    assert inventory.status_code == 200
    assert events.status_code == 200
    assert inventory.json() == []
    assert events.json() == []


# CT12 - Criação de pendência
def test_ct12_create_pending(client):
    pending = create_pending(client)

    assert pending["id"] > 0
    assert pending["status"] == "pending"
    assert pending["quantity"] == 2
    assert pending["movement_type"] == "entry"
    assert pending["reviewed_at"] is None
    assert pending["resolved_product_id"] is None

    check_empty_inventory_and_history(client)


# CT13 - Consulta de pendências
def test_ct13_list_pending_products(client):
    first = create_pending(client)
    second = create_pending(client)

    response = client.get("/unknown-products?status=pending")

    assert response.status_code == 200

    assert {item["id"] for item in response.json()} == {
        first["id"],
        second["id"],
    }


# CT14 - Resolução de pendência
def test_ct14_resolve_pending(client, product_id):
    pending = create_pending(client)

    response = resolve_pending(
        client, pending["id"], product_id
    )

    assert response.status_code == 200

    reviewed = client.get(
        f"/unknown-products/{pending['id']}"
    ).json()

    assert reviewed["status"] == "resolved"
    assert reviewed["resolved_product_id"] == product_id
    assert reviewed["reviewed_at"] is not None

    inventory = client.get("/inventory").json()

    assert len(inventory) == 1
    assert inventory[0]["product_id"] == product_id
    assert inventory[0]["quantity"] == 2

    events = client.get("/events").json()

    assert len(events) == 1
    assert events[0]["product_id"] == product_id
    assert events[0]["event_type"] == "entry"
    assert events[0]["quantity"] == 2


# CT15 - Descarte de pendência
def test_ct15_dismiss_pending(client):
    pending = create_pending(client)

    response = dismiss_pending(client, pending["id"])

    assert response.status_code == 200

    reviewed = client.get(
        f"/unknown-products/{pending['id']}"
    ).json()

    assert reviewed["status"] == "dismissed"
    assert reviewed["reviewed_at"] is not None
    assert reviewed["resolved_product_id"] is None

    check_empty_inventory_and_history(client)


# CT16 - Tentativas de reprocessamento
@pytest.mark.parametrize(
    "initial_action, second_action",
    [
        ("resolve", "resolve"),
        ("resolve", "dismiss"),
        ("dismiss", "resolve"),
        ("dismiss", "dismiss"),
    ],
)
def test_ct16_reprocess_reviewed_pending(
    client, product_id, initial_action, second_action
):
    pending = create_pending(client)
    pending_id = pending["id"]

    def perform_action(action):
        if action == "resolve":
            return resolve_pending(
                client, pending_id, product_id
            )

        return dismiss_pending(client, pending_id)

    assert perform_action(initial_action).status_code == 200

    pending_before = client.get(
        f"/unknown-products/{pending_id}"
    ).json()

    inventory_before = client.get("/inventory").json()
    events_before = client.get("/events").json()

    response = perform_action(second_action)

    assert response.status_code == 409

    assert client.get(
        f"/unknown-products/{pending_id}"
    ).json() == pending_before

    assert client.get("/inventory").json() == inventory_before
    assert client.get("/events").json() == events_before


# Teste complementar - Ajuste da quantidade detectada
def test_resolve_with_adjusted_quantity(client, product_id):
    pending = create_pending(client, quantity=1)

    response = resolve_pending(
        client, pending["id"], product_id, quantity=3
    )

    assert response.status_code == 200

    reviewed = client.get(
        f"/unknown-products/{pending['id']}"
    ).json()

    assert reviewed["quantity"] == 3

    inventory = client.get("/inventory").json()

    assert len(inventory) == 1
    assert inventory[0]["quantity"] == 3

    events = client.get("/events").json()

    assert len(events) == 1
    assert events[0]["quantity"] == 3


# Teste complementar - Filtro por status
def test_filter_pending_by_status(client, product_id):
    pending = create_pending(client)
    resolved = create_pending(client)
    dismissed = create_pending(client)

    assert resolve_pending(
        client, resolved["id"], product_id
    ).status_code == 200

    assert dismiss_pending(
        client, dismissed["id"]
    ).status_code == 200

    expected = {
        "pending": pending["id"],
        "resolved": resolved["id"],
        "dismissed": dismissed["id"],
    }

    for status, pending_id in expected.items():
        response = client.get(
            f"/unknown-products?status={status}"
        )

        assert response.status_code == 200
        assert len(response.json()) == 1
        assert response.json()[0]["id"] == pending_id
        assert response.json()[0]["status"] == status


# Teste complementar - Pendência inexistente
def test_review_nonexistent_pending(client, product_id):
    assert resolve_pending(
        client, 999, product_id
    ).status_code == 404

    assert dismiss_pending(
        client, 999
    ).status_code == 404

    check_empty_inventory_and_history(client)


# Teste complementar - Produto associado inexistente
def test_resolve_with_nonexistent_product(client):
    pending = create_pending(client)

    response = resolve_pending(
        client, pending["id"], 999
    )

    assert response.status_code == 404

    reviewed = client.get(
        f"/unknown-products/{pending['id']}"
    ).json()

    assert reviewed["status"] == "pending"
    assert reviewed["reviewed_at"] is None

    check_empty_inventory_and_history(client)


# Teste complementar - Resolução com estoque insuficiente
def test_resolve_exit_with_insufficient_inventory(
    client, product_id
):
    entry = client.post(
        "/inventory/movements",
        json={
            "product_id": product_id,
            "movement_type": "entry",
            "quantity": 1,
        },
    )

    assert entry.status_code == 200

    pending = create_pending(
        client, quantity=2, movement_type="exit"
    )

    inventory_before = client.get("/inventory").json()
    events_before = client.get("/events").json()

    response = resolve_pending(
        client, pending["id"], product_id
    )

    assert response.status_code == 409

    reviewed = client.get(
        f"/unknown-products/{pending['id']}"
    ).json()

    assert reviewed["status"] == "pending"
    assert reviewed["reviewed_at"] is None

    assert client.get("/inventory").json() == inventory_before
    assert client.get("/events").json() == events_before
