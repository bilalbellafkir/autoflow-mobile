import React from 'react'
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle
} from 'react-native'
import { colors, radius, spacing, typography } from '@/lib/theme'
import type { JobStatus, WorkflowStatus } from '@/types'

// ─── Badge ────────────────────────────────────────────────────────────────────

const badgeConfig: Record<string, { bg: string; color: string; dot: string }> = {
  active:   { bg: colors.greenLight,  color: colors.greenText, dot: colors.green },
  paused:   { bg: colors.amberLight,  color: colors.amberText, dot: colors.amber },
  archived: { bg: '#f3f4f6',          color: colors.gray,      dot: colors.gray },
  running:  { bg: colors.blueLight,   color: colors.blueText,  dot: colors.blue },
  success:  { bg: colors.greenLight,  color: colors.greenText, dot: colors.green },
  failed:   { bg: colors.redLight,    color: colors.redText,   dot: colors.red },
  pending:  { bg: '#f3f4f6',          color: colors.gray,      dot: colors.gray },
}

export function Badge({ status }: { status: WorkflowStatus | JobStatus | string }) {
  const cfg = badgeConfig[status] ?? badgeConfig.pending
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.badgeDot, { backgroundColor: cfg.dot }]} />
      <Text style={[styles.badgeText, { color: cfg.color }]}>{status}</Text>
    </View>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.card, style]}>{children}</View>
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

export function StatCard({ label, value, style }: { label: string; value: string | number; style?: ViewStyle }) {
  return (
    <Card style={[styles.statCard, style]}>
      <Text style={typography.label}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </Card>
  )
}

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: 'primary' | 'ghost' | 'danger'
  loading?: boolean
  disabled?: boolean
  size?: 'sm' | 'md'
}

export function Button({ label, onPress, variant = 'ghost', loading, disabled, size = 'md' }: ButtonProps) {
  const variantStyle = {
    primary: { bg: colors.blue,      border: colors.blue,     text: '#fff' },
    ghost:   { bg: 'transparent',    border: colors.border,   text: colors.text },
    danger:  { bg: colors.redLight,  border: '#fecaca',       text: colors.redText },
  }[variant]

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        size === 'sm' && styles.buttonSm,
        { backgroundColor: variantStyle.bg, borderColor: variantStyle.border },
        (disabled || loading) && { opacity: 0.5 },
      ]}
      activeOpacity={0.75}
    >
      {loading
        ? <ActivityIndicator size="small" color={variantStyle.text} />
        : <Text style={[styles.buttonText, size === 'sm' && styles.buttonTextSm, { color: variantStyle.text }]}>{label}</Text>
      }
    </TouchableOpacity>
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function Empty({ message }: { message: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>◎</Text>
      <Text style={[typography.body, { color: colors.textTertiary, textAlign: 'center' }]}>{message}</Text>
    </View>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={typography.label}>{title}</Text>
      {action}
    </View>
  )
}

// ─── Step Row ─────────────────────────────────────────────────────────────────

const stepIcons: Record<string, string> = {
  csv_parse: '📄', http_request: '🌐', db_insert: '🗄', notify: '🔔', transform: '⚙️',
}

export function StepRow({
  name, type, status, durationMs, isLast,
}: {
  name: string; type: string; status?: string; durationMs?: number; isLast?: boolean
}) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepConnector}>
        <View style={[
          styles.stepDot,
          status === 'success' && { backgroundColor: colors.green },
          status === 'failed'  && { backgroundColor: colors.red },
          status === 'running' && { backgroundColor: colors.blue },
        ]} />
        {!isLast && <View style={styles.stepLine} />}
      </View>
      <View style={styles.stepContent}>
        <View style={styles.stepHeader}>
          <Text style={styles.stepIcon}>{stepIcons[type] ?? '◈'}</Text>
          <Text style={[typography.h3, { flex: 1 }]}>{name}</Text>
          {durationMs !== undefined && (
            <Text style={typography.small}>{(durationMs / 1000).toFixed(1)}s</Text>
          )}
        </View>
        <Text style={[typography.small, { marginTop: 2 }]}>{type.replace('_', ' ')}</Text>
        {status && <View style={{ marginTop: 6 }}><Badge status={status} /></View>}
      </View>
    </View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  badgeDot: { width: 6, height: 6, borderRadius: radius.full },
  badgeText: { fontSize: 12, fontWeight: '500' },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg,
  },
  statCard: { padding: spacing.md, flex: 1 },
  statValue: { fontSize: 26, fontWeight: '700', color: colors.text, marginTop: 4, letterSpacing: -0.5 },

  button: {
    borderWidth: 1, borderRadius: radius.md,
    paddingVertical: spacing.sm + 2, paddingHorizontal: spacing.lg,
    alignItems: 'center', justifyContent: 'center',
  },
  buttonSm: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm },
  buttonText: { fontSize: 14, fontWeight: '500' },
  buttonTextSm: { fontSize: 12 },

  empty: { alignItems: 'center', paddingVertical: 48, gap: spacing.sm },
  emptyIcon: { fontSize: 32 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: spacing.md,
  },

  stepRow: { flexDirection: 'row', gap: spacing.md, marginBottom: 0 },
  stepConnector: { alignItems: 'center', width: 20 },
  stepDot: {
    width: 14, height: 14, borderRadius: radius.full,
    backgroundColor: colors.border, borderWidth: 2, borderColor: colors.surface,
    zIndex: 1,
  },
  stepLine: { width: 2, flex: 1, backgroundColor: colors.border, marginTop: 2 },
  stepContent: { flex: 1, paddingBottom: spacing.lg },
  stepHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stepIcon: { fontSize: 16 },
})
