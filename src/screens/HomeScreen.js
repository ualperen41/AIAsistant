import { Alert, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { dummyMesajlar } from "../constants";
import Features  from "../components/features";
import Voice from '@dev-amirzubair/react-native-voice';
import Tts from 'react-native-tts';
import { apiCall } from '../api/openAI';
import { ensureSpeechPermissions, getSpeechErrorMessage } from '../utils/speechPermissions';
import { prepareVoiceSession, startVoiceWithLocaleFallback } from '../utils/voiceRecording';

const HomeScreen = () => {
    const [messages,setMessages] = useState(dummyMesajlar);
    const [loading,setLoading] = useState(false)
    const [recording,setRecording] = useState(false)
    const [speaking, setSpeaking] = useState(false)
    const [result, setResult] = useState("")
    const ScrollViewRef = useRef()

    const startTextToSpeech = message => {
      if (!message?.content) {
        return
      }

      if (!message.content.includes("https") && !message.content.includes("data:image/png;base64")) {
        setSpeaking(true)
        Tts.speak(message.content, {
           iosVoiceId: 'com.apple.ttsbundle.Moira-compact',
          rate: 0.5,
        })
      }
    }

  const startRecording = async () => {
    try {
      const permitted = await ensureSpeechPermissions()
      if (!permitted) {
        return
      }

      const available = await Voice.isAvailable()
      if (!available) {
        Alert.alert(
          'Ses tanıma kullanılamıyor',
          'Konuşma tanıma izni verilmedi veya cihazda kullanılamıyor. iOS simülatöründe ses tanıma çalışmaz; gerçek iPhone kullanın.',
        )
        return
      }

      if (speaking) {
        Tts.stop()
        setSpeaking(false)
      }

      await prepareVoiceSession()
      setRecording(true)
      const locale = await startVoiceWithLocaleFallback()
      console.log('Voice started with locale:', locale)
    } catch (error) {
      console.log('startRecording:', error)
      setRecording(false)
      Alert.alert('Kayıt hatası', getSpeechErrorMessage(error))
    }
  }

  const stopRecording = async () => {
    try {
      await Voice.stop()
      setRecording(false)

      fetchResponse()
    } catch (error) {
      console.log('stopRecording:', error)
      setRecording(false)
    }
  }

  const stopSpeaking = async () => {
    try {
      Tts.stop()
      if (recording) {
        await Voice.cancel()
      }
    } catch (error) {
      console.log('stopSpeaking:', error)
    } finally {
      setRecording(false)
      setSpeaking(false)
    }
  }

  const fetchResponse = () => {
    if (result.trim().length > 0) {
      let newMessages = [...messages]
      newMessages.push({role: "user", content: result.trim()})
      setMessages([...newMessages])

      updateScrollView()
      setLoading(true)

      apiCall(result.trim(), newMessages).then(res => {
         console.log("api verisi; ", res)
         setLoading(false)
         if (res.success) {
          setMessages([...res.data])
          updateScrollView()
          setResult("")
          startTextToSpeech(res.data[res.data.length - 1])
         } else {
          Alert.alert("Hata", res.msg)
         }
      })
    }
  }
  
  const updateScrollView = () => {
    setTimeout(() => {
      ScrollViewRef?.current?.scrollToEnd({animated:true})
    }, 1000)
  }

    const speechStartHandler = () => {
    console.log("speechStartHandler")
  }
  const speechEndHandler = () => {
    setRecording(false)
    console.log("speechEndHandler")
  }
  const speechResultsHandler = e => {
    const text = e.value?.[0]
    if (text) {
      console.log(text)
      setResult(text)
    }
    console.log("speechResultsHandler")
  }

  const speechErrorHandler = e => {
  console.log("speechError: ", e.error)
  setRecording(false)
  setSpeaking(false)
  Alert.alert('Ses tanıma hatası', getSpeechErrorMessage(e.error))
}

  useEffect(() => {
    Voice.onSpeechStart = speechStartHandler;
    Voice.onSpeechEnd = speechEndHandler;
    Voice.onSpeechResults = speechResultsHandler;
    Voice.onSpeechError = speechErrorHandler;

    Voice.isAvailable()
      .then(avail => console.log('Voice available:', avail))
      .catch(err => console.log('Voice isAvailable error:', err))

      Tts.addEventListener('tts-start', (event) => console.log("start", event));
    Tts.addEventListener('tts-progress', (event) => console.log("progress", event));
    Tts.addEventListener('tts-finish', (event) => {
      console.log("finished", event)
      setSpeaking(false)
    });
    Tts.addEventListener('tts-cancel', (event) => console.log("cancel", event));

    return () => {
      Voice.destroy().then(Voice.removeAllListeners)
    }
     }, [])

  const clear = () => {
    setMessages([])
    Tts.stop?.()
  }

  return (
    <View className='flex-1 bg-white'>
      <SafeAreaView className='flex-1 flex mx-5'>
        {/* bot resmi */}
        <View className='flex-row justify-center'>
            <Image source={require("../../assets/images/bot.png")} style={{height:hp(15), width: hp(15)}}/>
        </View>
        {/* mesajlar */}
      {
        messages?.length > 0 ? (
              <View className='space-y-2 flex'>
            <Text style={{fontSize:wp(5)}} className='text-gray-700 font-semibold ml-1'>
              Asistan
            </Text>
            <View style={{height: hp(58)}} className='bg-neutral-200 rounded-3xl p-4'>

              <ScrollView   ref={ScrollViewRef} bounce={false}showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: hp(2)}}>
                {
                  messages.map((message,index) =>{
                    if ( message.role == "assistant") {
                         if (message.content.includes("https") || message.content.includes("data:image/png;base64")) {
                      //ai resmi
                      return (
                        <View key={index} className='flex-row justify-start'>
                          <View className='p-2 flex rounded-2xl bg-emerald-500 rounded-tl-none'>
                            <Image source={{uri:message.content}} className='rounded-2xl' resizeMode='contain'  style={{height: wp(60), width: wp(60)}}/>
                          </View>
                        </View>
                      )
                     } else {
                      //yazı
                      return (
                        <View key={index} style={{width: wp(70)}} className='bg-emerald-100 rounded-xl p-2 rounded-tl-none'>
                          <Text>{message.content}</Text>
                        </View>
                      )
                     }
                    } else {
                      return(
                        <View key={index} className='flex-row justify-end'>
                        <View style={{width: wp(70)}} className='bg-white rounded-xl p-2 rounded-tr-none'>
                          <Text>{message.content}</Text>
                        </View>
                      </View>
                      )
                    }
                  })
                }

              </ScrollView>

            </View>
        </View>
        ) : (
         <Features/>
       
        )
      }

      {/* kayıt */}
        {
          <View className='flex justify-center items-center'>
          {
            loading ? (
              <Image
                source={require("../../assets/images/loading.png")}
                style={{ width: hp(10), height: hp(10) }}
              />
            ) :
              recording ? (
                <TouchableOpacity onPress={stopRecording}>
                  <Image
                    className='rounded-full'
                    source={require('../../assets/images/voiceloadingicon.png')}
                    style={{ width: hp(10), height: hp(10) }}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity onPress={startRecording} disabled={speaking}>
                  <Image
                    className='rounded-full'
                    source={require('../../assets/images/recordingicon.png')}
                    style={{ width: hp(10), height: hp(10), opacity: speaking ? 0.5 : 1 }}
                  />
                </TouchableOpacity>
              )
          }
          {
            messages.length > 0 && (
              <TouchableOpacity
                
                className='bg-red-400 rounded-3xl p-2 absolute right-10'
                   onPress={clear}>
                <Text className='text-white font-semibold'> Temizle </Text>
              </TouchableOpacity>
            )
          }
          {
            (speaking || recording) && (
              <TouchableOpacity
                
                className='bg-red-400 rounded-3xl p-2 absolute left-10'
              onPress={stopSpeaking} >
                <Text className='text-white font-semibold'> Durdur </Text>
              </TouchableOpacity>
            )

          }

        </View>
        }
      </SafeAreaView>
    </View>
  )
}

export default HomeScreen
