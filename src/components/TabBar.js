/* Barra de separadores em baixo, com o separador ativo a brilhar. */

import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { PressScale } from './ui';
import { alpha, colors, fonts } from '../theme';

export default function TabBar({ items, value, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', backgroundColor: alpha(colors.bgRaised, 0.96), borderTopWidth: 1, borderTopColor: colors.border,
        paddingBottom: Math.max(insets.bottom, 10), paddingTop: 10, paddingHorizontal: 8,
      }}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <View key={item.value} style={{ flex: 1 }}>
            <PressScale
              onPress={() => onChange(item.value)}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              style={{ alignItems: 'center', gap: 4, paddingVertical: 4 }}
            >
              <View style={{
                width: 52, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
                backgroundColor: active ? alpha(colors.neon, 0.14) : 'transparent',
              }}>
                <Icon name={item.icon} size={22} color={active ? colors.neon : colors.textFaint} />
              </View>
              <Text style={{ fontFamily: fonts.sans[600], fontSize: 12, color: active ? colors.neon : colors.textFaint }}>{item.label}</Text>
            </PressScale>
          </View>
        );
      })}
    </View>
  );
}
