import Image from "next/image";
import { Car } from "@/types";
import { CAR_CATEGORY_LABELS, FUEL_TYPE_LABELS, TRANSMISSION_LABELS } from "@/lib/constants";
import { Car as CarIcon, Fuel, Users, Settings } from "lucide-react";

interface CarCardProps {
  car: Car;
  onSelect: (car: Car) => void;
}

export default function CarCard({ car, onSelect }: CarCardProps) {
  return (
    <div
      onClick={() => onSelect(car)}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group"
    >
      {/* Image */}
      <div className="aspect-video bg-gray-100 flex items-center justify-center">
        {car.image_url ? (
          <Image
            src={car.image_url}
            alt={`${car.make} ${car.model}`}
            className="w-full h-full object-cover"
            width={400}
            height={225}
            unoptimized
          />
        ) : (
          <CarIcon className="w-16 h-16 text-gray-300 group-hover:text-blue-300 transition-colors" />
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {car.make} {car.model}
        </h3>
        <p className="text-sm text-gray-500 mb-3">{car.year} · {car.license_plate}</p>

        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-gray-400" />
            {car.seats} lugares
          </div>
          <div className="flex items-center gap-1.5">
            <Settings className="w-4 h-4 text-gray-400" />
            {TRANSMISSION_LABELS[car.transmission]}
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="w-4 h-4 text-gray-400" />
            {FUEL_TYPE_LABELS[car.fuel_type]}
          </div>
          <div className="flex items-center gap-1.5">
            <CarIcon className="w-4 h-4 text-gray-400" />
            {CAR_CATEGORY_LABELS[car.category]}
          </div>
        </div>

        <div className="mt-4">
          <span className="inline-block bg-green-100 text-green-800 text-xs font-medium px-2.5 py-1 rounded-full">
            Disponível
          </span>
        </div>
      </div>
    </div>
  );
}
