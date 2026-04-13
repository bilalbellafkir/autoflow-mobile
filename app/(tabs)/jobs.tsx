import { ScrollView, View, Text, TouchableOpacity, RefreshControl, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useFetch } from '@/hooks/useFetch'
import { api } from '@/lib/api'
import { colors, spacing, typography } from '@/lib/theme'
import { Badge, Card, Empty } from '@/components'

export default function JobsScreen() {
  const router = useRouter()
  const { data, loading, refetch } = useFetch(() => api.jobs.list(), [], 10_000)
  const jobs = data?.data ?? []

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
    >
      {jobs.length === 0 && !loading ? (
        <Empty message="No job runs yet" />
      ) : (
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          {jobs.map((job, i) => (
            <TouchableOpacity
              key={job.id}
              onPress={() => router.push(`/job/${job.id}`)}
              style={[styles.row, i < jobs.length - 1 && styles.rowBorder]}
              activeOpacity={0.7}
            >
              <View style={{ flex: 1 }}>
                <Text style={typography.h3}>{job.workflowName}</Text>
                <Text style={[typography.mono, { marginTop: 3 }]}>{job.id.slice(0, 12)}…</Text>
                <Text style={[typography.small, { marginTop: 2 }]}>
                  {new Date(job.startedAt).toLocaleString()}
                </Text>
              </View>
              <View style={styles.meta}>
                <Badge status={job.status} />
                {job.durationMs !== undefined && (
                  <Text style={typography.small}>{(job.durationMs / 1000).toFixed(1)}s</Text>
                )}
                {job.steps.length > 0 && (
                  <Text style={typography.small}>
                    {job.steps.filter(s => s.status === 'success').length}/{job.steps.length} steps
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </Card>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  row: { flexDirection: 'row', padding: spacing.md, gap: spacing.md, alignItems: 'center' },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  meta: { alignItems: 'flex-end', gap: spacing.xs },
})
