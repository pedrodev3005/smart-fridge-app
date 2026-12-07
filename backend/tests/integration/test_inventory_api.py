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


def movement(client, product_id, movement_type, quantity):
    return client.post(
        "/inventory/movements",
        json={
            "product_id": product_id,
            "movement_type": movement_type,
            "quantity": quantity,
        },
    )


def check_inventory(client, product_id, expected_quantity):
    response = client.get("/inventory")

    assert response.status_code == 200

    items = response.json()

    if expected_quantity == 0:
        assert items == []
    else:
        assert len(items) == 1
        assert items[0]["product_id"] == product_id
        assert items[0]["quantity"] == expected_quantity


def check_events(client, expected_events):
    response = client.get("/events")

    assert response.status_code == 200

    events = response.json()

    assert len(events) == len(expected_events)

    assert [
        (event["event_type"], event["quantity"])
        for event in events
    ] == expected_events


# CT06 - Primeira entrada
def test_ct06_first_entry(client, product_id):
    response = movement(client, product_id, "entry", 3)

    assert response.status_code == 200
    assert response.json()["final_quantity"] == 3

    check_inventory(client, product_id, 3)
    check_events(client, [("entry", 3)])


# CT07 - Entrada adicional
def test_ct07_additional_entry(client, product_id):
    assert movement(client, product_id, "entry", 3).status_code == 200

    response = movement(client, product_id, "entry", 2)

    assert response.status_code == 200
    assert response.json()["final_quantity"] == 5

    check_inventory(client, product_id, 5)
    check_events(client, [("entry", 2), ("entry", 3)])


# CT08 - Retirada parcial
def test_ct08_partial_exit(client, product_id):
    assert movement(client, product_id, "entry", 5).status_code == 200

    response = movement(client, product_id, "exit", 2)

    assert response.status_code == 200
    assert response.json()["final_quantity"] == 3

    check_inventory(client, product_id, 3)
    check_events(client, [("exit", 2), ("entry", 5)])


# CT09 - Retirada total
def test_ct09_total_exit(client, product_id):
    assert movement(client, product_id, "entry", 3).status_code == 200

    response = movement(client, product_id, "exit", 3)

    assert response.status_code == 200
    assert response.json()["final_quantity"] == 0
    assert response.json()["inventory_item"] is None

    check_inventory(client, product_id, 0)
    check_events(client, [("exit", 3), ("entry", 3)])


# CT10 - Estoque insuficiente
def test_ct10_insufficient_inventory(client, product_id):
    assert movement(client, product_id, "entry", 3).status_code == 200

    response = movement(client, product_id, "exit", 4)

    assert response.status_code == 409
    assert "Quantidade insuficiente" in response.json()["detail"]

    check_inventory(client, product_id, 3)
    check_events(client, [("entry", 3)])


# CT11 - Quantidades inválidas
@pytest.mark.parametrize("quantity", [0, -1, 1.5, True, "2"])
def test_ct11_invalid_quantity(client, product_id, quantity):
    assert movement(client, product_id, "entry", 3).status_code == 200

    response = movement(client, product_id, "entry", quantity)

    assert response.status_code == 422

    check_inventory(client, product_id, 3)
    check_events(client, [("entry", 3)])


# Teste complementar - Produto inexistente
def test_movement_unknown_product(client):
    response = movement(client, 999, "entry", 1)

    assert response.status_code == 404

    check_inventory(client, 999, 0)
    check_events(client, [])


# Teste complementar - Retirada sem estoque
def test_exit_without_inventory(client, product_id):
    response = movement(client, product_id, "exit", 1)

    assert response.status_code == 409

    check_inventory(client, product_id, 0)
    check_events(client, [])
