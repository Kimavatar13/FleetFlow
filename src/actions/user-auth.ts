"use server";

import { getDb, randomUUID } from "@/lib/supabase";
import { createUserToken, setUserCookie, removeUserCookie, getUserSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function registerUser(name: string, email: string, password: string) {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();
  const trimmedName = name.trim();

  if (!trimmedName || !normalizedEmail || !password) {
    return { error: "Todos os campos são obrigatórios." };
  }

  if (password.length < 6) {
    return { error: "A palavra-passe deve ter pelo menos 6 caracteres." };
  }

  // Check if user already exists
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(normalizedEmail);
  if (existing) {
    return { error: "Já existe uma conta com este email." };
  }

  const id = randomUUID();
  const passwordHash = await bcrypt.hash(password, 10);
  const now = new Date().toISOString();

  try {
    db.prepare(
      "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(id, normalizedEmail, trimmedName, passwordHash, now);

    const token = await createUserToken(id, normalizedEmail, trimmedName);
    await setUserCookie(token);

    return { success: true };
  } catch {
    return { error: "Erro ao criar a conta. Tente novamente." };
  }
}

export async function loginUser(email: string, password: string) {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail || !password) {
    return { error: "Email e palavra-passe são obrigatórios." };
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(normalizedEmail) as {
    id: string;
    email: string;
    name: string;
    password_hash: string;
  } | undefined;

  if (!user) {
    return { error: "Email ou palavra-passe incorretos." };
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);
  if (!validPassword) {
    return { error: "Email ou palavra-passe incorretos." };
  }

  const token = await createUserToken(user.id, user.email, user.name);
  await setUserCookie(token);

  return { success: true };
}

export async function logoutUser() {
  await removeUserCookie();
  return { success: true };
}

export async function getCurrentUser() {
  const session = await getUserSession();
  return session;
}
