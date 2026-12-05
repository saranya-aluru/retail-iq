export function fallbackProductEmoji(label) {
  const name = label.toLowerCase()
  const matches = [
    [/banana/, '🍌'], [/apple/, '🍎'], [/orange|citrus/, '🍊'], [/grape|berry|strawber/, '🍇'],
    [/milk|yogurt|yoghurt|cheese|butter|cream|egg/, '🥛'], [/cookie|biscuit|chocolate|cracker|snack/, '🍪'],
    [/pasta|spaghetti|noodle/, '🍝'], [/coffee|espresso/, '☕'], [/tea/, '🍵'], [/bread|toast|bakery/, '🍞'],
    [/juice|drink|beverage|water|soda/, '🥤'], [/chicken|beef|pork|meat|fish|salmon/, '🥩'],
    [/lettuce|spinach|vegetable|produce|carrot|potato|tomato|onion/, '🥬'], [/clean|soap|household|tissue|paper/, '🧴'],
    [/rice|grain|cereal/, '🍚'],
  ]
  return matches.find(([pattern]) => pattern.test(name))?.[1] || '🛍️'
}
