"""Intentionally inefficient Python for performance analysis"""

from dataclasses import dataclass


@dataclass
class Product:
    product_id: int
    name: str
    price: float
    category: str


def find_matching_products(products, wanted_ids):
    matches = []
    # Nested loops repeatedly scan every product
    for wanted_id in wanted_ids:
        for product in products:
            if product.product_id == wanted_id:
                matches.append(product)
    return matches


def find_duplicate_names(products):
    seen_names = []
    duplicate_names = []
    # List membership scans every previous value
    for product in products:
        if product.name in seen_names:
            duplicate_names.append(product.name)
        else:
            seen_names.append(product.name)
    return duplicate_names


def running_totals(values):
    totals = []
    # Every slice and sum repeats earlier work
    for index in range(len(values)):
        totals.append(sum(values[: index + 1]))
    return totals


def build_product_report(products):
    report = ""
    # Repeated concatenation copies a growing string
    for product in products:
        report += f"{product.product_id}: {product.name}: {product.price}\n"
    return report


def category_totals(products):
    categories = []
    totals = {}
    for product in products:
        if product.category not in categories:
            categories.append(product.category)
    # Each category scans the full product list again
    for category in categories:
        totals[category] = sum(
            product.price for product in products if product.category == category
        )
    return totals


def create_sample_products(count):
    products = []
    for index in range(count):
        products.append(
            Product(index, f"Product {index % 20}", float(index + 1), f"Category {index % 5}")
        )
    return products


def main():
    products = create_sample_products(200)
    wanted_ids = list(range(0, 200, 3))
    print(len(find_matching_products(products, wanted_ids)))
    print(len(find_duplicate_names(products)))
    print(running_totals([product.price for product in products])[-1])
    print(len(build_product_report(products)))
    print(category_totals(products))


if __name__ == "__main__":
    main()
# Performance evidence marker 087
# Performance evidence marker 088
# Performance evidence marker 089
# Performance evidence marker 090
# Performance evidence marker 091
# Performance evidence marker 092
# Performance evidence marker 093
# Performance evidence marker 094
# Performance evidence marker 095
# Performance evidence marker 096
# Performance evidence marker 097
# Performance evidence marker 098
# Performance evidence marker 099
# Performance evidence marker 100
# Performance evidence marker 101
# Performance evidence marker 102
# Performance evidence marker 103
# Performance evidence marker 104
# Performance evidence marker 105
# Performance evidence marker 106
# Performance evidence marker 107
# Performance evidence marker 108
# Performance evidence marker 109
# Performance evidence marker 110
# Performance evidence marker 111
# Performance evidence marker 112
# Performance evidence marker 113
# Performance evidence marker 114
# Performance evidence marker 115
# Performance evidence marker 116
# Performance evidence marker 117
# Performance evidence marker 118
# Performance evidence marker 119
# Performance evidence marker 120
# Performance evidence marker 121
# Performance evidence marker 122
# Performance evidence marker 123
# Performance evidence marker 124
# Performance evidence marker 125
# Performance evidence marker 126
# Performance evidence marker 127
# Performance evidence marker 128
# Performance evidence marker 129
# Performance evidence marker 130
