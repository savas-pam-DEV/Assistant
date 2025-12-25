module.exports = text => {
  return text.split("\n")
    .filter(l => l.includes("|") && !l.includes("Item"))
    .map(l => {
      const p = l.split("|").map(x => x.trim());
      return { name: p[1], total: Number(p[2]) };
    })
    .filter(i => i.name && i.total);
};
