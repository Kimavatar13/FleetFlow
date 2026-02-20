"use server";

import { getDb } from "@/lib/supabase";
import { Car } from "@/types";

export async function getAvailableCars(startDate?: string, endDate?: string): Promise<Car[]> {
  const db = getDb();

  if (startDate && endDate) {
    const cars = db.prepare(`
      SELECT * FROM cars
      WHERE status = 'available'
        AND id NOT IN (
          SELECT car_id FROM reservations
          WHERE status IN ('pending', 'confirmed', 'checked_out')
            AND start_date <= ?
            AND end_date >= ?
        )
      ORDER BY make
    `).all(endDate, startDate) as Car[];

    return cars;
  }

  const cars = db.prepare(`
    SELECT * FROM cars
    WHERE status = 'available'
    ORDER BY make
  `).all() as Car[];

  return cars;
}

export async function getAllCars(): Promise<Car[]> {
  const db = getDb();
  return db.prepare("SELECT * FROM cars ORDER BY make").all() as Car[];
}
