const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const chalk = require('chalk');

console.clear();
console.log(chalk.cyan('🚀 Запуск WhatsApp клиента...'));

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: false,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  }
});

// Событие получения QR-кода
client.on('qr', qr => {
  console.log(chalk.yellow('\n📱 Отсканируй QR-код ниже:\n'));
  qrcode.generate(qr, { small: true });
});

// Событие успешного подключения
client.on('ready', async () => {
  console.log(chalk.green('\n✅ Клиент успешно подключён!'));

  const chats = await client.getChats();

  console.log(chalk.magenta(`\n📋 Всего чатов: ${chats.length}\n`));

  chats.forEach(chat => {
    console.log(chalk.blue('────────────────────────────'));
    console.log(chalk.green(`📛 Название: ${chat.name || chat.id.user || '(без имени)'}`));
    console.log(chalk.white(`🆔 ID       : ${chat.id._serialized}`));
    console.log(chalk.gray(`👥 Тип      : ${chat.isGroup ? 'Группа' : 'Личный'}`));
    if(chat.isGroup) {
      console.log(chalk.gray(`👥 Участников: ${chat.participants?.length || 0}`));
    }
  });

  console.log(chalk.yellow('\n✅ Готово! Можно закрыть программу.'));
  process.exit(0);
});

// Событие ошибки авторизации
client.on('auth_failure', msg => {
  console.log(chalk.red('❌ Ошибка авторизации:'), msg);
});

// Событие отключения клиента
client.on('disconnected', reason => {
  console.log(chalk.red('❌ Клиент отключён:'), reason);
});

// Инициализация клиента
client.initialize();
