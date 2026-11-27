// Shared by middleware, server code and client components. Contains no secrets.
export type Role = "admin" | "reception" | "member";

export type Profile = {
  id: string;
  role: Role;
  full_name: string;
  email: string | null;
  phone: string | null;
  is_active: boolean;
};

// Where each role lands after logging in.
export const ROLE_HOME: Record<Role, string> = {
  admin: "/admin",
  reception: "/reception",
  member: "/member",
};

// Which URL prefixes each role may open.
export const ROLE_ACCESS: Record<Role, string[]> = {
  admin: ["/admin", "/reception"],
  reception: ["/reception"],
  member: ["/member"],
};

export const PROTECTED_PREFIXES = ["/admin", "/reception", "/member"];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(prefix + "/");
}

export function isProtectedPath(pathname: string) {
  return PROTECTED_PREFIXES.some((p) => matches(pathname, p));
}

export function canAccess(role: Role, pathname: string) {
  return ROLE_ACCESS[role].some((p) => matches(pathname, p));
}

// Only allow redirects to paths inside this site (blocks open-redirect tricks).
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }
  return next;
}
