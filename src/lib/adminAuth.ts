import { auth } from "@/auth";

export interface AdminSession {
  username: string;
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
  return { username: email };
}

export async function isAdminAuthenticated(
  request?: Request
): Promise<boolean> {
  const session = await getAdminSession(request);
  return session !== null;
}
