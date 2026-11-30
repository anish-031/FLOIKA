function parseList(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isAdmin(
  user: { email: string | null },
  identities: { provider: string; providerAccountId: string; email: string | null }[],
) {
  const emails = new Set(parseList(process.env.ADMIN_EMAILS).map((item) => item.toLowerCase()));
  const xIds = new Set(parseList(process.env.ADMIN_X_IDS));
  const candidates = [user.email, ...identities.map((identity) => identity.email)].filter((item): item is string => Boolean(item));
  if (candidates.some((email) => emails.has(email.toLowerCase()))) return true;
  return identities.some((identity) => identity.provider === "x" && xIds.has(identity.providerAccountId));
}
