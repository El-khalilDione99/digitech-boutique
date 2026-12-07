import { STATUS_LABELS, type OrderStatus } from "@/lib/orders";

const STYLES: Record<OrderStatus, string> = {
  nouvelle: "bg-info-soft text-info",
  confirmee: "bg-brand-soft text-brand",
  livree: "bg-brand text-white",
  annulee: "bg-danger-soft text-danger",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`flex-none rounded-full px-2.5 py-1 text-xs font-bold ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
