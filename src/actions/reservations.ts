"use server";

import { getDb, randomUUID } from "@/lib/supabase";
import { CreateReservationData, CheckOutData, ReservationWithDetails, Car, CheckIn, CheckOut, Reservation } from "@/types";

export async function createReservation(data: CreateReservationData) {
  const db = getDb();

  // Validate dates
  if (data.end_date < data.start_date) {
    return { error: "A data de fim deve ser posterior à data de início." };
  }

  // Check for conflicting reservations
  const conflicts = db.prepare(`
    SELECT id FROM reservations
    WHERE car_id = ?
      AND status IN ('pending', 'confirmed', 'checked_out')
      AND start_date <= ?
      AND end_date >= ?
  `).all(data.car_id, data.end_date, data.start_date);

  if (conflicts.length > 0) {
    return { error: "Este carro já está reservado para as datas selecionadas." };
  }

  const reservationId = randomUUID();
  const checkinId = randomUUID();
  const now = new Date().toISOString();

  try {
    const transaction = db.transaction(() => {
      // Create reservation
      db.prepare(`
        INSERT INTO reservations (id, car_id, customer_email, customer_name, customer_phone, start_date, end_date, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?)
      `).run(
        reservationId,
        data.car_id,
        data.customer_email.toLowerCase().trim(),
        data.customer_name.trim(),
        data.customer_phone || null,
        data.start_date,
        data.end_date,
        now,
        now
      );

      // Create check-in record
      db.prepare(`
        INSERT INTO checkins (id, reservation_id, mileage, fuel_level, has_damages, damage_description, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        checkinId,
        reservationId,
        data.mileage,
        data.fuel_level,
        data.has_damages ? 1 : 0,
        data.damage_description || null,
        now
      );

      // Update car status and damage notes if damages reported
      if (data.has_damages && data.damage_description) {
        const car = db.prepare("SELECT damage_notes FROM cars WHERE id = ?").get(data.car_id) as { damage_notes: string | null };
        const dateLabel = new Date().toLocaleDateString('pt-PT');
        const newNote = `[Check-in ${dateLabel}] ${data.damage_description}`;
        const updatedNotes = car.damage_notes ? `${car.damage_notes}\n${newNote}` : newNote;
        db.prepare(`
          UPDATE cars SET status = 'reserved', damage_notes = ?, updated_at = ? WHERE id = ?
        `).run(updatedNotes, now, data.car_id);
      } else {
        db.prepare(`
          UPDATE cars SET status = 'reserved', updated_at = ? WHERE id = ?
        `).run(now, data.car_id);
      }
    });

    transaction();
    return { success: true, reservationId };
  } catch {
    return { error: "Erro ao criar a reserva. Tente novamente." };
  }
}

export async function lookupReservationsByEmail(email: string) {
  const db = getDb();
  const normalizedEmail = email.toLowerCase().trim();

  if (!normalizedEmail) {
    return { error: "Por favor introduza o seu email.", reservations: [] };
  }

  const reservations = db.prepare(`
    SELECT * FROM reservations
    WHERE customer_email = ?
    ORDER BY created_at DESC
  `).all(normalizedEmail) as Reservation[];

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

  return { reservations: result };
}

export async function submitCheckout(data: CheckOutData) {
  const db = getDb();

  const reservation = db.prepare("SELECT * FROM reservations WHERE id = ?").get(data.reservation_id) as Reservation | undefined;

  if (!reservation) {
    return { error: "Reserva não encontrada." };
  }

  if (reservation.status === "completed") {
    return { error: "Esta reserva já foi concluída." };
  }

  if (reservation.status === "cancelled") {
    return { error: "Esta reserva foi cancelada." };
  }

  // Validate mileage
  const checkin = db.prepare("SELECT * FROM checkins WHERE reservation_id = ?").get(data.reservation_id) as CheckIn | undefined;
  if (checkin && data.mileage < checkin.mileage) {
    return { error: "A quilometragem final não pode ser inferior à quilometragem inicial." };
  }

  const now = new Date().toISOString();

  try {
    const transaction = db.transaction(() => {
      // Create check-out record
      db.prepare(`
        INSERT INTO checkouts (id, reservation_id, mileage, fuel_level, has_new_damages, damage_description, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        randomUUID(),
        data.reservation_id,
        data.mileage,
        data.fuel_level,
        data.has_new_damages ? 1 : 0,
        data.damage_description || null,
        now
      );

      // Update reservation status
      db.prepare("UPDATE reservations SET status = 'completed', updated_at = ? WHERE id = ?").run(now, data.reservation_id);

      // Update car status, mileage and damage notes
      if (data.has_new_damages && data.damage_description) {
        const car = db.prepare("SELECT damage_notes FROM cars WHERE id = ?").get(reservation.car_id) as { damage_notes: string | null };
        const dateLabel = new Date().toLocaleDateString('pt-PT');
        const newNote = `[Check-out ${dateLabel}] ${data.damage_description}`;
        const updatedNotes = car.damage_notes ? `${car.damage_notes}\n${newNote}` : newNote;
        db.prepare("UPDATE cars SET status = 'available', mileage = ?, damage_notes = ?, updated_at = ? WHERE id = ?").run(data.mileage, updatedNotes, now, reservation.car_id);
      } else {
        db.prepare("UPDATE cars SET status = 'available', mileage = ?, updated_at = ? WHERE id = ?").run(data.mileage, now, reservation.car_id);
      }
    });

    transaction();
    return { success: true };
  } catch {
    return { error: "Erro ao registar o check-out. Tente novamente." };
  }
}
