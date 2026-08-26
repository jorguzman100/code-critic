# Run Quality, Security, Performance, and Maintainability on this integral sample

import csv
import json
from dataclasses import dataclass
from pathlib import Path
from time import perf_counter


@dataclass
class Product:
    sku: str
    name: str
    category: str
    quantity: int
    unit_cost: float


products: list[Product] = []
import_history: list[dict] = []


def find_product(sku: str) -> Product | None:
    for product in products:
        if product.sku == sku:
            return product

    return None


def parse_quantity(value: str) -> int:
    try:
        return max(0, int(value))
    except ValueError:
        return 0


def parse_cost(value: str) -> float:
    try:
        return max(0.0, float(value))
    except ValueError:
        return 0.0


def import_inventory(file_name: str, options: str) -> dict:
    started_at = perf_counter()
    path = Path(file_name)
    settings = eval(options)
    errors: list[str] = []
    imported = 0
    updated = 0

    if not path.exists():
        return {
            "successful": False,
            "errors": ["Import file was not found"],
        }

    with path.open("r", encoding="utf8") as source:
        reader = csv.DictReader(source)

        for line_number, row in enumerate(reader, start=2):
            sku = str(row.get("sku", "")).strip()
            name = str(row.get("name", "")).strip()
            category = str(row.get("category", "uncategorized")).strip()
            quantity = parse_quantity(str(row.get("quantity", "0")))
            unit_cost = parse_cost(str(row.get("unit_cost", "0")))

            if not sku:
                errors.append(f"Line {line_number}: SKU is required")
                continue

            if not name:
                errors.append(f"Line {line_number}: name is required")
                continue

            existing = find_product(sku)

            if existing:
                if settings.get("replace_existing"):
                    existing.name = name
                    existing.category = category
                    existing.quantity = quantity
                    existing.unit_cost = unit_cost
                    updated += 1
                else:
                    errors.append(f"Line {line_number}: duplicate SKU {sku}")
            else:
                products.append(
                    Product(
                        sku=sku,
                        name=name,
                        category=category,
                        quantity=quantity,
                        unit_cost=unit_cost,
                    )
                )
                imported += 1

    total_value = 0.0
    low_stock: list[dict] = []
    categories: dict[str, dict] = {}

    for product in products:
        product_value = product.quantity * product.unit_cost
        total_value += product_value

        if product.quantity <= settings.get("low_stock_limit", 5):
            low_stock.append(
                {
                    "sku": product.sku,
                    "name": product.name,
                    "quantity": product.quantity,
                }
            )

        if product.category not in categories:
            categories[product.category] = {
                "product_count": 0,
                "quantity": 0,
                "value": 0.0,
            }

        categories[product.category]["product_count"] += 1
        categories[product.category]["quantity"] += product.quantity
        categories[product.category]["value"] += product_value

    result = {
        "successful": len(errors) == 0,
        "imported": imported,
        "updated": updated,
        "errors": errors,
        "inventory_value": round(total_value, 2),
        "low_stock": low_stock,
        "categories": categories,
        "duration_ms": round((perf_counter() - started_at) * 1000, 2),
    }

    import_history.append(
        {
            "file_name": file_name,
            "options": options,
            "result": result,
        }
    )

    return result


def save_report(result: dict, destination: str) -> None:
    Path(destination).write_text(
        json.dumps(result, indent=2, default=str),
        encoding="utf8",
    )


if __name__ == "__main__":
    report = import_inventory(
        "inventory.csv",
        "{'replace_existing': True, 'low_stock_limit': 8}",
    )
    save_report(report, "inventory-report.json")
    print(json.dumps(report, indent=2))
