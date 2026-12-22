import type { SceneId } from './scenes'

/** À la carte menu as published on mlynec.cz on 21 December 2026. Prices: [CZK, EUR]. */
export type Dish = { name: string; with: string; price: readonly [number, number]; tag?: 'Vegetarian' | 'Vegan'; scene?: SceneId }
export type Course = { id: string; title: string; note?: string; scene: SceneId; dishes: readonly Dish[] }

export const menuDate = '21 December 2026'

export const carte: readonly Course[] = [
  {
    id: 'starters', title: 'Starters', scene: 'veal-tartare',
    dishes: [
      { name: 'Lettuce salad', with: 'mozzarella burrata, pomelo, basil, pecan nuts, buttermilk', price: [425, 18] },
      { name: 'Marinated salmon tartare', with: 'radish, sesame, coconut', price: [505, 22] },
      { name: 'Tuna tataki', with: 'ponzu, tangerine, edamame, jalapeño', price: [565, 24] },
      { name: 'St Jacques scallops', with: 'escargots, beluga lentils, marjoram, yoghurt', price: [635, 27] },
      { name: 'Freshly smoked veal tartare', with: 'quinoa, black garlic, capers, watercress', price: [495, 21], scene: 'veal-tartare' },
      { name: 'Dry-aged beef tartare', with: 'fried potato, black truffle, egg yolk, beetroot', price: [495, 21] },
    ],
  },
  {
    id: 'warm-starters', title: 'Warm starters', scene: 'kulajda',
    dishes: [
      { name: 'Kulajda', with: 'creamy dill soup, gnocchi, egg yolk, fermented mushroom mayonnaise', price: [395, 17], scene: 'kulajda' },
      { name: 'Roasted foie gras', with: 'braided Christmas bread, sea buckthorn, pistachios', price: [635, 27], scene: 'foie-gras' },
    ],
  },
  {
    id: 'mains', title: 'Main courses', scene: 'pike-perch',
    dishes: [
      { name: 'Saffron risotto', with: 'tarragon, lime', price: [765, 33], tag: 'Vegetarian' },
      { name: 'Saffron risotto with prawns', with: 'gamberoni argentini, tarragon, lime', price: [825, 35] },
      { name: 'Butter-poached pike perch', with: 'black salsify, mushrooms, groats, seaweed caviar, fish-butter velouté', price: [925, 39], scene: 'pike-perch' },
      { name: 'Duck breast and confit leg', with: 'pumpkin dumpling, cabbage, gingerbread, cider', price: [895, 38], scene: 'pass' },
      { name: 'Veal fillet mignon à\u00a0la\u00a0schnitzel', with: 'confit potatoes, potato salad mousse, pickles, veal jus', price: [1025, 44], scene: 'veal-schnitzel' },
      { name: 'Wild boar cheek ravioli', with: 'blackcurrant, pear, walnuts, sheep’s cheese', price: [795, 34] },
      { name: 'Saddle of venison', with: 'croissant, plum, speck, Brussels sprouts, rosehip sauce', price: [935, 40] },
    ],
  },
  {
    id: 'steaks', title: 'Steaks', scene: 'pass',
    note: 'All with butter-potato purée, truffle mayonnaise, chives, parsley, umami powder and périgourdine sauce.',
    dishes: [
      { name: 'USDA prime rump', with: '', price: [995, 42] },
      { name: 'Dry-aged USDA prime striploin', with: '', price: [1295, 55] },
      { name: 'Simmental beef tomahawk', with: '1 kg', price: [3145, 134] },
      { name: 'Wagyu rib eye', with: '200 g', price: [2945, 126] },
    ],
  },
  {
    id: 'desserts', title: 'Desserts', scene: 'fondant',
    dishes: [
      { name: 'Chocolate fondant', with: 'salted caramel, ginger, Jerusalem artichoke', price: [365, 16], scene: 'fondant' },
      { name: 'Baked cheesecake', with: 'pumpkin, plums, citrus', price: [365, 16] },
      { name: 'Hazelnut crème brûlée', with: 'rosehip, puff pastry', price: [365, 16] },
      { name: 'Coconut ice cream', with: 'chocolate, wild berries', price: [365, 16], tag: 'Vegan' },
      { name: 'Czech cheeses', with: 'from the Kozí Roh farm', price: [365, 16] },
    ],
  },
]

/** The five plates of the tasting menu called The Most Popular, in the order they are served. */
export const mostPopular = {
  title: 'The Most Popular',
  five: { price: [2395, 102] as const, until: '21:00' },
  four: { price: [2145, 92] as const, until: '21:30', note: 'with either the pike perch or the veal' },
  courses: [
    { name: 'Freshly smoked veal tartare', with: 'Quinoa, black garlic, capers, watercress', scene: 'veal-tartare' },
    { name: 'Roasted foie gras', with: 'Braided Christmas bread, sea buckthorn, pistachios', scene: 'foie-gras' },
    { name: 'Butter-poached pike perch', with: 'Black salsify, mushrooms, groats, seaweed caviar, fish-butter velouté', scene: 'pike-perch' },
    { name: 'Veal fillet mignon à\u00a0la\u00a0schnitzel', with: 'Confit potatoes, potato salad mousse, pickles, veal jus', scene: 'veal-schnitzel' },
    { name: 'Chocolate fondant', with: 'Salted caramel, ginger, Jerusalem artichoke', scene: 'fondant' },
  ] satisfies { name: string; with: string; scene: SceneId }[],
}

export const setMenus = [
  {
    name: 'The Most Popular', price: mostPopular.five.price, meta: 'Five courses, order by 21:00',
    lines: ['Veal tartare', 'Foie gras', 'Pike perch', 'Veal à\u00a0la\u00a0schnitzel', 'Chocolate fondant'],
    extra: 'Four courses, with the pike perch or the veal', extraPrice: mostPopular.four.price,
  },
  {
    name: 'Tartare and Steak', price: [2495, 106] as const, meta: 'Three plates',
    lines: ['Salmon, smoked veal and beef tartare', 'Venison, dry-aged striploin or rump', 'Baked cheesecake'],
  },
  {
    name: '5 to 7', price: [1190, null] as const, meta: 'Three courses with water, table until 19:00',
    lines: ['Lettuce salad or salmon tartare', 'Pike perch or duck', 'Chocolate fondant or cheesecake'],
  },
] as const satisfies readonly { name: string; price: readonly [number, number | null]; meta: string; lines: readonly string[]; extra?: string; extraPrice?: readonly [number, number] }[]
