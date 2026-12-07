import pytest
from pydantic import ValidationError

from app.enums import ProductCategory
from app.schemas import ProductCreate
from app.product_service import normalize_for_match


# CT01 - Dados válidos
def test_ct01_valid_product_data():
    product = ProductCreate(
        name="Piracanjuba Integral",
        brand="Piracanjuba",
        category="Laticínios",
    )

    assert product.name == "Piracanjuba Integral"
    assert product.brand == "Piracanjuba"
    assert product.category == ProductCategory.DAIRY


# CT02 - Nome obrigatório
def test_ct02_missing_product_name():
    with pytest.raises(ValidationError) as exc:
        ProductCreate(
            brand="Piracanjuba",
            category="Laticínios",
        )

    assert exc.value.errors()[0]["loc"] == ("name",)


# CT03 - Nome vazio ou abaixo do limite mínimo
@pytest.mark.parametrize("name", ["", " ", "A"])
def test_ct03_invalid_product_name(name):
    with pytest.raises(ValidationError) as exc:
        ProductCreate(
            name=name,
            brand="Piracanjuba",
            category="Laticínios",
        )

    assert exc.value.errors()[0]["loc"] == ("name",)


# CT04 - Categoria inválida
def test_ct04_invalid_product_category():
    with pytest.raises(ValidationError) as exc:
        ProductCreate(
            name="Piracanjuba Integral",
            brand="Piracanjuba",
            category="CategoriaInexistente",
        )

    assert exc.value.errors()[0]["loc"] == ("category",)


# Teste complementar - Limites do nome
@pytest.mark.parametrize("length", [2, 100])
def test_product_name_valid_boundaries(length):
    product = ProductCreate(name="A" * length)

    assert len(product.name) == length


def test_product_name_above_maximum():
    with pytest.raises(ValidationError):
        ProductCreate(name="A" * 101)


# Teste complementar - Normalização dos dados
def test_product_data_normalization():
    product = ProductCreate(
        name="  Piracanjuba   Integral  ",
        brand="  Piracanjuba  ",
        category="Laticínios",
    )

    assert product.name == "Piracanjuba Integral"
    assert product.brand == "Piracanjuba"


# Teste complementar - Normalização para identificação
@pytest.mark.parametrize(
    "value, expected",
    [
        ("  CAFÉ   Torrado  ", "cafe torrado"),
        ("PIRACANJUBA", "piracanjuba"),
        ("Maçã", "maca"),
        (None, None),
    ],
)
def test_normalize_for_match(value, expected):
    assert normalize_for_match(value) == expected
