# Deploying the Dashboard

Operator runbook for the TemboPlus Dashboard app — covers staging and production, from a fresh server to routine deploys, rollback, and recovery.

## TL;DR

```
                  GitHub Actions             Registry              Server
                  ─────────────              ────────              ──────
  PR / push to dev/main → ci.yml             —                     —
  Run rc.yml           → build image         ghcr.io (staging)     make start
  git tag vX.Y.Z       → release.yml (with approval) docker.io (prod) make start
```

Three pieces, one direction. The repo doesn't deploy. CI builds; the registry stores; the server pulls.

---

## Environments

|                 | **Staging**                                          | **Production**                                                         |
| --------------- | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| Image registry  | `ghcr.io/temboplus-frontend/dashboard`               | `docker.io/temboplus/dashboard`                                        |
| Floating tag    | `:rc` (whatever the latest RC is)                    | `:latest` (latest production release)                                  |
| Immutable tag   | `:rc-<sha>` or `:vX.Y.Z-rc.N`                        | `:vX.Y.Z`                                                              |
| Triggered by    | Manual button (`workflow_dispatch`) or `v*-rc.*` tag | Clean semver tag `vX.Y.Z`                                              |
| Approval gate   | None                                                 | Required reviewer (configured in Settings → Environments → production) |
| Server Makefile | `Makefile.staging`                                   | `Makefile.production`                                                  |
| Server compose  | `docker-compose.staging.yml`                         | `docker-compose.production.yml`                                        |
| Server env file | `.env.staging`                                       | `.env.production`                                                      |

---

## Triggering a release

### Staging (RC build)

Two equivalent paths — pick whichever fits the situation:

**Path A: Manual button (most common)**

1. Repo → **Actions** tab → **rc** workflow → **Run workflow**.
2. Leave `ref` as `main` (or pick any branch/SHA you want to deploy).
3. Click **Run workflow**.
4. Wait for the run to go green (~5 minutes for a fresh build, faster with cache hits).

Image now at `ghcr.io/temboplus-frontend/dashboard:rc` (plus `:rc-<short-sha>` for pinning).

**Path B: Pre-release tag**

```bash
git tag v0.3.0-rc.1
git push origin v0.3.0-rc.1
```

Same workflow runs; image gets the floating `:rc` *and* the tag's name (`:v0.3.0-rc.1`) for immutable pinning.

Use Path B when QA needs a fixed version to test against, or when you want a clean trail of which RC was deployed when.

### Production (clean release)

```bash
git tag v0.3.0
git push origin v0.3.0
```

Tag regex is `v[0-9]+.[0-9]+.[0-9]+` — *no* pre-release suffix. The release workflow:

1. Queues with status **Waiting for review**.
2. You go to the Actions tab → click **Review deployments** → check the `production` environment → click **Approve and deploy**.
3. Workflow runs: build → push to Docker Hub as `:latest` and `:vX.Y.Z`.

Configure the gate under repo **Settings → Environments → production**, add yourself as a required reviewer. Without this, the job blocks indefinitely on "Waiting for review."

---

## First-time server setup (from zero)

Same shape for both servers; staging shown. For production, swap `staging` → `production` and GHCR for Docker Hub.

### 1. Prerequisites

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin make
sudo usermod -aG docker $USER && exit          # log back in
docker --version && docker compose version     # sanity
```

### 2. Working directory

```bash
sudo mkdir -p /opt/dashboard
sudo chown $USER /opt/dashboard
cd /opt/dashboard
```

### 3. Registry login (skip if image is public)

**Staging — GHCR:**

Create a GitHub Personal Access Token with `read:packages` scope at <https://github.com/settings/tokens>.

```bash
echo "ghp_xxxxxxxxxxxxxxxxxxxx" | docker login ghcr.io \
  -u <your-github-username> --password-stdin
```

**Production — Docker Hub:**

```bash
docker login    # username = Docker Hub username; password = access token
```

### 4. Pull the image and extract the deploy bundle

```bash
docker pull ghcr.io/temboplus-frontend/dashboard:rc

docker run --rm \
  -v $(pwd):/out \
  --user $(id -u):$(id -g) \
  ghcr.io/temboplus-frontend/dashboard:rc \
  cp -r /deploy/. /out/
