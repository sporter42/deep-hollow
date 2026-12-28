import type { Theme } from '../types';
import { articleFor, counted, listed } from '../words';
import { BatIcon } from '../wumpus/BatIcon';
import { wumpus } from '../wumpus';
import { Kreher } from './Kreher';

/** The Wumpus theme's look and bats, with a monstrous chicken to hunt and escarpments to fall from. */
export const chicken: Theme = {
  id: 'chicken',
  secretHash: 'chicken',
  iconHref: './chicken-icon.svg',
  iconPngHref: './chicken-icon.png',
  colorScheme: 'light',

  colors: wumpus.colors,
  mapWalls: wumpus.mapWalls,

  graphics: {
    Creature: () => <Kreher aria-label={chicken.text.hazardNames.creature} />,
    Swarm: BatIcon,
    creatureSenseScale: 0.82,
  },

  text: {
    name: 'Hunt the Chicken',
    tagline: ['The closer the henhouse...', 'the fresher the egg.™️'],
    journalHeading: 'Game log',
    mapLabel: 'Maze of caverns and twisting tunnels',
    hazardNames: { creature: 'The Kreher', pit: 'Escarpment', swarm: 'Bat' },

    narrate: (event, label) => {
      switch (event.type) {
        case 'entered':
          return `You crawl into cavern ${label(event.room)}.`;
        case 'sensed':
          return chicken.text.room.senses[event.sense];
        case 'swarmDisturbed':
          return 'A flock of bats roosts in the ceiling. They flutter and chirp as you pass. Best not come back.';
        case 'carriedBySwarm':
          return `The bats burst from their roost, snatch you up, and drop you in cavern ${label(event.to)}!`;
        case 'fellIntoChasm':
          return 'You tumble over an escarpment and perish.';
        case 'caughtByLurker':
          return 'You have been pecked to death by the Kreher.';
        case 'arrowFlew':
          return `Your arrow flies down the tunnel into cavern ${label(event.room)}.`;
        case 'arrowHitLurker':
          return 'A strangled squawk shakes the earth. You have slain the Kreher!';
        case 'arrowMissed':
          return 'The arrow thunks into packed earth. The cavern was empty.';
        case 'lurkerWoke':
          return 'The noise wakes the Kreher. It starts stalking toward you.';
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
        stench: 'You hear clucking and scratching nearby. The Kreher is close.',
        draft: 'A cold draft rises from below. An escarpment is nearby.',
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
      won: 'Victory! The Kreher has been slain.',
      lost: 'You have been lost to the caves.',
      revealed: 'The whole maze of caverns is now revealed.',
      again: 'Play again',
    },

    difficulty: {
      heading: 'Choose difficulty level',
      prompt: '',
      backToGame: 'Back to the hunt',
      descriptions: {
        easy: 'Winnable without forcing a guess.',
        medium: 'Twisting tunnels make for a fun adventure.',
        hard: 'A challenging maze of dead ends, crowded with bats.',
      },
      stats: (preset) => counted(preset.swarmCount, 'bat colony', 'bat colonies'),
    },

    help: {
      intro: ({ columns, rows, startingArrows }) => (
        <>
          The caves are {articleFor(columns)} {columns}×{rows} network of caverns. Some caverns open straight into their
          neighbours. Others are joined by tunnels that bend and curve to the next cavern. However long a tunnel, it takes one
          step to crawl. Somewhere in the earth roosts the <strong>Kreher</strong>. Find it and stop it. You carry{' '}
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
          <strong>Escarpments</strong> ({chasmCount}): step off one and you fall to your death.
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
          <strong>The Kreher</strong>: walk into its cavern and it pecks you to pieces.
        </>
      ),
      sensesIntro: 'Some dangers can be sensed from nearby caverns:',
      senseLegend: {
        stench: ({ stenchRange }) => `Red dot (clucking): the Kreher is within ${counted(stenchRange, 'tunnel')}`,
        draft: () => 'Green-walled cavern (cold draft): an escarpment is one tunnel away',
      },
      shooting:
        ', then choose a tunnel to shoot down. The arrow cannot be steered. It follows that tunnel into the next cavern and stops there.',
    },
  },
};
