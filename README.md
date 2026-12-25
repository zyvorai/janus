<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/social/janus-banner-dark.png">
  <img src="docs/social/janus-banner-light.png" width="840" alt="Janus: GPU scheduling research without GPUs. A discrete-event simulator for Kubernetes clusters.">
</picture>

[![CI](https://github.com/zyvorai/janus/actions/workflows/rust.yml/badge.svg)](https://github.com/zyvorai/janus/actions/workflows/rust.yml)
[![Release](https://img.shields.io/github/v/release/zyvorai/janus?label=release&color=0071e3)](https://github.com/zyvorai/janus/releases)
[![License: Zyvor Production Licence v2.0](https://img.shields.io/badge/license-Zyvor_Production_Licence_v2.0-0071e3)](LICENSE)

[Quickstart](#quickstart) &nbsp;·&nbsp; [Install](docs/install.md) &nbsp;·&nbsp; [Documentation](#documentation) &nbsp;·&nbsp; [Zynera](https://zyvor.dev/zynera)

</div>

<a id="architecture"></a>

![How Janus fits together: inputs feed a Rust engine, used from the CLI, Python, and an API with a web UI](docs/ux/readme-how-it-works.jpg)

Janus models GPU clusters, MIG, topology, tenants, quotas, gang scheduling and AI workloads, so you can develop schedulers and evaluate them without physical GPUs. It is the simulator companion to [Zynera](https://zyvor.dev/zynera), Zyvor's GPU control plane.

<a id="quick-start"></a>

## Quickstart

**Prerequisites:** a [30-day trial or paid Order](#license), Linux or macOS, `git`, a C linker (`build-essential` on Ubuntu or Debian) and Rust from [rustup](https://rustup.rs); [`rust-toolchain.toml`](rust-toolchain.toml) selects the stable channel. Python is only needed for the bindings, RL and the web dashboard.

```bash
git clone https://github.com/zyvorai/janus.git
cd janus
cargo run -p zyvor-janus-cli -- run --config configs/clusters/small_h100.yaml
```

A full cluster simulation with no GPU, no Kubernetes, and one YAML file. It worked when the output ends with a `Zyvor Janus results` block showing `jobs completed:    8/8`; the full metrics are in `outputs/metrics.json`.

More runs (Zynera export bundles, other schedulers, trace replay, MIG, preemption): [docs/examples.md](docs/examples.md).

<a id="installation"></a>Container images, Kubernetes and the web dashboard: [docs/install.md](docs/install.md).

## What you get

| Feature | What it does |
|---|---|
| **Cluster model** | Discrete-event simulation of placement, MIG slicing, NVLink/PCIe topology penalties, tenant quotas and gang scheduling. |
| **Schedulers** | `fifo`, `priority`, `preemptive` (`zynera` is an alias), `bestfit`, `easy`, `sjf` and `fairshare`, swappable with `--scheduler`. [Doc](docs/workload_and_load.md) |
| **Comparisons** | `leaderboard`, `compare` with confidence intervals, `load-sweep` and `generate-workload`. [Doc](docs/scheduler_quality.md) |
| **Real inputs** | Zynera CRD export bundles, scheduler trace replay and a Helios trace importer. [Doc](docs/trace_import.md) |
| **RL** | A Gymnasium environment and a PPO baseline. |
| **Dashboards** | A terminal dashboard, a Next.js web UI and an OpenAI-compatible inference shim. [Doc](docs/ui_dashboard.md) |
| **Hardware profiles** | NVIDIA, AMD, Intel Gaudi and Apple M-series, in `configs/hardware/`. |

## Documentation

| Topic | Pages |
|---|---|
| Start | [Install](docs/install.md) · [Examples](docs/examples.md) · [Overview](docs/overview.md) |
| Design | [Architecture](docs/architecture.md) · [Zynera input](docs/zynera_input.md) · [Research notes](docs/RESEARCH.md) |
| Operate | [Web dashboard](docs/ui_dashboard.md) · [Deploy](docs/deploy.md) · [Failure injection](docs/failure_injection.md) |
| Project | [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Milestones](docs/milestones.md) · [Benchmark platform](docs/benchmark_platform.md) |

<a id="milestones"></a>

## Maturity

See [docs/milestones.md](docs/milestones.md). Janus is a simulator: the OpenAI-compatible shim returns analytical timing, and dual-node preemption is a placement migrate, not live CUDA migration.

Other limits today:

- The dashboard started from source (`./scripts/run_web_dashboard.sh`) talks to the older Python API. It ignores "Shadow vs", and does not serve load sweeps, workload generation or WebSocket tickets. These are in the Rust API that the container images run.
- The web API keeps run history in memory, so restarting it clears the run list.
- [`deploy/kubernetes/job.example.yaml`](deploy/kubernetes/job.example.yaml) does not work with the current API image: it calls Python, which that image does not contain. Run batch simulations with the CLI or through the API.

<a id="enterprise--support"></a>

## Support

Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed. If it helps you, you can donate any amount you like: <https://rzp.io/rzp/utwdYh3>. A donation is voluntary and supports development and maintenance. It is not a purchase: it buys no support, SLA, features, priority or license, and it is not tax-deductible (Zyvor AI Labs Private Limited is a company, not a charity). Support contracts are separate: [sales@zyvor.dev](mailto:sales@zyvor.dev).

## License

**Free, with no order** ([Janus Free Use Addendum](FREE-USE-ADDENDUM.md)): evaluate on any number of nodes for 60 days (no production use), or run up to 3 nodes, production included. This applies where other text here says a paid order is needed.

Janus is source-available under the **[Zyvor Production Licence v2.0](LICENSE)** (SPDX `LicenseRef-Zyvor-Production-2.0`, also in [LICENSES/](LICENSES/LicenseRef-Zyvor-Production-2.0.txt); see [NOTICE](NOTICE)).

- Under the [Free Use Addendum](FREE-USE-ADDENDUM.md), evaluation is free for 60 days on any number of nodes (no production use), and use on up to 3 nodes for your own internal operations, production included, is free; beyond that a paid Order is needed. Buy / get a quote: [zyvor.dev/buy](https://zyvor.dev/buy) · [sales@zyvor.dev](mailto:sales@zyvor.dev).
- **Price:** INR 99,999 per team per year incl. 18% GST in India; US$1,009 per team per year excl. tax elsewhere. Buy: [zyvor.dev/buy](https://zyvor.dev/buy). Orders of USD 5,000 or more and quotes are invoiced in USD through Skydo.

**Zyvor Enterprise** adds what production teams ask for: supported releases, deployment and upgrade guidance, priority incident triage, a named technical contact and 24x7 critical intake. Production support, SLAs, and Zyvor Enterprise products are licensed separately. Plans and terms: [docs/SUBSCRIPTION-MODEL.md](docs/SUBSCRIPTION-MODEL.md) · [Pricing](https://zyvor.dev/pricing?utm_source=github&utm_medium=janus&utm_campaign=readme_license) · [sales@zyvor.dev](mailto:sales@zyvor.dev).

Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).
