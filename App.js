import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// Um import por peso: o índice do pacote traria todos os pesos para dentro da app.
import { BigShoulders_700Bold } from '@expo-google-fonts/big-shoulders/700Bold';
import { BigShoulders_800ExtraBold } from '@expo-google-fonts/big-shoulders/800ExtraBold';
import { BigShoulders_900Black } from '@expo-google-fonts/big-shoulders/900Black';
import { IBMPlexSans_400Regular } from '@expo-google-fonts/ibm-plex-sans/400Regular';
import { IBMPlexSans_500Medium } from '@expo-google-fonts/ibm-plex-sans/500Medium';
import { IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans/600SemiBold';
import { IBMPlexMono_400Regular } from '@expo-google-fonts/ibm-plex-mono/400Regular';
import { IBMPlexMono_500Medium } from '@expo-google-fonts/ibm-plex-mono/500Medium';
import { IBMPlexMono_600SemiBold } from '@expo-google-fonts/ibm-plex-mono/600SemiBold';

import { AuthProvider, useAuth } from './src/data/AuthContext';
import { ProgressProvider, useProgress } from './src/data/ProgressContext';
import Backdrop from './src/components/Backdrop';
import Logo from './src/components/Logo';
import TabBar from './src/components/TabBar';
import AuthFlow from './src/screens/AuthFlow';
import HomeScreen from './src/screens/HomeScreen';
import MissionsScreen from './src/screens/MissionsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import QuizScreen from './src/screens/games/QuizScreen';
import FirewallScreen from './src/screens/games/FirewallScreen';
import PhishingScreen from './src/screens/games/PhishingScreen';
import RouletteScreen from './src/screens/games/RouletteScreen';
import ResultScreen from './src/screens/games/ResultScreen';
import { colors } from './src/theme';

const TABS = [
  { value: 'home', label: 'Início', icon: 'home' },
  { value: 'missions', label: 'Missões', icon: 'map' },
  { value: 'profile', label: 'Perfil', icon: 'user' },
];

function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <Logo size={112} pulse />
      <ActivityIndicator color={colors.text} accessibilityLabel="A carregar" />
    </View>
  );
}

/* Entrada suave sempre que muda o ecrã (separador ou jogo). */
function FadeIn({ screenKey, children }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [screenKey, anim]);
  return (
    <Animated.View style={{ flex: 1, opacity: anim, transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

/* A app depois de entrar: separadores em baixo e, por cima, o jogo aberto (route). */
function Main() {
  const { progress, record } = useProgress();
  const [tab, setTab] = useState('home');
  // null = separadores; senão { name: 'quiz'|'firewall'|'phishing'|'roulette'|'result', ... }
  const [route, setRoute] = useState(null);
  const [round, setRound] = useState(0); // muda para recomeçar o mesmo jogo do zero

  const close = useCallback(() => setRoute(null), []);
  const playQuiz = useCallback((sectorId, doubleXp = false) => setRoute({ name: 'quiz', sectorId, doubleXp }), []);
  const open = useCallback((name) => setRoute({ name }), []);
  const finish = useCallback((result) => {
    const summary = record(result);
    setRoute({ name: 'result', result, summary });
  }, [record]);

  // O botão "voltar" do Android fecha o jogo em vez de sair da app.
  useEffect(() => {
    if (!route) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [route, close]);

  function again() {
    const { result } = route;
    setRound((r) => r + 1);
    if (result.game === 'quiz') playQuiz(result.sectorId);
    else open(result.game);
  }

  let screen;
  if (route?.name === 'quiz') screen = <QuizScreen key={round} sectorId={route.sectorId} doubleXp={route.doubleXp} onBack={close} onFinish={finish} />;
  else if (route?.name === 'firewall') screen = <FirewallScreen key={round} best={progress.best.firewall} onBack={close} onFinish={finish} />;
  else if (route?.name === 'phishing') screen = <PhishingScreen key={round} onBack={close} onFinish={finish} />;
  else if (route?.name === 'roulette') screen = <RouletteScreen onBack={close} onPlay={playQuiz} />;
  else if (route?.name === 'result') screen = <ResultScreen result={route.result} summary={route.summary} xpTotal={progress.xp} onAgain={again} onDone={close} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Backdrop />
      <SafeAreaView style={{ flex: 1 }} edges={route ? ['top', 'bottom'] : ['top']}>
        {screen ? (
          <FadeIn screenKey={`${route.name}-${round}`}>{screen}</FadeIn>
        ) : (
          <>
            <FadeIn screenKey={tab}>
              {tab === 'home' ? <HomeScreen onPlayQuiz={playQuiz} onOpen={open} />
                : tab === 'missions' ? <MissionsScreen onPlayQuiz={playQuiz} onOpen={open} />
                : <ProfileScreen />}
            </FadeIn>
            <TabBar items={TABS} value={tab} onChange={setTab} />
          </>
        )}
      </SafeAreaView>
    </View>
  );
}

function Gate({ fontsLoaded }) {
  const { status, user } = useAuth();
  if (!fontsLoaded || status === 'loading') return <Splash />;
  if (status === 'signedOut') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <Backdrop />
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}><AuthFlow /></SafeAreaView>
      </View>
    );
  }
  // key: cada conta tem o seu progresso; trocar de conta monta tudo de novo.
  return (
    <ProgressProvider key={user.id} accountId={user.id} fallback={<Splash />}>
      <Main />
    </ProgressProvider>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    BigShoulders_700Bold, BigShoulders_800ExtraBold, BigShoulders_900Black,
    IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold,
    IBMPlexMono_400Regular, IBMPlexMono_500Medium, IBMPlexMono_600SemiBold,
  });

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Gate fontsLoaded={fontsLoaded} />
      </AuthProvider>
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
