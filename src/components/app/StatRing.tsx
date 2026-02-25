import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';

interface Props {
  progress: number; // 0–1
  size?: number;
  strokeWidth?: number;
  color?: string;
  label?: string;
  sublabel?: string;
}

export const StatRing = ({
  progress,
  size = 120,
  strokeWidth = 10,
  color,
  label,
  sublabel,
}: Props) => {
  const t = useAppTheme();
  const resolvedColor = color ?? t.colors.accent;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, progress)));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={t.colors.surfaceAlt} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={resolvedColor} strokeWidth={strokeWidth} fill="none"
          strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
          strokeLinecap="round" rotation="-90" origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        {label !== undefined && (
          <AppText size="subheading" weight="bold" align="center" color={resolvedColor}>{label}</AppText>
        )}
        {sublabel && <AppText size="micro" muted align="center">{sublabel}</AppText>}
      </View>
    </View>
  );
};
