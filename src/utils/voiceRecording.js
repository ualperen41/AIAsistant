import { Platform } from 'react-native'
import Voice from '@dev-amirzubair/react-native-voice'
import Tts from 'react-native-tts'

const LOCALE_CANDIDATES = Platform.select({
  ios: [undefined, 'tr-TR', 'en-US'],
  android: ['tr-TR', 'en-US'],
  default: ['en-US'],
})

export async function prepareVoiceSession() {
  try {
    Tts.stop()
  } catch {
    // ignore
  }

  try {
    await Voice.cancel()
  } catch {
    // ignore
  }

  try {
    await Voice.destroy()
  } catch {
    // ignore
  }

  await new Promise(resolve => setTimeout(resolve, 300))
}

export async function startVoiceWithLocaleFallback() {
  let lastError

  for (const locale of LOCALE_CANDIDATES) {
    try {
      if (locale) {
        await Voice.start(locale)
      } else {
        await Voice.start()
      }
      return locale ?? 'system'
    } catch (error) {
      lastError = error
      const code = String(error?.message ?? '').match(/^(\d+)\//)?.[1]
      if (code !== '300') {
        throw error
      }
      try {
        await Voice.cancel()
        await Voice.destroy()
      } catch {
        // ignore
      }
      await new Promise(resolve => setTimeout(resolve, 200))
    }
  }

  throw lastError ?? new Error('300/Failed to initialize recognizer')
}
