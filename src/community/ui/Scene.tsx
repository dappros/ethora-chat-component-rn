import React from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import type { SceneId } from '../types';

interface Props {
  scene: SceneId;
  width?: number | string;
  height?: number | string;
}

interface Look {
  sky: [string, string];
  far: string;
  near: string;
  ground: string;
  sun: string;
  sunPos: [number, number, number];
}

const LOOKS: Record<SceneId, Look> = {
  'dusk-road': { sky: ['#F2B880', '#4E6E7E'], far: '#2F5A52', near: '#1D3B35', ground: '#252B2E', sun: '#FBE3B8', sunPos: [300, 118, 26] },
  'forest-charge': { sky: ['#CFE3D6', '#8DB5A0'], far: '#3F7A62', near: '#1F5440', ground: '#31403A', sun: '#F4F8EE', sunPos: [90, 70, 20] },
  'city-night': { sky: ['#101A26', '#2B4156'], far: '#1B2B3A', near: '#0E1822', ground: '#0A1118', sun: '#E9EEF2', sunPos: [320, 60, 16] },
  alpine: { sky: ['#CFE0EA', '#EAF1F3'], far: '#8CA7B3', near: '#3E6B5B', ground: '#2E3A37', sun: '#FFFFFF', sunPos: [90, 62, 22] },
  coast: { sky: ['#F5D9B8', '#9CC3CE'], far: '#6FA1AF', near: '#41786F', ground: '#2F4A47', sun: '#FFF1D6', sunPos: [260, 96, 28] },
};

/**
 * Bundled illustrations used by the offline mock data, so the demo never
 * depends on network images. They are generic landscapes and carry no
 * brand artwork.
 */
export const Scene: React.FC<Props> = ({ scene, width = '100%', height = '100%' }) => {
  const l = LOOKS[scene];
  const [sx, sy, sr] = l.sunPos;
  const gid = `sky-${scene}`;
  return (
    <Svg width={width} height={height} viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={l.sky[0]} />
          <Stop offset="1" stopColor={l.sky[1]} />
        </LinearGradient>
      </Defs>
      <Rect width="400" height="250" fill={`url(#${gid})`} />
      <Circle cx={sx} cy={sy} r={sr} fill={l.sun} opacity={0.9} />
      {scene === 'city-night' ? (
        <>
          <Path d="M0 170 L0 120 L30 120 L30 100 L60 100 L60 140 L90 140 L90 90 L120 90 L120 150 L160 150 L160 110 L200 110 L200 135 L240 135 L240 80 L270 80 L270 130 L310 130 L310 105 L350 105 L350 150 L400 150 L400 170 Z" fill={l.far} />
          <Path d="M0 190 L0 150 L40 150 L40 165 L80 165 L80 140 L130 140 L130 170 L190 170 L190 145 L240 145 L240 165 L300 165 L300 135 L350 135 L350 160 L400 160 L400 190 Z" fill={l.near} />
        </>
      ) : (
        <>
          <Path d="M0 160 L70 100 L120 140 L190 80 L260 140 L320 105 L400 150 L400 250 L0 250 Z" fill={l.far} />
          <Path d="M0 185 Q90 140 190 172 T400 160 L400 250 L0 250 Z" fill={l.near} />
        </>
      )}
      <Path d="M0 250 L0 205 Q200 190 400 205 L400 250 Z" fill={l.ground} />
      <Path d="M170 250 L196 200 L204 200 L230 250 Z" fill="#3A4448" opacity={0.9} />
      <Path d="M198 244 L199.5 236 M198.5 224 L199.7 217 M199 211 L199.8 206" stroke="#D9DEDB" strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
};
