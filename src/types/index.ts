// ==========================================
// FleetFlow — Database Types
// ==========================================

export type FuelLevel = "empty" | "quarter" | "half" | "three_quarter" | "full";

export type CarCategory =
  | "sedan"
  | "suv"
  | "compacto"
  | "utilitário"
  | "van"
  | "luxo";

export type CarStatus =
  | "available"
  | "reserved"
  | "checked_out"
  | "maintenance";

export type Transmission = "automatic" | "manual";

export type FuelType = "gasolina" | "gasóleo" | "elétrico" | "híbrido";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "checked_out"
  | "completed"
  | "cancelled";

// ==========================================
// Database Row Types
// ==========================================

export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  category: CarCategory;
  seats: number;
  transmission: Transmission;
  fuel_type: FuelType;
  mileage: number;
  status: CarStatus;
  image_url: string | null;
  damage_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Reservation {
  id: string;
  car_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string | null;
  start_date: string;
  end_date: string;
  status: ReservationStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CheckIn {
  id: string;
  reservation_id: string;
  mileage: number;
  fuel_level: FuelLevel;
  has_damages: boolean;
  damage_description: string | null;
  created_at: string;
}

export interface CheckOut {
  id: string;
  reservation_id: string;
  mileage: number;
  fuel_level: FuelLevel;
  has_new_damages: boolean;
  damage_description: string | null;
  created_at: string;
}

// ==========================================
// Joined / Extended Types
// ==========================================

export interface ReservationWithCar extends Reservation {
  car: Car;
}

export interface ReservationWithDetails extends Reservation {
  car: Car;
  checkin: CheckIn | null;
  checkout: CheckOut | null;
}

// ==========================================
// Form Data Types
// ==========================================

export interface CreateReservationData {
  car_id: string;
  customer_email: string;
  customer_name: string;
  customer_phone?: string;
  start_date: string;
  end_date: string;
  mileage: number;
  fuel_level: FuelLevel;
  has_damages: boolean;
  damage_description?: string;
}

export interface CheckOutData {
  reservation_id: string;
  mileage: number;
  fuel_level: FuelLevel;
  has_new_damages: boolean;
  damage_description?: string;
}

export interface CreateCarData {
  make: string;
  model: string;
  year: number;
  license_plate: string;
  color: string;
  category: CarCategory;
  seats: number;
  transmission: Transmission;
  fuel_type: FuelType;
  mileage: number;
  image_url?: string;
  damage_notes?: string;
}

// ==========================================
// Dashboard Stats
// ==========================================

export interface DashboardStats {
  totalCars: number;
  availableCars: number;
  activeReservations: number;
  pendingReturns: number;
}
