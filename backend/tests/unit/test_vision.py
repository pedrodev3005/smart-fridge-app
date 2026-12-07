import pytest
from unittest.mock import Mock, patch
from datetime import datetime, timezone

from app.enums import ProductMatchType, VisionConfidence
from app.schemas import VisionEventInput, VisionProductInput
from app.vision_service import (
    can_process_vision_event_automatically,
    find_product_for_vision,
    create_vision_interaction,
    VisionInteractionAlreadyProcessedError,
)


def make_event(confidence, requires_confirmation=False):
    return VisionEventInput(
        movement_type="entry",
        product={
            "name": "Piracanjuba Integral",
            "brand": "Piracanjuba",
            "category": "Laticínios",
        },
        confidence=confidence,
        quantity=1,
        requires_confirmation=requires_confirmation,
    )


# CT17 - Processamento automático permitido
def test_ct17_allow_automatic_processing():
    event = make_event(VisionConfidence.HIGH)
    product = Mock()

    assert can_process_vision_event_automatically(
        event, product
    ) is True


# CT18 - Produto não identificado
def test_ct18_unknown_product():
    event = make_event(VisionConfidence.HIGH)

    assert can_process_vision_event_automatically(
        event, None
    ) is False


# CT19 - Confirmação obrigatória
def test_ct19_confirmation_required():
    event = make_event(
        VisionConfidence.HIGH,
        requires_confirmation=True,
    )

    assert can_process_vision_event_automatically(
        event, Mock()
    ) is False


# Teste complementar - Confiança insuficiente
@pytest.mark.parametrize(
    "confidence",
    [
        VisionConfidence.MEDIUM,
        VisionConfidence.LOW,
        VisionConfidence.NOT_INFORMED,
    ],
)
def test_insufficient_confidence(confidence):
    event = make_event(confidence)

    assert can_process_vision_event_automatically(
        event, Mock()
    ) is False


# Identificação exata do produto
def test_exact_product_match():
    db = Mock()
    product = Mock()

    vision_product = VisionProductInput(
        name="Piracanjuba Integral",
        brand="Piracanjuba",
    )

    with patch(
        "app.vision_service.find_product_matches",
        return_value=(
            ProductMatchType.EXACT,
            product,
            [],
        ),
    ):
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is product


# Produto sem marca e com candidato único
def test_single_candidate_without_brand():
    db = Mock()
    product = Mock()

    vision_product = VisionProductInput(
        name="Piracanjuba Integral",
    )

    with patch(
        "app.vision_service.find_product_matches",
        return_value=(
            ProductMatchType.SINGLE_CANDIDATE,
            None,
            [product],
        ),
    ):
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is product


# Produto com marca divergente
def test_single_candidate_with_different_brand():
    db = Mock()

    vision_product = VisionProductInput(
        name="Piracanjuba Integral",
        brand="Outra Marca",
    )

    with patch(
        "app.vision_service.find_product_matches",
        return_value=(
            ProductMatchType.SINGLE_CANDIDATE,
            None,
            [Mock()],
        ),
    ):
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is None


# Identificação ambígua
def test_multiple_product_candidates():
    db = Mock()

    vision_product = VisionProductInput(
        name="Leite Integral",
    )

    with patch(
        "app.vision_service.find_product_matches",
        return_value=(
            ProductMatchType.MULTIPLE_CANDIDATES,
            None,
            [Mock(), Mock()],
        ),
    ):
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is None


# Nenhum produto correspondente
def test_no_product_match():
    db = Mock()

    vision_product = VisionProductInput(
        name="Produto Desconhecido",
    )

    with patch(
        "app.vision_service.find_product_matches",
        return_value=(
            ProductMatchType.NONE,
            None,
            [],
        ),
    ):
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is None


# Ausência de informações do produto
@pytest.mark.parametrize(
    "vision_product",
    [
        None,
        VisionProductInput(name=None),
    ],
)
def test_missing_vision_product(vision_product):
    db = Mock()

    with patch(
        "app.vision_service.find_product_matches"
    ) as lookup:
        result = find_product_for_vision(
            db, vision_product
        )

    assert result is None
    lookup.assert_not_called()


# CT20 - Interação duplicada
def test_ct20_duplicate_interaction():
    db = Mock()

    with patch(
        "app.vision_service.get_vision_interaction_by_external_id",
        return_value=Mock(),
    ):
        with pytest.raises(
            VisionInteractionAlreadyProcessedError
        ):
            create_vision_interaction(
                db,
                interaction_id="interaction-001",
                timestamp=datetime.now(timezone.utc),
            )

    db.add.assert_not_called()
    db.flush.assert_not_called()
