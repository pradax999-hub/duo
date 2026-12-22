import { generated } from './photos.generated'

export type PhotoId = keyof typeof generated
export type Fluid = 'none' | 'water' | 'smoke'

/** Alt text, and what moves in each picture. All photographs are generated stand-ins:
 *  replace the masters in /photos with the restaurant's own and run `npm run images`. */
export const photos: Record<PhotoId, { alt: string; fluid?: Fluid }> = {
  window: { alt: 'A table set by the window at dusk, with the lit arches of Charles Bridge and the Vltava outside', fluid: 'water' },
  room: { alt: 'The dining room before service: rippled dark ceiling, bronze rod columns, leather chairs and a wall of ferns' },
  kitchen: { alt: 'A cook pours jus over sliced duck breast under copper heat lamps', fluid: 'smoke' },
  'pike-perch': { alt: 'Butter-poached pike perch on groats with black salsify, mushrooms and a pale velouté' },
  'veal-tartare': { alt: 'Freshly smoked veal tartare with quinoa, capers and watercress, smoke still curling over the bowl', fluid: 'smoke' },
  'foie-gras': { alt: 'Roasted foie gras on braided bread with sea buckthorn and pistachios' },
  'veal-schnitzel': { alt: 'Veal fillet in a golden schnitzel crust, cut open, with confit potatoes and pickles' },
  fondant: { alt: 'Chocolate fondant broken open beside a scoop of ice cream and a Jerusalem artichoke crisp' },
  kulajda: { alt: 'Kulajda, creamy dill soup with egg yolk, gnocchi and mushrooms, steaming in a dark bowl', fluid: 'smoke' },
  table: { alt: 'Glasses, linen and an amber candle on an oak table' },
  columns: { alt: 'Bronze rod columns opening like trees under the rippled ceiling' },
  greenwall: { alt: 'The living wall of ferns and moss beside the tables' },
  pour: { alt: 'Jus poured from a small steel jug over duck breast' },
  arch: { alt: 'A floodlit arch of the bridge seen through the restaurant window' },
  candle: { alt: 'A plated fish course beside a glass and a lit candle' },
}
export const photoSize = (id: PhotoId) => generated[id]
