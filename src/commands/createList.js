const parse = require('../services/parser.service');
const stacks = require('../services/stack.service');
const { saveJSON } = require('../services/json.service');
const createChannel = require('../services/channel.service');
const { channelJsonMap, saveMapping } = require('../storage');

const createAccess = JSON.parse(process.env.CREATE_ACCESS || '[]');

module.exports = (client) => {
  client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand() || interaction.commandName !== 'создать_список') return;

    if (!interaction.member.roles.cache.some(r => createAccess.includes(r.id))) {
      return interaction.reply({ content: '❌ Нет доступа', ephemeral: true });
    }

    const file = interaction.options.getAttachment('файл');
    const channelName = interaction.options.getString('канал').trim();

    if (channelName.length < 1 || channelName.length > 100) {
      return interaction.reply({ content: '❌ Название канала должно быть от 1 до 100 символов.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      const res = await fetch(file.url);
      if (!res.ok) throw new Error('Не удалось скачать файл');
      const text = await res.text();

      const items = stacks(parse(text));
      if (items.length === 0) {
        return interaction.editReply({ content: '❌ В файле нет валидных предметов.' });
      }

      const { filePath } = saveJSON(channelName, items);
      const channel = await createChannel(interaction.guild, channelName);

      channelJsonMap.set(channel.id, filePath);
      saveMapping();

      for (const item of items) {
        const amount = item.items > 0 
          ? `${item.stacks} стак(ов) + ${item.items} шт.` 
          : `${item.stacks} стак(ов)`;

        const cleanId = item.name
          .replace(/[^a-zA-Z0-9а-яА-ЯёЁ]/g, '_')
          .substring(0, 80);

        await channel.send({
          content: `📦 **${item.name}** • ${amount}`,
          components: [{
            type: 1,
            components: [{
              type: 2,
              style: 1,
              label: 'Взять задачу',
              custom_id: `take_${cleanId}`
            }]
          }]
        });
      }

      await interaction.editReply({ content: `✅ Список успешно создан в <#${channel.id}>!` });
    } catch (err) {
      console.error('Ошибка в createList:', err);
      if (interaction.deferred && !interaction.replied) {
        await interaction.editReply({ content: '❌ Произошла ошибка при создании списка.' });
      }
    }
  });
};