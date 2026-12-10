import type { DemoUser, Role } from "@/types";

/**
 * Auth contract. DEMO MODE keeps a fake session in localStorage (see store/app-store.ts)
 * and never sends credentials anywhere; passwords are validated but not stored.
 * Production: implement with Supabase Auth (email/password + OAuth); the role lives in
 * `profiles.role` and is enforced by Row Level Security, not by the client.
 */
export interface AuthProvider {
  signUp(input: { name: string; email: string; password: string; country: string; role: Role }): Promise<DemoUser>;
  signIn(input: { email: string; password: string }): Promise<DemoUser>;
  signOut(): Promise<void>;
}

export const canManageBusiness = (user: DemoUser | null, ownerId: string) => !!user && (user.role === "admin" || (user.role === "entrepreneur" && user.id === ownerId));
export const canModerate = (user: DemoUser | null) => user?.role === "admin";
