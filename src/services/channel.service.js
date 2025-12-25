const viewAccess = JSON.parse(process.env.VIEW_ACCESS || '[]');

module.exports = async (guild, name) => {
  // Ищем или создаём категорию "Сборы"
  let category = guild.channels.cache.find(c => c.name === 'Сборы' && c.type === 4);
  if (!category) {
    category = await guild.channels.create({
      name: 'Сборы',
      type: 4 // Category
    });
    console.log('Создана категория "Сборы"');
  }

  // Создаём текстовый канал внутри категории
  const channel = await guild.channels.create({
    name,
    type: 0, // Text channel
    parent: category.id,
    permissionOverwrites: [
      { id: guild.roles.everyone.id, deny: ['ViewChannel'] },
      ...viewAccess.map(id => ({
        id,
        allow: ['ViewChannel', 'SendMessages', 'ReadMessageHistory']
      }))
    ]
  });

  console.log(`Создан канал "${name}" в категории "Сборы"`);
  return channel;
};