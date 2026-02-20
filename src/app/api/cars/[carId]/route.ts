import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/supabase";
import { Car } from "@/types";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ carId: string }> }
) {
  const { carId } = await params;
  const db = getDb();

  const car = db.prepare("SELECT * FROM cars WHERE id = ?").get(carId) as Car | undefined;

  if (!car) {
    return NextResponse.json({ error: "Car not found" }, { status: 404 });
  }

  return NextResponse.json(car);
}
