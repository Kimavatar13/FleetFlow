import { getAvailableCars } from "@/actions/cars";
import CarList from "@/components/CarList";
import { Search } from "lucide-react";

interface CarsPageProps {
  searchParams: Promise<{ start?: string; end?: string }>;
}

export default async function CarsPage({ searchParams }: CarsPageProps) {
  const params = await searchParams;
  const startDate = params.start;
  const endDate = params.end;

  const cars = await getAvailableCars(startDate, endDate);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Carros disponíveis</h1>
        <p className="text-gray-600">Selecione as datas pretendidas e escolha o seu veículo.</p>
      </div>

      {/* Date filter */}
      <form className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data início
            </label>
            <input
              type="date"
              name="start"
              defaultValue={startDate}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data fim
            </label>
            <input
              type="date"
              name="end"
              defaultValue={endDate}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            <Search className="w-4 h-4" />
            Pesquisar
          </button>
        </div>
      </form>

      {/* Results */}
      <div className="mb-4">
        <p className="text-sm text-gray-500">
          {cars.length} {cars.length === 1 ? "carro encontrado" : "carros encontrados"}
          {startDate && endDate && ` para ${startDate} a ${endDate}`}
        </p>
      </div>

      <CarList cars={cars} startDate={startDate} endDate={endDate} />
    </div>
  );
}
