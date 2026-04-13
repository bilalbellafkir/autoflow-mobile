import { useState, useEffect } from 'react'
import { ScrollView, View, Text, TextInput, Alert, StyleSheet } from 'react-native'
import { api, getBaseUrl, setBaseUrl } from '@/lib/api'
import { colors, spacing, typography, radius } from '@/lib/theme'
import { Button, Card, SectionHeader } from '@/components'

export default function SettingsScreen() {
  const [url, setUrl] = useState('')
  const [testing, setTesting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<'idle' | 'ok' | 'fail'>('idle')

  useEffect(() => {
    getBaseUrl().then(setUrl)
  }, [])

  const handleTest = async () => {
    setTesting(true)
    setStatus('idle')
    const ok = await api.health()
    setStatus(ok ? 'ok' : 'fail')
    setTesting(false)
  }

  const handleSave = async () => {
    if (!url.startsWith('http')) {
      Alert.alert('Invalid URL', 'URL must start with http:// or https://')
      return
    }
    setSaving(true)
    await setBaseUrl(url)
    setSaving(false)
    Alert.alert('Saved', 'API URL updated successfully')
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card>
        <SectionHeader title="API connection" />
        <Text style={[typography.small, { marginBottom: spacing.md }]}>
          Point the app to your running Autoflow API instance.
        </Text>

        <Text style={[typography.label, { marginBottom: spacing.xs }]}>API base URL</Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder="http://localhost:4000"
          placeholderTextColor={colors.textTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.input}
        />

        {status !== 'idle' && (
          <View style={[
            styles.statusBanner,
            { backgroundColor: status === 'ok' ? colors.greenLight : colors.redLight }
          ]}>
            <Text style={{ color: status === 'ok' ? colors.greenText : colors.redText, fontSize: 13 }}>
              {status === 'ok' ? '✓ Connected successfully' : '✗ Could not reach API'}
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          <Button label={testing ? 'Testing…' : 'Test connection'} onPress={handleTest} loading={testing} />
          <Button label={saving ? 'Saving…' : 'Save'} onPress={handleSave} variant="primary" loading={saving} />
        </View>
      </Card>

      <Card>
        <SectionHeader title="About" />
        <View style={styles.aboutRow}>
          <Text style={typography.small}>App version</Text>
          <Text style={typography.small}>1.0.0</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={typography.small}>Built with</Text>
          <Text style={typography.small}>React Native + Expo</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={typography.small}>GitHub</Text>
          <Text style={[typography.small, { color: colors.blue }]}>
            github.com/bilalbellafkir/autoflow-mobile
          </Text>
        </View>
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.md, fontSize: 14, color: colors.text,
    backgroundColor: colors.surface, marginBottom: spacing.md,
  },
  statusBanner: {
    padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.md,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'flex-end' },
  aboutRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
})
