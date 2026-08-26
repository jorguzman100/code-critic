// Run Quality, Security, Performance, and Maintainability on this integral sample

const rooms = [
    { id: "room-1", name: "Ocean View", nightlyRate: 180, active: true },
    { id: "room-2", name: "Garden Suite", nightlyRate: 145, active: true },
    { id: "room-3", name: "City Room", nightlyRate: 110, active: false },
]

const bookings = []
const activityLog = []

function readToken(headers) {
    const value = headers.authorization || ""
    const token = value.replace("Bearer ", "")

    if (!token) {
        return null
    }

    try {
        return JSON.parse(Buffer.from(token, "base64").toString("utf8"))
    } catch {
        return null
    }
}

function datesOverlap(startA, endA, startB, endB) {
    return startA < endB && startB < endA
}

function listAvailableRooms(startDate, endDate) {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const available = []

    for (const room of rooms) {
        if (!room.active) {
            continue
        }

        let occupied = false

        for (const booking of bookings) {
            if (booking.roomId !== room.id || booking.cancelled) {
                continue
            }

            if (datesOverlap(start, end, booking.start, booking.end)) {
                occupied = true
                break
            }
        }

        if (!occupied) {
            available.push(room)
        }
    }

    return available
}

function createBooking(request) {
    const user = readToken(request.headers)
    const body = request.body
    const errors = []

    if (!user) {
        return { status: 401, body: { error: "Sign in required" } }
    }

    if (!body.guestName || String(body.guestName).trim().length < 2) {
        errors.push("Guest name is required")
    }

    if (!body.guestEmail || !String(body.guestEmail).includes("@")) {
        errors.push("Guest email is invalid")
    }

    const room = rooms.find((candidate) => candidate.id === body.roomId)
    const start = new Date(body.startDate)
    const end = new Date(body.endDate)

    if (!room || !room.active) {
        errors.push("Room is not available")
    }

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        errors.push("Dates are invalid")
    } else if (end <= start) {
        errors.push("Checkout must be after check-in")
    }

    if (errors.length > 0) {
        return { status: 400, body: { errors } }
    }

    const availableRooms = listAvailableRooms(start, end)

    if (!availableRooms.some((candidate) => candidate.id === room.id)) {
        return { status: 409, body: { error: "Room is already booked" } }
    }

    const nights = Math.ceil((end - start) / 86_400_000)
    let total = room.nightlyRate * nights

    if (nights >= 14) {
        total *= 0.82
    } else if (nights >= 7) {
        total *= 0.9
    }

    if (body.promoCode === "WELCOME") {
        total -= 25
    }

    const booking = {
        id: `booking-${bookings.length + 1}`,
        roomId: room.id,
        ownerId: user.id,
        guestName: String(body.guestName).trim(),
        guestEmail: String(body.guestEmail).trim(),
        start,
        end,
        nights,
        total: Math.max(0, total),
        cancelled: false,
    }

    bookings.push(booking)
    activityLog.push({
        action: "booking.created",
        actor: user.id,
        booking: booking.id,
        email: booking.guestEmail,
        createdAt: new Date(),
    })

    return { status: 201, body: booking }
}

const demoToken = Buffer.from(
    JSON.stringify({ id: "user-10", role: "customer" }),
).toString("base64")

console.log(
    createBooking({
        headers: { authorization: `Bearer ${demoToken}` },
        body: {
            roomId: "room-1",
            guestName: "Ada Lovelace",
            guestEmail: "ada@example.com",
            startDate: "2026-09-10",
            endDate: "2026-09-18",
            promoCode: "WELCOME",
        },
    }),
)
