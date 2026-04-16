const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys')
const { handleMessage, userState } = require('./flow')
const qrcode = require('qrcode-terminal')

const TEMPO_RETORNO = 5 * 60 * 1000 // 5 minutos

async function startBot() {
    const { state, saveCreds } = await useMultiFileAuthState('auth')

    const sock = makeWASocket({
        auth: state,
        browser: ['Ubuntu', 'Chrome', '20.0.04'],
        syncFullHistory: false,
        markOnlineOnConnect: false,
        defaultQueryTimeoutMs: 0
    })

    sock.ev.on('creds.update', saveCreds)

    // 🔥 EVENTO DE CONEXÃO (MOSTRA QR)
    sock.ev.on('connection.update', (update) => {
        const { connection, qr } = update

        if (qr) {
            console.log('\n📲 Escaneie o QR abaixo:\n')
            qrcode.generate(qr, { small: true })
        }

        if (connection === 'open') {
            console.log('✅ Bot conectado com sucesso!')
        }

        if (connection === 'close') {
            console.log('❌ Conexão fechada. Tentando reconectar...')
            startBot()
        }
    })

    // 💬 MENSAGENS
    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0]

        if (!msg.message) return

        const from = msg.key.remoteJid
        const isFromMe = msg.key.fromMe

        const text =
            msg.message.conversation ||
            msg.message.extendedTextMessage?.text

        if (!text) return

        // 🟡 SE A DONA RESPONDER
        if (isFromMe) {
            userState[from] = {
                modo: "humano",
                lastInteraction: Date.now()
            }
            return
        }

        // 🔁 CONTROLE MODO HUMANO
        if (userState[from]?.modo === "humano") {
            const tempo = Date.now() - userState[from].lastInteraction

            if (tempo < TEMPO_RETORNO) return

            userState[from].modo = "bot"
        }

        const response = handleMessage(text, from)

        if (response) {
            await sock.sendMessage(from, { text: response })
        }
    })
}

startBot()
