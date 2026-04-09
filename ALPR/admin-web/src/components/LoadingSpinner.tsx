interface LoadingSpinnerProps {
  label?: string;
  size?: "sm" | "md";
}

export function LoadingSpinner({ label = "Loading", size = "md" }: LoadingSpinnerProps) {
  return (
    <span className="spinner-wrap" role="status" aria-live="polite">
      <span className={`spinner ${size === "sm" ? "spinner-sm" : "spinner-md"}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

