# Select Performance to inspect bottlenecks, optimizations, and expected impact

from dataclasses import dataclass
from datetime import datetime
from statistics import mean
from time import perf_counter


@dataclass(frozen=True)
class Sale:
    order_id: str
    customer_id: str
    category: str
    amount: float
    created_at: datetime


@dataclass(frozen=True)
class CustomerSummary:
    customer_id: str
    order_count: int
    total_spent: float
    average_order: float
    favorite_category: str


def build_demo_sales(customer_count: int, orders_per_customer: int) -> list[Sale]:
    sales: list[Sale] = []
    categories = ["books", "electronics", "home", "sports"]

    for customer_number in range(customer_count):
        customer_id = f"customer-{customer_number:04d}"

        for order_number in range(orders_per_customer):
            category = categories[(customer_number + order_number) % len(categories)]
            amount = 20 + ((customer_number * 7 + order_number * 13) % 180)
            sales.append(
                Sale(
                    order_id=f"order-{customer_number:04d}-{order_number:03d}",
                    customer_id=customer_id,
                    category=category,
                    amount=float(amount),
                    created_at=datetime(2026, 1, (order_number % 28) + 1),
                )
            )

    return sales


def summarize_customers(sales: list[Sale]) -> list[CustomerSummary]:
    summaries: list[CustomerSummary] = []
    customer_ids = sorted({sale.customer_id for sale in sales})

    for customer_id in customer_ids:
        customer_sales = [
            sale
            for sale in sales
            if sale.customer_id == customer_id
        ]
        category_totals: dict[str, float] = {}

        for sale in customer_sales:
            category_totals[sale.category] = (
                category_totals.get(sale.category, 0) + sale.amount
            )

        favorite_category = max(category_totals, key=category_totals.get)
        total_spent = sum(sale.amount for sale in customer_sales)
        summaries.append(
            CustomerSummary(
                customer_id=customer_id,
                order_count=len(customer_sales),
                total_spent=total_spent,
                average_order=mean(sale.amount for sale in customer_sales),
                favorite_category=favorite_category,
            )
        )

    return summaries


def rank_customers(
    summaries: list[CustomerSummary],
    minimum_total: float,
) -> list[CustomerSummary]:
    eligible = [
        summary
        for summary in summaries
        if summary.total_spent >= minimum_total
    ]

    return sorted(
        eligible,
        key=lambda summary: summary.total_spent,
        reverse=True,
    )


def find_related_orders(sales: list[Sale]) -> dict[str, list[str]]:
    related_orders: dict[str, list[str]] = {}

    for sale in sales:
        matches: list[str] = []

        for candidate in sales:
            same_customer = candidate.customer_id == sale.customer_id
            same_category = candidate.category == sale.category
            different_order = candidate.order_id != sale.order_id

            if same_customer and same_category and different_order:
                matches.append(candidate.order_id)

        related_orders[sale.order_id] = matches

    return related_orders


def print_report(summaries: list[CustomerSummary], limit: int = 10) -> None:
    print("Top customers")
    print("-------------")

    for position, summary in enumerate(summaries[:limit], start=1):
        print(
            f"{position:>2}. {summary.customer_id} "
            f"orders={summary.order_count} "
            f"total={summary.total_spent:.2f} "
            f"average={summary.average_order:.2f} "
            f"favorite={summary.favorite_category}"
        )


def run_demo() -> None:
    started_at = perf_counter()
    sales = build_demo_sales(customer_count=80, orders_per_customer=12)
    sales_ready_at = perf_counter()
    summaries = summarize_customers(sales)
    summaries_ready_at = perf_counter()
    ranking = rank_customers(summaries, minimum_total=900)
    ranking_ready_at = perf_counter()
    related_orders = find_related_orders(sales)
    completed_at = perf_counter()

    print_report(ranking)
    print(f"Sales created: {len(sales)}")
    print(f"Relationship groups: {len(related_orders)}")
    print(f"Create sales: {sales_ready_at - started_at:.4f}s")
    print(f"Summarize: {summaries_ready_at - sales_ready_at:.4f}s")
    print(f"Rank: {ranking_ready_at - summaries_ready_at:.4f}s")
    print(f"Relate: {completed_at - ranking_ready_at:.4f}s")


if __name__ == "__main__":
    run_demo()
