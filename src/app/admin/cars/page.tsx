"use client";

import { useState, useEffect } from "react";
import { Car, CarStatus } from "@/types";
import { getAllCars } from "@/actions/cars";
import { adminDeleteCar, adminUpdateCarStatus } from "@/actions/admin";
import { CAR_CATEGORY_LABELS, CAR_STATUS_LABELS, CAR_STATUS_COLORS, FUEL_TYPE_LABELS, TRANSMISSION_LABELS } from "@/lib/constants";
import { Plus, Pencil, Trash2, AlertTriangle, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function AdminCarsPage() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const loadCars = async () => {
    setLoading(true);
    const data = await getAllCars();
    setCars(data);
    setLoading(false);
  };

  useEffect(() => {
    let cancelled = false;
    getAllCars().then((data) => {
      if (!cancelled) {
        setCars(data);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  async function handleDelete(carId: string) {
    const result = await adminDeleteCar(carId);
    if (result.error) {
      setError(result.error);
    } else {
      setDeleteId(null);
      loadCars();
    }
  }

  async function handleStatusChange(carId: string, status: CarStatus) {
    await adminUpdateCarStatus(carId, status);
    loadCars();
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Gestão da Frota</h1>
        <Link
          href="/admin/cars/new"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          Adicionar carro
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5" />
          {error}
          <button onClick={() => setError("")} className="ml-auto text-red-500 hover:text-red-700">✕</button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-500">A carregar...</div>
      ) : cars.length === 0 ? (
        <div className="text-center py-12 text-gray-500">Nenhum carro registado.</div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Veículo</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Matrícula</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Categoria</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Lugares</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Combustível</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Km</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Estado</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {cars.map((car) => (
                  <tr key={car.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900">{car.make} {car.model}</p>
                        <p className="text-xs text-gray-500">{car.year} · {car.color} · {TRANSMISSION_LABELS[car.transmission]}</p>
                        {car.damage_notes && (
                          <div className="mt-1 flex items-start gap-1">
                            <AlertCircle className="w-3.5 h-3.5 text-red-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-red-600 whitespace-pre-line line-clamp-2">{car.damage_notes}</p>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-gray-700">{car.license_plate}</td>
                    <td className="px-4 py-3 text-gray-600">{CAR_CATEGORY_LABELS[car.category]}</td>
                    <td className="px-4 py-3 text-gray-600">{car.seats}</td>
                    <td className="px-4 py-3 text-gray-600">{FUEL_TYPE_LABELS[car.fuel_type]}</td>
                    <td className="px-4 py-3 text-gray-600">{car.mileage.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <select
                        value={car.status}
                        onChange={(e) => handleStatusChange(car.id, e.target.value as CarStatus)}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${CAR_STATUS_COLORS[car.status]}`}
                      >
                        <option value="available">{CAR_STATUS_LABELS.available}</option>
                        <option value="reserved">{CAR_STATUS_LABELS.reserved}</option>
                        <option value="checked_out">{CAR_STATUS_LABELS.checked_out}</option>
                        <option value="maintenance">{CAR_STATUS_LABELS.maintenance}</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/cars/${car.id}`}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Editar"
                        >
                          <Pencil className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteId(car.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Apagar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Apagar carro?</h3>
            <p className="text-gray-600 text-sm mb-6">
              Esta ação é irreversível. O carro será removido permanentemente da frota.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm"
              >
                Apagar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
