import type { Theme } from '../types';
import { articleFor, counted, listed } from '../words';
import { BatIcon } from './BatIcon';
import { Wumpus } from './Wumpus';

/** A bright, retro theme: white tunnels outlined in blue, and a red-orange creature. */
export const wumpus: Theme = {
  id: 'wumpus',
  secretHash: 'wumpus',
  iconHref: './wumpus-icon.svg',
  colorScheme: 'light',

  colors: {
    bg: '#ffffff',
    bgGlow: '#ffffff',
    panel: '#f3f5fb',
    border: '#c6cfe4',
    text: '#18213d',
    title: '#2e9e3f',
    muted: '#5a6583',
    accent: '#1f4fd1',
    accentHover: '#3864e0',
    onAccent: '#ffffff',
    danger: '#c62828',
    dangerHover: '#d94141',
    success: '#2e7d32',
    button: '#e6ebf6',
    buttonHover: '#d8e0f3',
    backdrop: 'rgba(20, 28, 52, 0.45)',
    wonBanner: 'rgba(226, 245, 229, 0.95)',
    lostBanner: 'rgba(252, 228, 228, 0.95)',
    creature: '#f04845',
    creatureSense: '#f95843',
    pitSense: '#ffffff',
    swarm: '#000000',
    rock: '#ffffff',
    floor: '#ffffff',
    floorDim: '#ffffff',
    unexplored: '#6d89de',
  },

  mapWalls: { color: '#2a57e9', revealedColor: '#9db1ea', pitSenseColor: '#2e9e3f', pitRing: true },

  graphics: {
    Creature: () => <Wumpus aria-label={wumpus.text.hazardNames.creature} />,
    Swarm: BatIcon,
    creatureSenseScale: 0.82,
  },

  text: {
    name: 'Hunt the Wumpus',
    tagline: ['The hunt is about to begin...', 'but be careful...'],
    journalHeading: 'Game log',
    mapLabel: 'Maze of caverns and twisting tunnels',
    hazardNames: { creature: 'The Wumpus', pit: 'Pit', swarm: 'Bat' },

    narrate: (event, label) => {
      switch (event.type) {
        case 'entered':
          return `You crawl into cavern ${label(event.room)}.`;
        case 'sensed':
          return wumpus.text.room.senses[event.sense];
        case 'swarmDisturbed':
          return 'A flock of bats roosts in the ceiling. They flutter and chirp as you pass. Best not come back.';
        case 'carriedBySwarm':
          return `The bats burst from their roost, snatch you up, and drop you in cavern ${label(event.to)}!`;
        case 'fellIntoChasm':
          return 'You fall into a deep pit and perish.';
        case 'caughtByLurker':
          return 'You have been eaten by the Wumpus.';
        case 'arrowFlew':
          return `Your arrow flies down the tunnel into cavern ${label(event.room)}.`;
        case 'arrowHitLurker':
          return 'A muffled squeal shakes the earth. You have killed the Wumpus!';
        case 'arrowMissed':
          return 'The arrow thunks into packed earth. The cavern was empty.';
        case 'lurkerWoke':
          return 'The noise wakes the Wumpus. It starts creeping toward you.';
      }
    },

    room: {
      heading: (label) => `Cavern ${label}`,
      exits: (exits) => {
        switch (exits.length) {
          case 0:
            return 'There is no way out of this cavern.';
          case 1:
            return `A dead end. The only tunnel leads ${exits[0]}.`;
          case 4:
            return 'Tunnels lead off in every direction.';
          default:
            return `Tunnels lead ${listed(exits)}.`;
        }
      },
      senses: {
        stench: 'You hear gnawing and scratching nearby. The Wumpus is close.',
        draft: 'A cold draft blows through the cavern. A pit is nearby.',
      },
      swarmStirred: "Bats shuffle on their roost. Don't come back here.",
      calm: 'All is quiet. Nothing stirs nearby.',
      over: 'The hunt is over.',
    },

    weapon: {
      ready: 'Ready your arrow',
      readyPhrase: 'ready your arrow',
      lower: 'Lower your arrow',
      aimHint: 'Choose a tunnel to shoot down. The arrow flies into the next cavern and stops there. You have only one.',
    },

    gameOver: {
      won: 'Victory! The Wumpus has been killed.',
      lost: 'You have been lost to the caves.',
      revealed: 'The whole maze of caverns is now revealed.',
      again: 'Play again',
    },

    difficulty: {
      heading: 'Choose difficulty level',
      prompt: '',
      backToGame: 'Back to the hunt',
      descriptions: {
        easy: 'A roomy set of looping tunnels, so there is usually a way around danger. Always winnable without guessing.',
        medium: 'Twisting tunnels with a few shortcuts.',
        hard: 'A cramped maze of dead ends, crowded with bats.',
      },
      stats: (preset) => `${preset.passagesPerRoom} tunnels per cavern · ${counted(preset.swarmCount, 'bat colony')}`,
    },

    help: {
      intro: ({ columns, rows, startingArrows }) => (
        <>
          The caves are {articleFor(columns)} {columns}×{rows} network of caverns. Some caverns open straight into their
          neighbours. Others are joined by tunnels that bend and curve to the next cavern. However long a tunnel, it takes one
          step to crawl. Somewhere in the earth sleeps the <strong>Wumpus</strong>. Find it and stop it. You carry{' '}
          {startingArrows === 1 ? 'a single arrow' : `${startingArrows} arrows`}.
        </>
      ),
      movement: (
        <>
          You can only leave a cavern through one of its openings. The caves <strong>wrap around</strong>: a tunnel off one
          edge comes out on the opposite edge. The map shows only the caverns you have visited and the tunnels you have
          crawled.
        </>
      ),
      pit: ({ chasmCount }) => (
        <>
          <strong>Pits</strong> ({chasmCount}): step into one and the earth swallows you.
        </>
      ),
      swarm: ({ swarmCount }, icon) => (
        <>
          <strong>Bat colonies</strong> ({swarmCount}): they give no warning. The first time you enter their cavern they
          only stir, and the map marks it {icon}. Enter it again and they carry you off to a random cavern, then roost
          somewhere new.
        </>
      ),
      creature: (
        <>
          <strong>The Wumpus</strong>: walk into its cavern and it gobbles you up.
        </>
      ),
      sensesIntro: 'Some dangers can be sensed from nearby caverns:',
      senseLegend: {
        stench: ({ stenchRange }) => `Red dot (gnawing): the Wumpus is within ${counted(stenchRange, 'tunnel')}`,
        draft: () => 'Green-walled cavern (cold draft): a pit is one tunnel away',
      },
      shooting:
        ', then choose a tunnel to shoot down. The arrow cannot be steered. It follows that tunnel into the next cavern and stops there.',
    },
  },
};
