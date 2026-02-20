import { CarCategory, CarStatus, FuelLevel, FuelType, ReservationStatus, Transmission } from "@/types";

export const FUEL_LEVEL_LABELS: Record<FuelLevel, string> = {
  empty: "Vazio",
  quarter: "1/4",
  half: "1/2",
  three_quarter: "3/4",
  full: "Cheio",
};

export const CAR_CATEGORY_LABELS: Record<CarCategory, string> = {
  sedan: "Sedan",
  suv: "SUV",
  compacto: "Compacto",
  "utilitário": "Utilitário",
  van: "Van",
  luxo: "Luxo",
};

export const CAR_STATUS_LABELS: Record<CarStatus, string> = {
  available: "Disponível",
  reserved: "Reservado",
  checked_out: "Em uso",
  maintenance: "Manutenção",
};

export const CAR_STATUS_COLORS: Record<CarStatus, string> = {
  available: "bg-green-100 text-green-800",
  reserved: "bg-yellow-100 text-yellow-800",
  checked_out: "bg-blue-100 text-blue-800",
  maintenance: "bg-red-100 text-red-800",
};

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  pending: "Pendente",
  confirmed: "Confirmada",
  checked_out: "Em curso",
  completed: "Concluída",
  cancelled: "Cancelada",
};

export const RESERVATION_STATUS_COLORS: Record<ReservationStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-green-100 text-green-800",
  checked_out: "bg-blue-100 text-blue-800",
  completed: "bg-gray-100 text-gray-800",
  cancelled: "bg-red-100 text-red-800",
};

export const TRANSMISSION_LABELS: Record<Transmission, string> = {
  automatic: "Automático",
  manual: "Manual",
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  gasolina: "Gasolina",
  "gasóleo": "Gasóleo",
  "elétrico": "Elétrico",
  "híbrido": "Híbrido",
};
