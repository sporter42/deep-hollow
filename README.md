# Deep Hollow

A cave-hunting deduction game in React + TypeScript, inspired by the classic 1970s text hunting games. It runs entirely in the browser, with no server.

Each game starts by asking for a difficulty (easy, medium or hard), which sets how many passages the cave has per chamber and how many moth swarms lurk in it. It then builds a new 10×8 cave of chambers. Neighbouring chambers can open straight into each other, or be joined by passages that bend through the cells between them to a chamber diagonally across. Now and then a passage winds on through several cells before reaching a chamber. A cell can hold two passages that turn opposite ways. Only passages you have walked appear on your map. The cave wraps around: top joins bottom and left joins right. Move with the arrow keys or the on-screen compass. Use the warnings you sense from nearby chambers to find the Lurker and avoid the chasms and moth swarms. You have a single arrow. It cannot be steered: it follows the passage you shoot down into the next chamber and stops there. A miss wakes the Lurker, which hunts you down. Open **How to play** in the header for the full rules.

Keys: the arrow keys move, or shoot once the bow is raised. `F` readies or lowers the bow, `Esc` lowers it, `H` opens How to play, `N` starts a new game at any time, and `M` mutes or unmutes the sound.

```bash
pnpm install
pnpm dev        # play at http://localhost:5173
pnpm test       # engine unit tests
pnpm build      # typecheck + production build
```

## Structure

- `src/game/`: the framework-free game engine. Pure functions over immutable state. Randomness is injected (`Rng`), so tests are deterministic.
  - `config.ts`: game settings and the easy/medium/hard difficulty presets. Each game stores its own settings.
  - `grid.ts`: geometry of the wrapping grid (coordinates, compass directions, adjacency).
  - `cave.ts`: lays out chambers and passage cells, joins them with doors and bends (a spanning tree plus extra loops), and answers passage queries.
  - `testCave.ts`: a small hand-built cave used by the tests.
  - `setup.ts`: creates a new game and places the hazards.
  - `rules.ts`: movement, arrows, and hazard resolution. Each action emits typed `GameEvent`s.
  - `senses.ts`: works out what the player perceives from neighbouring rooms.
  - `narrator.ts`: turns events into player-facing text, kept apart from the rules.
- `src/audio/`: sound effects, synthesized with the Web Audio API (no audio files), and `soundCues`, which turns an action's events into the sounds to play.
- `src/hooks/`: `useGame` (game state and actions), `useKeyboardControls` (global shortcuts) and `useModalDialog` (keeps a native `<dialog>` in step with React state).
- `src/components/`: presentational components. They hold no game logic.

## Containers and CI

The game is served as a static site from an nginx container (see `Dockerfile` and `nginx.conf`):

```bash
docker build -t deep-hollow .
docker run --rm -p 8080:80 deep-hollow
```

GitHub Actions:

- **CI** (`.github/workflows/ci.yml`) runs on every pull request: typecheck, tests, build, and a container build.
- **Container** (`.github/workflows/container.yml`) runs on every push to `main`, including merged pull requests. It runs the same checks, then builds the image for arm64 and pushes it to Amazon ECR, tagged with the commit SHA and `main`.
- **Release** (`.github/workflows/release.yml`) runs when a version tag such as `v1.4.0` is pushed. It does not build anything: it finds the image the Container workflow already pushed for the tagged commit (waiting up to 20 minutes if that build is still running) and adds the version tag to it, so the release is exactly the image that was tested. Then it creates the GitHub release with generated notes, unless one already exists for that tag. The commit must be on `main`. Release tags are immutable in ECR, and the lifecycle policy never expires them. To release:

  ```bash
  git tag v1.4.0 && git push origin v1.4.0
  ```

The AWS side is the CloudFormation stack `deep-hollow-ci` in `us-east-1`, defined in `infra/aws.yml`. It creates the ECR repository `deep-hollow/web` and the IAM role `deep-hollow-github-ci`. Only workflows running on this repository's `main` branch or on a `v*` tag can assume that role, through the account's GitHub OIDC provider, and it can only push to that one repository, so no AWS keys are stored in GitHub. The workflow reads the role, region and repository from the GitHub repository variables `AWS_ROLE_ARN`, `AWS_REGION` and `ECR_REPOSITORY`.
