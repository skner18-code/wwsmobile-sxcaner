import React from 'react';

export function SistemobileMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Emblema Sistemobile DC"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="4"
        stroke="#3DDC84"
        strokeWidth="1.75"
        fill="#0D1F15"
      />
      <path
        d="M8 9.5L12 7L16 9.5V14.5L12 17L8 14.5V9.5Z"
        stroke="#22D3EE"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="2" fill="#3DDC84" />
    </svg>
  );
}

export function SxcanerChatMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Emblema Mensajería SXcaner"
    >
      <path
        d="M12 3C7.03 3 3 6.72 3 11.3C3 13.06 3.6 14.69 4.62 16.03L3.5 20.5L8.2 19.3C9.37 19.75 10.65 20 12 20C16.97 20 21 16.28 21 11.7C21 7.12 16.97 3 12 3Z"
        stroke="#25D366"
        strokeWidth="1.75"
        fill="#091D12"
      />
      <path
        d="M8.5 11.5H15.5M8.5 8.5H13M10 14.5H15.5"
        stroke="#3DDC84"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GiaSparkMark({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-label="Emblema Gameta GIA"
    >
      <path
        d="M12 2.5L14.3 9.7L21.5 12L14.3 14.3L12 21.5L9.7 14.3L2.5 12L9.7 9.7L12 2.5Z"
        fill="url(#gia_sxcaner_grad)"
      />
      <defs>
        <linearGradient
          id="gia_sxcaner_grad"
          x1="2.5"
          y1="2.5"
          x2="21.5"
          y2="21.5"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#3DDC84" />
          <stop offset="1" stopColor="#25D366" />
        </linearGradient>
      </defs>
    </svg>
  );
}