```

You should now have these files in cwd:

```
docker-compose.staging.yml
Makefile.staging
.env.staging.example
```

### 5. Fill in environment secrets

```bash
cp .env.staging.example .env.staging
vi .env.staging
```

Generate `SESSION_SECRET` if you don't have one:

```bash
openssl rand -base64 32
```

### 6. First deploy

```bash
make -f Makefile.staging start
```

This pulls the image (already cached from step 4) and brings the container up.

### 7. Verify

```bash
make -f Makefile.staging ps          # web container should be Up
make -f Makefile.staging version     # shows image tag running
make -f Makefile.staging logs        # follow; Ctrl-C when satisfied
curl http://127.0.0.1:8080           # hit the local port (or whichever WEB_HOST_PORT)
```

---

## Routine deploy

After CI publishes a new image (RC or release), deploy is one command:

```bash
ssh <server-host>
cd /opt/dashboard
make -f Makefile.staging start    # or Makefile.production
```

That does: **pull the image → restart the container**.

### Tip: shell alias

Add to `~/.bashrc` on each server:

```bash
# Staging server:
alias m='make -f Makefile.staging'
# Production server:
alias m='make -f Makefile.production'
```

Then:

```bash
m start
m logs
m version
m rollback TAG=v0.3.0-rc.1
```

---

## Operator commands

Every command works on both staging and production by swapping the Makefile name. `make -f Makefile.<env> help` always shows the current list. Quick reference:

| Command | What it does |
| --- | --- |
| `make ... start` | Pull image + bring the stack up (default operator action) |
| `make ... pull` | Pull the latest image, don't restart |
| `make ... restart` | Recreate the container with the currently cached image |
| `make ... stop` | Stop the container (preserved, can be `start`ed again) |
| `make ... logs` | Tail last 100 log lines and follow |
| `make ... ps` | Show container status (alias: `status`) |
| `make ... version` | Show which image tag is running |
| `make ... config` | Print env-resolved compose config (debug aid) |
| `make ... sh-web` | Open a shell inside the running web container |
| `make ... rollback TAG=v0.3.0` | Pull + restart with a specific image tag |
| `make ... extract` | Re-extract `/deploy/` from the current local image into cwd |
| `make ... help` | List all targets with descriptions |

There's no `backup` / `restore` here — the Dashboard has no persistent server-side state (no SQLite, no volume). Session state is in iron-session cookies on the client, so containers can be recreated freely.

---

## Rollback

Two flavors:

### Quick rollback (in-memory, this shell only)

```bash
make -f Makefile.staging rollback TAG=v0.3.0-rc.1
```

Pulls the specified tag and restarts. The `TAG=` is in the current shell only — the next plain `make start` reverts to the floating `:rc` / `:latest`.

### Sticky rollback (survives reboots)

After rolling back, edit the env file to pin the tag:

```bash
echo "TAG=v0.3.0-rc.1" >> .env.staging
```

Now future `make start` invocations use `:v0.3.0-rc.1` until you remove the line. The `${TAG:-rc}` (or `${TAG:-latest}`) default in the compose file makes this transparent.

---

## Refreshing the deploy bundle

The deploy bundle (`docker-compose.*.yml`, `Makefile.*`, `.env.*.example`) is embedded *inside* the image at `/deploy/`. When CI rebuilds with a change to any of these files, your server has the new files inside the cached image but not yet extracted to the working directory.

Refresh:

```bash
make -f Makefile.staging extract
```

Or refresh both image and bundle in one chain:

```bash
make -f Makefile.staging pull extract
```

Your filled-in `.env.staging` is not touched — only `.env.staging.example`.

---

## Secrets and tokens

### GitHub repo secrets

Configured under repo **Settings → Secrets and variables → Actions**.

| Secret | Used by | Purpose |
|---|---|---|
| `DOCKERHUB_USERNAME` | `release.yml` | Docker Hub login for prod push |
| `DOCKERHUB_TOKEN` | `release.yml` | Docker Hub PAT, "Read & Write" scope |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN_STAGING` | `rc.yml` | PostHog project token baked into the staging client bundle |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN_PROD` | `release.yml` | PostHog project token baked into the production client bundle |

`GITHUB_TOKEN` (used by GHCR push) is auto-provided to every workflow — no manual setup.

### GitHub environment gate

**Settings → Environments → New environment → `production`** → enable **Required reviewers** → add yourself. Without this, `release.yml` blocks indefinitely.

### Server-side secrets

Each server stores its **filled-in** `.env.staging` or `.env.production` locally. These are NOT in git and NOT in the image. The required value is:

- `SESSION_SECRET` — 32+ bytes of entropy, `openssl rand -base64 32`. Rotating this invalidates all client sessions; users will need to log in again.

Optional runtime telemetry value:

- `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` — must match the environment-specific GitHub build secret. Empty disables the ingest proxy, server exception capture, and server logs.

Back this up to a password manager (1Password, Bitwarden, etc.) *outside* the server.

---

## Troubleshooting

### "Permission denied" pulling from GHCR

The GHCR package is private and the host's docker isn't logged in.

```bash
echo "ghp_xxx..." | docker login ghcr.io -u <gh-username> --password-stdin
```

Or make the package public (Settings → Packages → dashboard → Change visibility → Public).

### "Permission denied" pulling from Docker Hub

```bash
docker login    # re-auth with username + access token
```

### `release.yml` says "Waiting for review" forever

You didn't approve the deployment. Go to Actions → click the queued run → click "Review deployments" → check `production` → Approve.

If the run was queued before you set up the environment, cancel it and re-run after creating the `production` environment with required reviewers.

### `bun test` says "No tests found"

Expected on this app — no unit tests yet. The test step uses `--pass-with-no-tests` and exits 0. You'll see the "No tests found!" line in CI logs but the step succeeds.

### Container immediately exits after `make start`

```bash
make -f Makefile.staging logs    # see what crashed
make -f Makefile.staging config  # verify env vars resolved correctly
```

Most common cause: `SESSION_SECRET` is missing or empty in `.env.staging`. Compose will fail with a clear `${VAR:?...}` error in that case.

### "No such image" when running `make extract`

You haven't pulled yet. Run `make pull` first, or just let `docker run` auto-pull (it will on first invocation).

---

## File / responsibility reference

| File / location | Read by | Purpose |
|---|---|---|
| `Dockerfile.production` | GitHub Actions (build) | Defines the image. Multi-stage; final stage is `runner` |
| `docker-compose.production.yml` | production server | How to run the prod image |
| `docker-compose.staging.yml` | staging server | How to run the staging image |
| `Makefile.production` | production server | Operator shortcuts for prod |
| `Makefile.staging` | staging server | Operator shortcuts for staging |
| `.env.*.example` | server bootstrap | Template for the filled-in `.env.*` on each server |
| `.env.*` (NOT in git) | servers (compose) | Filled-in secrets per server |
| `.github/workflows/ci.yml` | GitHub Actions | Lint/typecheck/test/build on every PR |
| `.github/workflows/rc.yml` | GitHub Actions | RC build → GHCR (manual or `v*-rc.*` tag) |
| `.github/workflows/release.yml` | GitHub Actions | Prod build → Docker Hub (clean semver tag + approval) |

The server **never** reads `Dockerfile.production` — it just pulls the pre-built image. The image **embeds** the env-specific deploy bundle under `/deploy/`, which is what `make extract` retrieves.

---

## Quick reference: from zero to deployed

For a brand-new staging server, the complete path:

```bash
# Once per host
sudo apt install -y docker.io docker-compose-plugin make
sudo usermod -aG docker $USER && exit                       # re-login

# As your deploy user
mkdir -p /opt/dashboard && cd /opt/dashboard
echo "ghp_xxx..." | docker login ghcr.io -u <gh-username> --password-stdin
docker pull ghcr.io/temboplus-frontend/dashboard:rc
docker run --rm -v $(pwd):/out --user $(id -u):$(id -g) \
  ghcr.io/temboplus-frontend/dashboard:rc cp -r /deploy/. /out/
cp .env.staging.example .env.staging && vi .env.staging
make -f Makefile.staging start

# Every subsequent deploy
make -f Makefile.staging start
```

For production, same shape with `temboplus/dashboard:latest`, `docker login` (no `ghcr.io`), and the `production` filenames.
