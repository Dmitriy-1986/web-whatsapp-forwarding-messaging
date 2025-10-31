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



client.on('qr', qr => {
  console.log(chalk.yellow('\n📱 Отсканируй QR-код ниже:\n'));
  qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {
  console.log(chalk.green('\n✅ Клиент успешно подключён!'));
  const chats = await client.getChats();
  const groups = chats.filter(c => c.isGroup);

  console.log(chalk.magenta(`\n📋 Найдено групп: ${groups.length}\n`));

  groups.forEach(g => {
    console.log(chalk.blue('────────────────────────────'));
    console.log(chalk.green(`📛 Название: ${g.name || '(без имени)'}`));
    console.log(chalk.white(`🆔 ID       : ${g.id._serialized}`));
    console.log(chalk.gray(`👥 Участников: ${g.participants?.length || 0}`));
  });

  console.log(chalk.yellow('\n✅ Готово! Можно закрыть программу.'));
  process.exit(0);
});

client.on('auth_failure', msg => {
  console.log(chalk.red('❌ Ошибка авторизации:'), msg);
});

client.on('disconnected', reason => {
  console.log(chalk.red('❌ Клиент отключён:'), reason);
});

client.initialize();
