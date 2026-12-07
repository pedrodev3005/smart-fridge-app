import pytest


VALID_PRODUCT = {
    "name": "Piracanjuba Integral",
    "brand": "Piracanjuba",
    "category": "Laticínios",
}


# CT01 - Cadastro e persistência
def test_ct01_create_product(client):
    response = client.post("/products", json=VALID_PRODUCT)

    assert response.status_code == 201

    product = response.json()

    assert product["id"] > 0
    assert product["name"] == VALID_PRODUCT["name"]
    assert product["brand"] == VALID_PRODUCT["brand"]
    assert product["category"] == VALID_PRODUCT["category"]

    response = client.get(f"/products/{product['id']}")

    assert response.status_code == 200
    assert response.json() == product


# CT02 - Cadastro sem nome
def test_ct02_create_product_without_name(client):
    payload = VALID_PRODUCT.copy()
    del payload["name"]

    response = client.post("/products", json=payload)

    assert response.status_code == 422
    assert client.get("/products").json() == []


# CT03 - Cadastro com nome inválido
@pytest.mark.parametrize("name", ["", " ", "A"])
def test_ct03_create_product_invalid_name(client, name):
    payload = {**VALID_PRODUCT, "name": name}

    response = client.post("/products", json=payload)

    assert response.status_code == 422
    assert client.get("/products").json() == []


# CT04 - Cadastro com categoria inválida
def test_ct04_create_product_invalid_category(client):
    payload = {
        **VALID_PRODUCT,
        "category": "CategoriaInexistente",
    }

    response = client.post("/products", json=payload)

    assert response.status_code == 422
    assert client.get("/products").json() == []


# CT05 - Consulta de produtos cadastrados
def test_ct05_list_products(client):
    second_product = {
        "name": "Monster Energy Drink",
        "brand": "Monster",
        "category": "Bebidas",
    }

    first = client.post("/products", json=VALID_PRODUCT)
    second = client.post("/products", json=second_product)

    assert first.status_code == 201
    assert second.status_code == 201

    response = client.get("/products")

    assert response.status_code == 200
    assert response.json() == [
        second.json(),
        first.json(),
    ]


# Teste complementar - Cadastro duplicado
def test_create_duplicate_product(client):
    first = client.post("/products", json=VALID_PRODUCT)
    second = client.post("/products", json=VALID_PRODUCT)

    assert first.status_code == 201
    assert second.status_code == 409
    assert len(client.get("/products").json()) == 1


# Teste complementar - Duplicidade após normalização
def test_create_normalized_duplicate_product(client):
    first = client.post("/products", json=VALID_PRODUCT)

    duplicate = {
        "name": "  PIRACANJUBA   INTEGRAL ",
        "brand": "piracanjuba",
        "category": "Laticínios",
    }

    second = client.post("/products", json=duplicate)

    assert first.status_code == 201
    assert second.status_code == 409
    assert len(client.get("/products").json()) == 1
