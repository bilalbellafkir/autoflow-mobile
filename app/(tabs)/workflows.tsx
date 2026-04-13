import { ScrollView, View, Text, TouchableOpacity, RefreshControl, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useFetch } from '@/hooks/useFetch'
import { api } from '@/lib/api'
import { colors, spacing, typography, radius } from '@/lib/theme'
import { Badge, Card, Empty, Button, SectionHeader } from '@/components'
import { useState } from 'react'

export default function WorkflowsScreen() {
  const router = useRouter()
  const { data, loading, refetch } = useFetch(() => api.workflows.list(), [])
  const [triggeringId, setTriggeringId] = useState<string | null>(null)

  const workflows = data?.data ?? []

  const handleTrigger = async (id: string, name: string) => {
    setTriggeringId(id)
    try {
      const res = await api.jobs.trigger(id)
      Alert.alert('Job started', `"${name}" is now running.\nJob ID: ${res.data.id.slice(0, 8)}…`)
      router.push(`/job/${res.data.id}`)
    } catch (err) {
      Alert.alert('Failed', err instanceof Error ? err.message : 'Could not trigger workflow')
    } finally {
      setTriggeringId(null)
    }
  }

  const handleToggle = async (id: string, current: string) => {
    const next = current === 'active' ? 'paused' : 'active'
    await api.workflows.toggle(id, next)
    refetch()
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      {workflows.length === 0 && !loading ? (
        <Empty message="No workflows — create one in the web dashboard" />
      ) : (
        workflows.map(wf => (
          <Card key={wf.id} style={styles.card}>
            <TouchableOpacity onPress={() => router.push(`/workflow/${wf.id}`)} activeOpacity={0.8}>
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={typography.h3}>{wf.name}</Text>
                  <Text style={[typography.small, { marginTop: 3 }]} numberOfLines={1}>
                    {wf.description}
                  </Text>
                </View>
                <Badge status={wf.status} />
              </View>

              <View style={styles.stepTags}>
                {wf.steps.map(s => (
                  <View key={s.id} style={styles.stepTag}>
                    <Text style={styles.stepTagText}>{s.name}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>

            <View style={styles.cardActions}>
              <Button
                label={wf.status === 'active' ? 'Pause' : 'Activate'}
                onPress={() => handleToggle(wf.id, wf.status)}
                size="sm"
              />
              <Button
                label={triggeringId === wf.id ? 'Starting…' : '▶ Run now'}
                onPress={() => handleTrigger(wf.id, wf.name)}
                variant="primary"
                size="sm"
                loading={triggeringId === wf.id}
                disabled={wf.status !== 'active'}
              />
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { gap: spacing.md },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  stepTags: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  stepTag: {
    backgroundColor: colors.grayLight, borderRadius: radius.sm,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
  },
  stepTagText: { fontSize: 11, color: colors.textSecondary },
  cardActions: {
    flexDirection: 'row', gap: spacing.sm, justifyContent: 'flex-end',
    borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md,
  },
})
