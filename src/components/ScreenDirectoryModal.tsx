import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNav } from '../navigation/NavigationContext';
import { SCREEN_MAP, SCREEN_REGISTRY, ScreenEntry } from '../registry/screens';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/tokens';
import { PillBadge, SegmentedTabs } from './ui';

export const ScreenDirectoryOverlay: React.FC = () => {
  const { currentId, navigate, toast } = useNav();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('Tất cả');

  const current = SCREEN_MAP[currentId];

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SCREEN_REGISTRY.filter((s) => {
      if (roleFilter === 'Sinh viên (60)' && s.role !== 'user') return false;
      if (roleFilter === 'Quản trị (40)' && s.role !== 'admin') return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.group.toLowerCase().includes(q) ||
        String(s.index) === q
      );
    });

    const map = new Map<string, ScreenEntry[]>();
    for (const item of list) {
      const key = `${item.role === 'admin' ? 'ADMIN · ' : 'USER · '}${item.group}`;
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    }
    return Array.from(map.entries());
  }, [query, roleFilter]);

  const goStep = (delta: number) => {
    const nextIdx = ((current.index - 1 + delta + SCREEN_REGISTRY.length) % SCREEN_REGISTRY.length);
    navigate(SCREEN_REGISTRY[nextIdx].id);
  };

  return (
    <>
      {toast ? (
        <View style={styles.toastWrap} pointerEvents="none">
          <View style={styles.toastPill}>
            <Ionicons name="checkmark-circle" size={16} color="#6CE9A6" />
            <Text style={styles.toastText}>{toast}</Text>
          </View>
        </View>
      ) : null}

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => setOpen(true)}
        style={styles.floatingPill}
      >
        <Ionicons name="layers-outline" size={14} color="#FFFFFF" />
        <Text style={styles.floatingText}>
          {String(current.index).padStart(2, '0')}/100 · Danh mục
        </Text>
      </TouchableOpacity>

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={styles.modalOverlay}>
          <SafeAreaView style={styles.sheet} edges={['bottom']}>
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>100 Màn hình StudyMate</Text>
                <Text style={styles.sheetSub}>
                  Đang xem #{current.index}: {current.title}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <TouchableOpacity onPress={() => goStep(-1)} style={styles.stepBtn}>
                  <Ionicons name="chevron-back" size={18} color={COLORS.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => goStep(1)} style={styles.stepBtn}>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setOpen(false)} style={styles.stepBtn}>
                  <Ionicons name="close" size={18} color={COLORS.text} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{ paddingHorizontal: SPACING.lg }}>
              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={17} color={COLORS.textMuted} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Tìm số màn (1-100) hoặc tên màn hình..."
                  placeholderTextColor={COLORS.textMuted}
                  style={styles.searchInput}
                />
                {query.length > 0 && (
                  <TouchableOpacity onPress={() => setQuery('')}>
                    <Ionicons name="close-circle" size={17} color={COLORS.textMuted} />
                  </TouchableOpacity>
                )}
              </View>

              <SegmentedTabs
                items={['Tất cả', 'Sinh viên (60)', 'Quản trị (40)']}
                active={roleFilter}
                onChange={setRoleFilter}
              />
            </View>

            <ScrollView contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: 24 }}>
              {grouped.map(([groupTitle, items]) => (
                <View key={groupTitle} style={{ marginBottom: SPACING.md }}>
                  <Text style={styles.groupTitle}>{groupTitle}</Text>
                  <View style={styles.groupCard}>
                    {items.map((item, idx) => {
                      const active = item.id === currentId;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => {
                            navigate(item.id);
                            setOpen(false);
                          }}
                          style={[
                            styles.screenRow,
                            active && { backgroundColor: COLORS.primarySoft },
                            idx < items.length - 1 && {
                              borderBottomWidth: 1,
                              borderBottomColor: COLORS.border,
                            },
                          ]}
                        >
                          <View style={[styles.numBadge, active && { backgroundColor: COLORS.primary }]}>
                            <Text style={[styles.numText, active && { color: '#FFFFFF' }]}>
                              {item.index}
                            </Text>
                          </View>
                          <Text
                            style={[
                              styles.screenName,
                              active && { color: COLORS.primary, fontWeight: '700' },
                            ]}
                            numberOfLines={1}
                          >
                            {item.title}
                          </Text>
                          <PillBadge
                            label={item.role === 'admin' ? 'Admin' : 'User'}
                            tone={item.role === 'admin' ? 'purple' : 'blue'}
                          />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ))}
            </ScrollView>
          </SafeAreaView>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  toastWrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 122,
    alignItems: 'center',
    zIndex: 40,
  },
  toastPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#101828',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    ...SHADOWS.floating,
  },
  toastText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  floatingPill: {
    position: 'absolute',
    right: 14,
    bottom: 74,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16, 24, 40, 0.86)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    zIndex: 30,
    ...SHADOWS.floating,
  },
  floatingText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    height: '86%',
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  sheetSub: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 2 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    height: 42,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
    marginBottom: SPACING.sm,
  },
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.text },
  groupTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  screenRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  numBadge: {
    width: 28,
    height: 24,
    borderRadius: 8,
    backgroundColor: '#EEF2F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontSize: 11.5, fontWeight: '700', color: COLORS.text },
  screenName: { flex: 1, fontSize: 13.5, fontWeight: '600', color: COLORS.text },
});
