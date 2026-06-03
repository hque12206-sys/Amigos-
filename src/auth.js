const ADMIN_ROLE = "admin";

function normalizeName(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function readToken(configToken) {
  const token = configToken ?? process.env.API_TOKEN;

  if (!token) {
    throw new Error("Missing API_TOKEN. Read secrets from environment variables.");
  }

  return token;
}

export function getUserRole(user) {
  if (!user || typeof user !== "object") {
    return "guest";
  }

  return normalizeName(user.name) === ADMIN_ROLE ? ADMIN_ROLE : "member";
}

export function createLoginRequest(user, config = {}) {
  const role = getUserRole(user);
  const token = readToken(config.token);

  return {
    endpoint: config.endpoint ?? "/api/login",
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: normalizeName(user?.name),
      role,
    }),
  };
}

export async function login(user, httpClient, config = {}) {
  if (!httpClient || typeof httpClient.post !== "function") {
    throw new Error("httpClient.post is required");
  }

  if (getUserRole(user) !== ADMIN_ROLE) {
    return {
      ok: false,
      status: 403,
      reason: "Only admin users can log in to this demo",
    };
  }

  const request = createLoginRequest(user, config);
  const response = await httpClient.post(request.endpoint, {
    headers: request.headers,
    body: request.body,
  });
  const status = Number(response?.status ?? 0);
  const accepted = status >= 200 && status < 300;

  return {
    ok: accepted,
    status,
    reason: accepted ? "accepted" : "rejected",
  };
}
