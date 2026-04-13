import * as Notifications from 'expo-notifications'
import type { JobRun } from '@/types'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
})

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync()
  return status === 'granted'
}

export async function notifyJobComplete(job: JobRun): Promise<void> {
  const isSuccess = job.status === 'success'
  await Notifications.scheduleNotificationAsync({
    content: {
      title: isSuccess ? '✓ Job completed' : '✗ Job failed',
      body: `${job.workflowName} — ${
        isSuccess
          ? `finished in ${((job.durationMs ?? 0) / 1000).toFixed(1)}s`
          : 'one or more steps failed'
      }`,
      data: { jobId: job.id, workflowId: job.workflowId },
    },
    trigger: null,
  })
}
