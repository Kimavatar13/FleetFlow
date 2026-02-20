import { getDashboardStats } from "@/actions/admin";
import { Car, CarFront, CalendarCheck, Clock } from "lucide-react";

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();

  const cards = [
    {
      label: "Total de carros",
      value: stats.totalCars,
      icon: Car,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Carros disponíveis",
      value: stats.availableCars,
      icon: CarFront,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Reservas ativas",
      value: stats.activeReservations,
      icon: CalendarCheck,
      color: "bg-purple-100 text-purple-600",
    },
    {
      label: "Devoluções pendentes",
      value: stats.pendingReturns,
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-gray-200 p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
