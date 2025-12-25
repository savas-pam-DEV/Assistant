const fs = require('fs');
const path = require('path');

// Хранилище задач: message.id → { name, amount }
const taskData = new Map();

// Хранилище канал → JSON файл
const channelJsonMap = new Map();
const mappingPath = path.join(__dirname, '../data/channel_mapping.json');

// Загрузка mapping при старте
if (fs.existsSync(mappingPath)) {
  try {
    const data = JSON.parse(fs.readFileSync(mappingPath, 'utf8'));
    Object.entries(data).forEach(([chId, fp]) => channelJsonMap.set(chId, fp));
  } catch (e) {
    console.error('Ошибка загрузки mapping:', e);
  }
}

// Сохранение mapping
const saveMapping = () => {
  const obj = Object.fromEntries(channelJsonMap);
  const dir = path.dirname(mappingPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(mappingPath, JSON.stringify(obj, null, 2));
};

module.exports = {
  taskData,
  channelJsonMap,
  saveMapping
};