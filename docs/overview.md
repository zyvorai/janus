# Janus overview

Why the simulator exists, recent changes, components, repository layout and how it relates to Zynera.

[Back to the README](../README.md)

## Why Janus

| When this happens… | Janus gives you… |
|---|---|
| Testing a scheduler change means booking scarce GPUs | Full discrete-event simulation of cluster placement, MIG slicing, NVLink/PCIe topology penalties and gang scheduling, with no GPUs |
| You can't tell how a policy would have done on production load | Import real `FabricAIJob` / `FabricGpuNode` / `FabricQuota` CRDs and replay production scheduler traces for oracle-vs-live diffing |
| Comparing policies means rewriting harnesses | `fifo`, `priority`, `preemptive`, `bestfit` and Zynera's own policy, swappable with one CLI flag, plus `easy` (reservation-protected backfill), `sjf`, `fairshare`, a `leaderboard` command, `generate-workload` and `load-sweep` ([docs/workload_and_load.md](workload_and_load.md)) |
| RL scheduling research has no realistic environment | A Gymnasium environment and a PPO baseline |
| Results live in log files nobody reads | Rich terminal dashboard, Next.js web UI (runs, benchmark, what-if), and an OpenAI-compatible inference shim for calibrated LLM serving metrics |
| A mixed fleet is hard to reason about | Shipped profiles for NVIDIA, AMD, Intel Gaudi and Apple M-series |

![Capabilities at a glance: Model, Schedule, Research, Observe](ux/readme-capabilities.jpg)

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

Also new: scheduler-quality metrics (waits, slowdown, Jain fairness, fragmentation), seeded failure injection, a Helios trace importer (`import-trace`) and `compare` with confidence intervals. See [docs/scheduler_quality.md](scheduler_quality.md), [docs/failure_injection.md](failure_injection.md), [docs/trace_import.md](trace_import.md) and [docs/RESEARCH.md](RESEARCH.md).

Full history: [CHANGELOG.md](../CHANGELOG.md).

## Components

- **Rust core** — event engine, cluster model, schedulers, metrics, Zynera bundle loader, inference timing model
- **Python API** — PyO3 bindings, Zynera CRD adapters, Gymnasium env, visualization, FastAPI server, AIPerf adapters
- **Web UI** — Next.js dashboard (runs, benchmark, what-if) + Rich CLI live dashboard

## Project layout

```text
crates/              Rust workspace (core, topology, scheduler, simulator, CLI, API, PyO3)
python/              Python package, Gymnasium env, dashboard, baselines
web/                 Next.js UI
configs/             Cluster YAMLs + calibrated profiles
tests/fixtures/      Zynera, traces, AIPerf, benchmark goldens
docs/                Architecture, milestones, UI, benchmark platform, deploy
```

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

Social assets: [docs/social/](social/).
