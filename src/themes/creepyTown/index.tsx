import type { Theme } from '../types';
import { articleFor, counted, listed } from '../words';
import { BatIcon } from './BatIcon';
import { GhoulIcon } from './GhoulIcon';
import { SwampDefs, SwampPit } from './SwampPit';

/** A fog-bound town of houses and alleys, a prowling Ghoul, swamps and bat colonies. */
export const creepyTown: Theme = {
  id: 'creepy-town',
  secretHash: 'creepy',
  iconHref: './creepy-town-icon.svg',
  colorScheme: 'dark',

  colors: {
    bg: '#0c0a12',
    bgGlow: '#221a33',
    panel: '#16131f',
    border: '#2e2841',
    text: '#e6e1ef',
    muted: '#968cab',
    accent: '#7fd1c1',
    accentHover: '#9ee0d3',
    onAccent: '#0b1a17',
    danger: '#e0566b',
    dangerHover: '#ec6f82',
    success: '#8cc7f0',
    button: '#221d2e',
    buttonHover: '#2f2840',
    backdrop: 'rgba(6, 4, 10, 0.78)',
    wonBanner: 'rgba(22, 38, 56, 0.85)',
    lostBanner: 'rgba(56, 18, 30, 0.85)',
    creature: '#a6d65a',
    creatureSense: '#9bcf4f',
    pitSense: '#7d5c3b',
    swarm: '#c49be6',
    rock: '#0f0d15',
    floor: '#4f4863',
    floorDim: '#26222f',
    unexplored: '#332e42',
  },

  graphics: {
    Creature: GhoulIcon,
    Swarm: BatIcon,
    PitDefs: SwampDefs,
    Pit: SwampPit,
  },

  text: {
    name: 'Creepy Town',
    tagline: ['Hunt the Ghoul', 'by stench, sound and nerve.'],
    journalHeading: 'Diary',
    mapLabel: 'Map of the explored town',
    hazardNames: { creature: 'The Ghoul', pit: 'Swamp', swarm: 'Bat colony' },

    narrate: (event, label) => {
      switch (event.type) {
        case 'entered':
          return `You creep into house ${label(event.room)}.`;
        case 'sensed':
          return creepyTown.text.room.senses[event.sense];
        case 'swarmDisturbed':
          return 'Hundreds of bats hang from the rafters. They shift and squeak as you pass. Best not come back.';
        case 'carriedBySwarm':
          return `The bats burst from the rafters, seize you, and drop you in house ${label(event.to)}!`;
        case 'fellIntoChasm':
          return 'The yard turns to mud beneath you. The swamp swallows you whole.';
        case 'caughtByLurker':
          return 'The Ghoul lurches out of the shadows and drags you under. Your hunt is over.';
        case 'arrowFlew':
          return `Your silver bullet cracks down the alley into house ${label(event.room)}.`;
        case 'arrowHitLurker':
          return 'A howl splits the night. You have slain the Ghoul!';
        case 'arrowMissed':
          return 'The bullet thuds into an empty doorway. Nothing was there.';
        case 'lurkerWoke':
          return 'The shot wakes the Ghoul. It shambles toward you through the fog.';
      }
    },

    room: {
      heading: (label) => `House ${label}`,
      exits: (exits) => {
        switch (exits.length) {
          case 0:
            return 'There is no way out of this house.';
          case 1:
            return `A dead end. The only alley leads ${exits[0]}.`;
          case 4:
            return 'Alleys lead off in every direction.';
          default:
            return `Alleys lead ${listed(exits)}.`;
        }
      },
      senses: {
        stench: 'The reek of grave dirt and rot fills your nose. The Ghoul is close.',
        draft: 'Frogs croak somewhere nearby, and the ground feels soft underfoot.',
      },
      swarmStirred: "Bats rustle in the rafters. Don't come back here.",
      calm: 'All is still. Nothing stirs nearby.',
      over: 'The hunt is over.',
    },

    weapon: {
      ready: 'Load your silver bullet',
      readyPhrase: 'load your silver bullet',
      lower: 'Lower your pistol',
      aimHint: 'Choose an alley to fire down. The bullet flies into the next house and stops there. You have only one.',
    },

    gameOver: {
      won: 'Victory! The Ghoul is dead.',
      lost: 'You have perished in Creepy Town.',
      revealed: 'The whole town is now revealed.',
      again: 'Return at dusk',
    },

    difficulty: {
      heading: 'Choose your night',
      prompt: 'How haunted should the town be?',
      backToGame: 'Back to the hunt',
      descriptions: {
        easy: 'A sprawl of looping lanes, so there is usually a way around danger. Always winnable without guessing.',
        medium: 'Crooked alleys with a few shortcuts.',
        hard: 'A maze of dead-end alleys, aflutter with bats.',
      },
      stats: (preset) =>
        `${preset.passagesPerRoom} alleys per house · ${counted(preset.swarmCount, 'bat colony', 'bat colonies')}`,
    },

    help: {
      intro: ({ columns, rows, startingArrows }) => (
        <>
          Creepy Town is {articleFor(columns)} {columns}×{rows} sprawl of houses. Some houses open straight into their
          neighbours. Others are joined by alleys that bend and curve to the next house. However long an alley, it takes
          one step to walk. Somewhere in the fog prowls the <strong>Ghoul</strong>. Find it and kill it. You carry{' '}
          {startingArrows === 1 ? 'a single silver bullet' : `${startingArrows} silver bullets`}.
        </>
      ),
      movement: (
        <>
          You can only leave a house through one of its doors. The town <strong>wraps around</strong>: an alley off one
          edge comes out on the opposite edge. The map shows only the houses you have visited and the alleys you have
          walked.
        </>
      ),
      pit: ({ chasmCount }) => (
        <>
          <strong>Swamps</strong> ({chasmCount}): step into one and it swallows you.
        </>
      ),
      swarm: ({ swarmCount }, icon) => (
        <>
          <strong>Bat colonies</strong> ({swarmCount}): they give no warning. The first time you enter their house they
          only stir, and the map marks it {icon}. Enter it again and they carry you off to a random house, then roost
          somewhere new.
        </>
      ),
      creature: (
        <>
          <strong>The Ghoul</strong>: walk into its house and it drags you under.
        </>
      ),
      sensesIntro: 'Some dangers can be sensed from nearby houses:',
      senseLegend: {
        stench: ({ stenchRange }) => `Green dot (reek): the Ghoul is within ${counted(stenchRange, 'alley')}`,
        draft: () => 'Brown house (croaking frogs): a swamp is one alley away',
      },
      shooting:
        ', then choose an alley to fire down. The bullet cannot be steered. It follows that alley into the next house and stops there.',
    },
  },
};
