"use server";

import { getDb, randomUUID } from "@/lib/supabase";
import { isAdminAuthenticated } from "@/lib/auth";
import { CreateCarData, DashboardStats, Reservation, Car, CheckIn, CheckOut, ReservationWithDetails } from "@/types";

async function requireAdmin() {
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin) {
    throw new Error("Unauthorized");
  }
}

// ==========================================
// Dashboard
// ==========================================

export async function getDashboardStats(): Promise<DashboardStats> {
  await requireAdmin();
  const db = getDb();

  const totalCars = (db.prepare("SELECT COUNT(*) as count FROM cars").get() as { count: number }).count;
  const availableCars = (db.prepare("SELECT COUNT(*) as count FROM cars WHERE status = 'available'").get() as { count: number }).count;
  const activeReservations = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status IN ('confirmed', 'checked_out')").get() as { count: number }).count;
  const pendingReturns = (db.prepare("SELECT COUNT(*) as count FROM reservations WHERE status = 'confirmed'").get() as { count: number }).count;

  return { totalCars, availableCars, activeReservations, pendingReturns };
}

// ==========================================
// Cars CRUD
// ==========================================

export async function adminCreateCar(data: CreateCarData) {
  await requireAdmin();
  const db = getDb();
  const now = new Date().toISOString();

  try {
    db.prepare(`
      INSERT INTO cars (id, make, model, year, license_plate, color, category, seats, transmission, fuel_type, mileage, image_url, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available', ?, ?)
    `).run(
      randomUUID(),
      data.make.trim(),
      data.model.trim(),
      data.year,
      data.license_plate.trim().toUpperCase(),
      data.color.trim(),
      data.category,
      data.seats,
      data.transmission,
      data.fuel_type,
      data.mileage,
      data.image_url || null,
      now,
      now
    );
    return { success: true };
  } catch (err: unknown) {
    if (err instanceof Error && err.message.includes("UNIQUE")) {
      return { error: "Já existe um carro com esta matrícula." };
    }
    return { error: "Erro ao criar o carro. Tente novamente." };
  }
}

export async function adminUpdateCar(carId: string, data: Partial<CreateCarData>) {
  await requireAdmin();
  const db = getDb();
  const now = new Date().toISOString();

  const fields: string[] = [];
  const values: unknown[] = [];

  if (data.make !== undefined) { fields.push("make = ?"); values.push(data.make.trim()); }
  if (data.model !== undefined) { fields.push("model = ?"); values.push(data.model.trim()); }
  if (data.year !== undefined) { fields.push("year = ?"); values.push(data.year); }
  if (data.license_plate !== undefined) { fields.push("license_plate = ?"); values.push(data.license_plate.trim().toUpperCase()); }
  if (data.color !== undefined) { fields.push("color = ?"); values.push(data.color.trim()); }
  if (data.category !== undefined) { fields.push("category = ?"); values.push(data.category); }
  if (data.seats !== undefined) { fields.push("seats = ?"); values.push(data.seats); }
  if (data.transmission !== undefined) { fields.push("transmission = ?"); values.push(data.transmission); }
  if (data.fuel_type !== undefined) { fields.push("fuel_type = ?"); values.push(data.fuel_type); }
  if (data.mileage !== undefined) { fields.push("mileage = ?"); values.push(data.mileage); }
  if (data.image_url !== undefined) { fields.push("image_url = ?"); values.push(data.image_url || null); }
  if (data.damage_notes !== undefined) { fields.push("damage_notes = ?"); values.push(data.damage_notes || null); }

  fields.push("updated_at = ?");
  values.push(now);
  values.push(carId);

  try {
    db.prepare(`UPDATE cars SET ${fields.join(", ")} WHERE id = ?`).run(...values);
    return { success: true };
  } catch {
    return { error: "Erro ao atualizar o carro." };
  }
}

export async function adminDeleteCar(carId: string) {
  await requireAdmin();
  const db = getDb();

  const active = db.prepare(
    "SELECT id FROM reservations WHERE car_id = ? AND status IN ('pending', 'confirmed', 'checked_out')"
  ).all(carId);

  if (active.length > 0) {
    return { error: "Não é possível apagar um carro com reservas ativas." };
  }

  try {
    db.prepare("DELETE FROM cars WHERE id = ?").run(carId);
    return { success: true };
  } catch {
    return { error: "Erro ao apagar o carro." };
  }
}

export async function adminUpdateCarStatus(carId: string, status: string) {
  await requireAdmin();
  const db = getDb();

  try {
    db.prepare("UPDATE cars SET status = ?, updated_at = ? WHERE id = ?").run(status, new Date().toISOString(), carId);
    return { success: true };
  } catch {
    return { error: "Erro ao atualizar o estado do carro." };
  }
}

// ==========================================
// Reservations Management
// ==========================================

export async function adminGetAllReservations(statusFilter?: string) {
  await requireAdmin();
  const db = getDb();

  let reservations: Reservation[];

  try {
    if (statusFilter && statusFilter !== "all") {
      reservations = db.prepare(
        "SELECT * FROM reservations WHERE status = ? ORDER BY created_at DESC"
      ).all(statusFilter) as Reservation[];
    } else {
      reservations = db.prepare(
        "SELECT * FROM reservations ORDER BY created_at DESC"
      ).all() as Reservation[];
    }
  } catch {
    return { error: "Erro ao carregar reservas.", reservations: [] as ReservationWithDetails[] };
  }

  const result: ReservationWithDetails[] = reservations.map((res) => {
    const car = db.prepare("SELECT * FROM cars WHERE id = ?").get(res.car_id) as Car;
    const checkin = db.prepare("SELECT * FROM checkins WHERE reservation_id = ?").get(res.id) as CheckIn | undefined;
    const checkout = db.prepare("SELECT * FROM checkouts WHERE reservation_id = ?").get(res.id) as CheckOut | undefined;

    return {
      ...res,
      car,
      checkin: checkin ? { ...checkin, has_damages: Boolean(checkin.has_damages) } : null,
      checkout: checkout ? { ...checkout, has_new_damages: Boolean(checkout.has_new_damages) } : null,
    };
  });

  return { error: null, reservations: result };
}

export async function adminCancelReservation(reservationId: string) {
  await requireAdmin();
  const db = getDb();

  const reservation = db.prepare("SELECT car_id, status FROM reservations WHERE id = ?").get(reservationId) as { car_id: string; status: string } | undefined;

  if (!reservation) {
    return { error: "Reserva não encontrada." };
  }

  if (reservation.status === "completed") {
    return { error: "Não é possível cancelar uma reserva já concluída." };
  }

  const now = new Date().toISOString();

  try {
    const transaction = db.transaction(() => {
      db.prepare("UPDATE reservations SET status = 'cancelled', updated_at = ? WHERE id = ?").run(now, reservationId);
      db.prepare("UPDATE cars SET status = 'available', updated_at = ? WHERE id = ?").run(now, reservation.car_id);
    });
    transaction();
    return { success: true };
  } catch {
    return { error: "Erro ao cancelar a reserva." };
  }
}
