import type { Theme } from '../types';
import { articleFor, counted, listed } from '../words';
import { ChasmDefs, ChasmPit } from './ChasmPit';
import { LurkerIcon } from './LurkerIcon';
import { MothIcon } from './MothIcon';

/** The original theme: a cave warren, the tentacled Lurker, chasms and moth swarms. */
export const deepHollow: Theme = {
  id: 'deep-hollow',
  secretHash: 'hollow',
  iconHref: './icon.svg',
  colorScheme: 'dark',

  colors: {
    bg: '#0f0d0b',
    bgGlow: '#241f19',
    panel: '#1a1714',
    border: '#332d26',
    text: '#e8e0d4',
    muted: '#9a8f80',
    accent: '#e0a345',
    accentHover: '#f0b65a',
    onAccent: '#1a1208',
    danger: '#d9534f',
    dangerHover: '#e8615c',
    success: '#6fbf73',
    button: '#2a251f',
    buttonHover: '#3a332a',
    backdrop: 'rgba(8, 6, 4, 0.75)',
    wonBanner: 'rgba(30, 50, 31, 0.85)',
    lostBanner: 'rgba(55, 22, 21, 0.85)',
    creature: '#e5534b',
    creatureSense: '#d8433b',
    pitSense: '#4f9a5a',
    swarm: '#e0c045',
    rock: '#141210',
    floor: '#6b5a45',
    floorDim: '#2f2820',
    unexplored: '#3a332b',
  },

  graphics: {
    Creature: LurkerIcon,
    Swarm: MothIcon,
    PitDefs: ChasmDefs,
    Pit: ChasmPit,
  },

  text: {
    name: 'Deep Hollow',
    tagline: ['Hunt the Lurker', 'by scent, sound and nerve.'],
    journalHeading: 'Journal',
    mapLabel: 'Map of the explored cave',
    hazardNames: { creature: 'The Lurker', pit: 'Chasm', swarm: 'Moth swarm' },

    narrate: (event, label) => {
      switch (event.type) {
        case 'entered':
          return `You enter chamber ${label(event.room)}.`;
        case 'sensed':
          return deepHollow.text.room.senses[event.sense];
        case 'swarmDisturbed':
          return 'Thousands of dormant moths blanket the walls. They stir uneasily as you pass. Best not come back.';
        case 'carriedBySwarm':
          return `The disturbed moths erupt, engulf you, and carry you off to chamber ${label(event.to)}!`;
        case 'fellIntoChasm':
          return 'The floor gives way. You tumble into a bottomless chasm.';
        case 'caughtByLurker':
          return 'The Lurker lunges from the dark and devours you. Your hunt is over.';
        case 'arrowFlew':
          return `Your arrow whistles into chamber ${label(event.room)}.`;
        case 'arrowHitLurker':
          return 'A shriek echoes through the caves. You have slain the Lurker!';
        case 'arrowMissed':
          return 'The arrow clatters harmlessly against stone. The chamber was empty.';
        case 'lurkerWoke':
          return 'The noise wakes the Lurker. It comes for you through the dark.';
      }
    },

    room: {
      heading: (label) => `Chamber ${label}`,
      exits: (exits) => {
        switch (exits.length) {
          case 0:
            return 'There is no way out of this chamber.';
          case 1:
            return `A dead end. The only passage leads ${exits[0]}.`;
          case 4:
            return 'Passages lead off in every direction.';
          default:
            return `Passages lead ${listed(exits)}.`;
        }
      },
      senses: {
        stench: 'A rank, musky stench hangs in the air. The Lurker is close.',
        draft: 'You feel a cold draft rising from somewhere nearby.',
      },
      swarmStirred: "Moths stir restlessly on the walls. Don't come back here.",
      calm: 'All is quiet. Nothing stirs nearby.',
      over: 'The hunt is over.',
    },

    weapon: {
      ready: 'Ready your arrow',
      readyPhrase: 'ready your arrow',
      lower: 'Lower your bow',
      aimHint: 'Choose a passage to shoot down. The arrow follows it into the next chamber and stops there. You have only one.',
    },

    gameOver: {
      won: 'Victory! The Lurker is dead.',
      lost: 'You have perished in the Hollow.',
      revealed: 'The whole cave is now revealed.',
      again: 'Descend again',
    },

    difficulty: {
      heading: 'Choose your descent',
      prompt: 'How treacherous should the Hollow be?',
      backToGame: 'Back to the hunt',
      descriptions: {
        easy: 'An open warren with many loops, so there is usually a way around danger. Always winnable without guessing.',
        medium: 'Winding tunnels with a few shortcuts.',
        hard: 'A tight labyrinth of dead ends, swarming with moths.',
      },
      stats: (preset) => `${preset.passagesPerRoom} passages per chamber · ${counted(preset.swarmCount, 'moth swarm')}`,
    },

    help: {
      intro: ({ columns, rows, startingArrows }) => (
        <>
          The Hollow is {articleFor(columns)} {columns}×{rows} warren of chambers. Some chambers open straight into their
          neighbours. Others are joined by passages that bend and curve to the next chamber. However long a passage, it
          takes one step to walk. Somewhere in the dark sleeps the <strong>Lurker</strong>. Find it and kill it. You carry{' '}
          {startingArrows === 1 ? 'a single arrow' : `${startingArrows} arrows`}.
        </>
      ),
      movement: (
        <>
          You can only leave a chamber through one of its doorways. The cave <strong>wraps around</strong>: a passage off
          one edge comes out on the opposite edge. The map shows only the chambers you have visited and the passages you
          have walked.
        </>
      ),
      pit: ({ chasmCount }) => (
        <>
          <strong>Chasms</strong> ({chasmCount}): step into one and you fall to your death.
        </>
      ),
      swarm: ({ swarmCount }, icon) => (
        <>
          <strong>Moth swarms</strong> ({swarmCount}): they give no warning. The first time you enter their chamber they
          only stir, and the map marks it {icon}. Enter it again and they carry you off to a random chamber, then settle
          somewhere new.
        </>
      ),
      creature: (
        <>
          <strong>The Lurker</strong>: walk into its chamber and it devours you.
        </>
      ),
      sensesIntro: 'Some dangers can be sensed from nearby chambers:',
      senseLegend: {
        stench: ({ stenchRange }) => `Red dot (stench): the Lurker is within ${counted(stenchRange, 'passage')}`,
        draft: () => 'Green chamber (draft): a chasm is one passage away',
      },
      shooting:
        ', then choose a passage to shoot down. The arrow cannot be steered. It follows that passage into the next chamber and stops there.',
    },
  },
};
