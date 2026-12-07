import pytest

from app.enums import InventoryMovementType
from app.inventory_service import (
    _validate_product_id,
    _validate_quantity,
    _validate_movement_type,
    InvalidProductIdError,
    InvalidInventoryQuantityError,
    InvalidInventoryMovementTypeError,
)


# CT11 - Quantidades inválidas
@pytest.mark.parametrize("quantity", [0, -1, 1.5, True, "2"])
def test_ct11_invalid_quantity(quantity):
    with pytest.raises(InvalidInventoryQuantityError):
        _validate_quantity(quantity)


# Teste complementar - Quantidades válidas
@pytest.mark.parametrize("quantity", [1, 3, 100])
def test_valid_quantity(quantity):
    _validate_quantity(quantity)


# Teste complementar - Identificadores inválidos
@pytest.mark.parametrize("product_id", [0, -1, True, "1"])
def test_invalid_product_id(product_id):
    with pytest.raises(InvalidProductIdError):
        _validate_product_id(product_id)


# Teste complementar - Identificador válido
def test_valid_product_id():
    _validate_product_id(1)


# Teste complementar - Tipos de movimentação válidos
@pytest.mark.parametrize(
    "movement_type",
    [
        InventoryMovementType.ENTRY,
        InventoryMovementType.EXIT,
    ],
)
def test_valid_movement_type(movement_type):
    _validate_movement_type(movement_type)


# Teste complementar - Tipos de movimentação inválidos
@pytest.mark.parametrize(
    "movement_type",
    ["entry", "invalid", None],
)
def test_invalid_movement_type(movement_type):
    with pytest.raises(InvalidInventoryMovementTypeError):
        _validate_movement_type(movement_type)
