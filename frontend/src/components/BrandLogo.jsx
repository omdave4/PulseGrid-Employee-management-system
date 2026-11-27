function BrandLogo({ size = 36 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="36" height="36" rx="10" fill="url(#pulsegrid_grad)" />
      <rect x="8.5" y="8.5" width="8" height="8" rx="2" fill="#f8fafc" fillOpacity="0.95" />
      <rect x="19.5" y="8.5" width="8" height="8" rx="2" fill="#7dd3fc" fillOpacity="0.8" />
      <rect x="8.5" y="19.5" width="8" height="8" rx="2" fill="#7dd3fc" fillOpacity="0.8" />
      <polyline
        points="19.5,24 22,24 23.5,20.5 25,27 26.5,24 28.5,24"
        stroke="#4ade80"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id="pulsegrid_grad"
          x1="0"
          y1="0"
          x2="36"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0284c7" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default BrandLogo;