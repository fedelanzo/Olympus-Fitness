import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 20, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    ...rest,
  };
}

export function IconRutina(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M2 12h3M19 12h3M6 8v8M18 8v8M6 12h12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconHome(props: IconProps) {
  return (
    <svg {...base(props)}>
      <path
        d="M4 11L12 4L20 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="6" y="11" width="12" height="9" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function IconCalendario(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
      <line x1="8" y1="3" x2="8" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="16" y1="3" x2="16" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconPanel(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="3" width="7" height="8" rx="1.5" stroke="currentColor" strokeWidth="2" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" stroke="currentColor" strokeWidth="2" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="2" />
      <rect x="14" y="11" width="7" height="10" rx="1.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function IconClientes(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M16 5.5a3 3 0 0 1 0 5.6M18 14.4c2 .8 3.2 2.5 3.2 4.9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconPagos(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="2.5" y="6" width="19" height="13" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <line x1="2.5" y1="10.5" x2="21.5" y2="10.5" stroke="currentColor" strokeWidth="2" />
      <line x1="6.5" y1="15" x2="10.5" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function IconClientesFill(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="8" r="3.2" fill="currentColor" />
      <circle cx="17" cy="9" r="2.6" fill="currentColor" opacity="0.6" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" fill="currentColor" />
    </svg>
  );
}

export function IconMancuerna(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="4" cy="12" r="2.5" fill="currentColor" />
      <circle cx="20" cy="12" r="2.5" fill="currentColor" />
      <rect x="7" y="10.5" width="10" height="3" fill="currentColor" />
    </svg>
  );
}

export function IconTarjeta(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function IconUsuario(props: IconProps) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth="2" />
      <path
        d="M4.5 20c0-3.9 3.4-6.6 7.5-6.6s7.5 2.7 7.5 6.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconCandado(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M8 11V7.5a4 4 0 0 1 8 0V11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15.3" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function IconWhatsapp(props: IconProps) {
  return (
    <svg {...base(props)} fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.5 14.4c-.3-.15-1.75-.86-2-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.16-.17.2-.34.22-.63.08-.3-.15-1.24-.46-2.36-1.46-.87-.78-1.46-1.74-1.63-2.03-.17-.3-.02-.46.13-.6.13-.13.3-.34.44-.5.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.66-1.6-.9-2.18-.24-.58-.48-.5-.66-.5-.17-.01-.37-.01-.56-.01-.2 0-.52.07-.8.38-.27.3-1.04 1.02-1.04 2.48s1.07 2.87 1.22 3.07c.15.2 2.1 3.2 5.08 4.5.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.4.24-.7.24-1.3.17-1.4-.07-.12-.27-.2-.56-.34Z" />
      <path d="M12.04 2C6.5 2 2 6.48 2 12c0 1.83.5 3.6 1.44 5.16L2 22l4.98-1.3A10.02 10.02 0 0 0 12.04 22C17.58 22 22 17.52 22 12S17.58 2 12.04 2Zm0 18.16c-1.65 0-3.24-.44-4.62-1.28l-.33-.2-3 .78.8-2.9-.2-.32A8.14 8.14 0 0 1 3.88 12c0-4.5 3.68-8.16 8.16-8.16 4.48 0 8.13 3.66 8.13 8.16 0 4.5-3.65 8.16-8.13 8.16Z" />
    </svg>
  );
}

export function IconRegistro(props: IconProps) {
  return (
    <svg {...base(props)}>
      <rect x="4.5" y="4" width="15" height="17" rx="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M9 3.5h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M8.5 13l2.2 2.2L15.5 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSalir(props: IconProps) {
  return (
    <svg {...base({ size: 14, ...props })}>
      <path
        d="M15 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10 12h11m0 0l-4-4m4 4l-4 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
