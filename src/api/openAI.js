import axios from "axios"
const {apiKey} = require("../constants")
const client = axios.create({
    headers: {
        Authorization:"Bearer" + apiKey,
        "Content-Type" :"application/json"
    }
})

const getText = (data) => {
    return (
        data?.output_text ||
        data?.output
          ?.flatMap(item => item.content || [])
          ?.find(content => content.type == "output_text")
          ?.text
    )
}

const chatGptEndpoint = "https://api.openai.com/v1/responses"

const dalleEndpoint = "https://api.openai.com/v1/images/generations"

export const apiiCall = async(prompt, messages = []) => {
    try {
        const res = await client.post(chatGptEndpoint, {
            model: "gpt-5-mini",
            input:[
                {
                    role:"user",
                      content: `Bu mesaj bir yapa zeka resmi, görseli, sanatı veya benzer bir şey oluşturma istiyor mu? ${prompt}. Sadece evet veya hayır olarak cevap ver.`,
                }
            ]
        })

        let isArt = getText(res.data)?.trim().toLowerCase()
        console.log("isArt", isArt);

        if (isArt?.includes("evet")) {
            console.log("dalle api cagir");
            
        } else {
            console.log("chatgpt api çağır");
            return await chatgptApiCall(prompt,messages)
        }
        
    } catch (error) {
        console.log("error", error.response?.data || error.message);
        
    }
}

const chatgptApiCall = async (prompt, messages = []) => {
    try {
        const updatedMessages = [
            ...messages
        ]

        const res = await client.post(chatGptEndpoint, {
            model:"gpt-4.1-mini",
            input:updatedMessages
        })

        const answer = res.data?.output_text || res.data?.output?.[0]?.content?.[0].text || res.data?.choices?.[0]?.message?.content

          if (!answer){
            return{
                success: false,
                msg: "cevap alinamadi"
            }
        }

        updatedMessages.push({
            role:"assistant",
            content:answer.trim()
        })

        return {
            success:false,
            data:updatedMessages
        }
    } catch (error) {
        
        console.log("hata", error.response?.data || error.message)
        
        return{
            success: false,
            msg: error.response?.data?.message || error.message
        }
        
    }
}