const { taskData, channelJsonMap, saveMapping } = require('./storage');
const createAccess = JSON.parse(process.env.CREATE_ACCESS || '[]');
const fs = require('fs');

module.exports = (client) => {
  client.on('interactionCreate', async interaction => {
    if (!interaction.isButton()) return;

    const { customId, message, channel, member } = interaction;

    // Сохраняем исходные данные при первом нажатии "Взять"
    if (customId.startsWith('take_') && !taskData.has(message.id)) {
      const match = message.content.match(/📦 \*\*(.+?)\*\* • (.+)/);
      if (match) {
        taskData.set(message.id, { name: match[1], amount: match[2] });
      }
    }

    const data = taskData.get(message.id);

    if (customId.startsWith('take_')) {
      if (!data) return;
      await interaction.update({
        content: `🟡 Выполняется ${interaction.user} — 📦 **${data.name}** • ${data.amount}`,
        components: [{
          type: 1,
          components: [
            { type: 2, style: 3, label: 'Выполнено', custom_id: `done_${message.id}` },
            { type: 2, style: 4, label: 'Отменить', custom_id: `cancel_${message.id}` }
          ]
        }]
      });
    }

    else if (customId.startsWith('done_')) {
      if (!data) return;
      await interaction.update({
        content: `✅ Выполнено ${interaction.user} — 📦 **${data.name}** • ${data.amount}`,
        components: []
      });

      // Правильная проверка: все ли задачи в канале выполнены
      try {
        const fetched = await channel.messages.fetch({ limit: 100 });
        const botTasks = fetched.filter(m => 
          m.author.id === client.user.id && 
          m.components.length > 0 // только сообщения с кнопками (наши задачи)
        );

        const allDone = botTasks.size > 0 && botTasks.every(m => m.content.startsWith('✅'));

        // Если все выполнены и кнопки закрытия ещё нет
        if (allDone && !fetched.find(m => m.content.includes('Все задачи выполнены. Закрыть канал?'))) {
          await channel.send({
            content: 'Все задачи выполнены. Закрыть канал?',
            components: [{
              type: 1,
              components: [{
                type: 2,
                style: 4,
                label: 'Закрыть',
                custom_id: 'close_channel'
              }]
            }]
          });
        }
      } catch (e) {
        console.error('Ошибка проверки задач:', e);
      }
    }

    else if (customId.startsWith('cancel_')) {
      if (!data) return;
      await interaction.update({
        content: `📦 **${data.name}** • ${data.amount}`,
        components: [{
          type: 1,
          components: [{
            type: 2,
            style: 1,
            label: 'Взять задачу',
            custom_id: `take_${data.name.replace(/[^a-zA-Z0-9а-яА-ЯёЁ]/g, '_').substring(0, 80)}`
          }]
        }]
      });
    }

    else if (customId === 'close_channel') {
      if (!member.roles.cache.some(r => createAccess.includes(r.id))) {
        return interaction.reply({ content: '❌ У вас нет прав на закрытие канала.', ephemeral: true });
      }

      // Удаляем JSON
      const jsonPath = channelJsonMap.get(channel.id);
      if (jsonPath && fs.existsSync(jsonPath)) {
        try {
          fs.unlinkSync(jsonPath);
          console.log(`JSON удалён: ${jsonPath}`);
        } catch (e) {
          console.error('Ошибка удаления JSON:', e);
        }
      }

      channelJsonMap.delete(channel.id);
      saveMapping();

      await interaction.update({ content: '🔴 Канал закрывается...', components: [] });

      try {
        await channel.delete();
        console.log(`Канал удалён: ${channel.name}`);
      } catch (e) {
        console.error('Ошибка удаления канала:', e);
      }
    }
  });
};