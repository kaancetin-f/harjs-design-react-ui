// Phosphor (regular) çizgisine yakın, 16px ikonlar. Caner'in sitesindeki araç çubuğu ikonlarının karşılığı.
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function base(path: React.ReactNode, props: IconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth="16"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {path}
    </svg>
  );
}

export const SunIcon = (p: IconProps) =>
  base(
    <>
      <circle cx="128" cy="128" r="56" />
      <path d="M128 16v24M48.8 48.8l17 17M16 128h24M48.8 207.2l17-17M128 240v-24M207.2 207.2l-17-17M240 128h-24M207.2 48.8l-17 17" />
    </>,
    p,
  );

export const MoonIcon = (p: IconProps) =>
  base(<path d="M108.1 40.1A88 88 0 1 0 215.9 147.9 72 72 0 0 1 108.1 40.1Z" />, p);

export const EyeIcon = (p: IconProps) =>
  base(
    <>
      <path d="M128 56C48 56 16 128 16 128s32 72 112 72 112-72 112-72-32-72-112-72Z" />
      <circle cx="128" cy="128" r="40" />
    </>,
    p,
  );

export const CodeIcon = (p: IconProps) =>
  base(<path d="M64 88 16 128l48 40M192 88l48 40-48 40M160 40 96 216" />, p);

export const ResetIcon = (p: IconProps) =>
  base(<path d="M184 104h48V56M188.4 192a88 88 0 1 1 1.8-126.2L232 104" />, p);

// X-ray: Phosphor "Blueprint" (regular). Dolgulu yol olduğu için stroke kapatılır.
export const XrayIcon = (p: IconProps) =>
  base(
    <path
      fill="currentColor"
      stroke="none"
      d="M232,56H72V40a8,8,0,0,0-8-8H48A32,32,0,0,0,16,64V176a32,32,0,0,0,32,32H232a8,8,0,0,0,8-8V64A8,8,0,0,0,232,56ZM32,64A16,16,0,0,1,48,48h8v96H48a31.82,31.82,0,0,0-16,4.29ZM224,192H48a16,16,0,0,1,0-32H64a8,8,0,0,0,8-8V72H224ZM104,136a8,8,0,0,0,0,16h16v8a8,8,0,0,0,16,0v-8h24v8a8,8,0,0,0,16,0v-8h16a8,8,0,0,0,0-16H176V120h16a8,8,0,0,0,0-16H176V96a8,8,0,0,0-16,0v8H136V96a8,8,0,0,0-16,0v8H104a8,8,0,0,0,0,16h16v16Zm32-16h24v16H136Z"
    />,
    p,
  );

export const FigmaIcon = (p: IconProps) =>
  base(
    <>
      <path d="M96 32h32v64H96a32 32 0 0 1 0-64ZM128 32h32a32 32 0 0 1 0 64h-32ZM96 96h32v64H96a32 32 0 0 1 0-64ZM96 160h32v32a32 32 0 1 1-32-32Z" />
      <circle cx="160" cy="128" r="32" />
    </>,
    p,
  );

export const SlidersIcon = (p: IconProps) =>
  base(<path d="M128 120v96M128 40v48M200 184v32M200 40v112M56 152v64M56 40v80M32 120h48M104 88h48M176 152h48" />, p);

export const CloseIcon = (p: IconProps) => base(<path d="M200 56 56 200M200 200 56 56" />, p);

export const SearchIcon = (p: IconProps) =>
  base(
    <>
      <circle cx="112" cy="112" r="80" />
      <path d="m168.6 168.6 63.4 63.4" />
    </>,
    p,
  );

export const CollapseIcon = (p: IconProps) =>
  base(<path d="M216 40v176M40 128h136M112 64l-64 64 64 64" />, p);

export const ExpandIcon = (p: IconProps) =>
  base(<path d="M40 40v176M216 128H80M144 64l64 64-64 64" />, p);

export const CopyIcon = (p: IconProps) =>
  base(
    <>
      <path d="M168 168h48V40H88v48" />
      <rect x="40" y="88" width="128" height="128" rx="8" />
    </>,
    p,
  );

export const CheckIcon = (p: IconProps) => base(<path d="M40 144l56 56L216 72" />, p);

export const CaretDownIcon = (p: IconProps) => base(<path d="m208 96-80 80-80-80" />, p);
