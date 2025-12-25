const fs = require("fs");
const path = require("path");

module.exports = {
  saveJSON: (name, items) => {
    const data = { name, items };
    const dir = path.join(__dirname, '../../data/lists');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const filePath = path.join(dir, `${Date.now()}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    return { filePath };
  }
};