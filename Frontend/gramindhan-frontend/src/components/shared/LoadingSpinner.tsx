interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function LoadingSpinner({ size = 'md', label }: LoadingSpinnerProps) {
  const sizeMap = { sm: 20, md: 36, lg: 52 };
  const px = sizeMap[size];

  return (
    <div className="loading-spinner" role="status" aria-label={label || 'Loading'}>
      <svg width={px} height={px} viewBox="0 0 50 50" className="spinner-svg">
        <circle cx="25" cy="25" r="20" fill="none" stroke="var(--color-primary, #2D6A4F)" strokeWidth="4" strokeLinecap="round" strokeDasharray="80 40">
          <animateTransform attributeName="transform" type="rotate" from="0 25 25" to="360 25 25" dur="0.8s" repeatCount="indefinite" />
        </circle>
      </svg>
      {label && <span className="spinner-label">{label}</span>}
    </div>
  );
}
