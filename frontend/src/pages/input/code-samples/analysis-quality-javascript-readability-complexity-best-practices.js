// Select Quality to inspect readability, complexity, and best-practice findings

const TAX_RATES = {
    standard: 0.2,
    reduced: 0.1,
    exempt: 0,
}

const DISCOUNT_RULES = [
    { minimumSubtotal: 500, percentage: 0.12 },
    { minimumSubtotal: 250, percentage: 0.08 },
    { minimumSubtotal: 100, percentage: 0.04 },
]

function normalizeText(value) {
    return String(value ?? "").trim()
}

function normalizeQuantity(value) {
    const quantity = Number(value)

    if (!Number.isFinite(quantity) || quantity <= 0) {
        return 1
    }

    return Math.floor(quantity)
}

function normalizePrice(value) {
    const price = Number(value)

    if (!Number.isFinite(price) || price < 0) {
        return 0
    }

    return price
}

function createInvoiceItem(rawItem, index) {
    const name = normalizeText(rawItem.name) || `Item ${index + 1}`
    const quantity = normalizeQuantity(rawItem.quantity)
    const unitPrice = normalizePrice(rawItem.unitPrice)
    const taxCategory = TAX_RATES[rawItem.taxCategory]
        ? rawItem.taxCategory
        : "standard"

    return {
        id: rawItem.id || `item-${index + 1}`,
        name,
        quantity,
        unitPrice,
        taxCategory,
        lineSubtotal: quantity * unitPrice,
    }
}

function findDiscountPercentage(subtotal) {
    const matchingRule = DISCOUNT_RULES.find(
        (rule) => subtotal >= rule.minimumSubtotal,
    )

    return matchingRule?.percentage ?? 0
}

function calculateTax(items, discountPercentage) {
    return items.reduce((totalTax, item) => {
        const discountedSubtotal = item.lineSubtotal * (1 - discountPercentage)
        const taxRate = TAX_RATES[item.taxCategory]

        return totalTax + discountedSubtotal * taxRate
    }, 0)
}

function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100
}

function formatMoney(value, currency) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
    }).format(value)
}

function calculateInvoice(rawItems, currency = "EUR") {
    const items = rawItems.map(createInvoiceItem)
    const subtotal = items.reduce(
        (runningTotal, item) => runningTotal + item.lineSubtotal,
        0,
    )
    const discountPercentage = findDiscountPercentage(subtotal)
    const discountAmount = subtotal * discountPercentage
    const tax = calculateTax(items, discountPercentage)
    const total = subtotal - discountAmount + tax

    return {
        items,
        currency,
        subtotal: roundMoney(subtotal),
        discountPercentage,
        discountAmount: roundMoney(discountAmount),
        tax: roundMoney(tax),
        total: roundMoney(total),
    }
}

function printInvoice(invoice) {
    console.log("Invoice")
    console.log("-------")

    for (const item of invoice.items) {
        const itemTotal = formatMoney(item.lineSubtotal, invoice.currency)
        console.log(`${item.quantity} x ${item.name}: ${itemTotal}`)
    }

    console.log(`Subtotal: ${formatMoney(invoice.subtotal, invoice.currency)}`)
    console.log(
        `Discount: ${formatMoney(invoice.discountAmount, invoice.currency)}`,
    )
    console.log(`Tax: ${formatMoney(invoice.tax, invoice.currency)}`)
    console.log(`Total: ${formatMoney(invoice.total, invoice.currency)}`)
}

const invoice = calculateInvoice([
    {
        id: "keyboard",
        name: "Mechanical keyboard",
        quantity: 2,
        unitPrice: 95,
        taxCategory: "standard",
    },
    {
        id: "book",
        name: "JavaScript handbook",
        quantity: 3,
        unitPrice: 35,
        taxCategory: "reduced",
    },
    {
        id: "support",
        name: "Community support",
        quantity: 1,
        unitPrice: 50,
        taxCategory: "exempt",
    },
])

printInvoice(invoice)
