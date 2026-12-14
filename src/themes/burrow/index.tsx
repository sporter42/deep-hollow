import type { Theme } from '../types';
import { articleFor, counted, listed } from '../words';
import { GnawerIcon } from './GnawerIcon';
import { Sinkhole, SinkholeDefs } from './Sinkhole';
import { SwallowIcon } from './SwallowIcon';

/** A bright, retro theme: white tunnels outlined in blue, and the pixel-art Gnawer. */
export const burrow: Theme = {
  id: 'burrow',
  secretHash: 'burrow',
  iconHref: './burrow-icon.svg',
  colorScheme: 'light',

  colors: {
    bg: '#ffffff',
    bgGlow: '#ffffff',
    panel: '#f3f5fb',
    border: '#c6cfe4',
    text: '#18213d',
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
    creature: '#e8650f',
    creatureSense: '#f08a24',
    pitSense: '#d8b679',
    swarm: '#6b45b8',
    rock: '#ffffff',
    floor: '#ffffff',
    floorDim: '#ffffff',
    unexplored: '#6d89de',
  },

  mapWalls: { color: '#2449c4', revealedColor: '#9db1ea', pitSenseColor: '#2e9e3f' },

  graphics: {
    Creature: GnawerIcon,
    Swarm: SwallowIcon,
    PitDefs: SinkholeDefs,
    Pit: Sinkhole,
  },

  text: {
    name: 'Burrow',
    tagline: ['Hunt the Gnawer', 'by sound, soil and nerve.'],
    journalHeading: 'Field notes',
    mapLabel: 'Map of the explored burrow',
    hazardNames: { creature: 'The Gnawer', pit: 'Sinkhole', swarm: 'Swallow flock' },

    narrate: (event, label) => {
      switch (event.type) {
        case 'entered':
          return `You crawl into den ${label(event.room)}.`;
        case 'sensed':
          return burrow.text.room.senses[event.sense];
        case 'swarmDisturbed':
          return 'A flock of cave swallows roosts in the ceiling. They flutter and chirp as you pass. Best not come back.';
        case 'carriedBySwarm':
          return `The swallows burst from their roost, snatch you up, and drop you in den ${label(event.to)}!`;
        case 'fellIntoChasm':
          return 'The soil collapses under you. You drop into a sinkhole and are buried.';
        case 'caughtByLurker':
          return 'The Gnawer bursts out of the earth and gobbles you up. Your hunt is over.';
        case 'arrowFlew':
          return `Your spear flies down the tunnel into den ${label(event.room)}.`;
        case 'arrowHitLurker':
          return 'A muffled squeal shakes the soil. You have speared the Gnawer!';
        case 'arrowMissed':
          return 'The spear thunks into packed earth. The den was empty.';
        case 'lurkerWoke':
          return 'The noise wakes the Gnawer. It starts digging toward you.';
      }
    },

    room: {
      heading: (label) => `Den ${label}`,
      exits: (exits) => {
        switch (exits.length) {
          case 0:
            return 'There is no way out of this den.';
          case 1:
            return `A dead end. The only tunnel leads ${exits[0]}.`;
          case 4:
            return 'Tunnels lead off in every direction.';
          default:
            return `Tunnels lead ${listed(exits)}.`;
        }
      },
      senses: {
        stench: 'You hear gnawing and scratching through the soil. The Gnawer is close.',
        draft: 'Loose soil trickles from the ceiling. The ground nearby is hollow.',
      },
      swarmStirred: "Swallows shuffle on their roost. Don't come back here.",
      calm: 'All is quiet. Nothing digs nearby.',
      over: 'The hunt is over.',
    },

    weapon: {
      ready: 'Ready your spear',
      readyPhrase: 'ready your spear',
      lower: 'Lower your spear',
      aimHint: 'Choose a tunnel to throw down. The spear flies into the next den and stops there. You have only one.',
    },

    gameOver: {
      won: 'Victory! The Gnawer is done for.',
      lost: 'You have been lost to the Burrow.',
      revealed: 'The whole burrow is now revealed.',
      again: 'Dig in again',
    },

    difficulty: {
      heading: 'Choose your burrow',
      prompt: 'How deep should you dig?',
      backToGame: 'Back to the hunt',
      descriptions: {
        easy: 'A roomy warren of looping tunnels, so there is usually a way around danger.',
        medium: 'Twisting tunnels with a few shortcuts.',
        hard: 'A cramped maze of dead ends, crowded with swallows.',
      },
      stats: (preset) => `${preset.passagesPerRoom} tunnels per den · ${counted(preset.swarmCount, 'swallow flock')}`,
    },

    help: {
      intro: ({ columns, rows, startingArrows }) => (
        <>
          The Burrow is {articleFor(columns)} {columns}×{rows} network of dens. Some dens open straight into their
          neighbours. Others are joined by tunnels that bend and curve to the next den. However long a tunnel, it takes one
          step to crawl. Somewhere in the earth sleeps the <strong>Gnawer</strong>. Find it and stop it. You carry{' '}
          {startingArrows === 1 ? 'a single spear' : `${startingArrows} spears`}.
        </>
      ),
      movement: (
        <>
          You can only leave a den through one of its openings. The burrow <strong>wraps around</strong>: a tunnel off one
          edge comes out on the opposite edge. The map shows only the dens you have visited and the tunnels you have
          crawled.
        </>
      ),
      pit: ({ chasmCount }) => (
        <>
          <strong>Sinkholes</strong> ({chasmCount}): step into one and the earth swallows you.
        </>
      ),
      swarm: ({ swarmCount }, icon) => (
        <>
          <strong>Swallow flocks</strong> ({swarmCount}): they give no warning. The first time you enter their den they
          only stir, and the map marks it {icon}. Enter it again and they carry you off to a random den, then roost
          somewhere new.
        </>
      ),
      creature: (
        <>
          <strong>The Gnawer</strong>: walk into its den and it gobbles you up.
        </>
      ),
      sensesIntro: 'Some dangers can be sensed from nearby dens:',
      senseLegend: {
        stench: ({ stenchRange }) => `Orange dot (gnawing): the Gnawer is within ${counted(stenchRange, 'tunnel')}`,
        draft: () => 'Sandy den (trickling soil): a sinkhole is one tunnel away',
      },
      shooting:
        ', then choose a tunnel to throw down. The spear cannot be steered. It follows that tunnel into the next den and stops there.',
    },
  },
};
