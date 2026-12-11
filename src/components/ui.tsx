import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADII, SHADOWS, SPACING } from '../theme/tokens';
import { useNav } from '../navigation/NavigationContext';
import { ScreenId } from '../navigation/types';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export type PillTone = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal' | 'gray';

const PILL_STYLES: Record<PillTone, { bg: string; fg: string; border: string }> = {
  blue: { bg: COLORS.primarySoft, fg: COLORS.primary, border: COLORS.primarySoftBorder },
  green: { bg: COLORS.successSoft, fg: COLORS.successText, border: COLORS.successBorder },
  amber: { bg: COLORS.warningSoft, fg: COLORS.warningText, border: COLORS.warningBorder },
  red: { bg: COLORS.dangerSoft, fg: COLORS.dangerText, border: COLORS.dangerBorder },
  purple: { bg: COLORS.purpleSoft, fg: COLORS.purple, border: COLORS.purpleBorder },
  teal: { bg: COLORS.tealSoft, fg: COLORS.teal, border: COLORS.tealBorder },
  gray: { bg: '#F2F4F7', fg: COLORS.textSecondary, border: COLORS.border },
};

export const PillBadge: React.FC<{
  label: string;
  tone?: PillTone;
  icon?: IconName;
  style?: ViewStyle;
}> = ({ label, tone = 'blue', icon, style }) => {
  const palette = PILL_STYLES[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: palette.bg, borderColor: palette.border },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={12} color={palette.fg} style={{ marginRight: 4 }} />}
      <Text style={[styles.pillText, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
};

export const AdminBadge: React.FC = () => (
  <PillBadge label="Admin" tone="purple" icon="shield-checkmark-outline" />
);

export const Card: React.FC<{
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  tone?: 'default' | 'blue' | 'amber' | 'green' | 'red' | 'purple';
}> = ({ children, style, onPress, tone = 'default' }) => {
  const bgMap: Record<string, { bg: string; border: string }> = {
    default: { bg: COLORS.surface, border: COLORS.border },
    blue: { bg: '#F3F7FF', border: '#D7E5FF' },
    amber: { bg: '#FFFBF0', border: '#FDE7B2' },
    green: { bg: '#F3FCF7', border: '#C7F2DA' },
    red: { bg: '#FFF5F4', border: '#FAD4D0' },
    purple: { bg: '#F8F6FF', border: '#E4DCFF' },
  };
  const pal = bgMap[tone];
  const content = (
    <View style={[styles.card, { backgroundColor: pal.bg, borderColor: pal.border }, style]}>
      {children}
    </View>
  );
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.78} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
};

export const SectionHeader: React.FC<{
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  rightText?: string;
}> = ({ title, actionLabel, onAction, rightText }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {actionLabel && onAction ? (
      <TouchableOpacity onPress={onAction} hitSlop={8}>
        <Text style={styles.sectionAction}>{actionLabel}</Text>
      </TouchableOpacity>
    ) : rightText ? (
      <Text style={styles.sectionRightText}>{rightText}</Text>
    ) : null}
  </View>
);

export const PrimaryButton: React.FC<{
  title: string;
  onPress: () => void;
  icon?: IconName;
  danger?: boolean;
  style?: ViewStyle;
}> = ({ title, onPress, icon, danger, style }) => (
  <TouchableOpacity
    activeOpacity={0.84}
    onPress={onPress}
    style={[
      styles.primaryBtn,
      danger && { backgroundColor: COLORS.danger },
      style,
    ]}
  >
    {icon && <Ionicons name={icon} size={18} color="#FFFFFF" style={{ marginRight: 8 }} />}
    <Text style={styles.primaryBtnText}>{title}</Text>
  </TouchableOpacity>
);

export const SecondaryButton: React.FC<{
  title: string;
  onPress: () => void;
  icon?: IconName;
  style?: ViewStyle;
}> = ({ title, onPress, icon, style }) => (
  <TouchableOpacity activeOpacity={0.78} onPress={onPress} style={[styles.secondaryBtn, style]}>
    {icon && <Ionicons name={icon} size={18} color={COLORS.primary} style={{ marginRight: 8 }} />}
    <Text style={styles.secondaryBtnText}>{title}</Text>
  </TouchableOpacity>
);

