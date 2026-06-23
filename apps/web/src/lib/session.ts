import { getRequest } from "@tanstack/react-start/server";
import { auth } from "@therollingdough/auth";

export async function getServerSession() {
  const request = getRequest();
  if (!request) return null;
  
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  
  return session;
}

export async function requireOwnerSession() {
  const session = await getServerSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
