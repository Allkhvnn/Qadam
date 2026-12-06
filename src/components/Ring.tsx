import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  size: number;
  stroke: number;
  progress: number; // 0..1
  color: string;
  track: string;
  children?: ReactNode;
};

type Side = 'left' | 'right' | 'top' | 'bottom';

// Half of a circle outline inside a size x size box.
function HalfRing({ size, stroke, color, side }: Omit<Props, 'progress' | 'track' | 'children'> & { side: Side }) {
  const horizontal = side === 'left' || side === 'right';
  const half = size / 2;
  return (
    <View
      style={{
        position: 'absolute',
        overflow: 'hidden',
        width: horizontal ? half : size,
        height: horizontal ? size : half,
        left: side === 'right' ? half : 0,
        top: side === 'bottom' ? half : 0,
      }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          left: side === 'right' ? -half : 0,
          top: side === 'bottom' ? -half : 0,
          borderRadius: half,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
    </View>
  );
}

// Progress ring made of plain Views: each window reveals a rotating half ring. No SVG library needed.
export function Ring({ size, stroke, progress, color, track, children }: Props) {
  const p = Math.min(1, Math.max(0, progress));
  const half = size / 2;
  return (
    <View style={{ width: size, height: size }}>
      <View style={[StyleSheet.absoluteFill, { borderRadius: half, borderWidth: stroke, borderColor: track }]} />
      {p > 0 ? (
        <View style={[styles.window, { width: half, height: size, left: half }]}>
          <View
            style={{
              width: size,
              height: size,
              left: -half,
              transform: [{ rotate: `${Math.min(p, 0.5) * 360}deg` }],
            }}>
            <HalfRing size={size} stroke={stroke} color={color} side="left" />
          </View>
        </View>
      ) : null}
      {p > 0.5 ? (
        <View style={[styles.window, { width: half, height: size, left: 0 }]}>
          <View style={{ width: size, height: size, transform: [{ rotate: `${(p - 0.5) * 360}deg` }] }}>
            <HalfRing size={size} stroke={stroke} color={color} side="right" />
          </View>
        </View>
      ) : null}
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

// Upper half circle that fills from left to right.
export function Gauge({ size, stroke, progress, color, track, children }: Props) {
  const p = Math.min(1, Math.max(0, progress));
  return (
    <View style={{ width: size, height: size / 2, overflow: 'hidden' }}>
      <HalfRing size={size} stroke={stroke} color={track} side="top" />
      {p > 0 ? (
        <View style={{ position: 'absolute', width: size, height: size, transform: [{ rotate: `${p * 180}deg` }] }}>
          <HalfRing size={size} stroke={stroke} color={color} side="bottom" />
        </View>
      ) : null}
      <View style={[StyleSheet.absoluteFill, styles.bottom]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { position: 'absolute', overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
  bottom: { alignItems: 'center', justifyContent: 'flex-end' },
});
