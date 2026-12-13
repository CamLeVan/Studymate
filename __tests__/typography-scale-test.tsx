import React from 'react';
import { StyleSheet as NativeStyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { Text, ThemeProvider, normalizeFontSize } from '../src/theme/themed-native';
import { FONT_SCALE } from '../src/theme/tokens';

test('normalizes inconsistent fractional font sizes onto the harmonized type scale', () => {
  expect(normalizeFontSize(10.5)).toBe(11);
  expect(normalizeFontSize(11.5)).toBe(12);
  expect(normalizeFontSize(12.5)).toBe(12);
  expect(normalizeFontSize(13.5)).toBe(14);
  expect(normalizeFontSize(14.5)).toBe(14);
  expect(normalizeFontSize(19)).toBe(20);
  expect(normalizeFontSize(30)).toBe(28);
});

test('bare Text receives consistent default body typography and scales with fontSizeMode', async () => {
  const normal = await render(
    <ThemeProvider dark={false} fontScale={FONT_SCALE['Vừa']}>
      <Text>Default body</Text>
    </ThemeProvider>,
  );
  const normalStyle = NativeStyleSheet.flatten(normal.getByText('Default body').props.style);
  expect(normalStyle.fontSize).toBe(14);
  expect(normalStyle.lineHeight).toBe(20);
  expect(normalStyle.color).toBe('#475467');
  await normal.unmount();

  const largeDark = await render(
    <ThemeProvider dark fontScale={FONT_SCALE['Lớn']}>
      <Text style={{ fontSize: 13.5 }}>Scaled text</Text>
    </ThemeProvider>,
  );
  const largeStyle = NativeStyleSheet.flatten(largeDark.getByText('Scaled text').props.style);
  expect(largeStyle.fontSize).toBe(16.1);
  expect(largeStyle.color).toBe('#D1DBEA');
});
