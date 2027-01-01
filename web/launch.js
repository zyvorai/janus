// Copyright 2027 ZyvorAI Labs Private Limited
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

// Starts the dashboard with credentials. Values set in the environment (or in
// .env / .env.local) are used as they are. Anything missing is generated once
// and kept in ZYVOR_JANUS_STATE_DIR (default: .data next to this file).
//
//   node launch.js                 start the standalone server (container image)
//   node launch.js <cmd> [args]    run a command, e.g. npm run dev

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { spawn } = require("node:child_process");

const PASSWORD = "ZYVOR_JANUS_DASHBOARD_PASSWORD";
const SECRET = "ZYVOR_JANUS_AUTH_SECRET";
const PLACEHOLDERS = ["change-me-before-deploy", "replace-with-long-random-string"];
const UNUSABLE = {
  [PASSWORD]: PLACEHOLDERS,
  [SECRET]: [...PLACEHOLDERS, "zyvor-janus-dev-secret"],
};

function usable(name, value) {
  const v = (value || "").trim();
  return v !== "" && !UNUSABLE[name].includes(v);
}

function fromEnvFiles(name, dir) {
  for (const file of [".env.local", ".env"]) {
    let text;
    try {
      text = fs.readFileSync(path.join(dir, file), "utf8");
    } catch {
      continue;
    }
    const match = text.match(new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=(.*)$`, "m"));
    if (match) return match[1].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return "";
}

/** Reads the kept value, creating it first when there is none. */
function keep(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  try {
    fs.writeFileSync(file, crypto.randomBytes(bytes).toString("hex") + "\n", {
      flag: "wx",
      mode: 0o600,
    });
    return { value: fs.readFileSync(file, "utf8").trim(), created: true };
  } catch (err) {
    if (err.code !== "EEXIST") throw err;
  }
  const value = fs.readFileSync(file, "utf8").trim();
  if (!value) throw new Error(`${file} is empty; delete it to generate a new value`);
  return { value, created: false };
}

function applyCredentials(env, { appDir = __dirname, log = console.log } = {}) {
  const stateDir = env.ZYVOR_JANUS_STATE_DIR || path.join(appDir, ".data");
  if (!usable(PASSWORD, env[PASSWORD]) && !usable(PASSWORD, fromEnvFiles(PASSWORD, appDir))) {
    const file = path.join(stateDir, "dashboard-password");
    const { value, created } = keep(file, 16);
    env[PASSWORD] = value;
    const user = env.ZYVOR_JANUS_DASHBOARD_USER || "Admin";
    log(
      created
        ? `Zyvor Janus: ${PASSWORD} is not set. Generated a password for "${user}": ${value} (kept in ${file})`
        : `Zyvor Janus: using the generated dashboard password kept in ${file}`
    );
  }
  if (!usable(SECRET, env[SECRET]) && !usable(SECRET, fromEnvFiles(SECRET, appDir))) {
    env[SECRET] = keep(path.join(stateDir, "auth-secret"), 32).value;
  }
  return env;
}

module.exports = { applyCredentials };

if (require.main === module) {
  applyCredentials(process.env);
  const [command, ...args] = process.argv.slice(2);
  if (!command) {
    require("./server.js");
  } else {
    const child = spawn(command, args, { stdio: "inherit" });
    for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
    child.on("exit", (code) => process.exit(code ?? 1));
  }
}
