const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: false,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', // путь к твоему Chrome
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});


// При первом запуске покажет QR в консоли
client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
    console.log('📱 Отсканируй QR код в WhatsApp Web (Настройки → Связанные устройства).');
});

client.on('ready', () => {
    console.log('✅ Бот подключён к WhatsApp.');
});

// === Настройки ===
// Укажи ID своих групп (копируем через скрипт list_groups.js)
const SOURCE_GROUP_ID = '120363421935554505@g.us'; // откуда пересылаем
const TARGET_GROUP_ID = '120363380889369101@g.us'; // куда пересылаем

// Для предотвращения повторной пересылки (например, цикл)
const forwardedMessages = new Set();

client.on('message', async message => {
    try {
        // Логи для отладки
        console.log('--- Получено сообщение ---');
        console.log('from:', message.from);
        console.log('author:', message.author);
        console.log('fromMe:', message.fromMe);
        console.log('type:', message.type);
        console.log('body:', message.body ? message.body.slice(0, 100) : '');

        // Только сообщения из исходной группы
        if (message.from !== SOURCE_GROUP_ID) return;

        // Только текстовые сообщения
        if (message.type !== 'chat' || !message.body) return;

        // Не пересылать свои же сообщения
        if (message.fromMe) return;

        // Предотвращаем пересылку одного и того же сообщения несколько раз
        if (forwardedMessages.has(message.id._serialized)) return;
        forwardedMessages.add(message.id._serialized);

        // Отправка текста в целевую группу
        await client.sendMessage(TARGET_GROUP_ID, message.body);
        console.log('➡ Переслано сообщение:', message.body.slice(0, 100));

    } catch (err) {
        console.error('Ошибка при пересылке:', err);
    }
});

client.initialize();
