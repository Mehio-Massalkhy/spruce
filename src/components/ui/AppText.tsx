import { Text, type TextProps } from 'react-native';

import { textStyles, toneColors, type TextTone, type TextVariant } from '@/lib/theme';

type AppTextProps = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
};

export function AppText({ variant = 'body', tone, style, children, ...rest }: AppTextProps) {
  return (
    <Text {...rest} style={[textStyles[variant], tone ? { color: toneColors[tone] } : null, style]}>
      {children}
    </Text>
  );
}
