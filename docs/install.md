# Installing Janus

Container images, Kubernetes and building from source.

[Back to the README](../README.md)

The GitHub release has no prebuilt CLI binaries. Build from source to get what is on `main`.

### Container images (GHCR)

The published images are `linux/amd64` only. `latest` is built from the newest release tag, not from `main`, so it does not include changes made after that release. The registry also lists `0.2.1` to `0.2.4` tags that were built earlier; do not use them.

```bash
docker pull ghcr.io/zyvorai/zyvor-janus-api:latest
docker pull ghcr.io/zyvorai/zyvor-janus-web:latest

docker network create zyvor-janus 2>/dev/null || true
docker run -d --name zyvor-janus-api --network zyvor-janus -p 8080:8080 \
  ghcr.io/zyvorai/zyvor-janus-api:latest
docker run -d --name zyvor-janus-web --network zyvor-janus -p 3000:3000 \
  -e ZYVOR_JANUS_API_URL=http://zyvor-janus-api:8080 \
  ghcr.io/zyvorai/zyvor-janus-web:latest
```

Open http://localhost:3000 (default login `Admin` / `Admin@321` — override via `ZYVOR_JANUS_DASHBOARD_USER` / `ZYVOR_JANUS_DASHBOARD_PASSWORD`). Pin a version with its tag, for example `:0.2.0`.

Remove them with:

```bash
docker rm -f zyvor-janus-web zyvor-janus-api
docker network rm zyvor-janus
```

### Kubernetes

The manifests use images that you build from this repository, so you need Docker, `python3` and `kubectl`. For a remote cluster, push the images to a registry it can pull from:

```bash
REGISTRY=registry.example.com/your-org TAG=0.1.0 PUSH=1 ./deploy/build-images.sh

cd deploy/kubernetes
cp secret.example.yaml secret.yaml   # edit credentials
kubectl apply -f namespace.yaml
kubectl apply -f secret.yaml
kubectl apply -k .
kubectl -n zyvor-janus rollout status deploy/zyvor-janus-web

kubectl -n zyvor-janus port-forward svc/zyvor-janus-web 3000:3000   # then open http://localhost:3000
```

Uninstall with `kubectl delete -k .` from the same directory; this deletes the namespace, including the stored run outputs. For a local kind or minikube cluster, see [`deploy/kubernetes/README.md`](../deploy/kubernetes/README.md).

### From source

```bash
cargo build --release -p zyvor-janus-cli
./target/release/zyvor-janus --help

# Optional: Python bindings + web API (needs Python 3.10 or newer and curl)
./scripts/setup_dev.sh
source .venv/bin/activate
pip install -e '.[server]'
```

**Web dashboard from source** also needs Node.js 20.9 or newer with npm (CI-built images use Node 24; the `nodejs` package in Ubuntu 24.04 is too old):

```bash
./scripts/run_web_dashboard.sh   # installs web dependencies if needed; UI on :3000, API on :8080
```

Sign in at http://localhost:3000 as `Admin` / `Admin@321`; see [docs/ui_dashboard.md](ui_dashboard.md) to change that. Press Ctrl+C to stop.

**Uninstall:** the build output, virtual environment, web dependencies and run results stay inside the clone, so deleting the directory removes them. The Rust toolchain and the usual cargo, npm and pip caches in your home directory remain.

See [`CONTRIBUTING.md`](../CONTRIBUTING.md) for `viz`, `rl`, and `dashboard` extras.
