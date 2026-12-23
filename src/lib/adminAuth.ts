import { auth } from "@/auth";
import type { UserRole } from "@/models/User";

export interface AdminSession {
  id: string;
  username: string;
  name?: string;
  role: UserRole;
}

export async function getAdminSession(
  _request?: Request
): Promise<AdminSession | null> {
  void _request;
  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return null;
  }
  const role: UserRole =
    session.user.role === "admin" ||
    session.user.role === "editor" ||
    session.user.role === "reporter"
      ? session.user.role
      : "admin";

  return {
    id: session.user.id || email,
    username: email,
    name: session.user.name ?? undefined,
    role,
  };
}

export async function isAdminAuthenticated(
  request?: Request
): Promise<boolean> {
  const session = await getAdminSession(request);
  return session !== null;
}

export async function isAdminRole(request?: Request): Promise<boolean> {
  const session = await getAdminSession(request);
  return session !== null && session.role === "admin";
}
