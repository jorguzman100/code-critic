// Select Security to inspect vulnerabilities, risk ratings, and remediations

type Role = "viewer" | "editor" | "admin"

type User = {
    id: string
    email: string
    role: Role
    active: boolean
}

type Request = {
    headers: Record<string, string | undefined>
    params: Record<string, string | undefined>
    body: Record<string, unknown>
}

type AuditEvent = {
    actorId: string
    action: string
    targetId: string
    createdAt: string
}

const users: User[] = [
    { id: "u-100", email: "viewer@example.com", role: "viewer", active: true },
    { id: "u-200", email: "editor@example.com", role: "editor", active: true },
    { id: "u-300", email: "admin@example.com", role: "admin", active: true },
]

const auditLog: AuditEvent[] = []

function readBearerToken(request: Request): string | null {
    const authorization = request.headers.authorization

    if (!authorization?.startsWith("Bearer ")) {
        return null
    }

    return authorization.slice("Bearer ".length).trim()
}

function decodeSession(token: string): { userId: string; expiresAt: number } | null {
    try {
        const decoded = Buffer.from(token, "base64url").toString("utf8")
        const session = JSON.parse(decoded)

        if (typeof session.userId !== "string") {
            return null
        }

        if (typeof session.expiresAt !== "number") {
            return null
        }

        return session
    } catch {
        return null
    }
}

function authenticate(request: Request): User | null {
    const token = readBearerToken(request)

    if (!token) {
        return null
    }

    const session = decodeSession(token)

    if (!session || session.expiresAt < Date.now()) {
        return null
    }

    return users.find((user) => user.id === session.userId && user.active) ?? null
}

function canManageUser(actor: User, target: User): boolean {
    if (actor.role === "admin") {
        return true
    }

    return actor.role === "editor" && target.role === "viewer"
}

function parseRole(value: unknown): Role | null {
    if (value === "viewer" || value === "editor" || value === "admin") {
        return value
    }

    return null
}

function updateUserRole(request: Request) {
    const actor = authenticate(request)
    const target = users.find((user) => user.id === request.params.userId)
    const nextRole = parseRole(request.body.role)

    if (!actor) {
        return { status: 401, body: { error: "Authentication required" } }
    }

    if (!target) {
        return { status: 404, body: { error: "User not found" } }
    }

    if (!nextRole) {
        return { status: 400, body: { error: "Invalid role" } }
    }

    if (!canManageUser(actor, target)) {
        return { status: 403, body: { error: "Permission denied" } }
    }

    target.role = nextRole
    auditLog.push({
        actorId: actor.id,
        action: "user.role.updated",
        targetId: target.id,
        createdAt: new Date().toISOString(),
    })

    return {
        status: 200,
        body: {
            id: target.id,
            email: target.email,
            role: target.role,
        },
    }
}

const demoSession = Buffer.from(
    JSON.stringify({
        userId: "u-200",
        expiresAt: Date.now() + 60_000,
    }),
).toString("base64url")

const response = updateUserRole({
    headers: {
        authorization: `Bearer ${demoSession}`,
    },
    params: {
        userId: "u-100",
    },
    body: {
        role: "editor",
    },
})

console.log(response)
console.log(auditLog)
