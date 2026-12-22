/**
 * Every fact on the site lives here. Checked on 21 December 2026 against:
 *   mlynec.cz (home, menu, events, team, FAQ), rezervace.mlynec.cz,
 *   guide.michelin.com and the restaurant's Google Maps listing.
 */
export const restaurant = {
  name: 'Mlýnec',
  city: 'Prague',
  street: 'Novotného lávka 9',
  postal: '110 00 Praha 1',
  district: 'Staré Město',
  geo: { lat: 50.0854209, lon: 14.413601 },
  phone: '+420 277 000 777',
  phoneHref: 'tel:+420277000777',
  email: 'mlynec@zatisigroup.cz',
  eventsContact: { name: 'Markéta Svobodová', role: 'Guest Relations Manager', email: 'marketa.svobodova@zatisigroup.cz' },
  group: 'Zátiší Group',
  links: {
    booking: 'https://rezervace.mlynec.cz/en',
    official: 'https://www.mlynec.cz/en/',
    officialMenu: 'https://www.mlynec.cz/en/menu/a-la-carte/',
    lunch: 'https://www.mlynec.cz/en/menu/lunch-menu/',
    vegetarian: 'https://www.mlynec.cz/en/menu/vegetarian-menu/',
    vouchers: 'https://wowcher.zatisigroup.cz/en/',
    group: 'https://www.zatisigroup.cz/en/',
    maps: 'https://maps.app.goo.gl/1uNjDkKZKyMgoFgZ7',
    instagram: 'https://www.instagram.com/mlynec_restaurant/',
    facebook: 'https://www.facebook.com/restaurantmlynec',
    michelin: 'https://guide.michelin.com/en/prague/prague/restaurant/mlynec',
    tripadvisor: 'https://www.tripadvisor.com/Restaurant_Review-g274707-d1511573-Reviews-Restaurace_Mlynec-Prague_Bohemia.html',
  },
  recognition: [
    { name: 'Michelin Guide', note: 'Selected restaurant, 2026', href: 'michelin' },
    { name: 'Tripadvisor', note: 'Travellers’ Choice, Best\u00a0of\u00a0the\u00a0Best', href: 'tripadvisor' },
    { name: 'Google', note: '4.7 from 5,550 reviews', href: 'maps' },
  ],
  people: [
    { name: 'Láďa Vaníček', role: 'Head Chef', note: 'At Mlýnec since 2014' },
    { name: 'Pavel Štěpánek', role: 'Restaurant Manager', note: 'With Zátiší Group since 1997' },
    { name: 'Markéta Svobodová', role: 'Guest Relations Manager', note: 'Reception and events' },
  ],
  rooms: [
    { name: 'Vltava Room', guests: 80, note: 'Left side, facing the bridge and the castle. Divides for groups from 20.' },
    { name: 'Charles IV Room', guests: 60, note: 'Right side, with the bridge on one hand and the open kitchen on the other.' },
    { name: 'Vltava 2 Room', guests: 70, note: 'At the front by the bar, overlooking the open kitchen.' },
    { name: 'The whole restaurant', guests: 280, note: 'Round tables for 280, or 250 standing.' },
  ],
  goodToKnow: [
    { q: 'Card details', a: 'The booking system asks for a payment card to hold the table.' },
    { q: 'Weekend lunch', a: 'Saturday and Sunday lunch is brunch only, a set menu served to the table.' },
    { q: 'Eight or more', a: 'The restaurant contacts you to choose the menu, and adds a 10% service charge.' },
    { q: 'Allergies and diets', a: 'Write at least 24 hours ahead and the kitchen will plan for it.' },
    { q: 'Running late', a: 'Tables are held for 15 minutes. Call if you need longer.' },
    { q: 'Children and dogs', a: 'Both welcome. Ask for a high chair in advance; dogs get a bowl of water.' },
    { q: 'Getting in', a: 'The historic entrance has a few steps. Staff will help; the rest is step-free.' },
    { q: 'What to wear', a: 'Smart casual.' },
  ],
} as const
