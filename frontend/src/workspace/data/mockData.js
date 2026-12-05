export const mockDatasets = [
  { id: 'ds-01', name: 'Spring Market Baskets', uploaded: 'Nov 22, 2026', transactions: 4286, products: 148, status: 'Ready', source: 'Demo data' },
  { id: 'ds-02', name: 'October Store Transactions', uploaded: 'Nov 18, 2026', transactions: 3194, products: 126, status: 'Ready', source: 'Demo data' },
  { id: 'ds-03', name: 'Weekend Pilot', uploaded: 'Nov 12, 2026', transactions: 864, products: 72, status: 'Needs review', source: 'Demo data' },
]

export const mockAnalyses = [
  { id: 'AN-2048', name: 'Spring basket associations', dataset: 'Spring Market Baskets', date: 'Nov 24, 2026', rules: 38, itemsets: 24, status: 'Complete' },
  { id: 'AN-2041', name: 'October pantry pairings', dataset: 'October Store Transactions', date: 'Nov 21, 2026', rules: 31, itemsets: 19, status: 'Complete' },
  { id: 'AN-2036', name: 'Weekend pilot scan', dataset: 'Weekend Pilot', date: 'Nov 17, 2026', rules: 12, itemsets: 9, status: 'Complete' },
]

export const mockTransactions = [
  { id: 'T-1048', date: 'Nov 24, 2026', store: 'North Market', products: ['Sourdough', 'Olive oil', 'Tomatoes'], value: 24.8 },
  { id: 'T-1049', date: 'Nov 24, 2026', store: 'North Market', products: ['Coffee', 'Oat milk'], value: 18.2 },
  { id: 'T-1050', date: 'Nov 23, 2026', store: 'Riverside', products: ['Tomatoes', 'Pasta', 'Parmesan'], value: 21.6 },
  { id: 'T-1051', date: 'Nov 23, 2026', store: 'Riverside', products: ['Pear', 'Sourdough', 'Brie'], value: 16.4 },
  { id: 'T-1052', date: 'Nov 22, 2026', store: 'North Market', products: ['Pasta', 'Olive oil', 'Parmesan'], value: 29.1 },
  { id: 'T-1053', date: 'Nov 22, 2026', store: 'Old Town', products: ['Coffee', 'Shortbread'], value: 14.5 },
  { id: 'T-1054', date: 'Nov 21, 2026', store: 'Old Town', products: ['Tomatoes', 'Pasta', 'Olive oil'], value: 19.7 },
  { id: 'T-1055', date: 'Nov 21, 2026', store: 'North Market', products: ['Oat milk', 'Granola', 'Pear'], value: 17.8 },
  { id: 'T-1056', date: 'Nov 20, 2026', store: 'Riverside', products: ['Sourdough', 'Olive oil'], value: 15.9 },
  { id: 'T-1057', date: 'Nov 20, 2026', store: 'Old Town', products: ['Pasta', 'Parmesan', 'Tomatoes'], value: 22.3 },
  { id: 'T-1058', date: 'Nov 19, 2026', store: 'North Market', products: ['Coffee', 'Oat milk', 'Shortbread'], value: 21.2 },
  { id: 'T-1059', date: 'Nov 19, 2026', store: 'Riverside', products: ['Pear', 'Brie', 'Sourdough'], value: 18.9 },
]

export const mockRules = [
  { id: 'R-01', antecedent: ['Pasta'], consequent: ['Parmesan'], support: 0.184, confidence: 0.76, lift: 2.42, interpretation: 'Pasta buyers are 2.4× more likely to add parmesan.' },
  { id: 'R-02', antecedent: ['Sourdough'], consequent: ['Olive oil'], support: 0.162, confidence: 0.68, lift: 2.18, interpretation: 'Sourdough baskets often include olive oil.' },
  { id: 'R-03', antecedent: ['Tomatoes', 'Pasta'], consequent: ['Parmesan'], support: 0.119, confidence: 0.71, lift: 2.06, interpretation: 'A familiar trio appears across many baskets.' },
  { id: 'R-04', antecedent: ['Coffee'], consequent: ['Oat milk'], support: 0.143, confidence: 0.63, lift: 1.89, interpretation: 'Coffee and oat milk show a strong pairing.' },
  { id: 'R-05', antecedent: ['Pear'], consequent: ['Brie'], support: 0.084, confidence: 0.57, lift: 1.73, interpretation: 'Pear purchases indicate elevated interest in brie.' },
  { id: 'R-06', antecedent: ['Granola'], consequent: ['Oat milk'], support: 0.073, confidence: 0.52, lift: 1.61, interpretation: 'Breakfast baskets frequently connect these items.' },
  { id: 'R-07', antecedent: ['Tomatoes'], consequent: ['Olive oil'], support: 0.151, confidence: 0.58, lift: 1.54, interpretation: 'Tomato baskets are more likely to include olive oil.' },
  { id: 'R-08', antecedent: ['Shortbread'], consequent: ['Coffee'], support: 0.069, confidence: 0.49, lift: 1.48, interpretation: 'A measured affinity suggests a considered pairing.' },
]

