require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

require('./commands/createList.js')(client);
require('./buttons.js')(client);

client.once('ready', () => {
  console.log(`🤖 Бот ${client.user.tag} онлайн!`);
});

client.login(process.env.TOKEN);