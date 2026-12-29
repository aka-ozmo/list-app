import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  bg: '#F5F4F0',
  card: '#FFFFFF',
  text: '#1D1D22',
  muted: '#77767E',
  accent: '#0F766E',
  danger: '#B42318',
  border: '#E3E1DA',
};

export function Button({ label, onPress, disabled, danger }: {
  label: string; onPress: () => void; disabled?: boolean; danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, danger && styles.dangerButton, disabled && { opacity: 0.4 }]}
    >
      <Text style={[styles.buttonText, danger && { color: colors.danger }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: {
  label: string; active: boolean; onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={{ color: active ? '#fff' : colors.text }}>{label}</Text>
    </Pressable>
  );
}

/** A panel that slides up from the bottom. */
export function Sheet({ title, onClose, children }: {
  title: string; onClose: () => void; children: ReactNode;
}) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
        <SafeAreaView edges={['bottom']} style={styles.sheet}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetBody}>
            <Text style={styles.sheetTitle}>{title}</Text>
            {children}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  title: { flex: 1, fontSize: 28, fontWeight: '700', color: colors.text },
  link: { fontSize: 16, color: colors.accent },
  content: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: colors.card, borderRadius: 14, padding: 16,
  },
  cardTitle: { fontSize: 17, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted },
  empty: { color: colors.muted, textAlign: 'center', marginTop: 48 },
  footer: { padding: 16 },
  input: {
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, padding: 12, fontSize: 16, color: colors.text,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  button: {
    backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center',
  },
  dangerButton: { backgroundColor: 'transparent' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '85%', backgroundColor: colors.bg,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
  },
  sheetBody: { padding: 16, gap: 14 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
});
