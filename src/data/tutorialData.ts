import { NARRATION_SCRIPTS, type NarrationScript } from './narrationScripts';

export type PhotoSlotId =
  | 'yuki'
  | 'jake'
  | 'dryFoodAndCup'
  | 'wetFoodAndScoop'
  | 'mixingBowl'
  | 'servingBowls';

export interface PhotoSlotMeta {
  id: PhotoSlotId;
  label: string;
  description: string;
  defaultUrl: string;
  aspectHint: string;
}

export const PHOTO_SLOTS: PhotoSlotMeta[] = [
  {
    id: 'yuki',
    label: 'Yuki (Sleek Black Dog)',
    description: 'Pointed radar ears, silver-frosted muzzle, coral collar with bone tag.',
    defaultUrl: '/assets/aistudio/20261211_193027_07ce0945.jpg',
    aspectHint: 'Real photo of Yuki',
  },
  {
    id: 'jake',
    label: 'Jake (Golden-Tan Dog)',
    description: 'Dark charcoal muzzle mask, frosty white nose tip, floppy triangular ears.',
    defaultUrl: '/assets/aistudio/20260209_183746_3684f68a.jpg',
    aspectHint: 'Real photo of Jake',
  },
  {
    id: 'dryFoodAndCup',
    label: 'Clear Cup & Dry Kibble',
    description: 'Frosted clear angled cup used for 1.5 scoops of dry food.',
    defaultUrl: '/assets/aistudio/20261214_172917_dc4bdf77.jpg',
    aspectHint: 'Real clear cup with dry food',
  },
  {
    id: 'wetFoodAndScoop',
    label: 'Red Scoop & Homemade Wet Food',
    description: 'Bright red scoop with 1 full scoop of homemade wet food.',
    defaultUrl: '/assets/aistudio/20261214_173023_64a26f7e.jpg',
    aspectHint: 'Real red scoop with wet food',
  },
  {
    id: 'mixingBowl',
    label: 'Slightly Heaping Red Scoop & Mixing Bowl',
    description: '1 slightly heaping red scoop of mixed food pulled from the peach bowl.',
    defaultUrl: '/assets/aistudio/20261214_173145_a50c4a24.jpg',
    aspectHint: 'Real mixed food and red scoop',
  },
  {
    id: 'servingBowls',
    label: 'Both Finished Peach Bowls',
    description: 'Top bowl is Jake’s remainder; bottom bowl is Yuki’s 1 slightly heaping scoop.',
    defaultUrl: '/assets/aistudio/20261214_173215_801914f8.jpg',
    aspectHint: 'Real two bowls side-by-side',
  },
];

export interface RealReferencePhoto {
  id: string;
  title: string;
  caption: string;
  src: string;
  chapterIndex: number;
  slotId?: PhotoSlotId;
}

export const REAL_KITCHEN_GALLERY: RealReferencePhoto[] = [
  {
    id: 'dogs-together',
    title: 'Yuki & Jake',
    caption: 'Yuki (black, smaller) & Jake (golden-tan)',
    src: '/assets/aistudio/20261122_075311_6551d54c.jpg',
    chapterIndex: 0,
  },
  {
    id: 'clear-cup-kibble',
    title: '1.5 Clear Cups Dry',
    caption: 'Clear angled scoop with dry kibble',
    src: '/assets/aistudio/20261214_172917_dc4bdf77.jpg',
    chapterIndex: 1,
    slotId: 'dryFoodAndCup',
  },
  {
    id: 'wet-tub',
    title: 'Wet Food Tub',
    caption: 'Clear tub with bright red snap-on lid',
    src: '/assets/aistudio/20261215_074909_41afefa7.jpg',
    chapterIndex: 2,
  },
  {
    id: 'red-scoop-wet',
    title: '1 Red Scoop Wet',
    caption: 'Bright red scoop of homemade wet food',
    src: '/assets/aistudio/20261214_173023_64a26f7e.jpg',
    chapterIndex: 2,
    slotId: 'wetFoodAndScoop',
  },
  {
    id: 'heaping-scoop',
    title: 'Yuki’s Heaping Scoop',
    caption: '1 slightly heaping red scoop from mix',
    src: '/assets/aistudio/20261214_173145_a50c4a24.jpg',
    chapterIndex: 4,
    slotId: 'mixingBowl',
  },
  {
    id: 'both-bowls',
    title: 'Finished Bowls',
    caption: 'Larger bowl for Jake · Smaller for Yuki',
    src: '/assets/aistudio/20261214_173215_801914f8.jpg',
    chapterIndex: 5,
    slotId: 'servingBowls',
  },
];

export type PhotoMap = Record<PhotoSlotId, string>;

export const DEFAULT_PHOTO_MAP: PhotoMap = PHOTO_SLOTS.reduce((acc, slot) => {
  acc[slot.id] = slot.defaultUrl;
  return acc;
}, {} as PhotoMap);

export interface TutorialChapter extends NarrationScript {
  measurement: string;
  toolUsed: string;
  accent: 'neutral' | 'sky' | 'crimson' | 'sage';
  kitchenTip: string;
}

const CHAPTER_EXTRAS: Record<
  string,
  Pick<TutorialChapter, 'measurement' | 'toolUsed' | 'accent' | 'kitchenTip'>
> = {
  'meet-dogs': {
    measurement: '2× daily',
    toolUsed: 'Morning & Evening',
    accent: 'neutral',
    kitchenTip: 'Both dogs eat from the exact same mixed batch—portioning happens after mixing.',
  },
  'dry-food': {
    measurement: '1.5 scoops',
    toolUsed: 'Clear angled cup',
    accent: 'sky',
    kitchenTip: '1 full scoop + ½ scoop of dry kibble poured straight into a single peach bowl.',
  },
  'wet-food': {
    measurement: '1 scoop',
    toolUsed: 'Red scoop',
    accent: 'crimson',
    kitchenTip: 'Open the red-lidded tub and add 1 full red scoop of wet food on top of the kibble.',
  },
  'mix-thoroughly': {
    measurement: '1 bowl',
    toolUsed: 'Mixing spoon',
    accent: 'neutral',
    kitchenTip: 'Stir thoroughly from the bottom up so every biscuit is evenly coated.',
  },
  'portion-yuki': {
    measurement: '1 slightly heaping scoop',
    toolUsed: 'Red scoop → Yuki’s bowl',
    accent: 'crimson',
    kitchenTip: 'Slightly mounded over the rim of the red scoop, transferred to the second peach bowl.',
  },
  'serve-jake': {
    measurement: 'All remaining mix',
    toolUsed: 'Mixing bowl → Jake',
    accent: 'sage',
    kitchenTip: 'Everything left in the original mixing bowl goes straight to Jake—sorted!',
  },
};

export const TUTORIAL_CHAPTERS: TutorialChapter[] = NARRATION_SCRIPTS.map((script) => ({
  ...script,
  ...CHAPTER_EXTRAS[script.id],
}));
