import React from "react";

interface WorldCupLogoProps {
  className?: string;
}

/**
 * Emblema oficial estilizado da Copa do Mundo 2026:
 * "2" empilhado sobre "6" em tipografia display pesada branca com a silhueta
 * dourada minimalista da Taça FIFA centralizada à frente.
 * Isolado neste componente para fácil reutilização ou futura troca por imagem.
 */
export default function WorldCupLogo({
  className = "w-11 h-12",
}: WorldCupLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 56 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full overflow-visible"
      >
        {/* Número "2" empilhado no topo — grande, encorpado e legível */}
        <text
          x="28"
          y="29"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="31"
          fontWeight="900"
          fontFamily="var(--font-archivo-black), sans-serif"
          letterSpacing="-1"
        >
          2
        </text>

        {/* Número "6" empilhado na base — grande, encorpado e legível */}
        <text
          x="28"
          y="58"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="31"
          fontWeight="900"
          fontFamily="var(--font-archivo-black), sans-serif"
          letterSpacing="-1"
        >
          6
        </text>

        {/* Recorte escuro sutil atrás da taça para separar do branco do "2" e "6" */}
        <path
          d="M28 7.5C23.6 7.5 20.4 10.6 20.4 14.8C20.4 18.1 22.3 20.8 23.6 24.3C24.6 27.1 24.8 30.3 23.9 35L21.9 45.8H34.1L32.1 35C31.2 30.3 31.4 27.1 32.4 24.3C33.7 20.8 35.6 18.1 35.6 14.8C35.6 10.6 32.4 7.5 28 7.5Z"
          fill="#06113C"
          stroke="#06113C"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <rect
          x="19.5"
          y="45.2"
          width="17"
          height="7.5"
          rx="1.5"
          fill="#06113C"
          stroke="#06113C"
          strokeWidth="2.5"
        />

        {/* Globo superior dourado da Taça FIFA */}
        <circle cx="28" cy="14.6" r="6.2" fill="#F5B82E" />
        {/* Reflexo sutil no globo */}
        <circle cx="26.2" cy="12.8" r="2" fill="#FDE047" opacity="0.85" />

        {/* Corpo escultural da taça */}
        <path
          d="M23.2 19.3C24.6 23.1 25.1 27.4 24.4 33.9L22.8 44.6H33.2L31.6 33.9C30.9 27.4 31.4 23.1 32.8 19.3H23.2Z"
          fill="#E5A00D"
        />

        {/* Brilho vertical central */}
        <path
          d="M26.7 20.8L26 43.2H28.6L28.9 20.8H26.7Z"
          fill="#FDE047"
          opacity="0.75"
        />

        {/* Base da taça: anel verde copa + pedestal dourado */}
        <rect x="21.4" y="44.8" width="13.2" height="2.6" rx="0.7" fill="#00B140" />
        <rect x="20.2" y="47.4" width="15.6" height="3.8" rx="1" fill="#F5B82E" />
      </svg>
    </span>
  );
}