export const DangerOutlineButton: React.FC<{
  title: string;
  onPress: () => void;
  icon?: IconName;
  style?: ViewStyle;
}> = ({ title, onPress, icon, style }) => (
  <TouchableOpacity activeOpacity={0.78} onPress={onPress} style={[styles.dangerOutlineBtn, style]}>
    {icon && <Ionicons name={icon} size={18} color={COLORS.danger} style={{ marginRight: 8 }} />}
    <Text style={styles.dangerOutlineBtnText}>{title}</Text>
  </TouchableOpacity>
);

export const InputField: React.FC<{
  label?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  icon?: IconName;
  secure?: boolean;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  helper?: string;
  onChangeText?: (text: string) => void;
}> = ({
  label,
  value,
  defaultValue,
  placeholder,
  icon,
  secure,
  multiline,
  keyboardType,
  helper,
  onChangeText,
}) => {
  const [hidden, setHidden] = useState(Boolean(secure));
  const [internalVal, setInternalVal] = useState(defaultValue ?? '');
  const val = value !== undefined ? value : internalVal;

  return (
    <View style={{ marginBottom: SPACING.md }}>
      {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
      <View
        style={[
          styles.inputBox,
          multiline && { minHeight: 88, alignItems: 'flex-start', paddingVertical: 10 },
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={18}
            color={COLORS.textMuted}
            style={{ marginRight: 10, marginTop: multiline ? 2 : 0 }}
          />
        )}
        <TextInput
          value={val}
          onChangeText={(t) => {
            if (onChangeText) onChangeText(t);
            else setInternalVal(t);
          }}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          secureTextEntry={hidden}
          multiline={multiline}
          keyboardType={keyboardType}
          style={[styles.inputText, multiline && { minHeight: 68, textAlignVertical: 'top' }]}
        />
        {secure && (
          <TouchableOpacity onPress={() => setHidden((v) => !v)} hitSlop={8}>
            <Ionicons
              name={hidden ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {helper ? <Text style={styles.inputHelper}>{helper}</Text> : null}
    </View>
  );
};

export const SelectField: React.FC<{
  label?: string;
  value: string;
  icon?: IconName;
  onPress?: () => void;
}> = ({ label, value, icon, onPress }) => (
  <View style={{ marginBottom: SPACING.md }}>
    {label ? <Text style={styles.inputLabel}>{label}</Text> : null}
    <TouchableOpacity activeOpacity={0.75} onPress={onPress} style={styles.inputBox}>
      {icon && <Ionicons name={icon} size={18} color={COLORS.textMuted} style={{ marginRight: 10 }} />}
      <Text style={[styles.inputText, { flex: 1 }]} numberOfLines={1}>
        {value}
      </Text>
      <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
    </TouchableOpacity>
  </View>
);

export const SegmentedTabs: React.FC<{
  items: string[];
  active: string;
  onChange: (val: string) => void;
  style?: ViewStyle;
}> = ({ items, active, onChange, style }) => (
  <View style={[styles.segmentWrap, style]}>
    {items.map((item) => {
      const isActive = item === active;
      return (
        <TouchableOpacity
          key={item}
          activeOpacity={0.8}
          onPress={() => onChange(item)}
          style={[styles.segmentItem, isActive && styles.segmentItemActive]}
        >
          <Text
            style={[styles.segmentText, isActive && styles.segmentTextActive]}
            numberOfLines={1}
          >
            {item}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

export const ToggleRow: React.FC<{
  icon?: IconName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (v: boolean) => void;
}> = ({ icon, iconColor = COLORS.primary, title, subtitle, value, defaultValue = true, onValueChange }) => {
  const [internal, setInternal] = useState(defaultValue);
  const val = value !== undefined ? value : internal;
  const toggle = (next: boolean) => {
    if (onValueChange) onValueChange(next);
    else setInternal(next);
  };
  return (
    <View style={styles.toggleRow}>
      {icon && (
        <View style={[styles.iconCircleSm, { backgroundColor: `${iconColor}14` }]}>
          <Ionicons name={icon} size={17} color={iconColor} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={val}
        onValueChange={toggle}
        trackColor={{ false: '#D0D5DD', true: COLORS.primary }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
};

export const CheckboxRow: React.FC<{
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onToggle?: (next: boolean) => void;
}> = ({ label, checked, defaultChecked = true, onToggle }) => {
  const [internal, setInternal] = useState(defaultChecked);
  const val = checked !== undefined ? checked : internal;
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => {
        if (onToggle) onToggle(!val);
        else setInternal(!val);
      }}
      style={styles.checkboxRow}
    >
      <View style={[styles.checkboxBox, val && styles.checkboxBoxChecked]}>
        {val && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
      </View>
      <Text style={styles.checkboxLabel}>{label}</Text>
    </TouchableOpacity>
  );
};

export const ListRow: React.FC<{
  icon?: IconName;
  iconColor?: string;
  iconBg?: string;
  title: string;
  subtitle?: string;
  rightText?: string;
  badge?: { label: string; tone?: PillTone };
  danger?: boolean;
  chevron?: boolean;
  onPress?: () => void;
}> = ({
  icon,
  iconColor = COLORS.primary,
  iconBg,
  title,
  subtitle,
  rightText,
  badge,
  danger,
  chevron = true,
  onPress,
}) => (
  <TouchableOpacity
    activeOpacity={onPress ? 0.72 : 1}
    onPress={onPress}
    style={styles.listRow}
  >
    {icon && (
      <View
        style={[
          styles.iconCircleSm,
          { backgroundColor: iconBg || (danger ? COLORS.dangerSoft : `${iconColor}14`) },
        ]}
      >
        <Ionicons name={icon} size={18} color={danger ? COLORS.danger : iconColor} />
      </View>
    )}
    <View style={{ flex: 1 }}>
      <Text style={[styles.rowTitle, danger && { color: COLORS.danger }]} numberOfLines={1}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.rowSubtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
    {badge ? <PillBadge label={badge.label} tone={badge.tone} style={{ marginRight: 6 }} /> : null}
    {rightText ? <Text style={styles.rowRightText}>{rightText}</Text> : null}
    {chevron && onPress ? (
      <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
    ) : null}
  </TouchableOpacity>
);

export const ProgressBar: React.FC<{
  percent: number;
  color?: string;
  height?: number;
}> = ({ percent, color = COLORS.primary, height = 7 }) => (
  <View style={[styles.progressTrack, { height }]}>
    <View
      style={[
        styles.progressFill,
        {
          width: `${Math.max(0, Math.min(100, percent))}%`,
          backgroundColor: color,
          height,
        },
      ]}
    />
  </View>
);

export const AvatarCircle: React.FC<{
  initials: string;
  size?: number;
  color?: string;
  online?: boolean;
}> = ({ initials, size = 40, color = COLORS.primary, online }) => (
  <View
    style={[
      styles.avatar,
      { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
    ]}
  >
    <Text style={[styles.avatarText, { fontSize: Math.round(size * 0.36) }]}>{initials}</Text>
    {online && <View style={styles.onlineDot} />}
  </View>
);

export const StatTile: React.FC<{
  value: string;
  label: string;
  tone?: 'default' | 'blue' | 'green' | 'amber' | 'purple';
  style?: ViewStyle;
}> = ({ value, label, tone = 'default', style }) => {
  const colorMap: Record<string, { bg: string; border: string; val: string }> = {
    default: { bg: COLORS.surface, border: COLORS.border, val: COLORS.text },
    blue: { bg: COLORS.primarySoft, border: COLORS.primarySoftBorder, val: COLORS.primary },
    green: { bg: COLORS.successSoft, border: COLORS.successBorder, val: COLORS.successText },
    amber: { bg: COLORS.warningSoft, border: COLORS.warningBorder, val: COLORS.warningText },
    purple: { bg: COLORS.purpleSoft, border: COLORS.purpleBorder, val: COLORS.purple },
  };
  const pal = colorMap[tone];
  return (
    <View style={[styles.statTile, { backgroundColor: pal.bg, borderColor: pal.border }, style]}>
      <Text style={[styles.statValue, { color: pal.val }]}>{value}</Text>
      <Text style={styles.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
};

export const MiniBarChart: React.FC<{
  bars: { label: string; value: number; active?: boolean }[];
  height?: number;
}> = ({ bars, height = 84 }) => {
  const maxVal = Math.max(...bars.map((b) => b.value), 1);
  return (
    <View style={styles.chartRow}>
      {bars.map((bar) => {
        const h = Math.max(12, Math.round((bar.value / maxVal) * height));
        return (
          <View key={bar.label} style={styles.chartCol}>
            <View style={[styles.chartTrack, { height }]}>
              <View
                style={[
                  styles.chartBar,
                  {
                    height: h,
                    backgroundColor: bar.active ? COLORS.primary : '#DCE6FA',
                  },
                ]}
              />
            </View>
            <Text style={[styles.chartLabel, bar.active && { color: COLORS.primary, fontWeight: '700' }]}>
              {bar.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

export const OtpCodeInput: React.FC<{ digits: string[] }> = ({ digits }) => (
  <View style={styles.otpRow}>
    {digits.map((d, idx) => {
      const filled = d.trim().length > 0;
      const isFocused = !filled && (idx === 0 || digits[idx - 1].trim().length > 0);
      return (
        <View
          key={idx}
          style={[
            styles.otpBox,
            isFocused && { borderColor: COLORS.primary, borderWidth: 2, backgroundColor: '#F8FBFF' },
          ]}
        >
          <Text style={styles.otpText}>{d}</Text>
        </View>
      );
    })}
  </View>
);

export const IllustrationCard: React.FC<{
  icon: IconName;
  title?: string;
  subtitle?: string;
  tone?: 'blue' | 'amber' | 'purple';
}> = ({ icon, title, subtitle, tone = 'blue' }) => {
  const pal =
    tone === 'amber'
      ? { bg: '#FFF7E6', ring: '#FDE7B2', fg: COLORS.warning }
      : tone === 'purple'
      ? { bg: '#F4F3FF', ring: '#D9D6FE', fg: COLORS.purple }
      : { bg: '#EEF4FF', ring: '#D1E0FF', fg: COLORS.primary };
  return (
    <View style={[styles.illusCard, { backgroundColor: pal.bg, borderColor: pal.ring }]}>
      <View style={[styles.illusRing, { backgroundColor: '#FFFFFF', borderColor: pal.ring }]}>
        <Ionicons name={icon} size={34} color={pal.fg} />
      </View>
      {title ? <Text style={styles.illusTitle}>{title}</Text> : null}
      {subtitle ? <Text style={styles.illusSub}>{subtitle}</Text> : null}
    </View>
  );
};

export const KeyValueTable: React.FC<{
  rows: { label: string; value: string; pill?: PillTone }[];
}> = ({ rows }) => (
  <Card style={{ paddingVertical: 6 }}>
    {rows.map((r, i) => (
      <View
        key={r.label}
        style={[
          styles.kvRow,
          i < rows.length - 1 && { borderBottomWidth: 1, borderBottomColor: COLORS.border },
        ]}
      >
        <Text style={styles.kvLabel}>{r.label}</Text>
        {r.pill ? (
          <PillBadge label={r.value} tone={r.pill} />
        ) : (
          <Text style={styles.kvValue}>{r.value}</Text>
        )}
      </View>
    ))}
  </Card>
);

export type UserTabKey = 'home' | 'schedule' | 'groups' | 'docs' | 'profile';
export type AdminTabKey = 'overview' | 'users' | 'academic' | 'comms' | 'system';

const USER_TABS: { key: UserTabKey; label: string; icon: IconName; iconActive: IconName; target: ScreenId }[] = [
  { key: 'home', label: 'Trang chủ', icon: 'home-outline', iconActive: 'home', target: 'u03_home' },
  { key: 'schedule', label: 'Lịch học', icon: 'calendar-outline', iconActive: 'calendar', target: 'u04_schedule_week' },
  { key: 'groups', label: 'Nhóm', icon: 'people-outline', iconActive: 'people', target: 'u10_groups_list' },
  { key: 'docs', label: 'Tài liệu', icon: 'document-text-outline', iconActive: 'document-text', target: 'u08_documents' },
  { key: 'profile', label: 'Cá nhân', icon: 'person-outline', iconActive: 'person', target: 'u18_profile' },
];

const ADMIN_TABS: { key: AdminTabKey; label: string; icon: IconName; iconActive: IconName; target: ScreenId }[] = [
  { key: 'overview', label: 'Tổng quan', icon: 'grid-outline', iconActive: 'grid', target: 'a64_admin_overview' },
  { key: 'users', label: 'Người dùng', icon: 'people-outline', iconActive: 'people', target: 'a67_users_list' },
  { key: 'academic', label: 'Học vụ', icon: 'book-outline', iconActive: 'book', target: 'a74_courses_list' },
  { key: 'comms', label: 'Thông báo', icon: 'notifications-outline', iconActive: 'notifications', target: 'a88_send_broadcast' },
  { key: 'system', label: 'Hệ thống', icon: 'options-outline', iconActive: 'options', target: 'a94_system_settings' },
];

export const ScreenShell: React.FC<{
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  rightElement?: React.ReactNode;
  isAdmin?: boolean;
  userTab?: UserTabKey;
  adminTab?: AdminTabKey;
  scrollable?: boolean;
  noPadding?: boolean;
  footer?: React.ReactNode;
  bg?: string;
  children: React.ReactNode;
}> = ({
  title,
  subtitle,
  showBack = true,
  onBack,
  rightElement,
  isAdmin,
  userTab,
  adminTab,
  scrollable = true,
  noPadding = false,
  footer,
  bg = COLORS.bg,
  children,
}) => {
  const { goBack, navigate } = useNav();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bg }]} edges={['top', 'bottom']}>
      {title !== undefined && (
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {showBack && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={onBack || goBack}
                style={styles.backBtn}
              >
                <Ionicons name="chevron-back" size={20} color={COLORS.text} />
              </TouchableOpacity>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle} numberOfLines={1}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.headerSub} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
          </View>
          <View style={styles.headerRight}>
            {rightElement}
            {isAdmin && !rightElement && <AdminBadge />}
          </View>
        </View>
      )}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scrollable ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              !noPadding && styles.scrollPad,
              { paddingBottom: userTab || adminTab ? 28 : 40 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, !noPadding && styles.scrollPad]}>{children}</View>
        )}
      </KeyboardAvoidingView>

      {footer ? <View style={styles.footerBar}>{footer}</View> : null}

      {userTab && (
        <View style={styles.bottomNav}>
          {USER_TABS.map((t) => {
            const active = t.key === userTab;
            return (
              <TouchableOpacity
                key={t.key}
                activeOpacity={0.75}
                onPress={() => navigate(t.target)}
                style={styles.bottomNavItem}
              >
                <View style={[styles.bottomIconWrap, active && styles.bottomIconWrapActive]}>
                  <Ionicons
                    name={active ? t.iconActive : t.icon}
                    size={20}
                    color={active ? COLORS.primary : COLORS.textMuted}
                  />
                </View>
                <Text style={[styles.bottomNavLabel, active && styles.bottomNavLabelActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {adminTab && (
        <View style={styles.bottomNav}>
          {ADMIN_TABS.map((t) => {
            const active = t.key === adminTab;
            return (
              <TouchableOpacity
                key={t.key}
                activeOpacity={0.75}
                onPress={() => navigate(t.target)}
                style={styles.bottomNavItem}
              >
                <View style={[styles.bottomIconWrap, active && styles.bottomIconWrapActive]}>
                  <Ionicons
                    name={active ? t.iconActive : t.icon}
                    size={20}
                    color={active ? COLORS.primary : COLORS.textMuted}
                  />
                </View>
                <Text style={[styles.bottomNavLabel, active && styles.bottomNavLabelActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
};

export const ConfirmModalOverlay: React.FC<{
  backdrop: React.ReactNode;
  icon: IconName;
  iconTone?: 'danger' | 'primary';
  title: string;
  message: string;
  cancelLabel?: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}> = ({
  backdrop,
  icon,
  iconTone = 'danger',
  title,
  message,
  cancelLabel = 'Hủy',
  confirmLabel,
  onCancel,
  onConfirm,
}) => {
  const isDanger = iconTone === 'danger';
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1 }} pointerEvents="none">
        {backdrop}
      </View>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          <View
            style={[
              styles.modalIconWrap,
              { backgroundColor: isDanger ? COLORS.dangerSoft : COLORS.primarySoft },
            ]}
          >
            <Ionicons
              name={icon}
              size={28}
              color={isDanger ? COLORS.danger : COLORS.primary}
            />
          </View>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <View style={styles.modalActions}>
            <TouchableOpacity activeOpacity={0.8} onPress={onCancel} style={styles.modalCancelBtn}>
              <Text style={styles.modalCancelText}>{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onConfirm}
              style={[
                styles.modalConfirmBtn,
                { backgroundColor: isDanger ? COLORS.danger : COLORS.primary },
              ]}
            >
              <Text style={styles.modalConfirmText}>{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.bg,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    ...SHADOWS.card,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  scrollPad: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  card: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
    ...SHADOWS.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sectionRightText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  primaryBtn: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    ...SHADOWS.card,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primarySoftBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontSize: 14.5,
    fontWeight: '600',
  },
  dangerOutlineBtn: {
    height: 48,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dangerOutlineBtnText: {
    color: COLORS.danger,
    fontSize: 14.5,
    fontWeight: '600',
  },
  inputLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  inputBox: {
    minHeight: 46,
    borderRadius: RADII.sm + 2,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  inputHelper: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 5,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#EAF0FA',
    borderRadius: RADII.pill,
    padding: 4,
    marginBottom: SPACING.md,
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentItemActive: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  segmentTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  iconCircleSm: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  rowRightText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginRight: 6,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxBoxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxLabel: {
    fontSize: 13.5,
    color: COLORS.text,
    flex: 1,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  progressTrack: {
    width: '100%',
    backgroundColor: '#E5EAF4',
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  progressFill: {
    borderRadius: RADII.pill,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.success,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  statTile: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    ...SHADOWS.card,
  },
  statValue: {
    fontSize: 21,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  chartCol: {
    flex: 1,
    alignItems: 'center',
  },
  chartTrack: {
    width: 22,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#F2F5FC',
    borderRadius: 8,
    overflow: 'hidden',
  },
  chartBar: {
    width: 22,
    borderRadius: 8,
  },
  chartLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 6,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginVertical: SPACING.md,
  },
  otpBox: {
    flex: 1,
    height: 54,
    borderRadius: RADII.sm + 2,
    backgroundColor: COLORS.surface,
    borderWidth: 1.2,
    borderColor: COLORS.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  otpText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  illusCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingVertical: 24,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  illusRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...SHADOWS.card,
  },
  illusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
  },
  illusSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 19,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  kvLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  kvValue: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'right',
    flexShrink: 1,
    marginLeft: 12,
  },
  footerBar: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  bottomIconWrap: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  bottomIconWrapActive: {
    backgroundColor: COLORS.primarySoft,
  },
  bottomNavLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  bottomNavLabelActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    ...SHADOWS.floating,
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADII.sm + 2,
    backgroundColor: '#F2F4F7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalConfirmBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADII.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
