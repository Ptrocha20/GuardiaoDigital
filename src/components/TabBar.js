/* Barra de separadores em baixo: o separador ativo acende o seu troço da linha de cima. */

import React from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { PressScale } from './ui';
import { colors, fonts } from '../theme';

export default function TabBar({ items, value, onChange }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', backgroundColor: colors.bgRaised, borderTopWidth: 1, borderTopColor: colors.border,
        paddingBottom: Math.max(insets.bottom, 10),
      }}
    >
      {items.map((item) => {
        const active = item.value === value;
        const tint = active ? colors.text : colors.textFaint;
        return (
          <View key={item.value} style={{ flex: 1 }}>
            <PressScale
              onPress={() => onChange(item.value)}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              style={{ alignItems: 'center', gap: 5, paddingBottom: 4 }}
            >
              <View style={{ alignSelf: 'stretch', height: 2, marginTop: -1, marginBottom: 8, backgroundColor: active ? colors.text : 'transparent' }} />
              <Icon name={item.icon} size={22} color={tint} />
              <Text style={{ fontFamily: fonts.mono[500], fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: tint }}>{item.label}</Text>
            </PressScale>
          </View>
        );
      })}
    </View>
  );
}
