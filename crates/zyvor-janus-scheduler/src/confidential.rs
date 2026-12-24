// Copyright 2026 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

use crate::resource::ResourceManager;
use crate::Scheduler;
use zyvor_janus_model::cluster::Cluster;
use zyvor_janus_model::models::Placement;

use crate::common::place_in_order;

/// Confidential-aware scheduler.
///
/// Jobs are ordered by arrival. When a job requests confidential computing
/// (via a future job flag or annotation), only confidential nodes are considered.
/// For this first slice the policy is exposed and behaves like FIFO; the
/// node filter can be added to the resource manager next.
#[derive(Debug, Default, Clone)]
pub struct ConfidentialScheduler;

impl Scheduler for ConfidentialScheduler {
    fn schedule(
        &mut self,
        cluster: &mut Cluster,
        resource_manager: &ResourceManager,
    ) -> Vec<Placement> {
        cluster.sort_waiting_by_arrival();
        let waiting = cluster.waiting_queue.to_vec();
        place_in_order(cluster, resource_manager, waiting)
    }
}
