# Containers and CI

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
