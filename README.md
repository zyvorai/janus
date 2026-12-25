<div align="center">

# Janus

[![Rust](https://github.com/zyvorai/janus/actions/workflows/rust.yml/badge.svg)](https://github.com/zyvorai/janus/actions/workflows/rust.yml)
[![Python](https://github.com/zyvorai/janus/actions/workflows/python.yml/badge.svg)](https://github.com/zyvorai/janus/actions/workflows/python.yml)
[![Benchmark Gates](https://github.com/zyvorai/janus/actions/workflows/benchmark.yml/badge.svg)](https://github.com/zyvorai/janus/actions/workflows/benchmark.yml)
[![Publish container images](https://github.com/zyvorai/janus/actions/workflows/docker-publish.yml/badge.svg)](https://github.com/zyvorai/janus/actions/workflows/docker-publish.yml)
[![License: Zyvor Production](https://img.shields.io/badge/license-Zyvor%20Production%202.0-blue.svg)](LICENSE)
[![Rust core](https://img.shields.io/badge/Rust-core%20%C2%B7%20CLI%20%C2%B7%20API-dea584?logo=rust&logoColor=white)](Cargo.toml)

[![Book a demo](https://img.shields.io/badge/Book_a_demo-0071e3?style=for-the-badge)](https://zyvor.dev/schedule?utm_source=github&utm_medium=janus&utm_campaign=readme_hero)
[![30-day PoC](https://img.shields.io/badge/30--day_PoC-000000?style=for-the-badge)](https://zyvor.dev/poc?utm_source=github&utm_medium=janus&utm_campaign=readme_hero)
[![Quickstart](https://img.shields.io/badge/Quickstart_one_YAML_file-30d158?style=for-the-badge)](#quickstart)

![Janus — GPU scheduling R&D with zero GPUs](docs/social/janus-hero-dark.jpg)

### GPU scheduling R&D. Zero GPUs required.

**A discrete-event simulator for Kubernetes-native GPU scheduling.** Zyvor Janus models clusters, MIG, topology, tenants, quotas, gang scheduling, and AI workloads — so you can develop schedulers, run RL research, and evaluate performance without physical GPUs. It is the digital twin of [Zynera](https://zyvor.dev/zynera), Zyvor's production GPU/Kubernetes control plane.

**0 GPUs required** · **14 hardware profiles** · **6 scheduler policies** · **Gymnasium + PPO** · **Zyvor Production Licence**

📖 **[Docs](docs/)** · [zyvor.dev/zynera](https://zyvor.dev/zynera) · [Blog](https://zyvor.dev/blog)

</div>

---

## What's new

| Change | What it does |
|---|---|
| **GPU kinds** | Hardware profiles for NVIDIA (H100 through B200, L4, A10G, RTX 4090), AMD MI300X/MI250, Intel Gaudi 3 and Apple M-series, plus a cluster (`configs/clusters/gpu_kinds.yaml`) that places one job on each kind |
| **Shadow race** | Pick a "Shadow vs" scheduler on Launch simulation and watch a live head-to-head race, then a full metrics comparison with a computed winner |
| **Twin library** | A `/twins` page in the web dashboard to browse calibrated GPU/model twins (`GET /api/twins`) |
| **AIPerf overlay** | Sim-vs-measured AIPerf overlay on the benchmark page |
| **EASY backfill + leaderboard** | New `easy` scheduler (reservation-protected backfill) and `zyvor-janus leaderboard` to rank every policy on one config |
| **Fairness and chargeback** | Themis-style finish-time-fairness rho and per-tenant GPU-hour/cost chargeback in every run report |
| **Rename** | ZyForgeSim/ForgeSim is now **Zyvor Janus**: crates `zyvor-janus-*`, CLI `zyvor-janus`, Python `zyvor_janus`, env vars `ZYVOR_JANUS_*` |

Also new: scheduler-quality metrics (waits, slowdown, Jain fairness, fragmentation), seeded failure injection, a Helios trace importer (`import-trace`) and `compare` with confidence intervals. See [docs/scheduler_quality.md](docs/scheduler_quality.md), [docs/failure_injection.md](docs/failure_injection.md), [docs/trace_import.md](docs/trace_import.md) and [docs/RESEARCH.md](docs/RESEARCH.md).

Full history: [CHANGELOG.md](CHANGELOG.md).

## Why Janus

| When this happens… | Janus gives you… |
|---|---|
| Testing a scheduler change means booking scarce GPUs | Full discrete-event simulation of cluster placement, MIG slicing, NVLink/PCIe topology penalties and gang scheduling, with no GPUs |
| You can't tell how a policy would have done on production load | Import real `FabricAIJob` / `FabricGpuNode` / `FabricQuota` CRDs and replay production scheduler traces for oracle-vs-live diffing |
| Comparing policies means rewriting harnesses | `fifo`, `priority`, `preemptive`, `bestfit` and Zynera's own policy, swappable with one CLI flag, plus `easy` (reservation-protected backfill), `sjf`, `fairshare`, a `leaderboard` command, `generate-workload` and `load-sweep` ([docs/workload_and_load.md](docs/workload_and_load.md)) |
| RL scheduling research has no realistic environment | A Gymnasium environment and a PPO baseline |
| Results live in log files nobody reads | Rich terminal dashboard, Next.js web UI (runs, benchmark, what-if), and an OpenAI-compatible inference shim for calibrated LLM serving metrics |
| A mixed fleet is hard to reason about | Shipped profiles for NVIDIA, AMD, Intel Gaudi and Apple M-series |

![Capabilities at a glance: Model, Schedule, Research, Observe](docs/ux/readme-capabilities.jpg)

---

## How it fits together

![One YAML file; a whole GPU cluster in time](docs/ux/readme-how-it-works.jpg)

<a id="architecture"></a>

- **Rust core** — event engine, cluster model, schedulers, metrics, Zynera bundle loader, inference timing model
- **Python API** — PyO3 bindings, Zynera CRD adapters, Gymnasium env, visualization, FastAPI server, AIPerf adapters
- **Web UI** — Next.js dashboard (runs, benchmark, what-if) + Rich CLI live dashboard

Design detail: [docs/architecture.md](docs/architecture.md).

---

<a id="quick-start"></a>

## Quickstart

**Prerequisites:** a [30-day trial or paid Order](#license), Linux or macOS, `git`, a C linker (`build-essential` on Ubuntu or Debian) and Rust from [rustup](https://rustup.rs); [`rust-toolchain.toml`](rust-toolchain.toml) selects the stable channel. Python is only needed for the bindings, RL and the web dashboard.

```bash
git clone https://github.com/zyvorai/janus.git
cd janus
cargo run -p zyvor-janus-cli -- run --config configs/clusters/small_h100.yaml
```

A full cluster simulation with no GPU, no Kubernetes, and one YAML file. It worked when the output ends with a `Zyvor Janus results` block showing `jobs completed:    8/8`; the full metrics are in `outputs/metrics.json`.

<details>
<summary><b>▸ Zynera export bundle</b> — test Zynera without GPUs</summary>

```bash
mkdir -p zynera-export/{jobs,cluster,quotas}
kubectl get fabricaijobs -A -o yaml > zynera-export/jobs/all.yaml
kubectl get fabricgpunodes -o yaml > zynera-export/cluster/nodes.yaml
kubectl get fabricquotas -A -o yaml > zynera-export/quotas/all.yaml

cargo run -p zyvor-janus-cli -- run \
  --zynera-bundle zynera-export \
  --profiles-dir configs/profiles

# Or use the included fixture:
cargo run -p zyvor-janus-cli -- run \
  --zynera-bundle tests/fixtures/zynera \
  --profiles-dir configs/profiles
```

</details>

<details>
<summary><b>▸ Scheduler policies</b> — fifo · priority · preemptive · bestfit · zynera · easy · sjf · fairshare</summary>

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/priority_scheduler.yaml
cargo run -p zyvor-janus-cli -- run --config configs/clusters/preemption_preemptive.yaml
cargo run -p zyvor-janus-cli -- run \
  --zynera-bundle tests/fixtures/zynera \
  --scheduler zynera
```

</details>

<details>
<summary><b>▸ Trace replay</b> — compare vs production Zynera</summary>

```bash
cargo run -p zyvor-janus-cli -- replay \
  --trace tests/fixtures/traces/fifo_match.jsonl \
  --config configs/clusters/single_gpu.yaml
```

Writes `outputs/trace_diff.json` with oracle vs FIFO placement diffs.

</details>

<details>
<summary><b>▸ MIG simulation</b> — fractional GPU slices</summary>

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/mig_single.yaml
```

</details>

<details>
<summary><b>▸ Dual-node preemption</b> — placement migrate (not live CUDA)</summary>

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/dual_node_preempt.yaml
```

This is a **digital-twin placement migrate**. Zynera's production live migrate is KubeVirt VMs — see Zynera docs for Path A / Path B.

</details>

## Installation

There are no GitHub releases or prebuilt CLI binaries. Build from source to get what is on `main`.

### Container images (GHCR)

The published images are `linux/amd64` only. The newest tag, `0.2.4` (also `latest`), was built before the current `main`, so it does not include later changes such as the `easy`, `sjf` and `fairshare` schedulers.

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

Open http://localhost:3000 (default login `Admin` / `Admin@321` — override via `ZYVOR_JANUS_DASHBOARD_USER` / `ZYVOR_JANUS_DASHBOARD_PASSWORD`). Pin a version with its tag, for example `:0.2.4`.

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

Uninstall with `kubectl delete -k .` from the same directory; this deletes the namespace, including the stored run outputs. For a local kind or minikube cluster, see [`deploy/kubernetes/README.md`](deploy/kubernetes/README.md).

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

Sign in at http://localhost:3000 as `Admin` / `Admin@321`; see [docs/ui_dashboard.md](docs/ui_dashboard.md) to change that. Press Ctrl+C to stop.

**Uninstall:** the build output, virtual environment, web dependencies and run results stay inside the clone, so deleting the directory removes them. The Rust toolchain and the usual cargo, npm and pip caches in your home directory remain.

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for `viz`, `rl`, and `dashboard` extras.

## Project layout

```text
crates/              Rust workspace (core, topology, scheduler, simulator, CLI, API, PyO3)
python/              Python package, Gymnasium env, dashboard, baselines
web/                 Next.js UI
configs/             Cluster YAMLs + calibrated profiles
tests/fixtures/      Zynera, traces, AIPerf, benchmark goldens
docs/                Architecture, milestones, UI, benchmark platform, deploy
```

## Zynera input

See [docs/zynera_input.md](docs/zynera_input.md) for CRD mapping rules, export workflow, and adapter levels.

---

<a id="milestones"></a>

## Maturity

See [docs/milestones.md](docs/milestones.md). **M1–M8 complete**, including topology runtime inflation, gang timeout, RL (M7), and visualization (M8).

**Benchmark platform (MVP shipped):** [docs/benchmark_platform.md](docs/benchmark_platform.md) — inference model, serving traces, score vector, `/benchmark` + `/what-if` UI, OpenAI shim, AIPerf adapter, twin store API, CI golden script.

Schedulers: `fifo`, `priority`, `preemptive`, `zynera` (alias for preemptive), `bestfit`, `easy`, `sjf`, `fairshare`.

Janus is a simulator: the OpenAI-compatible shim returns analytical timing, and dual-node preemption is a placement migrate, not live CUDA migration.

Other limits today:

- The dashboard started from source (`./scripts/run_web_dashboard.sh`) talks to the older Python API. It ignores "Shadow vs", and does not serve load sweeps, workload generation or WebSocket tickets. These are in the Rust API that the container images run.
- The web API keeps run history in memory, so restarting it clears the run list.
- [`deploy/kubernetes/job.example.yaml`](deploy/kubernetes/job.example.yaml) does not work with the current API image: it calls Python, which that image does not contain. Run batch simulations with the CLI or through the API.

---

<a id="enterprise--support"></a>

## Part of the Zyvor stack

Zyvor Janus is the free digital-twin simulator for [Zynera](https://zyvor.dev/zynera). Janus validates scheduling policy offline; Zynera runs it against real GPUs.

| | Zyvor Janus (this repo) | Zynera ([zyvor.dev/zynera](https://zyvor.dev/zynera)) |
|---|---|---|
| **What it is** | Discrete-event simulator / digital twin | Production GPU/Kubernetes control plane |
| **GPUs required** | None — fully simulated | Real GPU fleet |
| **Use case** | Scheduler R&D, RL research, capacity planning, CI gates | Live cluster scheduling, MIG/topology placement, gang scheduling |
| **Input** | Zynera CRD export bundles, YAML configs, trace replay | Live cluster via Fabric CRDs |
| **Support** | [GitHub Issues](https://github.com/zyvorai/janus/issues) | SLA / onboarding — [zyvor.dev/contact](https://zyvor.dev/contact) |

| Product | Role next to Janus |
|---|---|
| **Janus** | GPU scheduling digital twin: simulate, replay, benchmark |
| **[Zynera](https://zyvor.dev/zynera)** | The production control plane whose CRDs and traces Janus imports |
| **[Kairo](https://github.com/zyvorai/kairo)** | Pairs with Janus on Kubernetes: previews the blast radius and capacity impact of manifest changes before deploy |

Social assets: [docs/social/](docs/social/).

→ [zyvor.dev](https://zyvor.dev)

---

## Support

A 30-day trial is available on request from sales@zyvor.dev (a paid evaluation Order at no charge); production and any other use needs a paid Order under the Zyvor Production Licence v2.0. If it helps you, you can donate any amount you like: <https://rzp.io/rzp/utwdYh3>. A donation is voluntary and supports development and maintenance. It is not a purchase: it buys no support, SLA, features, priority or license, and it is not tax-deductible (Zyvor AI Labs Private Limited is a company, not a charity). Support contracts are separate: [sales@zyvor.dev](mailto:sales@zyvor.dev).

## License

**Free, with no order** ([Janus Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Janus is source-available under the **[Zyvor Production Licence v2.0](LICENSE)** (SPDX `LicenseRef-Zyvor-Production-2.0`, also in [LICENSES/](LICENSES/LicenseRef-Zyvor-Production-2.0.txt); see [NOTICE](NOTICE)).

- A 30-day trial is available on request from sales@zyvor.dev (a paid evaluation Order at no charge); production and any other use needs a paid Order under the Zyvor Production Licence v2.0. Buy / get a quote: [zyvor.dev/buy](https://zyvor.dev/buy) · [sales@zyvor.dev](mailto:sales@zyvor.dev).
- **Price:** INR 99,999 per team per year incl. 18% GST in India; US$1,009 per team per year excl. tax elsewhere. Buy: [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Production support, SLAs, and Zyvor Enterprise products are licensed separately. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=janus&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev).

Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).

---

<div align="center">

### Test your next GPU scheduler before you buy the GPUs

[![Book a demo](https://img.shields.io/badge/Book_a_demo-0071e3?style=for-the-badge)](https://zyvor.dev/schedule?utm_source=github&utm_medium=janus&utm_campaign=readme_footer)
[![30-day PoC](https://img.shields.io/badge/Start_a_30--day_PoC-000000?style=for-the-badge)](https://zyvor.dev/poc?utm_source=github&utm_medium=janus&utm_campaign=readme_footer)
[![Pricing](https://img.shields.io/badge/Pricing-1d1d1f?style=for-the-badge)](https://zyvor.dev/pricing?utm_source=github&utm_medium=janus&utm_campaign=readme_footer)
[![Contact sales](https://img.shields.io/badge/Contact_sales-30d158?style=for-the-badge)](mailto:sales@zyvor.dev?subject=Janus)
[![Star on GitHub](https://img.shields.io/github/stars/zyvorai/janus?style=for-the-badge&logo=github&label=Star&color=2997ff)](https://github.com/zyvorai/janus)

</div>
