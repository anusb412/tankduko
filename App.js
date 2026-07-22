import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet, View } from 'react-native';
import LandingScreen from './src/screens/LandingScreen';
import HomeScreen from './src/screens/HomeScreen';
import GameScreen from './src/screens/GameScreen';
import RecipeScreen from './src/screens/RecipeScreen';
import CollectionsScreen from './src/screens/CollectionsScreen';
import HowToPlayScreen from './src/screens/HowToPlayScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import { loadProgress } from './src/store/progress';

function AppContent() {
  const insets = useSafeAreaInsets();
  const [route, setRoute] = useState({ name: 'landing' });

  useEffect(() => { loadProgress(); }, []);

  const nav = {
    landing: () => setRoute({ name: 'landing' }),
    home:    () => setRoute({ name: 'home' }),
    play:    (boardLevel) => setRoute({ name: 'play', level: boardLevel }),
    recipes: () => setRoute({ name: 'recipes' }),
    collections: () => setRoute({ name: 'collections' }),
    howto:   () => setRoute({ name: 'howto' }),
    settings:() => setRoute({ name: 'settings' }),
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {route.name === 'landing' && (
        <LandingScreen onPlay={nav.home} onHowTo={nav.howto} onSettings={nav.settings} />
      )}
      {route.name === 'home' && (
        <HomeScreen
          onPlay={nav.play}
          onRecipes={nav.recipes}
          onCollections={nav.collections}
          onBack={nav.landing}
          onSettings={nav.settings}
        />
      )}
      {route.name === 'play' && (
        <GameScreen
          level={route.level}
          seed={route.seed}
          onBack={nav.home}
          onWin={() => {}}
        />
      )}
      {route.name === 'recipes' && (
        <RecipeScreen onBack={nav.home} />
      )}
      {route.name === 'collections' && (
        <CollectionsScreen onBack={nav.home} />
      )}
      {route.name === 'howto' && (
        <HowToPlayScreen onBack={nav.landing} />
      )}
      {route.name === 'settings' && (
        <SettingsScreen onBack={nav.landing} />
      )}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AppContent />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0E0A07' },
});