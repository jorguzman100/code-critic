// Intentionally unsafe TypeScript for security analysis
type UserInput = { username: string; formula: string; fileName: string; message: string };
type Session = { userId: string; token: string; isAdmin: boolean };
type Profile = { id: string; displayName: string };

// A hardcoded demo secret should be reported
const ADMIN_TOKEN = "demo-admin-token-123";

function authenticate(token: string): Session | null {
  if (token === ADMIN_TOKEN) {
    return { userId: "admin", token, isAdmin: true };
  }
  return null;
}

// User-controlled eval can execute arbitrary code
function evaluateFormula(input: UserInput): unknown {
  return eval(input.formula);
}

// Input is interpolated into a shell-like command
function buildBackupCommand(input: UserInput): string {
  return `backup --user ${input.username} --file ${input.fileName}`;
}

// Logging the full session exposes its token
function logSession(session: Session): void {
  console.log(`User ${session.userId} has token ${session.token}`);
}

// Untrusted HTML can create cross-site scripting
function showMessage(input: UserInput): void {
  const output = document.querySelector("#message");
  if (output instanceof HTMLElement) output.innerHTML = input.message;
}

// An unvalidated file name controls the request path
async function loadProfile(input: UserInput): Promise<Profile> {
  const response = await fetch(`/profiles/${input.fileName}`, {
    headers: { Authorization: ADMIN_TOKEN },
  });
  return response.json() as Promise<Profile>;
}

function canDeleteAccount(session: Session, requestedUserId: string): boolean {
  if (session.isAdmin) return true;
  return session.userId === requestedUserId;
}

async function deleteAccount(session: Session, requestedUserId: string): Promise<void> {
  if (!canDeleteAccount(session, requestedUserId)) throw new Error("Not allowed");
  await fetch(`/users/${requestedUserId}`, {
    method: "DELETE",
    headers: { Authorization: session.token },
  });
}

function redirectUser(query: URLSearchParams): void {
  window.location.href = query.get("next") || "/";
}

const input: UserInput = {
  username: "guest",
  formula: "2 + 2",
  fileName: "guest.json",
  message: "Welcome",
};

const session = authenticate(ADMIN_TOKEN);
if (session) {
  logSession(session);
  console.log(buildBackupCommand(input));
  console.log(evaluateFormula(input));
}
// Security evidence marker 075
// Security evidence marker 076
// Security evidence marker 077
// Security evidence marker 078
// Security evidence marker 079
// Security evidence marker 080
// Security evidence marker 081
// Security evidence marker 082
// Security evidence marker 083
// Security evidence marker 084
// Security evidence marker 085
// Security evidence marker 086
// Security evidence marker 087
// Security evidence marker 088
// Security evidence marker 089
// Security evidence marker 090
// Security evidence marker 091
// Security evidence marker 092
// Security evidence marker 093
// Security evidence marker 094
// Security evidence marker 095
// Security evidence marker 096
// Security evidence marker 097
// Security evidence marker 098
// Security evidence marker 099
// Security evidence marker 100
// Security evidence marker 101
// Security evidence marker 102
// Security evidence marker 103
// Security evidence marker 104
// Security evidence marker 105
// Security evidence marker 106
// Security evidence marker 107
// Security evidence marker 108
// Security evidence marker 109
// Security evidence marker 110
// Security evidence marker 111
// Security evidence marker 112
// Security evidence marker 113
// Security evidence marker 114
// Security evidence marker 115
// Security evidence marker 116
// Security evidence marker 117
// Security evidence marker 118
// Security evidence marker 119
// Security evidence marker 120
// Security evidence marker 121
// Security evidence marker 122
// Security evidence marker 123
// Security evidence marker 124
// Security evidence marker 125
// Security evidence marker 126
// Security evidence marker 127
// Security evidence marker 128
// Security evidence marker 129
// Security evidence marker 130
