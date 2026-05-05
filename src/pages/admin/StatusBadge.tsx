// StatusBadge.tsx — supports all platform statuses including journal workflow statuses

type Status =
  | "active" | "pending" | "suspended"
  | "paid" | "review" | "completed" | "refunded" | "flagged" | "cleared"
  | "approved" | "rejected" | "under_review";

interface StatusBadgeProps {
  status: Status;
}

const statusConfig: Record<Status, { label: string; className: string }> = {
  // ── General ──────────────────────────────────────────────────────────────
  active:       { label: "Active",        className: "bg-green-100  text-green-700  border-green-200"  },
  pending:      { label: "Pending",       className: "bg-yellow-100 text-yellow-700 border-yellow-200" },
  suspended:    { label: "Suspended",     className: "bg-red-100    text-red-700    border-red-200"    },

  // ── Billing / Transactions ────────────────────────────────────────────────
  paid:         { label: "Paid",          className: "bg-green-100  text-green-700  border-green-200"  },
  review:       { label: "In Review",     className: "bg-blue-100   text-blue-700   border-blue-200"   },
  completed:    { label: "Completed",     className: "bg-green-100  text-green-700  border-green-200"  },
  refunded:     { label: "Refunded",      className: "bg-gray-100   text-gray-600   border-gray-200"   },
  flagged:      { label: "Flagged",       className: "bg-orange-100 text-orange-700 border-orange-200" },
  cleared:      { label: "Cleared",       className: "bg-teal-100   text-teal-700   border-teal-200"   },

  // ── Journal workflow ──────────────────────────────────────────────────────
  approved:     { label: "Approved",      className: "bg-green-100  text-green-700  border-green-200"  },
  rejected:     { label: "Rejected",      className: "bg-red-100    text-red-700    border-red-200"    },
  under_review: { label: "Under Review",  className: "bg-blue-100   text-blue-700   border-blue-200"   },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] ?? {
    label: status,
    className: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${config.className}`}
    >
      {config.label}
    </span>
  );
}
