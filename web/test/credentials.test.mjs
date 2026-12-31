// Copyright 2026 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import * as auth from "../src/lib/auth.ts";

const { applyCredentials } = createRequire(import.meta.url)("../launch.js");
const PASSWORD = "ZYVOR_JANUS_DASHBOARD_PASSWORD";
const SECRET = "ZYVOR_JANUS_AUTH_SECRET";

function setEnv(password, secret) {
  delete process.env[PASSWORD];
  delete process.env[SECRET];
  delete process.env.ZYVOR_JANUS_DASHBOARD_USER;
  if (password !== undefined) process.env[PASSWORD] = password;
  if (secret !== undefined) process.env[SECRET] = secret;
}

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "janus-"));
const quiet = { log: () => {} };

test("no password configured: nothing signs in and no session is valid", async () => {
  for (const password of [undefined, "", "change-me-before-deploy"]) {
    setEnv(password);
    assert.equal(auth.verifyCredentials("Admin", "Admin@321"), false);
    assert.equal(auth.verifyCredentials("Admin", password ?? ""), false);
    await assert.rejects(auth.createSessionToken());
    assert.equal(await auth.verifySessionToken(`zyvor-janus:${Date.now() + 1000}.00`), false);
  }
});

test("a configured password works and the old default does not", () => {
  setEnv("s3cret-value");
  assert.equal(auth.verifyCredentials("Admin", "s3cret-value"), true);
  assert.equal(auth.verifyCredentials("Admin", "Admin@321"), false);
});

test("a session signed with a published secret is rejected", async () => {
  setEnv("s3cret-value", "zyvor-janus-dev-secret");
  assert.equal(auth.getAuthSecret(), "s3cret-value");
  setEnv("s3cret-value", "zyvor-janus-dev-secret-other");
  const forged = await auth.createSessionToken();
  setEnv("s3cret-value", "zyvor-janus-dev-secret");
  assert.equal(await auth.verifySessionToken(forged), false);
});

test("missing values are generated once and kept", () => {
  const appDir = tmp();
  const lines = [];
  const first = applyCredentials({}, { appDir, log: (l) => lines.push(l) });
  const second = applyCredentials({}, { appDir, log: (l) => lines.push(l) });
  assert.match(first[PASSWORD], /^[0-9a-f]{32}$/);
  assert.match(first[SECRET], /^[0-9a-f]{64}$/);
  assert.deepEqual(second, first);
  assert.ok(lines[0].includes(first[PASSWORD]));
  assert.ok(!lines[1].includes(first[PASSWORD]));
  const file = path.join(appDir, ".data", "dashboard-password");
  assert.equal(fs.statSync(file).mode & 0o777, 0o600);
  assert.notEqual(applyCredentials({}, { appDir: tmp(), ...quiet })[PASSWORD], first[PASSWORD]);
});

test("configured values are kept, from the environment or an env file", () => {
  const env = { [PASSWORD]: "mine", [SECRET]: "also-mine" };
  assert.deepEqual(applyCredentials({ ...env }, { appDir: tmp(), ...quiet }), env);

  const appDir = tmp();
  fs.writeFileSync(path.join(appDir, ".env.local"), `${PASSWORD}="from-file"\n`);
  assert.equal(applyCredentials({}, { appDir, ...quiet })[PASSWORD], undefined);
});

test("published placeholders are replaced", () => {
  const env = applyCredentials(
    { [PASSWORD]: "change-me-before-deploy", [SECRET]: "zyvor-janus-dev-secret" },
    { appDir: tmp(), ...quiet }
  );
  assert.match(env[PASSWORD], /^[0-9a-f]{32}$/);
  assert.match(env[SECRET], /^[0-9a-f]{64}$/);
});
