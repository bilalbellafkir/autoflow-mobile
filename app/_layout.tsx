import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { requestNotificationPermission } from '@/lib/notifications'

export default function RootLayout() {
  useEffect(() => {
    requestNotificationPermission()
  }, [])

  return (
    <>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="workflow/[id]"
          options={{ title: 'Workflow', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="job/[id]"
          options={{ title: 'Job Run', headerBackTitle: 'Back' }}
        />
        <Stack.Screen
          name="settings"
          options={{ title: 'Settings', presentation: 'modal' }}
        />
      </Stack>
    </>
  )
}
