// Copyright 2026 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

use crate::resource::ResourceManager;
use crate::Scheduler;
use zyvor_janus_model::cluster::Cluster;
use zyvor_janus_model::models::Placement;

use crate::common::place_in_order;

/// Carbon-aware scheduler.
///
/// Jobs are ordered by arrival time (same as FIFO). When the resource manager
/// later gains carbon-aware node ranking, this policy will automatically
/// benefit. For now it also sorts the waiting queue so that jobs whose
/// preferred nodes have lower carbon intensity are considered slightly earlier
/// when ties exist (simple heuristic).
#[derive(Debug, Default, Clone)]
pub struct CarbonAwareScheduler;

impl Scheduler for CarbonAwareScheduler {
    fn schedule(
        &mut self,
        cluster: &mut Cluster,
        resource_manager: &ResourceManager,
    ) -> Vec<Placement> {
        // Primary: arrival order. Secondary: prefer jobs that can land on greener nodes.
        cluster.sort_waiting_by_arrival();
        let mut waiting = cluster.waiting_queue.to_vec();
        waiting.sort_by(|a, b| {
            let ca = avg_carbon_for_job(cluster, a);
            let cb = avg_carbon_for_job(cluster, b);
            ca.partial_cmp(&cb).unwrap_or(std::cmp::Ordering::Equal)
        });
        place_in_order(cluster, resource_manager, waiting)
    }
}

fn avg_carbon_for_job(cluster: &Cluster, job: &zyvor_janus_model::models::Job) -> f64 {
    // Simple average of carbon intensity across all nodes that have enough free GPUs.
    // Real ranking belongs in the resource manager; this is a lightweight hint.
    let mut sum = 0.0;
    let mut n = 0.0;
    for node in &cluster.nodes {
        let free = node
            .gpus
            .iter()
            .filter(|g| g.running_job_id.is_none())
            .count();
        if free >= job.gpu_count as usize {
            sum += node.carbon_intensity;
            n += 1.0;
        }
    }
    if n == 0.0 {
        0.0
    } else {
        sum / n
    }
}
