export const apiKey = process.env.OPENAI_API_KEY

export const dummyMesajlar = [
  {
    role: 'user',
    content: 'Merhaba, nasılsın?'
  },
  {
    role: 'assistant',
    content: 'İyiyim, teşekkür ederim. Sana nasıl yardımcı olabilirim?'
  },
  {
    role: 'user',
    content: 'Bir kedi ile oynayan köpek resmi oluşturur musun?'
  },
  {
    role: 'assistant',
    content: 'https://www.elityavru.com/images/blog/buyumeyen-kedi-cinsleri.webp'
  },
  {
    role: 'user',
    content: 'Bugün hava nasıl olacakkkk?'
  },
  {
    role: 'assistant',
    content: 'Bugün hava güneşli ve sıcaklık 25 derece civarında.'
  }
];