export const mockItemsets = [
  { id: 'I-01', items: ['Pasta', 'Parmesan'], support: 0.184, count: 789 },
  { id: 'I-02', items: ['Sourdough', 'Olive oil'], support: 0.162, count: 694 },
  { id: 'I-03', items: ['Tomatoes', 'Olive oil'], support: 0.151, count: 647 },
  { id: 'I-04', items: ['Coffee', 'Oat milk'], support: 0.143, count: 613 },
  { id: 'I-05', items: ['Tomatoes', 'Pasta', 'Parmesan'], support: 0.119, count: 510 },
  { id: 'I-06', items: ['Pear', 'Brie'], support: 0.084, count: 360 },
  { id: 'I-07', items: ['Granola', 'Oat milk'], support: 0.073, count: 313 },
  { id: 'I-08', items: ['Coffee', 'Shortbread'], support: 0.069, count: 296 },
]

export const productFrequency = [
  { name: 'Pasta', category: 'Pantry', count: 1684, share: 78 },
  { name: 'Tomatoes', category: 'Produce', count: 1492, share: 69 },
  { name: 'Sourdough', category: 'Bakery', count: 1288, share: 60 },
  { name: 'Olive oil', category: 'Pantry', count: 1164, share: 54 },
  { name: 'Coffee', category: 'Beverages', count: 1031, share: 48 },
]

export const trendData = [
  { label: 'May 04', transactions: 420, revenue: 8232 }, { label: 'May 11', transactions: 468, revenue: 9492 }, { label: 'May 18', transactions: 451, revenue: 9165 },
  { label: 'May 25', transactions: 520, revenue: 10608 }, { label: 'Jun 01', transactions: 498, revenue: 10209 }, { label: 'Jun 08', transactions: 566, revenue: 11710 },
  { label: 'Jun 15', transactions: 542, revenue: 11217 }, { label: 'Jun 22', transactions: 618, revenue: 12854 }, { label: 'Jun 29', transactions: 596, revenue: 12456 },
  { label: 'Jul 06', transactions: 674, revenue: 14154 }, { label: 'Jul 13', transactions: 648, revenue: 13673 }, { label: 'Jul 20', transactions: 712, revenue: 15142 },
]

export const mockBundles = [
  { id: 'B-01', name: 'The Sunday Table', note: 'A considered pantry pairing', products: ['Sourdough', 'Olive oil', 'Tomatoes', 'Parmesan'], support: '18.4%', confidence: '76%', lift: '2.42', affinity: 'High', summary: 'In this illustrative sample, sourdough baskets often extend into a simple tomato and parmesan meal.', why: 'The combination brings together a bakery anchor and complementary pantry, produce and dairy items. The sample shows repeated co-occurrence across these groups.', opportunity: 'Present a meal-ready display: place olive oil and parmesan near sourdough, with tomatoes as the fresh finishing item.', actions: ['Create a coordinated meal bundle', 'Place complementary items together', 'Feature the set in a weekend meal display'] },
  { id: 'B-02', name: 'The Slow Morning', note: 'A quieter breakfast ritual', products: ['Coffee', 'Oat milk', 'Granola', 'Pear'], support: '14.3%', confidence: '63%', lift: '1.89', affinity: 'Strong', summary: 'A morning-led grouping built from beverage and breakfast pairings in the illustrative sample.', why: 'Coffee and oat milk form the anchor pairing, while granola and pear extend the basket into a complete breakfast occasion.', opportunity: 'Build a breakfast end-cap with coffee beside oat milk, then merchandise granola and pears within the same sightline.', actions: ['Group breakfast staples by occasion', 'Test a cross-category promotion', 'Use the coffee–oat milk pairing for cross-selling'] },
  { id: 'B-03', name: 'The Market Supper', note: 'Everyday ingredients, brought together', products: ['Pasta', 'Tomatoes', 'Olive oil', 'Parmesan'], support: '11.9%', confidence: '71%', lift: '2.06', affinity: 'High', summary: 'A useful supper grouping with shared-basket links across pantry, produce and dairy in the illustrative sample.', why: 'Pasta and parmesan lead a familiar meal combination; tomatoes and olive oil complete the cooking occasion.', opportunity: 'Bring the four items together in a supper display, or place the sauce ingredients beside pasta and parmesan.', actions: ['Stage a complete recipe set', 'Place sauce ingredients beside pasta', 'Use the pairing in a dinner-time promotion'] },
  { id: 'B-04', name: 'The Orchard Board', note: 'A seasonal fruit and cheese pairing', products: ['Pear', 'Brie', 'Sourdough', 'Walnuts'], support: '8.4%', confidence: '57%', lift: '1.73', affinity: 'Strong', summary: 'A premium sharing-board idea drawn from complementary fruit, cheese and bakery pairings in the illustrative sample.', why: 'Fruit, soft cheese and bakery products appear together as a ready-to-serve occasion; walnuts add a pantry complement.', opportunity: 'Merchandise pears and brie beside sourdough and walnuts in a seasonal sharing-board feature.', actions: ['Create an occasion-led display', 'Use adjacent shelf placement', 'Promote as a ready-to-serve board'] },
  { id: 'B-05', name: 'The Everyday Brunch', note: 'A familiar weekend basket', products: ['Bread', 'Butter', 'Eggs', 'Tomatoes'], support: '12.6%', confidence: '66%', lift: '1.94', affinity: 'Strong', summary: 'A familiar brunch combination assembled from bakery, dairy, eggs and produce relationships in the illustrative sample.', why: 'Bread, butter and eggs create a strong breakfast base, while tomatoes broaden the grouping into a more complete brunch.', opportunity: 'Arrange bakery, eggs and butter together by the breakfast aisle, with tomatoes featured nearby as a fresh add-on.', actions: ['Build a weekend breakfast bundle', 'Place frequent partners within reach', 'Feature tomatoes as an add-on'] },
]
