"use client";

import { useState } from "react";
import { lookupReservationsByEmail } from "@/actions/reservations";
import { ReservationWithDetails } from "@/types";
import { FUEL_LEVEL_LABELS } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import CheckOutModal from "@/components/CheckOutModal";
import { Search, Car, Calendar, Mail } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export default function ReservationsPage() {
  const [email, setEmail] = useState("");
  const [reservations, setReservations] = useState<ReservationWithDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [checkoutReservation, setCheckoutReservation] = useState<ReservationWithDetails | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await lookupReservationsByEmail(email);

    if (result.error) {
      setError(result.error);
    }

    setReservations(result.reservations || []);
    setSearched(true);
    setLoading(false);
  }

  function formatDate(dateStr: string) {
    return format(new Date(dateStr), "d 'de' MMMM, yyyy", { locale: pt });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">As minhas reservas</h1>
        <p className="text-gray-600">
          Introduza o email utilizado na reserva para consultar e fazer check-out.
        </p>
      </div>

      {/* Email search */}
      <form onSubmit={handleSearch} className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemplo.com"
              className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            {loading ? "A procurar..." : "Procurar"}
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </form>

      {/* Results */}
      {searched && reservations.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Nenhuma reserva encontrada para este email.</p>
        </div>
      )}

      {reservations.length > 0 && (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <div key={reservation.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                      <Car className="w-6 h-6 text-gray-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {reservation.car.make} {reservation.car.model}
                      </h3>
                      <p className="text-sm text-gray-500">{reservation.car.license_plate}</p>
                    </div>
                  </div>
                  <StatusBadge status={reservation.status} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">
                      {formatDate(reservation.start_date)} → {formatDate(reservation.end_date)}
                    </span>
                  </div>
                </div>

                {/* Check-in info */}
                {reservation.checkin && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                    <h4 className="text-sm font-semibold text-blue-800 mb-2">Check-in</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-blue-700">
                      <p>Km: <strong>{reservation.checkin.mileage.toLocaleString()}</strong></p>
                      <p>Combustível: <strong>{FUEL_LEVEL_LABELS[reservation.checkin.fuel_level]}</strong></p>
                      <p>Danos: <strong>{reservation.checkin.has_damages ? "Sim" : "Não"}</strong></p>
                      {reservation.checkin.damage_description && (
                        <p className="col-span-full">Descrição: {reservation.checkin.damage_description}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Check-out info */}
                {reservation.checkout && (
                  <div className="mt-3 p-4 bg-green-50 rounded-lg">
                    <h4 className="text-sm font-semibold text-green-800 mb-2">Check-out</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm text-green-700">
                      <p>Km: <strong>{reservation.checkout.mileage.toLocaleString()}</strong></p>
                      <p>Combustível: <strong>{FUEL_LEVEL_LABELS[reservation.checkout.fuel_level]}</strong></p>
                      <p>Novos danos: <strong>{reservation.checkout.has_new_damages ? "Sim" : "Não"}</strong></p>
                      {reservation.checkout.damage_description && (
                        <p className="col-span-full">Descrição: {reservation.checkout.damage_description}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Check-out button */}
                {(reservation.status === "confirmed" || reservation.status === "checked_out") && !reservation.checkout && (
                  <div className="mt-4">
                    <button
                      onClick={() => setCheckoutReservation(reservation)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium text-sm"
                    >
                      Fazer check-out
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Check-out modal */}
      {checkoutReservation && (
        <CheckOutModal
          reservation={checkoutReservation}
          onClose={() => {
            setCheckoutReservation(null);
            // Refresh data
            if (email) {
              lookupReservationsByEmail(email).then((result) => {
                setReservations(result.reservations || []);
              });
            }
          }}
        />
      )}
    </div>
  );
}
