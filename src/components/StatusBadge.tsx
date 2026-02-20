import { ReservationStatus } from "@/types";
import { RESERVATION_STATUS_LABELS, RESERVATION_STATUS_COLORS } from "@/lib/constants";

interface StatusBadgeProps {
  status: ReservationStatus;
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${RESERVATION_STATUS_COLORS[status]}`}>
      {RESERVATION_STATUS_LABELS[status]}
    </span>
  );
}
