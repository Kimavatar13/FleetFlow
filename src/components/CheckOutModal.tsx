"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X, AlertTriangle, CheckCircle } from "lucide-react";
import { FuelLevel, ReservationWithDetails } from "@/types";
import { FUEL_LEVEL_LABELS } from "@/lib/constants";
import { submitCheckout } from "@/actions/reservations";

interface CheckOutModalProps {
  reservation: ReservationWithDetails;
  onClose: () => void;
}

export default function CheckOutModal({ reservation, onClose }: CheckOutModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    mileage: reservation.checkin?.mileage || 0,
    fuel_level: "full" as FuelLevel,
    has_new_damages: false,
    damage_description: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const result = await submitCheckout({
        reservation_id: reservation.id,
        mileage: formData.mileage,
        fuel_level: formData.fuel_level,
        has_new_damages: formData.has_new_damages,
        damage_description: formData.has_new_damages ? formData.damage_description : undefined,
      });

      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setTimeout(() => {
          onClose();
          router.refresh();
        }, 2000);
      }
    } catch {
      setError("Ocorreu um erro ao realizar o check-out. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Check-out concluído!</h2>
          <p className="text-gray-600">
            O veículo <strong>{reservation.car.make} {reservation.car.model}</strong> foi devolvido com sucesso.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">Check-out — Devolução</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Check-in summary */}
        {reservation.checkin && (
          <div className="p-6 bg-gray-50 border-b">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Dados do Check-in</h3>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <p><span className="text-gray-500">Km inicial:</span> <strong>{reservation.checkin.mileage.toLocaleString()} km</strong></p>
              <p><span className="text-gray-500">Combustível:</span> <strong>{FUEL_LEVEL_LABELS[reservation.checkin.fuel_level]}</strong></p>
              <p><span className="text-gray-500">Danos:</span> <strong>{reservation.checkin.has_damages ? "Sim" : "Não"}</strong></p>
              {reservation.checkin.damage_description && (
                <p className="col-span-2"><span className="text-gray-500">Descrição:</span> {reservation.checkin.damage_description}</p>
              )}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              {error}
            </div>
          )}

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              Estado final do veículo
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quilometragem final *</label>
                <input
                  type="number"
                  required
                  min={reservation.checkin?.mileage || 0}
                  value={formData.mileage}
                  onChange={(e) => setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nível de combustível *</label>
                <select
                  required
                  value={formData.fuel_level}
                  onChange={(e) => setFormData({ ...formData, fuel_level: e.target.value as FuelLevel })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {Object.entries(FUEL_LEVEL_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.has_new_damages}
                  onChange={(e) => setFormData({ ...formData, has_new_damages: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700">O veículo apresenta novos danos</span>
              </label>
            </div>

            {formData.has_new_damages && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição dos novos danos *</label>
                <textarea
                  required={formData.has_new_damages}
                  value={formData.damage_description}
                  onChange={(e) => setFormData({ ...formData, damage_description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Descreva os novos danos..."
                />
              </div>
            )}
          </fieldset>

          <div className="flex gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "A processar..." : "Confirmar check-out"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
