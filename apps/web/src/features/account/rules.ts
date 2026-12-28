export const destinations = [
  "/dashboard",
  "/mock",
  "/dashboard/exams",
  "/dashboard/discover",
  "/profile",
  "/settings",
  "/onboarding",
];
export function destination(value: unknown) {
  return typeof value === "string" &&
    (destinations.includes(value) ||
      /^\/dashboard\/exams(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){1,2}$/.test(value))
    ? value
    : "/dashboard";
}
export function validName(value: string, limit = 100) {
  return (
    value.trim().length > 0 && value.length <= limit && !/\p{Cc}/u.test(value)
  );
}
export function validEmail(value: string) {
  return value.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
}
export function validPassword(value: string) {
  return (
    Array.from(value).length >= 12 &&
    new TextEncoder().encode(value).length <= 72
  );
}
export function validTargets(ids: unknown): ids is string[] {
  return (
    Array.isArray(ids) &&
    ids.length <= 100 &&
    ids.every(
      (id) =>
        typeof id === "string" &&
        /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id),
    )
  );
}
const permissions = {
  staff: ["admin", "editor", "translator", "support", "subject_expert"],
  draft: ["editor", "admin"],
  verify: ["subject_expert", "admin"],
  publish: ["admin"],
  translate: ["translator", "admin"],
};
export type Permission = keyof typeof permissions;
export function permitted(roles: string[], permission: Permission) {
  return permissions[permission].some((role) => roles.includes(role));
}
