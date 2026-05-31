import { Alert, Linking, Platform, PermissionsAndroid } from 'react-native'

const showSettingsAlert = (title, message) => {
  Alert.alert(title, message, [
    { text: 'İptal', style: 'cancel' },
    { text: 'Ayarlar', onPress: () => Linking.openSettings() },
  ])
}

export async function ensureSpeechPermissions() {
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    )

    if (granted) {
      return true
    }

    const result = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: 'Mikrofon izni',
        message: 'Ses tanıma için mikrofon erişimi gerekli.',
        buttonPositive: 'İzin ver',
        buttonNegative: 'İptal',
      },
    )

    if (result === PermissionsAndroid.RESULTS.GRANTED) {
      return true
    }

    if (result === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      showSettingsAlert(
        'İzin gerekli',
        'Mikrofon iznini Ayarlar üzerinden açın.',
      )
    } else {
      Alert.alert('İzin gerekli', 'Ses tanıma için mikrofon iznine ihtiyaç var.')
    }

    return false
  }

  // iOS: konuşma tanıma + mikrofon izinleri Voice.start / AVAudioEngine tarafından istenir.
  return true
}

export function getSpeechErrorMessage(error) {
  const raw = error?.message ?? String(error ?? '')
  const code = raw.match(/^(\d+)\//)?.[1]

  switch (code) {
    case '102':
      return 'Ses tanıma dil paketleri yüklü değil. Ayarlar > Genel > Klavye > Dictation açık olsun.'
    case '201':
      return 'Siri veya Dictation kapalı. Ayarlar > Siri ve Arama ve Klavye > Dictation özelliğini açın.'
    case '300':
      return Platform.OS === 'ios'
        ? 'Ses tanıyıcı başlatılamadı. iOS simülatöründe çalışmaz — gerçek iPhone kullanın. Siri/Dictation açık olsun ve internet bağlantınızı kontrol edin.'
        : 'Ses tanıyıcı başlatılamadı.'
    case '1100':
      return 'Önceki kayıt hâlâ aktif. Birkaç saniye bekleyip tekrar deneyin.'
    case '1700':
      return 'Konuşma tanıma izni verilmedi. Ayarlardan izin verin.'
    default:
      if (raw.includes('denied') || raw.includes('not authorized')) {
        return 'Mikrofon veya konuşma tanıma izni verilmedi. Ayarlardan izin verin.'
      }
      return raw || 'Ses tanıma sırasında bir hata oluştu.'
  }
}
