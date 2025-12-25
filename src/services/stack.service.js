module.exports = items => items.map(i => ({
  ...i,
  stacks: Math.floor(i.total / 64),
  items: i.total % 64,
  status: "free",
  takenBy: null
}));
