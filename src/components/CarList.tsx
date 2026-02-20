"use client";

import { useState } from "react";
import { Car } from "@/types";
import CarCard from "./CarCard";
import CheckInModal from "./CheckInModal";

interface CarListProps {
  cars: Car[];
  startDate?: string;
  endDate?: string;
}

export default function CarList({ cars, startDate, endDate }: CarListProps) {
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);

  if (cars.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">
          Nenhum carro disponível para as datas selecionadas.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cars.map((car) => (
          <CarCard key={car.id} car={car} onSelect={setSelectedCar} />
        ))}
      </div>

      {selectedCar && (
        <CheckInModal
          car={selectedCar}
          startDate={startDate}
          endDate={endDate}
          onClose={() => setSelectedCar(null)}
        />
      )}
    </>
  );
}
