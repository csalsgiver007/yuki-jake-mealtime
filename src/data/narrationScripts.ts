export interface NarrationScript {
  id: string;
  index: number;
  title: string;
  shortLabel: string;
  defaultDuration: number;
  narration: string;
  captionChunks: Array<{ startRatio: number; text: string }>;
}

export const NARRATION_SCRIPTS: NarrationScript[] = [
  {
    id: 'meet-dogs',
    index: 1,
    title: 'Meet Yuki & Jake',
    shortLabel: 'Meet the Dogs',
    defaultDuration: 10.5,
    narration:
      "Right then, welcome to mealtime! Meet Yuki, our sleek black sweetheart, and Jake, our friendly golden-tan buddy. Twice a day—morning and evening—they get a tasty mix of dry kibble and homemade wet food. Easy enough, let's get started.",
    captionChunks: [
      {
        startRatio: 0,
        text: 'Right then, welcome to mealtime! Meet Yuki (sleek black) and Jake (golden-tan).',
      },
      {
        startRatio: 0.48,
        text: 'Twice a day—morning & evening—they get dry kibble mixed with homemade wet food.',
      },
    ],
  },
  {
    id: 'dry-food',
    index: 2,
    title: 'Measure the Dry Food',
    shortLabel: '1.5 Clear Cups Dry',
    defaultDuration: 10.5,
    narration:
      "First up, grab the clear angled measuring cup and pour one full scoop of dry kibble into a single mixing bowl. Then add one more half scoop right on top—that makes one and a half clear cups of dry food altogether. Lovely.",
    captionChunks: [
      {
        startRatio: 0,
        text: 'Grab the clear cup and pour 1 full scoop of dry kibble into a single bowl.',
      },
      {
        startRatio: 0.5,
        text: 'Add ½ more scoop on top — 1.5 clear cups of dry food altogether.',
      },
    ],
  },
  {
    id: 'wet-food',
    index: 3,
    title: 'Add Homemade Wet Food',
    shortLabel: '1 Red Scoop Wet',
    defaultDuration: 10.0,
    narration:
      "Next, pop open the red-lidded container of homemade wet food and grab the bright red scoop. Take one full scoop of the wet food and drop it straight onto the kibble in the very same bowl. Smells rather good, doesn't it?",
    captionChunks: [
      {
        startRatio: 0,
        text: 'Pop open the red-lidded tub and take 1 full red scoop of homemade wet food.',
      },
      {
        startRatio: 0.5,
        text: 'Drop it right on top of the dry kibble in the exact same bowl.',
      },
    ],
  },
  {
    id: 'mix-thoroughly',
    index: 4,
    title: 'Mix Thoroughly Together',
    shortLabel: 'Mix in One Bowl',
    defaultDuration: 10.0,
    narration:
      "Now give everything a proper, thorough mix in that single bowl. Fold the wet food right through the dry kibble until every piece is evenly coated—no dry bits hiding down at the bottom.",
    captionChunks: [
      {
        startRatio: 0,
        text: 'Give it a thorough stir in that single bowl—fold wet food through the kibble.',
      },
      {
        startRatio: 0.52,
        text: 'Coat every piece evenly so there are no dry pockets left at the bottom.',
      },
    ],
  },
  {
    id: 'portion-yuki',
    index: 5,
    title: "Portion Yuki's Bowl",
    shortLabel: "Yuki's Heaping Scoop",
    defaultDuration: 10.5,
    narration:
      "Now to divide the food. Take the red scoop and lift one slightly heaping scoop of the mixture—just gently mounded over the rim—and place it into the second bowl. That bowl is Yuki's meal!",
    captionChunks: [
      {
        startRatio: 0,
        text: 'Use the red scoop to lift 1 slightly heaping scoop of the mixed food.',
      },
      {
        startRatio: 0.52,
        text: "Place it into the second bowl — that one is Yuki's meal!",
      },
    ],
  },
  {
    id: 'serve-jake',
    index: 6,
    title: "Serve Jake's Remainder",
    shortLabel: "Jake's Remainder",
    defaultDuration: 10.5,
    narration:
      "Everything left in the original mixing bowl is Jake's portion—all sorted! Set both bowls down for Yuki's happy wiggle and Jake's wagging tail, and repeat this quick routine twice a day, morning and evening. Cheers!",
    captionChunks: [
      {
        startRatio: 0,
        text: "Everything remaining in the original bowl is Jake's portion — all sorted!",
      },
      {
        startRatio: 0.5,
        text: 'Serve both happy pups and repeat morning and evening, twice a day. Cheers!',
      },
    ],
  },
];

export const NARRATION_BY_ID: Record<string, NarrationScript> = Object.fromEntries(
  NARRATION_SCRIPTS.map((script) => [script.id, script])
);
