import { useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { migrate, type List } from './src/db';
import HomeScreen from './src/HomeScreen';
import ListScreen from './src/ListScreen';
import { styles } from './src/ui';

export default function App() {
  const [list, setList] = useState<List | null>(null);

  // Make the Android back button return to the home screen.
  useEffect(() => {
    if (!list) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setList(null);
      return true;
    });
    return () => sub.remove();
  }, [list]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.screen}>
        <SQLiteProvider databaseName="mylists.db" onInit={migrate}>
          {list ? (
            <ListScreen list={list} onBack={() => setList(null)} />
          ) : (
            <HomeScreen onOpen={setList} />
          )}
        </SQLiteProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
