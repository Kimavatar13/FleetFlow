"use server";

import { createAdminToken, setAdminCookie, removeAdminCookie } from "@/lib/auth";

export async function adminLogin(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (email !== adminEmail || password !== adminPassword) {
    return { error: "Credenciais inválidas." };
  }

  const token = await createAdminToken();
  await setAdminCookie(token);

  return { success: true };
}

export async function adminLogout() {
  await removeAdminCookie();
  return { success: true };
}
