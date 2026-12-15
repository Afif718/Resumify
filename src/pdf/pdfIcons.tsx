import React from 'react';
import { Svg, Path, Circle, Rect } from '@react-pdf/renderer';

export type PdfIconName =
  | 'phone'
  | 'mail'
  | 'mapPin'
  | 'globe'
  | 'user'
  | 'briefcase'
  | 'education'
  | 'skills'
  | 'projects'
  | 'award';

interface PdfIconProps {
  name: PdfIconName;
  color: string;
  size?: number;
}

export const PdfIcon: React.FC<PdfIconProps> = ({ name, color, size = 10 }) => {
  switch (name) {
    case 'phone':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"
            stroke={color}
            strokeWidth={2}
            fill="none"
          />
        </Svg>
      );
    case 'mail':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={2} y={4} width={20} height={16} rx={2} stroke={color} strokeWidth={2} fill="none" />
          <Path d="m22 7-10 6L2 7" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'mapPin':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path
            d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"
            stroke={color}
            strokeWidth={2}
            fill="none"
          />
          <Circle cx={12} cy={10} r={3} stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'globe':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} fill="none" />
          <Path d="M2 12h20" stroke={color} strokeWidth={2} fill="none" />
          <Path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'user':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={8} r={4} stroke={color} strokeWidth={2} fill="none" />
          <Path d="M20 21a8 8 0 0 0-16 0" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'briefcase':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={2} y={7} width={20} height={14} rx={2} stroke={color} strokeWidth={2} fill="none" />
          <Path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'education':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M22 10 12 5 2 10l10 5 10-5Z" stroke={color} strokeWidth={2} fill="none" />
          <Path d="M6 12v5c3 3 9 3 12 0v-5" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'skills':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="m12 3 2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5L12 3Z" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'projects':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={3} y={4} width={18} height={16} rx={2} stroke={color} strokeWidth={2} fill="none" />
          <Path d="M3 10h18" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
    case 'award':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={9} r={6} stroke={color} strokeWidth={2} fill="none" />
          <Path d="m15.5 14 1.5 7-5-3-5 3 1.5-7" stroke={color} strokeWidth={2} fill="none" />
        </Svg>
      );
  }
};
