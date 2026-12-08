import React from "react";

interface WorldCupLogoProps {
  className?: string;
}

/**
 * Emblema estilizado da Copa 2026:
 * "2" empilhado sobre "6" em geometria larga e encorpada (ocupando ~88% da largura),
 * com silhueta dourada esguia da taça centralizada (~32% da largura) e recorte
 * escuro (#06113C) para separação nítida entre o dourado e o branco.
 */
export default function WorldCupLogo({
  className = "w-12 h-11",
}: WorldCupLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 80 76"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* === NÚMERO "2" LARGO E GEOMÉTRICO (x: 5..75, y: 4..35) === */}
        <path
          d="M5 13.5C5 7.7 9.8 4 17 4H63C70.2 4 75 7.9 75 14C75 20.1 70.4 23.4 61.5 23.8L22.5 25.5V26.2H75V35H5V25.2C5 19.8 9.2 16.5 18.2 16.1L56.5 14.5C59.5 14.3 61 13.5 61 12.2C61 10.9 59.6 10.2 56.5 10.2H18.5V14.2H5V13.5Z"
          fill="#FFFFFF"
        />

        {/* === NÚMERO "6" LARGO E GEOMÉTRICO (x: 5..75, y: 41..72) === */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M17 41H75V49.2H20.5V53.6H63C70.4 53.6 75 57.1 75 62.8C75 68.5 70.4 72 63 72H17C9.6 72 5 68.4 5 62.4V51.2C5 44.8 9.8 41 17 41ZM20.5 60.4V65.2H58.5C60.6 65.2 61.8 64.3 61.8 62.8C61.8 61.3 60.6 60.4 58.5 60.4H20.5Z"
          fill="#FFFFFF"
        />

        {/* === RECORTE ESCURO (#06113C) AO REDOR DA TAÇA PARA CONTRASTE === */}
        <g
          fill="#06113C"
          stroke="#06113C"
          strokeWidth="4.2"
          strokeLinejoin="round"
        >
          <circle cx="40" cy="17.5" r="7.4" />
          <path d="M34.4 23.2C36 27.6 36.7 32.8 36 40.4L33.8 59.5H46.2L44 40.4C43.3 32.8 44 27.6 45.6 23.2H34.4Z" />
          <rect x="32.2" y="59.2" width="15.6" height="8.8" rx="1.6" />
        </g>

        {/* === SILHUETA DOURADA ESGUIA DA TAÇA FIFA (~30% DA LARGURA) === */}
        {/* Globo superior */}
        <circle cx="40" cy="17.5" r="7.2" fill="#F5B82E" />
        {/* Brilho sutil no globo */}
        <circle cx="37.8" cy="15.2" r="2.2" fill="#FEF08A" opacity="0.85" />

        {/* Corpo escultural esguio */}
        <path
          d="M34.6 23.2C36.2 27.6 36.8 32.8 36.1 40.4L34 59.5H46L43.9 40.4C43.2 32.8 43.8 27.6 45.4 23.2H34.6Z"
          fill="#E5A00D"
        />

        {/* Reflexo vertical central */}
        <path
          d="M38.6 24.5L37.8 58H40.6L41 24.5H38.6Z"
          fill="#FDE047"
          opacity="0.8"
        />

        {/* Faixas da base: verde copa + pedestal dourado */}
        <rect x="33.2" y="59.5" width="13.6" height="2.8" rx="0.6" fill="#00B140" />
        <rect x="32.2" y="62.3" width="15.6" height="4.8" rx="1.1" fill="#F5B82E" />
      </svg>
    </span>
  );
}
