/**
 * 轻量线性 SVG 图标集(14px–16px,currentColor 跟随浅/深色宿主主题,零外部依赖)。
 */

import type { ReactNode } from 'react';

export interface IconProps {
  size?: number;
  className?: string;
  filled?: boolean;
}

function Svg(props: { size?: number; className?: string; children: ReactNode }): ReactNode {
  const s = props.size ?? 14;
  return (
    <svg
      width={s}
      height={s}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={props.className ? `sd-ico ${props.className}` : 'sd-ico'}
    >
      {props.children}
    </svg>
  );
}

export function IconTerminal(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <rect x="1.5" y="2.5" width="13" height="11" rx="2" />
      <path d="M4.5 6.2 7 8.2 4.5 10.2" />
      <path d="M8.5 10.2h3" />
    </Svg>
  );
}

export function IconFolder(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M1.8 4.2a1.4 1.4 0 0 1 1.4-1.4h3l1.4 1.6h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" />
    </Svg>
  );
}

export function IconFolderPlus(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M1.8 4.2a1.4 1.4 0 0 1 1.4-1.4h3l1.4 1.6h5.2a1.4 1.4 0 0 1 1.4 1.4v6.2a1.4 1.4 0 0 1-1.4 1.4H3.2a1.4 1.4 0 0 1-1.4-1.4V4.2Z" />
      <path d="M8 7v4M6 9h4" />
    </Svg>
  );
}

export function IconFile(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M3.5 2.2h6l3 3v8.6a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" />
      <path d="M9.5 2.2v3h3" />
    </Svg>
  );
}

export function IconSymlink(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M3.5 2.2h6l3 3v8.6a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1Z" />
      <path d="M6 10.5 10 6.5M7.2 6.5H10v2.8" />
    </Svg>
  );
}

export function IconActivity(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M1.5 8.5h2.6l1.7-4.5 2.5 8 1.8-4.5 1.3 1H14.5" />
    </Svg>
  );
}

export function IconTunnel(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M6.4 9.6 9.6 6.4" />
      <path d="M7.5 4.8 9.2 3.1a2.6 2.6 0 0 1 3.7 3.7l-1.7 1.7" />
      <path d="M8.5 11.2 6.8 12.9a2.6 2.6 0 0 1-3.7-3.7l1.7-1.7" />
    </Svg>
  );
}

export function IconSnippet(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M8.8 1.8 3.5 9h4.1l-.4 5.2L12.5 7H8.4l.4-5.2Z" />
    </Svg>
  );
}

export function IconTrend(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M2 12.8h12" />
      <path d="M2.5 10.2 6 6.8l2.8 2.4 4.7-5.4" />
      <path d="M10.5 3.8h3v3" />
    </Svg>
  );
}

export function IconRefresh(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M13.5 8a5.5 5.5 0 1 1-1.4-3.7" />
      <path d="M13.5 2.5v2.8h-2.8" />
    </Svg>
  );
}

export function IconImport(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M8 2.2v7.6M5.2 7.2 8 10l2.8-2.8" />
      <path d="M2.5 11.2v1.6a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1.6" />
    </Svg>
  );
}

export function IconUpload(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M8 10.2V2.6M5.2 5.4 8 2.6l2.8 2.8" />
      <path d="M2.5 11.2v1.6a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-1.6" />
    </Svg>
  );
}

export function IconDownload(p: IconProps): ReactNode {
  return <IconImport {...p} />;
}

export function IconPlus(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M8 3v10M3 8h10" />
    </Svg>
  );
}

export function IconEdit(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M11.4 2.4a1.5 1.5 0 0 1 2.2 2.2L6 12.2l-3.2.9.9-3.2 7.7-7.5Z" />
    </Svg>
  );
}

export function IconTrash(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M2.8 4.2h10.4M6 4.2V2.8a.8.8 0 0 1 .8-.8h2.4a.8.8 0 0 1 .8.8v1.4" />
      <path d="M4.2 4.2l.6 8.8a1 1 0 0 0 1 .9h4.4a1 1 0 0 0 1-.9l.6-8.8" />
    </Svg>
  );
}

export function IconPin(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path
        d="M8 2.1l1.8 3.6 4 .6-2.9 2.8.7 4L8 11.2l-3.6 1.9.7-4-2.9-2.8 4-.6L8 2.1Z"
        fill={p.filled ? 'currentColor' : 'none'}
      />
    </Svg>
  );
}

export function IconSearch(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <circle cx="7.1" cy="7.1" r="4.6" />
      <path d="m10.6 10.6 3.1 3.1" />
    </Svg>
  );
}

export function IconCopy(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <rect x="5.2" y="5.2" width="8.2" height="8.2" rx="1.4" />
      <path d="M10.8 5.2V3.6a1.2 1.2 0 0 0-1.2-1.2H3.6a1.2 1.2 0 0 0-1.2 1.2v6a1.2 1.2 0 0 0 1.2 1.2h1.6" />
    </Svg>
  );
}

export function IconCheck(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="m3.2 8.4 3.1 3.1 6.5-6.8" />
    </Svg>
  );
}

export function IconReconnect(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M2.8 6.5a5.5 5.5 0 0 1 9.5-2.1" />
      <path d="M12.8 2.2v2.6h-2.6" />
      <path d="M13.2 9.5a5.5 5.5 0 0 1-9.5 2.1" />
      <path d="M3.2 13.8v-2.6h2.6" />
    </Svg>
  );
}

export function IconClose(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="m4 4 8 8M12 4l-8 8" />
    </Svg>
  );
}

export function IconAlert(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M8 2.2a3.8 3.8 0 0 0-3.8 3.8v2.4L2.8 10.8h10.4l-1.4-2.4V6A3.8 3.8 0 0 0 8 2.2Z" />
      <path d="M6.6 12.6a1.5 1.5 0 0 0 2.8 0" />
    </Svg>
  );
}

export function IconBack(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M10.5 3.5 6 8l4.5 4.5" />
    </Svg>
  );
}

export function IconPlay(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M4.5 3.2 12.6 8l-8.1 4.8V3.2Z" fill={p.filled ? 'currentColor' : 'none'} />
    </Svg>
  );
}

export function IconPause(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M5.5 3.2v9.6M10.5 3.2v9.6" />
    </Svg>
  );
}

export function IconStop(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <rect x="3.5" y="3.5" width="9" height="9" rx="1.4" fill={p.filled ? 'currentColor' : 'none'} />
    </Svg>
  );
}

export function IconSun(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <circle cx="8" cy="8" r="2.8" />
      <path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1" />
    </Svg>
  );
}

export function IconMoon(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M12.8 9.8A5.2 5.2 0 1 1 6.2 3.2a4.2 4.2 0 0 0 6.6 6.6Z" />
    </Svg>
  );
}

export function IconClear(p: IconProps): ReactNode {
  return (
    <Svg {...p}>
      <path d="M3 4.5h10M5.2 8h5.6M6.8 11.5h2.4" />
    </Svg>
  );
}

export function IconChevron(p: IconProps & { open?: boolean }): ReactNode {
  return (
    <Svg {...p}>
      <path d={p.open ? 'm4 6 4 4 4-4' : 'm6 4 4 4-4 4'} />
    </Svg>
  );
}
