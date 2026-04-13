import { ScrollView, View, Text, RefreshControl, StyleSheet } from 'react-native'
import { useLocalSearchParams, useNavigation } from 'expo-router'
import { useEffect } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { api } from '@/lib/api'
import { colors, spacing, typography } from '@/lib/theme'
import { Badge, Card, StepRow, SectionHeader } from '@/components'

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const navigation = useNavigation()

  const { data, loading, refetch } = useFetch(
    () => api.jobs.get(id),
    [id],
    // Poll while running
    undefined
  )

  const job = data?.data

  useEffect(() => {
    if (job) navigation.setOptions({ title: `Run · ${job.status}` })
  }, [job, navigation])

  if (!job) return null

  const duration = job.durationMs
    ? `${(job.durationMs / 1000).toFixed(1)}s`
    : job.status === 'running' ? 'Running…' : '—'

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      <Card>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={typography.h2}>{job.workflowName}</Text>
            <Text style={[typography.mono, { marginTop: 4 }]}>{job.id}</Text>
          </View>
          <Badge status={job.status} />
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={typography.label}>Triggered by</Text>
            <Text style={typography.body}>{job.triggeredBy}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={typography.label}>Duration</Text>
            <Text style={typography.body}>{duration}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={typography.label}>Started</Text>
            <Text style={typography.body}>{new Date(job.startedAt).toLocaleTimeString()}</Text>
          </View>
          {job.finishedAt && (
            <View style={styles.metaItem}>
              <Text style={typography.label}>Finished</Text>
              <Text style={typography.body}>{new Date(job.finishedAt).toLocaleTimeString()}</Text>
            </View>
          )}
        </View>
      </Card>

      {job.steps.length > 0 && (
        <Card>
          <SectionHeader title="Step results" />
          {job.steps.map((step, i) => (
            <StepRow
              key={step.stepId}
              name={step.stepName}
              type="transform"
              status={step.status}
              durationMs={step.durationMs}
              isLast={i === job.steps.length - 1}
            />
          ))}
        </Card>
      )}

      {job.steps.some(s => s.error) && (
        <Card>
          <SectionHeader title="Errors" />
          {job.steps.filter(s => s.error).map(s => (
            <View key={s.stepId} style={styles.errorBlock}>
              <Text style={[typography.small, { fontWeight: '600', color: colors.redText }]}>
                {s.stepName}
              </Text>
              <Text style={[typography.mono, { color: colors.redText, marginTop: 4 }]}>
                {s.error}
              </Text>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  header: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start', marginBottom: spacing.lg },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { minWidth: '45%', gap: spacing.xs },
  errorBlock: {
    backgroundColor: colors.redLight, borderRadius: 8,
    padding: spacing.md, marginBottom: spacing.sm,
  },
})
