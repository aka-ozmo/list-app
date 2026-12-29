import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { addList, deleteList, getLists, type List } from './db';
import { Button, Chip, Sheet, colors, styles } from './ui';

const ICONS = ['📺', '🎬', '🎮', '📚', '🎵', '🍜', '✈️', '⭐'];

export default function HomeScreen({ onOpen }: { onOpen: (list: List) => void }) {
  const db = useSQLiteContext();
  const [lists, setLists] = useState<List[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(ICONS[0]);

  const reload = useCallback(async () => setLists(await getLists(db)), [db]);
  useEffect(() => { reload(); }, [reload]);

  async function create() {
    await addList(db, name.trim(), icon);
    setName('');
    setAdding(false);
    await reload();
  }

  function confirmDelete(list: List) {
    Alert.alert(`Delete "${list.name}"?`, 'Everything in this list will be deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => { await deleteList(db, list.id); await reload(); },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>My Lists</Text>
      </View>

      <FlatList
        data={lists}
        keyExtractor={(l) => String(l.id)}
        contentContainerStyle={styles.content}
        ListEmptyComponent={<Text style={styles.empty}>No lists yet.</Text>}
        ListFooterComponent={
          lists.length ? <Text style={[styles.muted, { textAlign: 'center' }]}>Hold a list to delete it.</Text> : undefined
        }
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => onOpen(item)} onLongPress={() => confirmDelete(item)}>
            <Text style={{ fontSize: 28 }}>{item.icon}</Text>
            <Text style={[styles.cardTitle, { flex: 1 }]}>{item.name}</Text>
            <Text style={styles.muted}>{item.count}</Text>
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <Button label="New list" onPress={() => setAdding(true)} />
      </View>

      {adding && (
        <Sheet title="New list" onClose={() => setAdding(false)}>
          <TextInput
            style={styles.input}
            placeholder="Name, for example Books"
            placeholderTextColor={colors.muted}
            value={name}
            onChangeText={setName}
            autoFocus
          />
          <View style={styles.row}>
            {ICONS.map((i) => (
              <Chip key={i} label={i} active={i === icon} onPress={() => setIcon(i)} />
            ))}
          </View>
          <Button label="Create" onPress={create} disabled={!name.trim()} />
        </Sheet>
      )}
    </View>
  );
}
