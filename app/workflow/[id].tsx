import { ScrollView, View, Text, Alert, RefreshControl, StyleSheet } from 'react-native'
import { useLocalSearchParams, useNavigation } from 'expo-router'
import { useEffect, useState } from 'react'
import { useFetch } from '@/hooks/useFetch'
import { api } from '@/lib/api'
import { colors, spacing, typography } from '@/lib/theme'
import { Badge, Card, Button, StepRow, SectionHeader, Empty } from '@/components'
import { notifyJobComplete } from '@/lib/notifications'

export default function WorkflowDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const navigation = useNavigation()
  const [triggering, setTriggering] = useState(false)

  const { data: wfRes, loading: wfLoading } = useFetch(() => api.workflows.get(id), [id])
  const { data: jobsRes, refetch: refetchJobs } = useFetch(
    () => api.jobs.list(id, 1, 5), [id], 8_000
  )

  const workflow = wfRes?.data
  const jobs = jobsRes?.data ?? []

  useEffect(() => {
    if (workflow) navigation.setOptions({ title: workflow.name })
  }, [workflow, navigation])

  const handleTrigger = async () => {
    if (!workflow) return
    setTriggering(true)
    try {
      const res = await api.jobs.trigger(workflow.id)
      Alert.alert('Job started', `Job ID: ${res.data.id.slice(0, 8)}…\nMonitoring for completion…`)
      // Poll until done, then notify
      const poll = setInterval(async () => {
        const updated = await api.jobs.get(res.data.id)
        if (updated.data.status === 'success' || updated.data.status === 'failed') {
          clearInterval(poll)
          await notifyJobComplete(updated.data)
          refetchJobs()
        }
      }, 2000)
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to trigger')
    } finally {
      setTriggering(false)
    }
  }

  if (wfLoading || !workflow) return null

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={wfLoading} onRefresh={() => {}} />}
    >
      <Card>
        <View style={styles.wfHeader}>
          <View style={{ flex: 1 }}>
            <Text style={typography.h2}>{workflow.name}</Text>
            <Text style={[typography.body, { marginTop: 4, color: colors.textSecondary }]}>
              {workflow.description}
            </Text>
          </View>
          <Badge status={workflow.status} />
        </View>
        <View style={styles.wfMeta}>
          <Text style={typography.small}>
            Updated {new Date(workflow.updatedAt).toLocaleDateString()}
          </Text>
          <Button
            label={triggering ? 'Starting…' : '▶ Run now'}
            onPress={handleTrigger}
            variant="primary"
            size="sm"
            loading={triggering}
            disabled={workflow.status !== 'active'}
          />
        </View>
      </Card>

      <Card>
        <SectionHeader title={`Pipeline — ${workflow.steps.length} steps`} />
        {workflow.steps.map((step, i) => (
          <StepRow
            key={step.id}
            name={step.name}
            type={step.type}
            isLast={i === workflow.steps.length - 1}
          />
        ))}
      </Card>

      <Card>
        <SectionHeader title="Recent runs" />
        {jobs.length === 0 ? (
          <Empty message="No runs yet" />
        ) : (
          jobs.map((job, i) => (
            <View key={job.id} style={[styles.jobRow, i < jobs.length - 1 && styles.jobBorder]}>
              <Badge status={job.status} />
              <View style={{ flex: 1 }}>
                <Text style={typography.small}>{new Date(job.startedAt).toLocaleString()}</Text>
                {job.steps.length > 0 && (
                  <Text style={[typography.small, { marginTop: 2 }]}>
                    {job.steps.filter(s => s.status === 'success').length}/{job.steps.length} steps passed
                  </Text>
                )}
              </View>
              {job.durationMs !== undefined && (
                <Text style={typography.small}>{(job.durationMs / 1000).toFixed(1)}s</Text>
              )}
            </View>
          ))
        )}
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  wfHeader: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  wfMeta: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border,
  },
  jobRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  jobBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
})
