import Database from "better-sqlite3";
import path from "path";
import { randomUUID } from "crypto";

const DB_PATH = path.join(process.cwd(), "data", "fleetflow.db");

// Ensure data directory exists
import fs from "fs";
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Singleton database connection
let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.pragma("foreign_keys = ON");
    initializeDatabase(_db);
  }
  return _db;
}

function initializeDatabase(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cars (
      id TEXT PRIMARY KEY,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      year INTEGER NOT NULL,
      license_plate TEXT UNIQUE NOT NULL,
      color TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL CHECK (category IN ('sedan','suv','compacto','utilitário','van','luxo')),
      seats INTEGER NOT NULL DEFAULT 5,
      transmission TEXT NOT NULL DEFAULT 'manual' CHECK (transmission IN ('automatic','manual')),
      fuel_type TEXT NOT NULL DEFAULT 'gasolina' CHECK (fuel_type IN ('gasolina','gasóleo','elétrico','híbrido')),
      mileage INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available','reserved','checked_out','maintenance')),
      image_url TEXT,
      damage_notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
      customer_email TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','checked_out','completed','cancelled')),
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      CHECK (end_date >= start_date)
    );

    CREATE TABLE IF NOT EXISTS checkins (
      id TEXT PRIMARY KEY,
      reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
      mileage INTEGER NOT NULL,
      fuel_level TEXT NOT NULL CHECK (fuel_level IN ('empty','quarter','half','three_quarter','full')),
      has_damages INTEGER NOT NULL DEFAULT 0,
      damage_description TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS checkouts (
      id TEXT PRIMARY KEY,
      reservation_id TEXT NOT NULL REFERENCES reservations(id) ON DELETE CASCADE,
      mileage INTEGER NOT NULL,
      fuel_level TEXT NOT NULL CHECK (fuel_level IN ('empty','quarter','half','three_quarter','full')),
      has_new_damages INTEGER NOT NULL DEFAULT 0,
      damage_description TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_reservations_email ON reservations(customer_email);
    CREATE INDEX IF NOT EXISTS idx_reservations_car_dates ON reservations(car_id, start_date, end_date);
    CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations(status);
    CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
    CREATE INDEX IF NOT EXISTS idx_checkins_reservation ON checkins(reservation_id);
    CREATE INDEX IF NOT EXISTS idx_checkouts_reservation ON checkouts(reservation_id);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);

  // Seed cars if table is empty
  const count = db.prepare("SELECT COUNT(*) as count FROM cars").get() as { count: number };
  if (count.count === 0) {
    const insert = db.prepare(`
      INSERT INTO cars (id, make, model, year, license_plate, color, category, seats, transmission, fuel_type, mileage, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
    `);

    const seedCars = [
      ["Toyota", "Corolla", 2023, "AA-12-BB", "Branco", "sedan", 5, "automatic", "gasolina", 25000],
      ["Volkswagen", "Golf", 2022, "CC-34-DD", "Preto", "compacto", 5, "manual", "gasóleo", 42000],
      ["BMW", "X3", 2024, "EE-56-FF", "Azul", "suv", 5, "automatic", "gasóleo", 12000],
      ["Mercedes", "Classe A", 2023, "GG-78-HH", "Cinzento", "luxo", 5, "automatic", "gasolina", 18000],
      ["Renault", "Clio", 2022, "II-90-JJ", "Vermelho", "compacto", 5, "manual", "gasolina", 55000],
      ["Ford", "Transit", 2021, "KK-11-LL", "Branco", "van", 3, "manual", "gasóleo", 78000],
      ["Peugeot", "3008", 2023, "MM-22-NN", "Verde", "suv", 5, "automatic", "gasóleo", 30000],
      ["Fiat", "500", 2024, "OO-33-PP", "Amarelo", "compacto", 4, "manual", "gasolina", 5000],
      ["Audi", "A4", 2023, "QQ-44-RR", "Preto", "sedan", 5, "automatic", "gasóleo", 22000],
      ["Citroën", "Berlingo", 2022, "SS-55-TT", "Azul", "utilitário", 5, "manual", "gasóleo", 61000],
    ];

    const insertMany = db.transaction((cars: (string | number)[][]) => {
      for (const car of cars) {
        insert.run(randomUUID(), ...car);
      }
    });

    insertMany(seedCars);
  }
}

export { randomUUID };
