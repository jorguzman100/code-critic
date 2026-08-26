// Expect validation to reject this file because it has fewer than 100 lines

function calculateTotal(items) {
    return items.reduce((total, item) => {
        return total + item.quantity * item.unitPrice
    }, 0)
}

const cart = [
    { quantity: 2, unitPrice: 15 },
    { quantity: 1, unitPrice: 40 },
]

console.log(calculateTotal(cart))
