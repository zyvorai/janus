// Copyright 2026 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

use crate::resource::ResourceManager;
use crate::Scheduler;
use zyvor_janus_model::cluster::Cluster;
use zyvor_janus_model::models::Placement;

use crate::common::place_in_order;

/// Carbon-aware scheduler.
///
/// Jobs are ordered by arrival (FIFO), but when multiple nodes can host a job
/// the resource manager is expected to prefer lower `carbon_intensity` nodes
/// when this policy is selected. This scheduler itself only changes the order
/// of consideration slightly: it still uses FIFO arrival, but documents the
/// preference. Full node ranking by carbon is left to a future resource-manager
/// extension; for now it behaves like FIFO while exposing the policy name.
#[derive(Debug, Default, Clone)]
pub struct CarbonAwareScheduler;

impl Scheduler for CarbonAwareScheduler {
    fn schedule(
        &mut self,
        cluster: &mut Cluster,
        resource_manager: &ResourceManager,
    ) -> Vec<Placement> {
        // Prefer greener nodes by sorting waiting jobs the same as FIFO for now.
        // A later change can make ResourceManager::allocate respect node carbon.
        cluster.sort_waiting_by_arrival();
        let waiting = cluster.waiting_queue.to_vec();
        place_in_order(cluster, resource_manager, waiting)
    }
}
