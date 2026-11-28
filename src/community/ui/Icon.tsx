import React from 'react';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

export type IconName =
  | 'feed'
  | 'calendar'
  | 'bell'
  | 'user'
  | 'heart'
  | 'comment'
  | 'pin'
  | 'plus'
  | 'camera'
  | 'back'
  | 'check'
  | 'close'
  | 'clock'
  | 'send'
  | 'image'
  | 'users'
  | 'chat'
  | 'flag';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  filled?: boolean;
  strokeWidth?: number;
}

/** Small stroke icon set (24px grid), drawn locally so the section has no icon-font dependency. */
export const Icon: React.FC<Props> = ({
  name,
  size = 22,
  color = '#171C1F',
  filled = false,
  strokeWidth = 1.8,
}) => {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };
  let body: React.ReactNode = null;
  switch (name) {
    case 'feed':
      body = (
        <>
          <Rect x="3" y="3" width="18" height="8" rx="2" {...common} />
          <Rect x="3" y="14" width="18" height="7" rx="2" {...common} />
        </>
      );
      break;
    case 'calendar':
      body = (
        <>
          <Rect x="3" y="4.5" width="18" height="16.5" rx="2.5" {...common} />
          <Line x1="16" y1="2.5" x2="16" y2="6.5" {...common} />
          <Line x1="8" y1="2.5" x2="8" y2="6.5" {...common} />
          <Line x1="3" y1="10" x2="21" y2="10" {...common} />
        </>
      );
      break;
    case 'bell':
      body = (
        <>
          <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" {...common} />
          <Path d="M13.73 21a2 2 0 0 1-3.46 0" {...common} />
        </>
      );
      break;
    case 'user':
      body = (
        <>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...common} />
          <Circle cx="12" cy="7" r="4" {...common} />
        </>
      );
      break;
    case 'users':
      body = (
        <>
          <Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" {...common} />
          <Circle cx="9" cy="7" r="4" {...common} />
          <Path d="M23 21v-2a4 4 0 0 0-3-3.87" {...common} />
          <Path d="M16 3.13a4 4 0 0 1 0 7.75" {...common} />
        </>
      );
      break;
    case 'heart':
      body = (
        <Path
          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
          {...common}
          fill={filled ? color : 'none'}
        />
      );
      break;
    case 'comment':
      body = (
        <Path
          d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"
          {...common}
        />
      );
      break;
    case 'chat':
      body = (
        <Path
          d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
          {...common}
        />
      );
      break;
    case 'pin':
      body = (
        <>
          <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" {...common} />
          <Circle cx="12" cy="10" r="3" {...common} />
        </>
      );
      break;
    case 'plus':
      body = (
        <>
          <Line x1="12" y1="5" x2="12" y2="19" {...common} />
          <Line x1="5" y1="12" x2="19" y2="12" {...common} />
        </>
      );
      break;
    case 'camera':
      body = (
        <>
          <Path
            d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"
            {...common}
          />
          <Circle cx="12" cy="13" r="4" {...common} />
        </>
      );
      break;
    case 'image':
      body = (
        <>
          <Rect x="3" y="3" width="18" height="18" rx="2.5" {...common} />
          <Circle cx="8.5" cy="8.5" r="1.5" {...common} />
          <Polyline points="21 15 16 10 5 21" {...common} />
        </>
      );
      break;
    case 'back':
      body = <Polyline points="15 18 9 12 15 6" {...common} />;
      break;
    case 'check':
      body = <Polyline points="20 6 9 17 4 12" {...common} />;
      break;
    case 'close':
      body = (
        <>
          <Line x1="18" y1="6" x2="6" y2="18" {...common} />
          <Line x1="6" y1="6" x2="18" y2="18" {...common} />
        </>
      );
      break;
    case 'clock':
      body = (
        <>
          <Circle cx="12" cy="12" r="10" {...common} />
          <Polyline points="12 6 12 12 16 14" {...common} />
        </>
      );
      break;
    case 'send':
      body = (
        <>
          <Line x1="22" y1="2" x2="11" y2="13" {...common} />
          <Path d="M22 2l-7 20-4-9-9-4 20-7z" {...common} />
        </>
      );
      break;
    case 'flag':
      body = (
        <>
          <Path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" {...common} />
          <Line x1="4" y1="22" x2="4" y2="15" {...common} />
        </>
      );
      break;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </Svg>
  );
};
