require('dotenv').config()

const AGENDAMENTO_URL = process.env.AGENDAMENTO_URL
const NOME_EMPRESA = process.env.NOME_EMPRESA

let userState = {}

function getMenu() {
    return `Olá! 👋 Bem-vinda ao *${NOME_EMPRESA}* 💅

1️⃣ Agendar horário
2️⃣ Ver serviços
3️⃣ Falar com atendente`
}

function handleMessage(text, from) {
    text = text.toLowerCase()

    if (userState[from]?.modo === "humano") {
        return null
    }

    if (text.includes('1') || text.includes('agendar')) {
        return `Clique para agendar 👇
${AGENDAMENTO_URL}`
    }

    if (text.includes('2')) {
        return `Serviços disponíveis:

• Sobrancelha
• Henna
• Limpeza

Agende aqui 👇
${AGENDAMENTO_URL}`
    }

    if (text.includes('3')) {
        userState[from] = {
            modo: "humano",
            lastInteraction: Date.now()
        }

        return `Vou te chamar no atendimento 😊`
    }

    return getMenu()
}

module.exports = { handleMessage, userState }
