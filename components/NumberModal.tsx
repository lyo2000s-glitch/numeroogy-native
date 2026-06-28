import { View, Text, TouchableOpacity, StyleSheet, Modal, TouchableWithoutFeedback } from 'react-native';
import { lifePathMeanings, getDailyInsight } from '../lib/numerology';
import { C } from '../constants/colors';

interface Props {
  num: number;
  label: string;
  onClose: () => void;
}

export default function NumberModal({ num, label, onClose }: Props) {
  const meaning = lifePathMeanings[num];
  const isDayContext = label.toLowerCase().includes('day');

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={s.backdrop}>
          <TouchableWithoutFeedback>
            <View style={s.card}>
              <Text style={s.label}>{label.toUpperCase()}</Text>
              <View style={s.titleRow}>
                <Text style={s.num}>{num}</Text>
                <Text style={s.title}>{meaning?.title ?? 'A unique energy'}</Text>
              </View>
              <Text style={s.desc}>{meaning?.desc ?? 'This number carries its own distinct energy and meaning.'}</Text>

              {meaning && (
                <View style={s.traits}>
                  {meaning.traits.map(t => (
                    <View key={t} style={s.trait}><Text style={s.traitText}>{t}</Text></View>
                  ))}
                </View>
              )}

              {isDayContext && (
                <View style={s.flavor}>
                  <Text style={s.flavorLabel}>Today's flavor</Text>
                  <Text style={s.flavorText}>{getDailyInsight(num)}</Text>
                </View>
              )}

              <TouchableOpacity onPress={onClose} style={s.closeBtn}>
                <Text style={s.closeText}>Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderRadius: 16, padding: 24, width: '100%', maxWidth: 340 },
  label: { fontSize: 11, color: C.gray500, letterSpacing: 1, marginBottom: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  num: { fontSize: 40, fontWeight: '500', color: C.purple },
  title: { fontSize: 18, fontWeight: '500', color: C.text, flexShrink: 1 },
  desc: { fontSize: 14, color: '#d1d5db', lineHeight: 20 },
  traits: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  trait: { borderWidth: 1, borderColor: C.borderLight, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  traitText: { fontSize: 12, color: C.gray400 },
  flavor: { backgroundColor: C.purpleLight, borderRadius: 12, padding: 12, marginTop: 16 },
  flavorLabel: { fontSize: 12, color: C.purpleDark, fontWeight: '500', marginBottom: 4 },
  flavorText: { fontSize: 14, color: '#d1d5db', lineHeight: 20 },
  closeBtn: { marginTop: 20, paddingVertical: 8, alignItems: 'center' },
  closeText: { fontSize: 14, fontWeight: '500', color: C.purple },
});
