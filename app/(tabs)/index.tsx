import { ScrollView, View, Text, TouchableOpacity, RefreshControl, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useFetch } from '@/hooks/useFetch'
import { api } from '@/lib/api'
import { colors, spacing, typography } from '@/lib/theme'
import { StatCard, Card, Badge, SectionHeader, Empty } from '@/components'

export default function DashboardScreen() {
  const router = useRouter()
  const { data: statsRes, loading: statsLoading, refetch: refetchStats } = useFetch(
    () => api.stats.get(), [], 30_000
  )
  const { data: jobsRes, loading: jobsLoading, refetch: refetchJobs } = useFetch(
    () => api.jobs.list(undefined, 1, 6), [], 15_000
  )

  const stats = statsRes?.data
  const jobs = jobsRes?.data ?? []

  const refresh = () => { refetchStats(); refetchJobs() }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={statsLoading || jobsLoading} onRefresh={refresh} />}
    >
      <View style={styles.statsGrid}>
        <StatCard label="Total Runs"      value={stats?.totalRuns ?? '—'} />
        <StatCard label="Success Rate"    value={stats ? `${stats.successRate}%` : '—'} />
        <StatCard label="Active Flows"    value={stats?.activeWorkflows ?? '—'} />
        <StatCard label="Runs Today"      value={stats?.runsToday ?? '—'} />
      </View>

      <View style={styles.section}>
        <SectionHeader title="Recent Runs" />
        {jobs.length === 0 ? (
          <Empty message="No runs yet" />
        ) : (
          <Card style={{ padding: 0, overflow: 'hidden' }}>
            {jobs.map((job, i) => (
              <TouchableOpacity
                key={job.id}
                onPress={() => router.push(`/job/${job.id}`)}
                style={[styles.jobRow, i < jobs.length - 1 && styles.jobRowBorder]}
                activeOpacity={0.7}
              >
                <View style={{ flex: 1 }}>
                  <Text style={typography.h3}>{job.workflowName}</Text>
                  <Text style={[typography.small, { marginTop: 2 }]}>
                    {new Date(job.startedAt).toLocaleString()}
                  </Text>
                </View>
                <View style={styles.jobMeta}>
                  {job.durationMs !== undefined && (
                    <Text style={typography.small}>{(job.durationMs / 1000).toFixed(1)}s</Text>
                  )}
                  <Badge status={job.status} />
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        )}
      </View>

      <TouchableOpacity
        style={styles.settingsLink}
        onPress={() => router.push('/settings')}
      >
        <Text style={{ color: colors.blue, fontSize: 14 }}>⚙ API settings</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.xl },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  section: { gap: spacing.sm },
  jobRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, gap: spacing.md },
  jobRowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  jobMeta: { alignItems: 'flex-end', gap: spacing.xs },
  settingsLink: { alignItems: 'center', paddingVertical: spacing.md },
})
