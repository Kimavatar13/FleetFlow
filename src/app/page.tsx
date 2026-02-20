import Link from "next/link";
import { Car, Search, ClipboardCheck, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Aluguer de carros simples e rápido
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Escolha o seu veículo, selecione as datas e faça a sua reserva em poucos minutos.
              Sem complicações.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/cars"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
              >
                Ver carros disponíveis
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/reservations"
                className="inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10 transition"
              >
                Consultar reserva
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Como funciona
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-8 text-center shadow-sm">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                1. Escolha o carro
              </h3>
              <p className="text-gray-600">
                Navegue pela nossa frota, filtre por datas e encontre o veículo ideal.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 text-center shadow-sm">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Car className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                2. Faça o check-in
              </h3>
              <p className="text-gray-600">
                Preencha os seus dados e registe o estado atual do veículo — quilometragem, combustível e danos.
              </p>
            </div>

            <div className="bg-white rounded-xl p-8 text-center shadow-sm">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <ClipboardCheck className="w-7 h-7 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                3. Devolva e faça check-out
              </h3>
              <p className="text-gray-600">
                Use o seu email para aceder à reserva e registar o estado final do veículo.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
