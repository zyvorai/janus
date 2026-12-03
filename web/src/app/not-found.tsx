// Copyright 2026 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="glass" style={{ padding: "1.5rem" }}>
      <h1 style={{ marginBottom: "0.5rem" }}>Page not found</h1>
      <p style={{ marginBottom: "1rem" }}>Nothing is served at this address.</p>
      <Link href="/" className="text-hs-info underline">
        Back to the dashboard
      </Link>
    </section>
  );
}
