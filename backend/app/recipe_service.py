from unicodedata import combining, normalize

from sqlalchemy.orm import Session

from app.inventory_service import list_inventory


RECIPES = [
    {
        "id": "shake-iogurte-natural",
        "name": "Shake de iogurte natural",
        "estimated_calories": 210,
        "ingredients": [
            {
                "name": "Leite Integral",
                "product_names": ["Leite Integral"],
            },
            {
                "name": "Iogurte Natural",
                "product_names": ["Iogurte Natural"],
            },
        ],
        "instructions": [
            "Adicione o leite e o iogurte ao liquidificador.",
            "Bata até ficar homogêneo e sirva gelado.",
        ],
    },
    {
        "id": "vitamina-maca-leite",
        "name": "Vitamina de maçã com leite",
        "estimated_calories": 230,
        "ingredients": [
            {
                "name": "Maçã",
                "product_names": ["Maçã"],
            },
            {
                "name": "Leite Integral",
                "product_names": ["Leite Integral"],
            },
        ],
        "instructions": [
            "Corte a maçã em pedaços.",
            "Adicione a maçã e o leite ao liquidificador.",
            "Bata até ficar homogêneo.",
        ],
    },
    {
        "id": "iogurte-com-maca",
        "name": "Iogurte com maçã",
        "estimated_calories": 190,
        "ingredients": [
            {
                "name": "Iogurte Natural",
                "product_names": ["Iogurte Natural"],
            },
            {
                "name": "Maçã",
                "product_names": ["Maçã"],
            },
        ],
        "instructions": [
            "Corte a maçã em pequenos pedaços.",
            "Misture com o iogurte natural.",
        ],
    },
    {
        "id": "smoothie-uva-iogurte",
        "name": "Smoothie de uva com iogurte",
        "estimated_calories": 200,
        "ingredients": [
            {
                "name": "Iogurte Natural",
                "product_names": ["Iogurte Natural"],
            },
            {
                "name": "Suco de Uva",
                "product_names": ["Suco de Uva"],
            },
        ],
        "instructions": [
            "Adicione o iogurte e o suco de uva ao liquidificador.",
            "Bata até obter uma mistura homogênea.",
            "Sirva gelado.",
        ],
    },
]


def _normalize_name(value: str) -> str:
    normalized = normalize("NFKD", value.casefold())

    return "".join(
        character
        for character in normalized
        if not combining(character)
    ).strip()


def list_recipe_suggestions(db: Session) -> list[dict]:
    inventory = list_inventory(db)

    available_products = {
        _normalize_name(item.product.name)
        for item in inventory
        if item.quantity > 0
    }

    suggestions = []

    for recipe in RECIPES:
        ingredients = []
        missing_ingredients = []

        for ingredient in recipe["ingredients"]:
            accepted_names = {
                _normalize_name(name)
                for name in ingredient["product_names"]
            }

            available = bool(
                accepted_names.intersection(available_products)
            )

            ingredients.append(
                {
                    "name": ingredient["name"],
                    "available": available,
                }
            )

            if not available:
                missing_ingredients.append(
                    ingredient["name"]
                )

        ingredients_available = sum(
            ingredient["available"]
            for ingredient in ingredients
        )

        ingredients_total = len(ingredients)

        suggestions.append(
            {
                "id": recipe["id"],
                "name": recipe["name"],
                "ingredients_available": ingredients_available,
                "ingredients_total": ingredients_total,
                "missing_ingredients": missing_ingredients,
                "estimated_calories": recipe[
                    "estimated_calories"
                ],
                "can_make": (
                    ingredients_available
                    == ingredients_total
                ),
                "ingredients": ingredients,
                "instructions": recipe["instructions"],
            }
        )

    suggestions.sort(
        key=lambda recipe: (
            not recipe["can_make"],
            -recipe["ingredients_available"],
            recipe["name"],
        )
    )

    return suggestions