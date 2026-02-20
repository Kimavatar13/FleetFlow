"use client";

import { useState, useEffect } from "react";
import { ReservationWithDetails } from "@/types";
import { adminGetAllReservations, adminCancelReservation } from "@/actions/admin";
import { FUEL_LEVEL_LABELS } from "@/lib/constants";
import StatusBadge from "@/components/StatusBadge";
import CheckOutModal from "@/components/CheckOutModal";
import { Calendar, Mail, AlertTriangle, Eye, X, Car, ClipboardCheck } from "lucide-react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";

export default function AdminReservationsPage() {
  const [reservations, setReservations] = useState<ReservationWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedReservation, setSelectedReservation] = useState<ReservationWithDetails | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [checkoutReservation, setCheckoutReservation] = useState<ReservationWithDetails | null>(null);
  const [error, setError] = useState("");

  const loadReservations = async (filter?: string) => {
    setLoading(true);
    const result = await adminGetAllReservations(filter);
    if (result.error) {
      setError(result.error);
    }
    setReservations(result.reservations as ReservationWithDetails[]);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    adminGetAllReservations(statusFilter).then((result) => {
      if (!cancelled) {
        if (result.error) setError(result.error);
        setReservations(result.reservations as ReservationWithDetails[]);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [statusFilter]);

  async function handleCancel(id: string) {
    const result = await adminCancelReservation(id);
    if (result.error) {
      setError(result.error);
    } else {
      setCancelId(null);
      loadReservations(statusFilter);
    }
  }

  function formatDate(dateStr: string) {
    return format(new Date(dateStr), "d MMM yyyy", { locale: pt });
  }

  const statuses: { value: string; label: string }[] = [
    { value: "all", label: "Todas" },
    { value: "pending", label: "Pendentes" },
    { value: "confirmed", label: "Confirmadas" },
    { value: "checked_out", label: "Em curso" },
    { value: "completed", label: "Concluídas" },
    { value: "cancelled", label: "Canceladas" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Gestão de Reservas</h1>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5" />
          {error}
          <button onClick={() => setError("")} className="ml-auto text-red-500 hover:text-red-700">✕</button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {statuses.map((s) => (
          <button
            key={s.value}
            onClick={() => setStatusFilter(s.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              statusFilter === s.value
                ? "bg-blue-600 text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-500">A carregar...</div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Nenhuma reserva encontrada.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Cliente</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Veículo</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Período</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reservations.map((res) => (
                  <tr key={res.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{res.customer_name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {res.customer_email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-900">{res.car.make} {res.car.model}</p>
                      <p className="text-xs text-gray-500">{res.car.license_plate}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-600 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDate(res.start_date)} → {formatDate(res.end_date)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={res.status} />
                        {((res.checkin?.has_damages) || (res.checkout?.has_new_damages)) && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded-full" title="Danos reportados">
                            <AlertTriangle className="w-3 h-3" />
                            Danos
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelectedReservation(res)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Ver detalhes"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {(res.status === "confirmed" || res.status === "checked_out") && !res.checkout && (
                          <button
                            onClick={() => setCheckoutReservation(res)}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition"
                            title="Fazer check-out"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                        )}
                        {res.status !== "completed" && res.status !== "cancelled" && (
                          <button
                            onClick={() => setCancelId(res.id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Cancelar"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Reservation detail modal */}
      {selectedReservation && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">Detalhes da reserva</h2>
              <button onClick={() => setSelectedReservation(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Client */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Cliente</h3>
                <p className="text-gray-900 font-medium">{selectedReservation.customer_name}</p>
                <p className="text-sm text-gray-600">{selectedReservation.customer_email}</p>
                {selectedReservation.customer_phone && (
                  <p className="text-sm text-gray-600">{selectedReservation.customer_phone}</p>
                )}
              </div>

              {/* Car */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Veículo</h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Car className="w-5 h-5 text-gray-400" />
                  </div>
                  <div>
                    <p className="font-medium">{selectedReservation.car.make} {selectedReservation.car.model} ({selectedReservation.car.year})</p>
                    <p className="text-sm text-gray-500">{selectedReservation.car.license_plate}</p>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Período</h3>
                <p className="text-gray-700">
                  {formatDate(selectedReservation.start_date)} → {formatDate(selectedReservation.end_date)}
                </p>
              </div>

              {/* Status */}
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Estado</h3>
                <StatusBadge status={selectedReservation.status} />
              </div>

              {/* Check-in */}
              {selectedReservation.checkin && (
                <div className={`p-4 rounded-lg ${selectedReservation.checkin.has_damages ? 'bg-red-50 border border-red-200' : 'bg-blue-50'}`}>
                  <h3 className={`text-sm font-semibold mb-2 ${selectedReservation.checkin.has_damages ? 'text-red-800' : 'text-blue-800'}`}>Check-in</h3>
                  <div className={`grid grid-cols-2 gap-2 text-sm ${selectedReservation.checkin.has_damages ? 'text-red-700' : 'text-blue-700'}`}>
                    <p>Km: <strong>{selectedReservation.checkin.mileage.toLocaleString()}</strong></p>
                    <p>Combustível: <strong>{FUEL_LEVEL_LABELS[selectedReservation.checkin.fuel_level]}</strong></p>
                    <p>Danos: <strong>{selectedReservation.checkin.has_damages ? "⚠️ Sim" : "Não"}</strong></p>
                    {selectedReservation.checkin.damage_description && (
                      <div className="col-span-2 mt-1 p-2 bg-white/60 rounded border border-red-100">
                        <p className="text-xs font-semibold text-red-800 mb-0.5">Descrição dos danos:</p>
                        <p className="text-sm text-red-700">{selectedReservation.checkin.damage_description}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Check-out */}
              {selectedReservation.checkout && (
                <div className={`p-4 rounded-lg ${selectedReservation.checkout.has_new_damages ? 'bg-orange-50 border border-orange-200' : 'bg-green-50'}`}>
                  <h3 className={`text-sm font-semibold mb-2 ${selectedReservation.checkout.has_new_damages ? 'text-orange-800' : 'text-green-800'}`}>Check-out</h3>
                  <div className={`grid grid-cols-2 gap-2 text-sm ${selectedReservation.checkout.has_new_damages ? 'text-orange-700' : 'text-green-700'}`}>
                    <p>Km: <strong>{selectedReservation.checkout.mileage.toLocaleString()}</strong></p>
                    <p>Combustível: <strong>{FUEL_LEVEL_LABELS[selectedReservation.checkout.fuel_level]}</strong></p>
                    <p>Novos danos: <strong>{selectedReservation.checkout.has_new_damages ? "⚠️ Sim" : "Não"}</strong></p>
                    {selectedReservation.checkout.damage_description && (
                      <div className="col-span-2 mt-1 p-2 bg-white/60 rounded border border-orange-100">
                        <p className="text-xs font-semibold text-orange-800 mb-0.5">Descrição dos novos danos:</p>
                        <p className="text-sm text-orange-700">{selectedReservation.checkout.damage_description}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Admin checkout button */}
              {(selectedReservation.status === "confirmed" || selectedReservation.status === "checked_out") && !selectedReservation.checkout && (
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSelectedReservation(null);
                      setCheckoutReservation(selectedReservation);
                    }}
                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition font-medium text-sm"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    Fazer check-out desta reserva
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Check-out modal */}
      {checkoutReservation && (
        <CheckOutModal
          reservation={checkoutReservation}
          onClose={() => {
            setCheckoutReservation(null);
            loadReservations(statusFilter);
          }}
        />
      )}

      {/* Cancel confirmation modal */}
      {cancelId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancelar reserva?</h3>
            <p className="text-gray-600 text-sm mb-6">
              A reserva será cancelada e o veículo ficará novamente disponível.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setCancelId(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm"
              >
                Voltar
              </button>
              <button
                onClick={() => handleCancel(cancelId)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm"
              >
                Cancelar reserva
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
