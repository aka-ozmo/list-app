import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import {
  STATUSES, addItem, deleteItem, getItems, updateItem,
  type Item, type ItemInput, type List, type Status,
} from './db';
import ItemForm from './ItemForm';
import { Button, Chip, colors, styles } from './ui';

type Filter = 'all' | 'favorite' | Status;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'favorite', label: '♥' },
  ...STATUSES,
];

export default function ListScreen({ list, onBack }: { list: List; onBack: () => void }) {
  const db = useSQLiteContext();
  const [items, setItems] = useState<Item[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  // undefined: form closed. null: adding. An item: editing it.
  const [editing, setEditing] = useState<Item | null | undefined>(undefined);

  const reload = useCallback(async () => setItems(await getItems(db, list.id)), [db, list.id]);
  useEffect(() => { reload(); }, [reload]);

  const query = search.trim().toLowerCase();
  const visible = items.filter(
    (i) =>
      (filter === 'all' || (filter === 'favorite' ? i.favorite === 1 : i.status === filter)) &&
      i.title.toLowerCase().includes(query),
  );

  async function save(input: ItemInput) {
    if (editing) await updateItem(db, editing.id, input);
    else await addItem(db, list.id, input);
    setEditing(undefined);
    await reload();
  }

  function confirmDelete(item: Item) {
    Alert.alert(`Delete "${item.title}"?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteItem(db, item.id);
          setEditing(undefined);
          await reload();
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={onBack} hitSlop={12}>
          <Text style={styles.link}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{list.icon} {list.name}</Text>
      </View>

      <View style={styles.content}>
        <TextInput
          style={styles.input}
          placeholder="Search"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.row}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </View>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<Text style={styles.empty}>Nothing here yet.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => setEditing(item)}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.muted}>
                {STATUSES.find((s) => s.key === item.status)?.label}
                {item.rating ? `  ${'★'.repeat(item.rating)}` : ''}
              </Text>
            </View>
            {item.favorite === 1 && <Text style={{ color: colors.accent, fontSize: 18 }}>♥</Text>}
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <Button label="Add" onPress={() => setEditing(null)} />
      </View>

      {editing !== undefined && (
        <ItemForm
          item={editing}
          onSave={save}
          onDelete={() => editing && confirmDelete(editing)}
          onClose={() => setEditing(undefined)}
        />
      )}
    </View>
  );
}
