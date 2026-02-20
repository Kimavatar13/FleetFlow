"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { adminUpdateCar } from "@/actions/admin";
import { Car, CarCategory, Transmission, FuelType } from "@/types";
import { CAR_CATEGORY_LABELS, TRANSMISSION_LABELS, FUEL_TYPE_LABELS } from "@/lib/constants";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { use } from "react";

export default function AdminEditCarPage({ params }: { params: Promise<{ carId: string }> }) {
  const { carId } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    make: "",
    model: "",
    year: new Date().getFullYear(),
    license_plate: "",
    color: "",
    category: "sedan" as CarCategory,
    seats: 5,
    transmission: "manual" as Transmission,
    fuel_type: "gasolina" as FuelType,
    mileage: 0,
    image_url: "",
    damage_notes: "",
  });

  useEffect(() => {
    // Fetch car data via API route
    fetch(`/api/cars/${carId}`)
      .then((res) => res.json())
      .then((car: Car) => {
        if (car) {
          setFormData({
            make: car.make,
            model: car.model,
            year: car.year,
            license_plate: car.license_plate,
            color: car.color,
            category: car.category,
            seats: car.seats,
            transmission: car.transmission,
            fuel_type: car.fuel_type,
            mileage: car.mileage,
            image_url: car.image_url || "",
            damage_notes: car.damage_notes || "",
          });
        }
        setFetching(false);
      })
      .catch(() => {
        setError("Erro ao carregar dados do carro.");
        setFetching(false);
      });
  }, [carId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await adminUpdateCar(carId, formData);

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/admin/cars");
    }
  }

  if (fetching) {
    return <div className="text-center py-12 text-gray-500">A carregar...</div>;
  }

  return (
    <div className="max-w-2xl">
      <Link
        href="/admin/cars"
        className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Voltar à frota
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Editar carro</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Marca *</label>
            <input
              type="text"
              required
              value={formData.make}
              onChange={(e) => setFormData({ ...formData, make: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Modelo *</label>
            <input
              type="text"
              required
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ano *</label>
            <input
              type="number"
              required
              min={1990}
              max={2030}
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || 2024 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Matrícula *</label>
            <input
              type="text"
              required
              value={formData.license_plate}
              onChange={(e) => setFormData({ ...formData, license_plate: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Cor *</label>
            <input
              type="text"
              required
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria *</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as CarCategory })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(CAR_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Lugares *</label>
            <input
              type="number"
              required
              min={1}
              max={15}
              value={formData.seats}
              onChange={(e) => setFormData({ ...formData, seats: parseInt(e.target.value) || 5 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Transmissão *</label>
            <select
              required
              value={formData.transmission}
              onChange={(e) => setFormData({ ...formData, transmission: e.target.value as Transmission })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(TRANSMISSION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Combustível *</label>
            <select
              required
              value={formData.fuel_type}
              onChange={(e) => setFormData({ ...formData, fuel_type: e.target.value as FuelType })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {Object.entries(FUEL_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quilometragem</label>
            <input
              type="number"
              min={0}
              value={formData.mileage}
              onChange={(e) => setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL da imagem (opcional)</label>
          <input
            type="url"
            value={formData.image_url}
            onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="https://..."
          />
        </div>

        {/* Damage notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Notas de danos
          </label>
          {formData.damage_notes ? (
            <div className="mb-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-xs font-semibold text-red-700 mb-1">⚠️ Danos registados:</p>
              <p className="text-sm text-red-600 whitespace-pre-line">{formData.damage_notes}</p>
            </div>
          ) : (
            <p className="text-sm text-gray-400 mb-2">Nenhum dano registado.</p>
          )}
          <textarea
            value={formData.damage_notes}
            onChange={(e) => setFormData({ ...formData, damage_notes: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Notas sobre danos do veículo (atualizado automaticamente nos check-ins/check-outs)..."
          />
        </div>

        <div className="flex gap-3 pt-4 border-t">
          <Link
            href="/admin/cars"
            className="flex-1 text-center px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium disabled:opacity-50"
          >
            {loading ? "A guardar..." : "Guardar alterações"}
          </button>
        </div>
      </form>
    </div>
  );
}
