/* Ícones por nome curto, para o conteúdo (content.js, progression.js) não importar componentes. */

import React from 'react';
import {
  Fish, KeyRound, Bug, Wifi, Database, Zap, Target, Flame, Shield, ShieldCheck, Eye, EyeOff, Globe, Crown,
  Trophy, House, Map, User, ChevronRight, ArrowLeft, Heart, X, Check, Lock, LogOut, Star, Sparkles, RotateCw,
  Mail, MessageSquare, TriangleAlert, Play, Gamepad2, Dices, Pencil, Info, Timer, Award, Radar,
} from 'lucide-react-native';
import { colors } from '../theme';

const ICONS = {
  fish: Fish, key: KeyRound, bug: Bug, wifi: Wifi, database: Database, zap: Zap, target: Target, flame: Flame,
  shield: Shield, 'shield-check': ShieldCheck, eye: Eye, 'eye-off': EyeOff, globe: Globe, crown: Crown,
  trophy: Trophy, home: House, map: Map, user: User, chevron: ChevronRight, back: ArrowLeft, heart: Heart,
  x: X, check: Check, lock: Lock, logout: LogOut, star: Star, sparkles: Sparkles, spin: RotateCw, mail: Mail,
  sms: MessageSquare, alert: TriangleAlert, play: Play, gamepad: Gamepad2, dice: Dices, pencil: Pencil,
  info: Info, timer: Timer, award: Award, radar: Radar,
};

export default function Icon({ name, size = 20, color = colors.text, strokeWidth = 2, fill = 'none' }) {
  const Component = ICONS[name] || Info;
  return <Component size={size} color={color} strokeWidth={strokeWidth} fill={fill} />;
}
