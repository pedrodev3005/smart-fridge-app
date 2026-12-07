import pytest
from unittest.mock import Mock, patch
from pydantic import ValidationError

from app.enums import UnknownProductStatus
from app.schemas import (
    UnknownProductCreateRequest,
    UnknownProductResolveRequest,
)
from app.unknown_product_service import (
    get_pending_unknown_product,
    UnknownProductNotFoundError,
    UnknownProductAlreadyReviewedError,
)


# CT12 - Dados válidos para criação
def test_ct12_valid_pending_data():
    pending = UnknownProductCreateRequest(
        image_path="vision/captures/unknown_001.jpg",
        movement_type="entry",
        quantity=2,
    )

    assert pending.quantity == 2
    assert pending.movement_type.value == "entry"


# Teste complementar - Caminho da imagem inválido
@pytest.mark.parametrize("image_path", ["", " "])
def test_invalid_image_path(image_path):
    with pytest.raises(ValidationError):
        UnknownProductCreateRequest(
            image_path=image_path,
            movement_type="entry",
            quantity=1,
        )


# Teste complementar - Quantidade inválida
@pytest.mark.parametrize("quantity", [0, -1])
def test_invalid_pending_quantity(quantity):
    with pytest.raises(ValidationError):
        UnknownProductCreateRequest(
            image_path="vision/captures/unknown_001.jpg",
            movement_type="entry",
            quantity=quantity,
        )


# CT14 - Dados válidos para resolução
def test_ct14_valid_resolution_data():
    resolution = UnknownProductResolveRequest(
        resolved_product_id=1,
        resolved_quantity=2,
    )

    assert resolution.resolved_product_id == 1
    assert resolution.resolved_quantity == 2


# Teste complementar - Quantidade ajustada inválida
@pytest.mark.parametrize("quantity", [0, -1])
def test_invalid_resolved_quantity(quantity):
    with pytest.raises(ValidationError):
        UnknownProductResolveRequest(
            resolved_product_id=1,
            resolved_quantity=quantity,
        )


# Teste complementar - Produto associado inválido
@pytest.mark.parametrize("product_id", [0, -1])
def test_invalid_resolved_product_id(product_id):
    with pytest.raises(ValidationError):
        UnknownProductResolveRequest(
            resolved_product_id=product_id,
        )


# Pendência disponível para revisão
def test_get_pending_product():
    db = Mock()
    pending = Mock(status=UnknownProductStatus.PENDING)

    with patch(
        "app.unknown_product_service.get_unknown_product_by_id",
        return_value=pending,
    ) as lookup:
        result = get_pending_unknown_product(db, 1)

    assert result is pending
    lookup.assert_called_once_with(db, 1)


# Pendência inexistente
def test_unknown_product_not_found():
    db = Mock()

    with patch(
        "app.unknown_product_service.get_unknown_product_by_id",
        return_value=None,
    ):
        with pytest.raises(UnknownProductNotFoundError):
            get_pending_unknown_product(db, 999)


# CT16 - Pendência já revisada
@pytest.mark.parametrize(
    "status",
    [
        UnknownProductStatus.RESOLVED,
        UnknownProductStatus.DISMISSED,
    ],
)
def test_ct16_already_reviewed_pending(status):
    db = Mock()
    pending = Mock(status=status)

    with patch(
        "app.unknown_product_service.get_unknown_product_by_id",
        return_value=pending,
    ):
        with pytest.raises(UnknownProductAlreadyReviewedError):
            get_pending_unknown_product(db, 1)
