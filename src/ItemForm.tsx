import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { STATUSES, type Item, type ItemInput } from './db';
import { Button, Chip, Sheet, colors, styles } from './ui';

export default function ItemForm({ item, onSave, onDelete, onClose }: {
  item: Item | null; // null when adding a new one
  onSave: (input: ItemInput) => Promise<void>;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [note, setNote] = useState(item?.note ?? '');
  const [status, setStatus] = useState(item?.status ?? 'planned');
  const [rating, setRating] = useState(item?.rating ?? 0);
  const [favorite, setFavorite] = useState(item?.favorite ?? 0);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true); // stops a double tap from saving twice
    await onSave({ title: title.trim(), note: note.trim(), status, rating, favorite });
  }

  return (
    <Sheet title={item ? 'Edit' : 'Add'} onClose={onClose}>
      <TextInput
        style={styles.input}
        placeholder="Title"
        placeholderTextColor={colors.muted}
        value={title}
        onChangeText={setTitle}
        autoFocus={!item}
      />
      <TextInput
        style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]}
        placeholder="Notes"
        placeholderTextColor={colors.muted}
        value={note}
        onChangeText={setNote}
        multiline
      />

      <View style={styles.row}>
        {STATUSES.map((s) => (
          <Chip key={s.key} label={s.label} active={status === s.key} onPress={() => setStatus(s.key)} />
        ))}
      </View>

      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            accessibilityLabel={`Rate ${n} of 5`}
            // Tapping the current rating again clears it.
            onPress={() => setRating(n === rating ? 0 : n)}
          >
            <Text style={{ fontSize: 32, color: colors.accent }}>{n <= rating ? '★' : '☆'}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.row}>
        <Chip label="♥ Favorite" active={favorite === 1} onPress={() => setFavorite(favorite ? 0 : 1)} />
      </View>

      <Button label="Save" onPress={save} disabled={!title.trim() || saving} />
      {item && <Button label="Delete" onPress={onDelete} danger />}
    </Sheet>
  );
}
