function parseList(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isAdmin(
  user: { email: string | null },
  identities: { provider: string; email: string | null }[],
) {
  const emails = new Set(parseList(process.env.ADMIN_EMAILS).map((item) => item.toLowerCase()));
  if (emails.size === 0) return false;
  const verified = [
    user.email,
    ...identities.filter((identity) => identity.provider === "google" || identity.provider === "discord").map((identity) => identity.email),
  ].filter((item): item is string => Boolean(item));
  return verified.some((email) => emails.has(email.toLowerCase()));
}
