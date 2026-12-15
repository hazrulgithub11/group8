"use client";

import { useSession as useBetterAuthSession } from "@/lib/auth-client";
import { isAdmin, normalizeRole } from "@/lib/rbac";
import type { UserRole } from "@/types/auth";

export interface ClientSessionState {
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  role: UserRole | null;
  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    role: UserRole;
  } | null;
  error: Error | null;
  refetch: () => void;
}

export function useSession(): ClientSessionState {
  const { data, isPending, error, refetch } = useBetterAuthSession();

  const user = data?.user
    ? {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        emailVerified: data.user.emailVerified,
        image: data.user.image ?? null,
        role: normalizeRole(data.user.role),
      }
    : null;

  return {
    isLoading: isPending,
    isAuthenticated: user !== null,
    isAdmin: isAdmin(user?.role),
    role: user?.role ?? null,
    user,
    error: error ? new Error(error.message) : null,
    refetch,
  };
}
