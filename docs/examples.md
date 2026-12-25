# Janus examples

Zynera bundles, scheduler policies, trace replay, MIG and preemption. Run the commands from the repository root.

[Back to the README](../README.md)

## Zynera export bundle

Test Zynera without GPUs.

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

## Scheduler policies

`fifo`, `priority`, `preemptive`, `bestfit`, `zynera`, `easy`, `sjf`, `fairshare`.

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/priority_scheduler.yaml
cargo run -p zyvor-janus-cli -- run --config configs/clusters/preemption_preemptive.yaml
cargo run -p zyvor-janus-cli -- run \
  --zynera-bundle tests/fixtures/zynera \
  --scheduler zynera
```

## Trace replay

Compare vs production Zynera.

```bash
cargo run -p zyvor-janus-cli -- replay \
  --trace tests/fixtures/traces/fifo_match.jsonl \
  --config configs/clusters/single_gpu.yaml
```

Writes `outputs/trace_diff.json` with oracle vs FIFO placement diffs.

## MIG simulation

Fractional GPU slices.

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/mig_single.yaml
```

## Dual-node preemption

Placement migrate (not live CUDA).

```bash
cargo run -p zyvor-janus-cli -- run --config configs/clusters/dual_node_preempt.yaml
```

This is a **digital-twin placement migrate**. Zynera's production live migrate is KubeVirt VMs — see Zynera docs for Path A / Path B.
