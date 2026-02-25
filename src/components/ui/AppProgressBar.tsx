import { View } from 'react-native';
import { useAppTheme } from '@/theme';

interface Props {
  progress: number; // 0–1
  color?: string;
  height?: number;
  trackColor?: string;
}

export const AppProgressBar = ({
  progress,
  color,
  height = 4,
  trackColor,
}: Props) => {
  const t = useAppTheme();
  const resolvedColor = color ?? t.colors.accent;
  const resolvedTrack = trackColor ?? t.colors.surfaceAlt;
  return (
    <View
      style={[
        { height, backgroundColor: resolvedTrack, borderRadius: height / 2, overflow: 'hidden' },
      ]}
    >
      <View
        style={{
          width: `${Math.min(1, Math.max(0, progress)) * 100}%`,
          height: '100%',
          backgroundColor: resolvedColor,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
};
