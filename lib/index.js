// src/server/pool.ts
import { readFile } from "node:fs/promises";
import { Client } from "ssh2";
var READY_TIMEOUT_MS = 1e4;
async function buildConnectConfig(host, secret, overrides) {
  const cfg = {
    host: host.host,
    port: host.port,
    username: host.username,
    readyTimeout: READY_TIMEOUT_MS,
    keepaliveInterval: 15e3,
    keepaliveCountMax: 3
  };
  if (host.auth === "password") {
    if (secret.password === void 0) throw new Error("\u8BE5\u4E3B\u673A\u672A\u4FDD\u5B58\u5BC6\u7801");
    cfg.password = secret.password;
  } else if (host.auth === "key") {
    if (host.keyPath === void 0 || host.keyPath.length === 0) throw new Error("\u8BE5\u4E3B\u673A\u672A\u914D\u7F6E\u79C1\u94A5\u8DEF\u5F84");
    try {
      cfg.privateKey = await readFile(host.keyPath, "utf8");
    } catch (error) {
      throw new Error(`\u8BFB\u53D6\u79C1\u94A5\u5931\u8D25 ${host.keyPath}:${error instanceof Error ? error.message : String(error)}`);
    }
    if (secret.passphrase !== void 0) cfg.passphrase = secret.passphrase;
  } else {
    cfg.agent = process.env.SSH_AUTH_SOCK;
  }
  return { ...cfg, ...overrides };
}
function messageOf(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}
function connectClient(conn, cfg, signal) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      conn.off("ready", ready);
      signal.removeEventListener("abort", aborted);
    };
    const ready = () => {
      cleanup();
      resolve();
    };
    const aborted = () => {
      cleanup();
      reject(signal.reason);
    };
    if (signal.aborted) {
      aborted();
      return;
    }
    conn.once("ready", ready);
    signal.addEventListener("abort", aborted, { once: true });
    try {
      conn.connect(cfg);
    } catch (error) {
      cleanup();
      reject(error);
    }
  });
}
function forwardOut(conn, host, port, signal) {
  return new Promise((resolve, reject) => {
    let done = false;
    const cleanup = () => {
      done = true;
      clearTimeout(timer);
      signal.removeEventListener("abort", aborted);
    };
    const fail = (error) => {
      if (!done) {
        cleanup();
        reject(error);
      }
    };
    const aborted = () => fail(signal.reason);
    const timer = setTimeout(() => fail(new Error("\u8DF3\u677F\u8F6C\u53D1\u8D85\u65F6")), READY_TIMEOUT_MS);
    if (signal.aborted) {
      aborted();
      return;
    }
    signal.addEventListener("abort", aborted, { once: true });
    try {
      conn.forwardOut("127.0.0.1", 0, host, port, (error, stream) => {
        if (done || error !== void 0 && error !== null || stream === void 0) {
          try {
            stream?.close();
          } catch {
          }
          if (!done) fail(new Error(`\u8DF3\u677F\u8F6C\u53D1\u5931\u8D25:${error ? messageOf(error) : "\u65E0\u8FD4\u56DE\u901A\u9053"}`));
          return;
        }
        cleanup();
        resolve(stream);
      });
    } catch (error) {
      fail(error);
    }
  });
}
var HostPool = class {
  constructor(resolveHost2, resolveSecret) {
    this.resolveHost = resolveHost2;
    this.resolveSecret = resolveSecret;
  }
  resolveHost;
  resolveSecret;
  pool = /* @__PURE__ */ new Map();
  /** 包含独立 test,确保退出也能取消尚在握手/转发的短连接。 */
  active = /* @__PURE__ */ new Set();
  connect(id) {
    const cached = this.pool.get(id);
    if (cached !== void 0) return cached.promise;
    const host = this.resolveHost(id);
    if (host === void 0) return Promise.reject(new Error("\u4E3B\u673A\u4E0D\u5B58\u5728"));
    try {
      const opened = this.start(host, () => {
        if (this.pool.get(id) === opened) this.pool.delete(id);
      });
      this.pool.set(id, opened);
      return opened.promise;
    } catch (error) {
      return Promise.reject(new Error(`SSH \u8FDE\u63A5\u5931\u8D25:${messageOf(error)}`));
    }
  }
  start(host, onClose = () => {
  }) {
    const hosts = [];
    const hostIds = /* @__PURE__ */ new Set();
    let current = host;
    while (current !== void 0) {
      if (hostIds.has(current.id)) throw new Error("\u8DF3\u677F\u673A\u5B58\u5728\u5FAA\u73AF\u5F15\u7528");
      hostIds.add(current.id);
      hosts.unshift({ ...current });
      const jumpId = current.jumpHostId;
      current = jumpId === void 0 ? void 0 : this.resolveHost(jumpId);
      if (jumpId !== void 0 && current === void 0) throw new Error(`\u8DF3\u677F\u673A\u4E0D\u5B58\u5728:${jumpId}`);
    }
    const opened = {
      // 延后启动,先登记整个任务;同步 close 也能取消尚未创建的 Client。
      promise: Promise.resolve().then(() => this.open(hosts, opened)).catch((error) => {
        this.stop(opened, error);
        throw new Error(`SSH \u8FDE\u63A5\u5931\u8D25:${messageOf(error)}`);
      }),
      hostIds,
      clients: [],
      channels: /* @__PURE__ */ new Set(),
      abort: new AbortController()
    };
    opened.abort.signal.addEventListener("abort", onClose, { once: true });
    this.active.add(opened);
    return opened;
  }
  stop(opened, error = new Error("SSH \u8FDE\u63A5\u5DF2\u5173\u95ED")) {
    if (opened.abort.signal.aborted) return;
    this.active.delete(opened);
    opened.abort.abort(error);
    for (const channel of opened.channels) {
      try {
        channel.close();
      } catch {
      }
    }
    for (const conn of [...opened.clients].reverse()) {
      try {
        conn.end();
      } catch {
      }
    }
  }
  async open(hosts, opened) {
    const signal = opened.abort.signal;
    let parent;
    for (const host of hosts) {
      signal.throwIfAborted();
      const cfg = await buildConnectConfig(host, this.resolveSecret(host.id));
      signal.throwIfAborted();
      if (parent !== void 0) {
        try {
          const channel = await forwardOut(parent, host.host, host.port, signal);
          if (signal.aborted || channel.destroyed) {
            try {
              channel.close();
            } catch {
            }
            signal.throwIfAborted();
            throw new Error("\u8DF3\u677F\u8F6C\u53D1\u901A\u9053\u5DF2\u5173\u95ED");
          }
          opened.channels.add(channel);
          channel.once("close", () => this.stop(opened, new Error("\u8DF3\u677F\u8F6C\u53D1\u901A\u9053\u5DF2\u5173\u95ED")));
          channel.on("error", (error) => this.stop(opened, error));
          signal.throwIfAborted();
          cfg.sock = channel;
        } catch (error) {
          throw new Error(`\u7ECF\u8DF3\u677F\u673A\u8FDE\u63A5\u5931\u8D25:${messageOf(error)}`);
        }
      }
      const conn = new Client();
      opened.clients.push(conn);
      conn.on("error", (error) => this.stop(opened, error));
      conn.on("end", () => this.stop(opened, new Error("SSH \u8FDE\u63A5\u5DF2\u65AD\u5F00")));
      conn.on("close", () => this.stop(opened));
      await connectClient(conn, cfg, signal);
      signal.throwIfAborted();
      parent = conn;
    }
    signal.throwIfAborted();
    return parent;
  }
  /** 独立短连接测试(不占用连接池),返回握手延迟。 */
  async test(host) {
    const started = Date.now();
    let opened;
    try {
      opened = this.start(host);
      await opened.promise;
      return { ok: true, latencyMs: Date.now() - started };
    } catch (error) {
      return { ok: false, error: messageOf(error) };
    } finally {
      if (opened !== void 0) this.stop(opened);
    }
  }
  /** 在主机上执行单条命令(走池内长连接)。登录壳会解释这条命令,探针不要走这里。 */
  exec(id, command, timeoutMs = 2e4) {
    return this.runExec(id, command, timeoutMs);
  }
  /**
   * 把脚本交给 /bin/sh -s(stdin)。命令本身对 fish/zsh 无特殊语法。
   * /bin/sh 不存在时再试 sh -s。
   */
  execSh(id, script, timeoutMs = 2e4) {
    const body = script.endsWith("\n") ? script : `${script}
`;
    return this.runExec(id, "/bin/sh -s", timeoutMs, body).then((result) => {
      if (result.code === 127) return this.runExec(id, "sh -s", timeoutMs, body);
      return result;
    }).catch((error) => {
      const msg = messageOf(error);
      if (!/exec 失败|No such file|not found/i.test(msg)) throw error;
      return this.runExec(id, "sh -s", timeoutMs, body);
    });
  }
  runExec(id, command, timeoutMs, stdin) {
    return this.connect(id).then(
      (conn) => new Promise((resolve, reject) => {
        conn.exec(command, (error, stream) => {
          if (error !== void 0 && error !== null) {
            reject(new Error(`exec \u5931\u8D25:${messageOf(error)}`));
            return;
          }
          let stdout = "";
          let stderr = "";
          const timer = setTimeout(() => {
            stream.close();
            resolve({ code: null, stdout, stderr: `${stderr}
[server-deck] \u547D\u4EE4\u8D85\u65F6(${timeoutMs}ms)` });
          }, timeoutMs);
          stream.on("data", (chunk) => {
            stdout += chunk.toString("utf8");
          });
          stream.stderr?.on("data", (chunk) => {
            stderr += chunk.toString("utf8");
          });
          stream.on("close", (code) => {
            clearTimeout(timer);
            resolve({ code, stdout, stderr });
          });
          if (stdin !== void 0) {
            stream.write(stdin);
            stream.end();
          }
        });
      }),
      (error) => {
        throw error;
      }
    );
  }
  /** 打开交互式 shell(PTY 终端用)。 */
  shell(id, cols, rows) {
    return this.connect(id).then(
      (conn) => new Promise((resolve, reject) => {
        conn.shell({ cols, rows, term: "xterm-256color" }, (error, stream) => {
          if (error !== void 0 && error !== null) reject(new Error(`\u6253\u5F00 shell \u5931\u8D25:${messageOf(error)}`));
          else resolve(stream);
        });
      }),
      (error) => {
        throw error;
      }
    );
  }
  close(id) {
    for (const opened of [...this.active]) {
      if (opened.hostIds.has(id)) this.stop(opened);
    }
  }
  closeAll() {
    for (const opened of [...this.active]) this.stop(opened);
  }
};

// src/metrics.ts
var BUCKET_MS = {
  "10s": 1e4,
  "30s": 3e4,
  "1m": 6e4,
  "5m": 3e5,
  "15m": 9e5,
  "1h": 36e5
};
var ALL_BUCKETS = ["10s", "30s", "1m", "5m", "15m", "1h"];
var MAX_POINTS = 1200;
var THREE_H_MS = 3 * 36e5;
var DAY_MS = 24 * 36e5;
var WEEK_MS = 7 * DAY_MS;
var MONTH_MS = 31 * DAY_MS;
var DEFAULT_SETTINGS = {
  collectIntervalSec: 10,
  recording: true,
  pausedHostIds: []
};
function isMetricRangeKind(v) {
  return v === "1h" || v === "24h" || v === "7d" || v === "30d" || v === "custom";
}
function isMetricBucket(v) {
  return v === "10s" || v === "30s" || v === "1m" || v === "5m" || v === "15m" || v === "1h";
}
function startOfDay(now) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function resolveRange(kind, now, custom) {
  if (kind === "custom") {
    if (custom === void 0 || !Number.isFinite(custom.from) || !Number.isFinite(custom.to) || custom.to <= custom.from) {
      throw Object.assign(new Error("\u81EA\u5B9A\u4E49\u5468\u671F\u65E0\u6548"), { status: 400 });
    }
    if (custom.to - custom.from > MONTH_MS + 6e4) {
      throw Object.assign(new Error("\u81EA\u5B9A\u4E49\u5468\u671F\u6700\u957F 31 \u5929"), { status: 400 });
    }
    return { from: Math.round(custom.from), to: Math.round(custom.to) };
  }
  if (kind === "1h") return { from: now - 36e5, to: now };
  if (kind === "24h") return { from: now - DAY_MS, to: now };
  if (kind === "7d") return { from: startOfDay(now) - 6 * DAY_MS, to: now };
  if (kind === "30d") return { from: startOfDay(now) - 29 * DAY_MS, to: now };
  return { from: now - DAY_MS, to: now };
}
function autoBucket(rangeMs) {
  if (rangeMs <= 36e5 + 6e4) return "10s";
  if (rangeMs <= DAY_MS + 6e4) return "1m";
  if (rangeMs <= WEEK_MS + 6e4) return "15m";
  return "1h";
}
function resolveBucket(rangeMs, requested = "auto") {
  if (requested === "auto") {
    return { requested: "auto", bucketUsed: autoBucket(rangeMs) };
  }
  if (rangeMs / BUCKET_MS[requested] > MAX_POINTS) {
    return { requested, bucketUsed: autoBucket(rangeMs) };
  }
  return { requested, bucketUsed: requested };
}
function allowedBuckets(rangeMs) {
  return ALL_BUCKETS.filter((b) => rangeMs / BUCKET_MS[b] <= MAX_POINTS);
}
function avg(nums) {
  if (nums.length === 0) return void 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length * 10) / 10;
}
function avgPoint(t, group) {
  const online = group.filter((s) => s.online);
  const pick = (field) => avg(online.map((s) => s[field]).filter((n) => n !== void 0));
  return {
    t,
    cpu: pick("cpu"),
    mem: pick("mem"),
    disk: pick("disk"),
    latencyMs: pick("latencyMs"),
    online: online.length > 0
  };
}
function rollup(samples, from, to, bucketMs) {
  if (!(to > from) || !(bucketMs > 0)) return [];
  const n = Math.max(1, Math.ceil((to - from) / bucketMs));
  const buckets = Array.from({ length: n }, () => []);
  for (const s of samples) {
    if (s.t < from || s.t > to) continue;
    const idx = Math.min(n - 1, Math.floor((s.t - from) / bucketMs));
    buckets[idx].push(s);
  }
  const points = [];
  for (let i = 0; i < n; i++) {
    const group = buckets[i];
    if (group.length === 0) continue;
    points.push(avgPoint(from + i * bucketMs, group));
  }
  return points;
}
function summarizeField(samples, field) {
  const vals = [];
  let latest;
  for (const s of samples) {
    if (!s.online) continue;
    const v = s[field];
    if (v === void 0) continue;
    vals.push(v);
    latest = v;
  }
  if (vals.length === 0) return { samples: 0 };
  return {
    latest,
    avg: avg(vals),
    max: Math.max(...vals),
    min: Math.min(...vals),
    samples: vals.length
  };
}
function buildSeries(hostId, samples, from, to, bucketUsed) {
  return {
    hostId,
    from,
    to,
    bucket: bucketUsed,
    bucketUsed,
    points: rollup(samples, from, to, BUCKET_MS[bucketUsed]),
    cpu: summarizeField(samples, "cpu"),
    mem: summarizeField(samples, "mem"),
    disk: summarizeField(samples, "disk")
  };
}
function normalizeSettings(raw) {
  const o = raw !== null && typeof raw === "object" ? raw : {};
  const sec = Number(o.collectIntervalSec);
  const collectIntervalSec = sec === 10 || sec === 30 || sec === 60 || sec === 300 ? sec : DEFAULT_SETTINGS.collectIntervalSec;
  const recording = o.recording !== false;
  const pausedHostIds = Array.isArray(o.pausedHostIds) ? o.pausedHostIds.filter((id) => typeof id === "string" && id.length > 0) : [];
  return { collectIntervalSec, recording, pausedHostIds };
}
function assertHostId(id) {
  if (!/^[A-Za-z0-9._-]+$/.test(id) || id.includes("..")) {
    throw Object.assign(new Error("\u4E3B\u673A id \u65E0\u6548"), { status: 400 });
  }
  return id;
}
function monthKey(now) {
  const d = new Date(now);
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function normalizeNetMonth(raw) {
  if (raw === null || typeof raw !== "object") return void 0;
  const o = raw;
  if (typeof o.ym !== "string" || !/^\d{4}-\d{2}$/.test(o.ym)) return void 0;
  const rxBytes = Number(o.rxBytes);
  const txBytes = Number(o.txBytes);
  if (!Number.isFinite(rxBytes) || !Number.isFinite(txBytes) || rxBytes < 0 || txBytes < 0) return void 0;
  const state = { ym: o.ym, rxBytes, txBytes };
  const lastRx = Number(o.lastRx);
  const lastTx = Number(o.lastTx);
  const lastT = Number(o.lastT);
  if (Number.isFinite(lastRx) && lastRx >= 0) state.lastRx = lastRx;
  if (Number.isFinite(lastTx) && lastTx >= 0) state.lastTx = lastTx;
  if (Number.isFinite(lastT) && lastT > 0) state.lastT = lastT;
  return state;
}
function accumulateNetMonth(prev, now, rx, tx) {
  const ym = monthKey(now);
  if (rx === void 0 && tx === void 0) {
    if (prev !== void 0 && prev.ym === ym) return prev;
    return { ym, rxBytes: 0, txBytes: 0 };
  }
  const rxBytes = prev !== void 0 && prev.ym === ym ? prev.rxBytes : 0;
  const txBytes = prev !== void 0 && prev.ym === ym ? prev.txBytes : 0;
  let rxAdd = 0;
  let txAdd = 0;
  if (rx !== void 0 && prev?.lastRx !== void 0 && rx >= prev.lastRx) rxAdd = rx - prev.lastRx;
  if (tx !== void 0 && prev?.lastTx !== void 0 && tx >= prev.lastTx) txAdd = tx - prev.lastTx;
  return {
    ym,
    rxBytes: rxBytes + rxAdd,
    txBytes: txBytes + txAdd,
    lastRx: rx ?? prev?.lastRx,
    lastTx: tx ?? prev?.lastTx,
    lastT: now
  };
}

// src/server/importer.ts
import { createHash } from "node:crypto";
import { readFile as readFile3 } from "node:fs/promises";
import { homedir as homedir2 } from "node:os";
import { join as join2 } from "node:path";

// src/server/store.ts
import { mkdir, readFile as readFile2, chmod, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
var DSH_DIR = join(homedir(), ".dsh");
function isStr(v) {
  return typeof v === "string" && v.trim().length > 0;
}
function normalizeInput(raw) {
  const fields = {};
  const secret = {};
  if (raw.name !== void 0) {
    if (typeof raw.name !== "string") throw new Error("name \u65E0\u6548");
    fields.name = raw.name.trim() || void 0;
  }
  if (raw.host !== void 0) {
    if (!isStr(raw.host)) throw new Error("host \u65E0\u6548");
    fields.host = raw.host.trim();
  }
  if (raw.port !== void 0) {
    const p = Number(raw.port);
    if (!Number.isInteger(p) || p < 1 || p > 65535) throw new Error("port \u65E0\u6548");
    fields.port = p;
  }
  if (raw.username !== void 0) {
    if (!isStr(raw.username)) throw new Error("username \u65E0\u6548");
    fields.username = raw.username.trim();
  }
  if (raw.auth !== void 0) {
    if (raw.auth !== "password" && raw.auth !== "key" && raw.auth !== "agent") {
      throw new Error("auth \u5FC5\u987B\u662F password | key | agent");
    }
    fields.auth = raw.auth;
  }
  if (raw.keyPath !== void 0) {
    if (typeof raw.keyPath !== "string") throw new Error("keyPath \u65E0\u6548");
    fields.keyPath = raw.keyPath.trim() || void 0;
  }
  if (raw.jumpHostId !== void 0) {
    if (raw.jumpHostId === null) fields.jumpHostId = void 0;
    else if (typeof raw.jumpHostId !== "string") throw new Error("jumpHostId \u65E0\u6548");
    else fields.jumpHostId = raw.jumpHostId.trim() || void 0;
  }
  if (raw.tags !== void 0) {
    if (!Array.isArray(raw.tags) || !raw.tags.every((t) => typeof t === "string")) {
      throw new Error("tags \u5FC5\u987B\u662F\u5B57\u7B26\u4E32\u6570\u7EC4");
    }
    fields.tags = raw.tags.map((t) => String(t).trim()).filter(Boolean);
  }
  if (raw.notes !== void 0) {
    if (typeof raw.notes !== "string") throw new Error("notes \u65E0\u6548");
    fields.notes = raw.notes.trim() || void 0;
  }
  if (typeof raw.password === "string" && raw.password.length > 0) secret.password = raw.password;
  else if (raw.password === null) secret.password = void 0;
  if (typeof raw.passphrase === "string" && raw.passphrase.length > 0) secret.passphrase = raw.passphrase;
  else if (raw.passphrase === null) secret.passphrase = void 0;
  return { fields, secret };
}
function assertJumpTarget(id, jumpHostId, hosts) {
  if (jumpHostId === void 0) return;
  if (jumpHostId === id) throw new Error("\u8DF3\u677F\u673A\u4E0D\u80FD\u662F\u4E3B\u673A\u81EA\u8EAB");
  const byId = new Map(hosts.map((h) => [h.id, h]));
  const seen = /* @__PURE__ */ new Set([id]);
  let current = byId.get(jumpHostId);
  if (current === void 0) throw new Error("\u8DF3\u677F\u673A\u4E0D\u5B58\u5728");
  while (current !== void 0) {
    if (seen.has(current.id)) throw new Error("\u8DF3\u677F\u673A\u5B58\u5728\u5FAA\u73AF\u5F15\u7528");
    seen.add(current.id);
    if (current.jumpHostId === void 0) return;
    current = byId.get(current.jumpHostId);
  }
  throw new Error("\u8DF3\u677F\u673A\u94FE\u8DEF\u4E0D\u5B8C\u6574");
}
async function atomicWrite(path, data, mode) {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile(tmp, data, "utf8");
  if (mode !== void 0) await chmod(tmp, mode);
  await rename(tmp, path);
}
async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile2(path, "utf8"));
  } catch {
    return fallback;
  }
}
var HostStore = class {
  constructor(directory = DSH_DIR) {
    this.directory = directory;
    this.hostsFile = join(directory, "server-deck.json");
    this.secretsFile = join(directory, "server-deck.secrets.json");
  }
  directory;
  blob = { version: 1, hosts: [] };
  secrets = {};
  hostsFile;
  secretsFile;
  async load() {
    await mkdir(this.directory, { recursive: true });
    this.blob = await readJson(this.hostsFile, { version: 1, hosts: [] });
    if (!Array.isArray(this.blob.hosts)) this.blob.hosts = [];
    this.secrets = await readJson(this.secretsFile, {});
  }
  list() {
    return this.blob.hosts;
  }
  get(id) {
    return this.blob.hosts.find((h) => h.id === id);
  }
  /** 修改/删除前固定失效范围;删除会清除直接引用,之后无法还原旧依赖。 */
  dependents(id) {
    const affected = /* @__PURE__ */ new Set([id]);
    const hosts = this.list();
    for (const current of affected) {
      for (const host of hosts) {
        if (host.jumpHostId === current) affected.add(host.id);
      }
    }
    return [...affected];
  }
  getSecret(id) {
    return this.secrets[id] ?? {};
  }
  async create(input) {
    const { fields, secret } = normalizeInput(input);
    if (!isStr(fields.host) || !isStr(fields.username) || !fields.auth) {
      throw new Error("host / username / auth \u4E3A\u5FC5\u586B");
    }
    const id = `srv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    assertJumpTarget(id, fields.jumpHostId, this.blob.hosts);
    const entry = {
      id,
      name: fields.name?.trim() || `${fields.username}@${fields.host}`,
      host: fields.host,
      port: fields.port ?? 22,
      username: fields.username,
      auth: fields.auth,
      keyPath: fields.keyPath,
      jumpHostId: fields.jumpHostId,
      tags: fields.tags,
      notes: fields.notes,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.blob.hosts.push(entry);
    if (secret.password !== void 0 || secret.passphrase !== void 0) {
      this.secrets[entry.id] = secret;
      await atomicWrite(this.secretsFile, JSON.stringify(this.secrets, null, 2), 384);
    }
    await atomicWrite(this.hostsFile, JSON.stringify(this.blob, null, 2));
    return entry;
  }
  async update(id, input) {
    const entry = this.get(id);
    if (entry === void 0) throw Object.assign(new Error("\u4E3B\u673A\u4E0D\u5B58\u5728"), { status: 404 });
    const { fields, secret } = normalizeInput(input);
    const next = { ...entry, ...fields };
    next.name = next.name || `${next.username}@${next.host}`;
    assertJumpTarget(id, next.jumpHostId, [...this.blob.hosts.filter((h) => h.id !== id), next]);
    const idx = this.blob.hosts.indexOf(entry);
    this.blob.hosts[idx] = next;
    if (secret.password !== void 0 || secret.passphrase !== void 0 || input.password === null || input.passphrase === null) {
      this.secrets[id] = { ...this.secrets[id], ...secret };
      for (const k of ["password", "passphrase"]) {
        if (this.secrets[id][k] === void 0) delete this.secrets[id][k];
      }
      if (Object.keys(this.secrets[id]).length === 0) delete this.secrets[id];
      await atomicWrite(this.secretsFile, JSON.stringify(this.secrets, null, 2), 384);
    }
    await atomicWrite(this.hostsFile, JSON.stringify(this.blob, null, 2));
    return next;
  }
  async remove(id) {
    const before = this.blob.hosts.length;
    this.blob.hosts = this.blob.hosts.filter((h) => h.id !== id);
    if (this.blob.hosts.length === before) return false;
    for (const h of this.blob.hosts) {
      if (h.jumpHostId === id) h.jumpHostId = void 0;
    }
    if (id in this.secrets) {
      delete this.secrets[id];
      await atomicWrite(this.secretsFile, JSON.stringify(this.secrets, null, 2), 384);
    }
    await atomicWrite(this.hostsFile, JSON.stringify(this.blob, null, 2));
    return true;
  }
};

// src/server/sshconfig.ts
import { homedir as osHomedir } from "node:os";
function parseSshConfig(text) {
  const candidates = [];
  const includes = [];
  let current = null;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (line.length === 0) continue;
    const m = /^(\S+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const keyword = m[1].toLowerCase();
    const value = m[2].trim();
    if (keyword === "host") {
      current = null;
      const names = value.split(/\s+/).filter((n) => !n.includes("*") && !n.includes("?"));
      if (names.length > 0) {
        current = { alias: names[0], aliases: names };
        candidates.push(current);
      }
      continue;
    }
    if (keyword === "include") {
      for (const inc of value.split(/\s+/)) includes.push(inc);
      continue;
    }
    if (current === null) continue;
    if (keyword === "hostname") current.hostname = value;
    else if (keyword === "user") current.user = value;
    else if (keyword === "port") {
      const p = Number(value);
      if (Number.isInteger(p) && p >= 1 && p <= 65535) current.port = p;
    } else if (keyword === "identityfile") current.identityFile = value.replace(/^~(?=\/|$)/, homedirPrefix());
    else if (keyword === "proxyjump") current.proxyJump = value.split(/\s+/)[0];
  }
  return { candidates, includes };
}
function homedirPrefix() {
  try {
    return osHomedir();
  } catch {
    return "~";
  }
}

// src/server/importer.ts
var GIT_HOSTS = /* @__PURE__ */ new Set([
  "github.com",
  "gitlab.com",
  "bitbucket.org",
  "gitee.com",
  "e.coding.net",
  "codeberg.org",
  "ssh.dev.azure.com",
  "git.sr.ht",
  "chromium.googlesource.com"
]);
var endpoint = (user, host, port) => JSON.stringify([user, host.toLowerCase(), port]);
var failure = (message, status = 400) => Object.assign(new Error(message), { status });
var digest = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");
var selectable = (row) => row.action === "create" || row.action === "update";
function parseJump(raw) {
  const match = /^(?:([^\s@,:]+)@)?(\[[^\]]+\]|[^\s@,:]+)(?::(\d+))?$/.exec(raw);
  if (!match) throw failure(`\u65E0\u6548 ProxyJump \u5F15\u7528\uFF1A${raw}`);
  const port = match[3] === void 0 ? void 0 : Number(match[3]);
  if (port !== void 0 && (!Number.isInteger(port) || port < 1 || port > 65535)) {
    throw failure(`ProxyJump \u7AEF\u53E3\u65E0\u6548\uFF1A${raw}`);
  }
  return { alias: match[2].replace(/^\[|\]$/g, ""), user: match[1], port };
}
function sections(text) {
  const result = [];
  let current;
  for (const raw of text.split(/\r?\n/)) {
    const canonical = raw.replace(/^(\s*[A-Za-z][\w]*)\s*=\s*/, "$1 ");
    const line = canonical.replace(/#.*$/, "").trim();
    const host = /^host\s+(.+)$/i.exec(line);
    if (host) {
      current = { text: canonical, names: host[1].split(/\s+/), badPort: false, unsupported: false };
      result.push(current);
    } else if (/^match\s/i.test(line)) {
      current = void 0;
    } else if (current) {
      current.text += `
${canonical}`;
      const port = /^port\s+(.+)$/i.exec(line);
      if (port && (!/^\d+$/.test(port[1]) || Number(port[1]) < 1 || Number(port[1]) > 65535)) current.badPort = true;
      if (/^proxycommand\s+(?!none$)/i.test(line)) current.unsupported = true;
    }
  }
  return result;
}
function planImport(text, hosts) {
  const nodes = /* @__PURE__ */ new Map();
  const endpoints = /* @__PURE__ */ new Map();
  const aliases = /* @__PURE__ */ new Map();
  const warnings = [];
  const addAlias = (alias, node) => {
    const key = alias.toLowerCase();
    const values = aliases.get(key) ?? /* @__PURE__ */ new Set();
    values.add(node);
    aliases.set(key, values);
  };
  const add = (source, extraError, dependency = false) => {
    const host = source.hostname ?? source.alias;
    const username = source.user ?? "";
    const port = source.port ?? 22;
    const key = endpoint(username, host, port);
    const found = endpoints.get(key);
    if (found) {
      found.error ??= extraError;
      if ((found.source?.proxyJump ?? "").toLowerCase() !== (source.proxyJump ?? "").toLowerCase()) {
        found.error = "\u540C\u4E00\u8FDE\u63A5\u7AEF\u70B9\u6709\u4E0D\u540C ProxyJump\uFF0C\u65E0\u6CD5\u7528\u5355\u4E00\u8DF3\u677F\u5173\u8054\u8868\u793A";
      }
      found.row.aliases = [.../* @__PURE__ */ new Set([...found.row.aliases, ...source.aliases])];
      for (const alias of source.aliases) addAlias(alias, found);
      return found;
    }
    const matches = hosts.filter((h) => endpoint(h.username, h.host, h.port) === key);
    const existing = matches.length === 1 ? matches[0] : void 0;
    const name2 = source.aliases.find((n) => !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(n)) ?? source.alias;
    const node = {
      row: {
        id: existing ? `host:${existing.id}` : `candidate:${nodes.size}`,
        name: name2,
        aliases: [...source.aliases],
        host,
        username,
        port,
        proxyJump: source.proxyJump,
        action: "create",
        reason: dependency ? "ProxyJump \u5FC5\u9700\u4F9D\u8D56" : "\u53EF\u65B0\u589E",
        dependencies: []
      },
      source,
      existing,
      input: {
        name: name2,
        host,
        username,
        port,
        auth: "key",
        keyPath: source.identityFile ?? "~/.ssh/id_ed25519",
        tags: ["ssh-config"],
        ...source.proxyJump ? { notes: `SSH ProxyJump: ${source.proxyJump}` } : {}
      },
      error: extraError
    };
    if (matches.length > 1) node.error = "\u53F0\u8D26\u6709\u591A\u4E2A\u76F8\u540C\u8FDE\u63A5\u7AEF\u70B9\uFF0C\u65E0\u6CD5\u786E\u5B9A\u8981\u5173\u8054\u7684\u4E3B\u673A";
    if (!username.trim()) node.error ??= "\u7F3A\u5C11\u7528\u6237\u540D\uFF08\u672A\u63A8\u6D4B\u672C\u673A\u7528\u6237\u540D\u6216\u901A\u914D\u914D\u7F6E\uFF09";
    if (!host.trim() || /[\s*?%]/.test(host)) node.error ??= "HostName \u65E0\u6548\u6216\u542B\u672A\u5C55\u5F00\u7684\u901A\u914D/\u53D8\u91CF";
    if (GIT_HOSTS.has(host.toLowerCase()) || /^(github|gitlab|gitee)\./i.test(host) || username === "git") {
      node.row.action = "skip";
      node.row.reason = "Git \u6258\u7BA1 SSH \u7AEF\u70B9\uFF0C\u4E0D\u662F\u53EF\u7BA1\u7406\u670D\u52A1\u5668";
      node.excluded = true;
      node.error = void 0;
    }
    nodes.set(node.row.id, node);
    endpoints.set(key, node);
    for (const alias of source.aliases) addAlias(alias, node);
    return node;
  };
  for (const block of sections(text)) {
    const patterns = block.names.filter((name2) => /[*?!]/.test(name2));
    const names = block.names.filter((name2) => !/[*?!]/.test(name2));
    if (patterns.length) {
      const id = `pattern:${nodes.size}`;
      nodes.set(id, { row: {
        id,
        name: patterns.join(" "),
        aliases: patterns,
        host: "",
        username: "",
        port: 22,
        action: "skip",
        reason: "\u901A\u914D\u6216\u5426\u5B9A Host \u89C4\u5219\u4E0D\u4F1A\u4F5C\u4E3A\u4E3B\u673A\u5BFC\u5165\uFF0C\u4E5F\u4E0D\u5C55\u5F00\u9ED8\u8BA4\u503C",
        dependencies: []
      } });
    }
    if (!names.length) continue;
    const source = parseSshConfig(`Host ${names.join(" ")}
${block.text.split("\n").slice(1).join("\n")}`).candidates[0];
    if (source) {
      const jumpLine = block.text.split("\n").map((line) => /^\s*proxyjump\s+(.+)$/i.exec(line.replace(/#.*$/, ""))).filter((match) => match !== null).at(-1);
      if (jumpLine) source.proxyJump = jumpLine[1].trim();
      add(source, block.badPort ? "\u7AEF\u53E3\u5FC5\u987B\u662F 1\u201365535 \u7684\u6574\u6570" : block.unsupported ? "ProxyCommand \u65E0\u6CD5\u7528\u8DF3\u677F\u5173\u8054\u8868\u793A" : void 0);
    }
  }
  if (/^\s*include\s/im.test(text)) warnings.push("Include \u6587\u4EF6\u672A\u5C55\u5F00\uFF1B\u8BF7\u5C06\u9700\u8981\u5BFC\u5165\u7684 Host \u653E\u5165\u5F53\u524D SSH \u914D\u7F6E\u540E\u91CD\u65B0\u68C0\u6D4B\u3002");
  if (/^\s*match\s/im.test(text)) warnings.push("Match \u6761\u4EF6\u672A\u5C55\u5F00\uFF1B\u6761\u4EF6\u5185\u7684\u914D\u7F6E\u4E0D\u53C2\u4E0E\u5BFC\u5165\u3002");
  const existingNode = (host) => {
    const id = `host:${host.id}`;
    const found = nodes.get(id);
    if (found) return found;
    const node = { existing: host, row: {
      id,
      name: host.name,
      aliases: [],
      host: host.host,
      username: host.username,
      port: host.port,
      action: "skip",
      reason: "\u5DF2\u6709\u8DF3\u677F\u4E3B\u673A\uFF0C\u65E0\u9700\u4FEE\u6539",
      dependencies: []
    } };
    nodes.set(id, node);
    return node;
  };
  const resolve = (token) => {
    const ref = parseJump(token);
    let choices = [...aliases.get(ref.alias.toLowerCase()) ?? []];
    if (!choices.length) {
      const matches = hosts.filter((h) => (h.name.toLowerCase() === ref.alias.toLowerCase() || h.host.toLowerCase() === ref.alias.toLowerCase()) && (ref.user === void 0 || ref.user === h.username) && (ref.port === void 0 || ref.port === h.port));
      choices = matches.map(existingNode);
    }
    if (choices.length !== 1) throw failure(choices.length ? `ProxyJump \u5F15\u7528\u4E0D\u552F\u4E00\uFF1A${token}` : `ProxyJump \u5F15\u7528\u4E0D\u5B58\u5728\uFF1A${token}`);
    const base = choices[0];
    if (base.error && !base.error.startsWith("\u7F3A\u5C11\u7528\u6237\u540D")) throw failure(`\u8DF3\u677F\u4E0D\u53EF\u5BFC\u5165\uFF1A${base.row.name}\uFF08${base.error}\uFF09`);
    const user = ref.user ?? base.row.username;
    const port = ref.port ?? base.row.port;
    if (user === base.row.username && port === base.row.port) return base;
    if (!base.source) throw failure(`ProxyJump \u7528\u6237\u6216\u7AEF\u53E3\u4E0E\u5DF2\u6709\u4E3B\u673A\u4E0D\u5339\u914D\uFF1A${token}`);
    const key = endpoint(user, base.row.host, port);
    return endpoints.get(key) ?? add({ ...base.source, alias: token, aliases: [], user, port }, void 0, true);
  };
  for (const node of nodes.values()) {
    if (!node.source || node.error || node.row.action === "skip") continue;
    const raw = node.source.proxyJump;
    if (!raw) continue;
    if (raw.toLowerCase() === "none") {
      node.explicitNone = true;
      continue;
    }
    try {
      const tokens = raw.split(",").map((token) => token.trim());
      if (tokens.some((token) => !token) || tokens.some((token) => token.toLowerCase() === "none")) throw failure("ProxyJump none \u4E0D\u80FD\u4E0E\u5176\u4ED6\u8DF3\u677F\u6DF7\u7528");
      node.route = tokens.map((token) => resolve(token).row.id);
      if ((/* @__PURE__ */ new Set([node.row.id, ...node.route])).size !== node.route.length + 1) throw failure("ProxyJump \u81EA\u6307\u6216\u94FE\u5185\u91CD\u590D\u4E3B\u673A");
      node.jump = node.route.at(-1);
    } catch (error) {
      node.error = error.message;
    }
  }
  const claims = /* @__PURE__ */ new Map();
  for (const owner of nodes.values()) {
    if (owner.error) continue;
    for (let i = 1; i < (owner.route?.length ?? 0); i += 1) {
      const id = owner.route[i];
      const jump = owner.route[i - 1];
      const intermediate = nodes.get(id);
      const own = intermediate.jump ?? (intermediate.existing?.jumpHostId ? `host:${intermediate.existing.jumpHostId}` : void 0);
      if (intermediate.explicitNone || own !== void 0 && own !== jump) {
        owner.error = `\u8DF3\u677F\u94FE\u51B2\u7A81\uFF1A${intermediate.row.name} \u5DF2\u6709\u4E0D\u540C\u8DF3\u677F\u6216\u663E\u5F0F none`;
      }
      const values = claims.get(id) ?? [];
      values.push({ owner, jump });
      claims.set(id, values);
    }
  }
  for (const values of claims.values()) {
    const valid = values.filter(({ owner }) => !owner.error);
    if (new Set(valid.map(({ jump }) => jump)).size > 1) {
      for (const { owner } of valid) owner.error = "\u591A\u4E2A ProxyJump \u94FE\u8981\u6C42\u540C\u4E00\u4E3B\u673A\u4F7F\u7528\u4E0D\u540C\u8DF3\u677F\uFF0C\u65E0\u6CD5\u7528\u5355\u4E00\u5173\u8054\u8868\u793A";
    }
  }
  for (const [id, values] of claims) {
    const active = values.find(({ owner }) => !owner.error);
    if (active) nodes.get(id).jump = active.jump;
  }
  for (const node of nodes.values()) {
    const old = node.existing?.jumpHostId;
    if (old && (node.jump && node.jump !== `host:${old}` || node.explicitNone)) {
      node.error ??= "\u5DF2\u6709\u4E3B\u673A\u4F7F\u7528\u4E0D\u540C\u8DF3\u677F\uFF1B\u4FDD\u7559\u7528\u6237\u5173\u8054\uFF0C\u8BF7\u624B\u52A8\u5904\u7406\u540E\u91CD\u65B0\u68C0\u6D4B";
    }
  }
  const walk = (id, seen) => {
    if (seen.has(id)) throw failure("ProxyJump \u5B58\u5728\u5FAA\u73AF\u5F15\u7528");
    const node = nodes.get(id);
    if (!node) {
      const host = hosts.find((h) => `host:${h.id}` === id);
      if (!host) throw failure("\u8DF3\u677F\u94FE\u5F15\u7528\u4E0D\u5B58\u5728");
      if (host.jumpHostId) walk(`host:${host.jumpHostId}`, /* @__PURE__ */ new Set([...seen, id]));
      return;
    }
    if (node.error) throw failure(node.error);
    if (node.excluded || !node.existing && (node.row.action === "skip" || !node.input)) throw failure(`\u8DF3\u677F\u4E0D\u53EF\u5BFC\u5165\uFF1A${node.row.name}`);
    const jump = node.jump ?? (node.existing?.jumpHostId ? `host:${node.existing.jumpHostId}` : void 0);
    if (jump) walk(jump, /* @__PURE__ */ new Set([...seen, id]));
  };
  for (const node of nodes.values()) {
    if (!node.source && !node.existing) continue;
    if (!node.error && node.row.action !== "skip") {
      try {
        walk(node.row.id, /* @__PURE__ */ new Set());
      } catch (error) {
        node.error = error.message;
      }
    }
  }
  for (const node of nodes.values()) {
    if (node.error) {
      node.row.action = "invalid";
      node.row.reason = node.error;
      continue;
    }
    if (node.row.action === "skip" && (!node.existing || node.excluded)) continue;
    if (node.existing) {
      node.row.action = node.jump && !node.existing.jumpHostId ? "update" : "skip";
      node.row.reason = node.row.action === "update" ? "\u5DF2\u6709\u4E3B\u673A\uFF0C\u53EF\u8865\u5145\u8DF3\u677F\u5173\u8054\uFF08\u4FDD\u7559\u5176\u4F59\u8BBE\u7F6E\uFF09" : "\u5DF2\u5728\u53F0\u8D26\u4E2D\uFF0C\u65E0\u9700\u4FEE\u6539";
    }
    if (node.jump) node.row.dependencies = [node.jump];
    if (node.row.action === "create" && node.jump) node.row.reason = "\u53EF\u65B0\u589E\uFF1B\u5FC5\u9700\u8DF3\u677F\u4F1A\u81EA\u52A8\u5305\u542B";
  }
  const preview = {
    fingerprint: digest({ text, hosts: [...hosts].sort((a, b) => a.id.localeCompare(b.id)) }),
    candidates: [...nodes.values()].map((node) => node.row),
    warnings
  };
  return { preview, nodes, hosts };
}
async function execute(store, plan, request, onUpdated) {
  if (request.fingerprint !== plan.preview.fingerprint) throw failure("SSH \u914D\u7F6E\u6216\u53F0\u8D26\u5DF2\u53D8\u66F4\uFF0C\u8BF7\u91CD\u65B0\u68C0\u6D4B\u540E\u786E\u8BA4", 409);
  if (!Array.isArray(request.selectedIds) || request.selectedIds.length === 0 || request.selectedIds.length > plan.nodes.size || !request.selectedIds.every((id) => typeof id === "string") || new Set(request.selectedIds).size !== request.selectedIds.length) {
    throw failure("\u8BF7\u9009\u62E9\u6709\u6548\u7684\u5BFC\u5165\u6761\u76EE");
  }
  const selected = /* @__PURE__ */ new Set();
  const order = [];
  const include = (id) => {
    if (selected.has(id)) return;
    const node = plan.nodes.get(id);
    if (!node || node.error) throw failure(`\u9009\u62E9\u6216\u8DF3\u677F\u4F9D\u8D56\u65E0\u6548\uFF1A${node?.row.name ?? id}`);
    selected.add(id);
    for (const dependency of node.row.dependencies) include(dependency);
    if (selectable(node.row)) order.push(node);
  };
  for (const id of request.selectedIds) {
    const row = plan.nodes.get(id)?.row;
    if (!row || !selectable(row)) throw failure(`\u6761\u76EE\u4E0D\u53EF\u9009\u62E9\uFF1A${row?.name ?? id}`);
    include(id);
  }
  const ids = new Map([...plan.nodes.values()].map((node) => [node.row.id, node.existing?.id ?? node.row.id]));
  const simulated = new Map(plan.hosts.map((host) => [host.id, host]));
  for (const node of order) {
    const jumpHostId = node.jump ? ids.get(node.jump) : void 0;
    const input = node.existing ? { jumpHostId } : { ...node.input, jumpHostId };
    const { fields } = normalizeInput(input);
    simulated.set(ids.get(node.row.id), { ...node.existing ?? { id: node.row.id, createdAt: "" }, ...fields });
  }
  for (const node of order) {
    const host = simulated.get(ids.get(node.row.id));
    assertJumpTarget(host.id, host.jumpHostId, [...simulated.values()]);
  }
  const result = {
    createdCount: 0,
    updatedCount: 0,
    skippedCount: plan.preview.candidates.filter((row) => !order.some((node) => node.row.id === row.id)).length,
    includedDependencies: order.filter((node) => !request.selectedIds.includes(node.row.id)).length
  };
  for (const node of order) {
    const jumpHostId = node.jump ? ids.get(node.jump) : void 0;
    try {
      if (node.existing) {
        await store.update(node.existing.id, { jumpHostId });
        result.updatedCount += 1;
        onUpdated?.(node.existing.id);
      } else {
        const entry = await store.create({ ...node.input, jumpHostId });
        ids.set(node.row.id, entry.id);
        result.createdCount += 1;
      }
    } catch {
      result.error = `\u5199\u5165\u300C${node.row.name}\u300D\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u68C0\u6D4B\u6838\u5BF9\u53F0\u8D26\u540E\u91CD\u8BD5`;
      result.skippedCount += order.length - result.createdCount - result.updatedCount;
      return result;
    }
  }
  return result;
}
function createSshImporter(store, readConfig = () => readFile3(join2(homedir2(), ".ssh", "config"), "utf8"), onUpdated) {
  let writing = false;
  const readPlan = async () => {
    let text;
    try {
      text = await readConfig();
    } catch {
      throw failure("\u65E0\u6CD5\u8BFB\u53D6 SSH \u914D\u7F6E\uFF0C\u8BF7\u68C0\u67E5\u914D\u7F6E\u6587\u4EF6\u662F\u5426\u5B58\u5728\u4E14\u53EF\u8BFB");
    }
    return planImport(text, store.list());
  };
  return {
    async preview() {
      return (await readPlan()).preview;
    },
    async confirm(request) {
      if (writing) throw failure("\u5BFC\u5165\u6B63\u5728\u6267\u884C\uFF0C\u8BF7\u7B49\u5F85\u7ED3\u679C", 409);
      writing = true;
      try {
        return await execute(store, await readPlan(), request, onUpdated);
      } finally {
        writing = false;
      }
    }
  };
}

// src/server/auth.ts
var unavailable = { status: 503, error: "\u5BBF\u4E3B\u8BF7\u6C42\u9274\u6743\u4E0D\u53EF\u7528" };
var loginRequired = { status: 401, error: "\u8BF7\u5148\u767B\u5F55 DSH" };
function isLoopback(req) {
  const remote = req.socket.remoteAddress ?? "";
  return remote === "127.0.0.1" || remote === "::1" || remote === "::ffff:127.0.0.1";
}
function requestRejection(req, connection, peer) {
  if (!isLoopback(req)) return { status: 403, error: "\u4EC5\u5141\u8BB8\u672C\u673A\u8BBF\u95EE" };
  if (peer !== void 0) {
    if (typeof peer?.signal?.aborted !== "boolean" || typeof peer.principal?.kind !== "string") return unavailable;
    if (peer.signal.aborted) return loginRequired;
    if (peer.principal.kind !== "owner") return { status: 403, error: "\u4EC5 DSH \u6240\u6709\u8005\u53EF\u8BBF\u95EE" };
    return void 0;
  }
  try {
    if (typeof connection?.requestRejection !== "function") return unavailable;
    const status = connection.requestRejection(req);
    if (status === void 0) return void 0;
    if (status === 401) return loginRequired;
    if (status === 403) return { status, error: "\u8BF7\u6C42\u6765\u6E90\u4E0D\u53D7\u4FE1\u4EFB" };
  } catch {
  }
  return unavailable;
}

// src/server/probe.ts
var PROBE_SCRIPT = [
  'echo "@@OS@@"',
  "uname -s 2>/dev/null",
  "if [ -r /etc/os-release ]; then",
  '  grep PRETTY_NAME /etc/os-release 2>/dev/null | sed -n "1p"',
  "fi",
  'echo "@@UP@@"',
  "if [ -r /proc/uptime ]; then",
  "  cat /proc/uptime",
  "else",
  "  uptime 2>/dev/null",
  "fi",
  'echo "@@CORES@@"',
  "if [ -r /proc/cpuinfo ]; then",
  '  grep -c "^processor" /proc/cpuinfo 2>/dev/null',
  "elif command -v getconf >/dev/null 2>&1; then",
  "  getconf _NPROCESSORS_ONLN 2>/dev/null",
  "else",
  "  sysctl -n hw.ncpu 2>/dev/null",
  "fi",
  'echo "@@NET1@@"',
  "if [ -r /proc/net/dev ]; then",
  "  cat /proc/net/dev",
  "elif command -v netstat >/dev/null 2>&1; then",
  `  netstat -ibn 2>/dev/null | awk 'NR==1 { for (i=1;i<=NF;i++) { if ($i=="Ibytes") ib=i; if ($i=="Obytes") ob=i } next } ib>0 && ob>0 && $0 ~ /<Link/ { print "net", $1, $ib, $ob }'`,
  "fi",
  'echo "@@CPU@@"',
  "if [ -r /proc/stat ]; then",
  "  read -r _ u1 n1 s1 i1 w1 _rest1 < /proc/stat",
  "  sleep 1",
  "  read -r _ u2 n2 s2 i2 w2 _rest2 < /proc/stat",
  '  echo "procstat $u1 $n1 $s1 $i1 $w1 $u2 $n2 $s2 $i2 $w2"',
  'elif c1=$(sysctl -n kern.cp_time 2>/dev/null) && [ -n "$c1" ]; then',
  "  sleep 1",
  "  c2=$(sysctl -n kern.cp_time 2>/dev/null)",
  '  echo "cp_time $c1 $c2"',
  "else",
  '  top -l 2 2>/dev/null | grep -i "CPU usage" | tail -n 1',
  "fi",
  'echo "@@NET2@@"',
  "if [ -r /proc/net/dev ]; then",
  "  cat /proc/net/dev",
  "elif command -v netstat >/dev/null 2>&1; then",
  `  netstat -ibn 2>/dev/null | awk 'NR==1 { for (i=1;i<=NF;i++) { if ($i=="Ibytes") ib=i; if ($i=="Obytes") ob=i } next } ib>0 && ob>0 && $0 ~ /<Link/ { print "net", $1, $ib, $ob }'`,
  "fi",
  'echo "@@MEM@@"',
  "if [ -r /proc/meminfo ]; then",
  '  grep -E "^(MemTotal|MemAvailable|MemFree|Buffers|Cached):" /proc/meminfo',
  "else",
  "  vm_stat 2>/dev/null",
  "  sysctl -n hw.memsize 2>/dev/null",
  "  phys=$(sysctl -n hw.physmem 2>/dev/null)",
  "  pgsz=$(sysctl -n hw.pagesize 2>/dev/null)",
  "  free=$(sysctl -n vm.stats.vm.v_free_count 2>/dev/null)",
  '  if [ -z "$free" ]; then',
  "    free=$(sysctl -n vm.uvmexp.free 2>/dev/null)",
  "  fi",
  "  inact=$(sysctl -n vm.stats.vm.v_inactive_count 2>/dev/null)",
  '  if [ -z "$inact" ]; then',
  "    inact=$(sysctl -n vm.uvmexp.inactive 2>/dev/null)",
  "  fi",
  '  if [ -n "$phys" ] && [ -n "$free" ]; then',
  '    echo "physmem $phys ${pgsz:-4096} $free ${inact:-0}"',
  "  fi",
  "fi",
  'echo "@@DISK@@"',
  "df -P / 2>/dev/null | tail -n 1"
].join("\n");
var SAR_SCRIPT = [
  "LC_ALL=C sar -u 2>/dev/null",
  'echo "@@SAR-R@@"',
  "LC_ALL=C sar -r 2>/dev/null"
].join("\n");
var WINDOWS_PROBE_SCRIPT = [
  "$ProgressPreference='SilentlyContinue'",
  "$ErrorActionPreference='SilentlyContinue'",
  "[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false",
  "$os=Get-CimInstance Win32_OperatingSystem",
  "$cs=Get-CimInstance Win32_ComputerSystem",
  "$cpu=@(Get-CimInstance Win32_Processor)",
  '$ld=Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Sort-Object DeviceID | Select-Object -First 1',
  "Write-Output '@@OS@@'",
  "Write-Output 'Windows'",
  "$cap=[string]$os.Caption",
  "if ([string]::IsNullOrWhiteSpace($cap)) { $cap='Windows' }",
  `Write-Output ('PRETTY_NAME="' + $cap + '"')`,
  "Write-Output '@@UP@@'",
  "$boot=[datetime]$os.LastBootUpTime",
  "Write-Output ([int]((Get-Date)-$boot).TotalSeconds)",
  "Write-Output '@@CORES@@'",
  "$cores=$cs.NumberOfLogicalProcessors",
  "if ($null -eq $cores -or $cores -eq 0) { $cores=$cs.NumberOfProcessors }",
  "Write-Output $cores",
  "Write-Output '@@CPU@@'",
  "$avg=($cpu | ForEach-Object { $_.LoadPercentage } | Measure-Object -Average).Average",
  "if ($null -eq $avg) { $avg=0 }",
  "Write-Output ('winload=' + [int][math]::Round($avg))",
  "Write-Output '@@MEM@@'",
  "Write-Output ('MemTotal: ' + $os.TotalVisibleMemorySize + ' kB')",
  "Write-Output ('MemFree: ' + $os.FreePhysicalMemory + ' kB')",
  "Write-Output '@@DISK@@'",
  "if ($null -ne $ld -and $ld.Size -gt 0) {",
  "  $pct=[int][math]::Round((($ld.Size-$ld.FreeSpace)*100.0)/$ld.Size)",
  "  $totalK=[int64]($ld.Size/1024)",
  "  $usedK=[int64](($ld.Size-$ld.FreeSpace)/1024)",
  "  $freeK=[int64]($ld.FreeSpace/1024)",
  "  Write-Output ($ld.DeviceID + ' ' + $totalK + ' ' + $usedK + ' ' + $freeK + ' ' + $pct + '% ' + $ld.DeviceID + '\\')",
  "}",
  "Write-Output '@@NET1@@'",
  "Get-CimInstance Win32_PerfRawData_Tcpip_NetworkInterface | ForEach-Object {",
  "  if ($null -ne $_.BytesReceivedPersec) {",
  "    Write-Output ('net ' + $_.Name + ' ' + [uint64]$_.BytesReceivedPersec + ' ' + [uint64]$_.BytesSentPersec)",
  "  }",
  "}"
].join("\n");
function encodePowerShell(script) {
  return Buffer.from(script, "utf16le").toString("base64");
}
var WINDOWS_PROBE_COMMAND = [
  "cmd.exe /c",
  "powershell.exe",
  "-NoProfile",
  "-NonInteractive",
  "-ExecutionPolicy Bypass",
  "-EncodedCommand",
  encodePowerShell(WINDOWS_PROBE_SCRIPT)
].join(" ");
function hasUsefulMetrics(parsed) {
  return parsed.cpuPercent !== void 0 || parsed.memPercent !== void 0;
}
function section(text, marker) {
  const idx = text.indexOf(marker);
  if (idx < 0) return "";
  const rest = text.slice(idx + marker.length);
  const end = rest.indexOf("@@");
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}
function num(v) {
  if (v === void 0) return void 0;
  const n = Number(v);
  return Number.isFinite(n) ? n : void 0;
}
function pctClamp(n) {
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}
function meminfoKb(sectionText, key) {
  const m = new RegExp(`^${key}:\\s+(\\d+)`, "im").exec(sectionText);
  return num(m?.[1]);
}
function formatUptimeSeconds(sec) {
  if (!Number.isFinite(sec) || sec < 0) return void 0;
  const s = Math.floor(sec);
  const days = Math.floor(s / 86400);
  const hours = Math.floor(s % 86400 / 3600);
  const mins = Math.floor(s % 3600 / 60);
  if (days > 0) return `${String(days)} days, ${String(hours)}:${String(mins).padStart(2, "0")}`;
  if (hours > 0) return `${String(hours)}:${String(mins).padStart(2, "0")}`;
  return `${String(mins)} min`;
}
function parseProcstat(cpuSection) {
  const m = /procstat\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(cpuSection);
  if (m === null) return void 0;
  const vals = m.slice(1).map(Number);
  if (vals.some((n) => !Number.isFinite(n))) return void 0;
  const t1 = vals[0] + vals[1] + vals[2] + vals[3] + vals[4];
  const t2 = vals[5] + vals[6] + vals[7] + vals[8] + vals[9];
  const idle = vals[8] - vals[3];
  const total = t2 - t1;
  if (total <= 0) return void 0;
  return pctClamp((1 - idle / total) * 100);
}
function parseCpTime(cpuSection) {
  const line = cpuSection.split("\n").map((l) => l.trim()).find((l) => l.startsWith("cp_time"));
  if (line === void 0) return void 0;
  const nums = line.replace(/^cp_time\s+/i, "").split(/[^\d.]+/).filter((p) => p.length > 0).map(Number);
  if (nums.length < 10 || nums.some((n) => !Number.isFinite(n))) return void 0;
  const a = nums.slice(0, 5);
  const b = nums.slice(5, 10);
  const t1 = a.reduce((s, n) => s + n, 0);
  const t2 = b.reduce((s, n) => s + n, 0);
  const idle = b[4] - a[4];
  const total = t2 - t1;
  if (total <= 0) return void 0;
  return pctClamp((1 - idle / total) * 100);
}
function parseWinLoad(cpuSection) {
  const m = /winload=(\d+)/.exec(cpuSection);
  if (m === null) return void 0;
  const n = Number(m[1]);
  return Number.isFinite(n) ? pctClamp(n) : void 0;
}
function parsePhysmem(memSection) {
  const m = /physmem\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)/.exec(memSection);
  if (m === null) return void 0;
  const total = Number(m[1]);
  const pageSize = Number(m[2]);
  const freePages = Number(m[3]);
  const inactPages = Number(m[4]);
  if (!Number.isFinite(total) || total <= 0) return void 0;
  const psz = pageSize > 0 ? pageSize : 4096;
  const freeBytes = (freePages + inactPages) * psz;
  return pctClamp((1 - freeBytes / total) * 100);
}
function isCountedNetIface(name2) {
  const n = name2.trim().replace(/:$/, "").toLowerCase();
  if (n.length === 0) return false;
  if (n.includes("loopback") || n.includes("isatap") || n.includes("teredo") || n.includes("wan miniport") || n.includes("bluetooth") || n.includes("pseudo") || n.startsWith("docker") || n.startsWith("veth") && !n.startsWith("vethernet")) {
    return false;
  }
  return !/^(lo\d*|br-|tun\d*$|tap\d*$|wg\d*$|utun\d*|awdl\d*|llw\d*|sit\d*$|dummy\d*|virbr|cni|flannel|cali|kube-|fwbr|fwln|fwpr|nodelocaldns|vnet\d*|lxcbr|gif\d*|stf\d*|pflog|pfsync|zt)/.test(n);
}
function addIface(acc, name2, rx, tx) {
  if (!isCountedNetIface(name2)) return false;
  if (!Number.isFinite(rx) || !Number.isFinite(tx) || rx < 0 || tx < 0) return false;
  acc.rx += rx;
  acc.tx += tx;
  return true;
}
function parseProcNetDevLine(line, acc) {
  const m = /^\s*([^:]+):\s*(\d+)\s+(?:\d+\s+){7}(\d+)/.exec(line);
  if (m === null) return false;
  return addIface(acc, m[1], Number(m[2]), Number(m[3]));
}
function parseNetstatLinkLine(line, acc) {
  if (!/<Link/i.test(line)) return false;
  const tokens = line.trim().split(/\s+/);
  if (tokens.length < 10) return false;
  const name2 = tokens[0];
  const ibytes = Number(tokens[tokens.length - 5]);
  const obytes = Number(tokens[tokens.length - 2]);
  return addIface(acc, name2, ibytes, obytes);
}
function parseWinNetLine(line, acc) {
  const m = /^net\s+(.+)\s+(\d+)\s+(\d+)\s*$/.exec(line);
  if (m === null) return false;
  return addIface(acc, m[1], Number(m[2]), Number(m[3]));
}
function parseNetSection(text) {
  const acc = { rx: 0, tx: 0 };
  let seen = false;
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("Inter-") || trimmed.startsWith("face ")) continue;
    if (parseProcNetDevLine(line, acc) || parseNetstatLinkLine(line, acc) || parseWinNetLine(line, acc)) {
      seen = true;
    }
  }
  if (!seen) return void 0;
  return acc;
}
function rateBps(a, b, dtSec) {
  if (!(dtSec > 0) || b < a) return void 0;
  return Math.round((b - a) / dtSec);
}
function applyNet(result, text) {
  const n2 = parseNetSection(section(text, "@@NET2@@"));
  const n1 = parseNetSection(section(text, "@@NET1@@"));
  const latest = n2 ?? n1;
  if (latest === void 0) return;
  result.netRxBytes = latest.rx;
  result.netTxBytes = latest.tx;
  if (n1 !== void 0 && n2 !== void 0) {
    const rx = rateBps(n1.rx, n2.rx, 1);
    const tx = rateBps(n1.tx, n2.tx, 1);
    if (rx !== void 0) result.netRxBps = rx;
    if (tx !== void 0) result.netTxBps = tx;
  }
}
function parseProbeOutput(raw) {
  const text = raw.replace(/\r/g, "");
  const result = {};
  const osSection = section(text, "@@OS@@");
  const pretty = /PRETTY_NAME="?([^"\n]+)"?/.exec(osSection)?.[1];
  const unameLine = osSection.split("\n").map((l) => l.trim()).find((l) => /^(Linux|Darwin|FreeBSD|OpenBSD|NetBSD|Windows|MINGW|MSYS|CYGWIN)/.test(l));
  if (pretty !== void 0) result.osName = pretty;
  else if (unameLine === "Darwin") result.osName = "macOS";
  else if (unameLine !== void 0 && /^(Windows|MINGW|MSYS|CYGWIN)/.test(unameLine)) result.osName = "Windows";
  else if (unameLine !== void 0) result.osName = unameLine;
  const upSection = section(text, "@@UP@@");
  const procUp = /^(\d+(?:\.\d+)?)(?:\s|$)/.exec(upSection.trim());
  if (procUp !== null && !/\bup\s+/i.test(upSection)) {
    const formatted = formatUptimeSeconds(Number(procUp[1]));
    if (formatted !== void 0) result.uptimeText = formatted;
  } else {
    const upMatch = /\bup\s+(.+?),?\s*\n?\s*(\d+\s+users?|$)/i.exec(upSection.replace(/\s+/g, " "));
    if (upMatch !== null) {
      const seg = upMatch[1].trim().replace(/,\s*$/, "");
      if (seg.length > 0 && seg.length < 64) result.uptimeText = seg;
    }
  }
  const coresRaw = section(text, "@@CORES@@").split("\n")[0];
  const cores = num(coresRaw?.trim());
  if (cores !== void 0 && cores > 0) result.cores = Math.round(cores);
  const cpuSection = section(text, "@@CPU@@");
  const procCpu = parseProcstat(cpuSection);
  const cpTimeCpu = parseCpTime(cpuSection);
  const winCpu = parseWinLoad(cpuSection);
  if (procCpu !== void 0) {
    result.cpuPercent = procCpu;
  } else if (cpTimeCpu !== void 0) {
    result.cpuPercent = cpTimeCpu;
  } else if (winCpu !== void 0) {
    result.cpuPercent = winCpu;
  } else {
    const linuxCpu = /Cpu\(s\):\s*([\d.]+)\s*us,\s*([\d.]+)\s*sy/i.exec(cpuSection);
    const darwinCpu = /CPU usage:\s*([\d.]+)%\s*user,\s*([\d.]+)%\s*sys/i.exec(cpuSection);
    if (linuxCpu !== null) {
      const total = Number(linuxCpu[1]) + Number(linuxCpu[2]);
      if (Number.isFinite(total)) result.cpuPercent = pctClamp(total);
    } else if (darwinCpu !== null) {
      const total = Number(darwinCpu[1]) + Number(darwinCpu[2]);
      if (Number.isFinite(total)) result.cpuPercent = pctClamp(total);
    }
  }
  const memSection = section(text, "@@MEM@@");
  const memTotal = meminfoKb(memSection, "MemTotal");
  const memAvail = meminfoKb(memSection, "MemAvailable");
  if (memTotal !== void 0 && memTotal > 0 && memAvail !== void 0) {
    result.memPercent = pctClamp((memTotal - memAvail) / memTotal * 100);
  } else if (memTotal !== void 0 && memTotal > 0) {
    const memFree = meminfoKb(memSection, "MemFree") ?? 0;
    const buffers = meminfoKb(memSection, "Buffers") ?? 0;
    const cached = meminfoKb(memSection, "Cached") ?? 0;
    result.memPercent = pctClamp((memTotal - memFree - buffers - cached) / memTotal * 100);
  } else {
    const freeLine = /^Mem:\s+(\d+)\s+(\d+)\s+(\d+)(?:\s+\d+\s+\d+\s+(\d+))?/im.exec(memSection);
    if (freeLine !== null) {
      const total = Number(freeLine[1]);
      const used = Number(freeLine[2]);
      const available = freeLine[4] !== void 0 ? Number(freeLine[4]) : void 0;
      if (total > 0) {
        const usedPct = available !== void 0 ? (total - available) / total * 100 : used / total * 100;
        result.memPercent = pctClamp(usedPct);
      }
    } else {
      const physPct = parsePhysmem(memSection);
      if (physPct !== void 0) {
        result.memPercent = physPct;
      } else {
        const totalBytes = num(/hw\.memsize|^(\d+)$/m.exec(memSection.split("\n").slice(-1)[0]?.trim() ?? "")?.[1]);
        const pagesFree = num(/Pages free:\s+(\d+)/.exec(memSection)?.[1]);
        const pagesInactive = num(/Pages inactive:\s+(\d+)/.exec(memSection)?.[1]);
        const pageSize = 16384;
        if (totalBytes !== void 0 && totalBytes > 0 && pagesFree !== void 0) {
          const freeBytes = (pagesFree + (pagesInactive ?? 0)) * pageSize;
          result.memPercent = pctClamp((1 - freeBytes / totalBytes) * 100);
        }
      }
    }
  }
  const diskSection = section(text, "@@DISK@@");
  const dfLine = diskSection.split("\n").map((l) => l.trim()).find((l) => /\d+%/.test(l));
  if (dfLine !== void 0) {
    const capNum = /(\d+)%/.exec(dfLine);
    if (capNum !== null) result.diskPercent = pctClamp(Number(capNum[1]));
  }
  applyNet(result, text);
  return result;
}

// src/server/wrap-command.ts
function looksLikeWindows(osName) {
  return osName !== void 0 && /windows/i.test(osName);
}
var SHELL_PREFIX = /^(powershell\.exe|pwsh(?:\.exe)?|cmd(?:\.exe)?)\b/i;
function wrapRemoteCommand(command, osName) {
  const trimmed = command.trim();
  if (trimmed.length === 0) throw new Error("command \u4E0D\u80FD\u4E3A\u7A7A");
  if (!looksLikeWindows(osName)) return trimmed;
  if (SHELL_PREFIX.test(trimmed)) return trimmed;
  const escaped = trimmed.replace(/'/g, "''");
  const script = [
    "$ProgressPreference='SilentlyContinue'",
    "$ErrorActionPreference='Continue'",
    "[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false",
    `cmd.exe /c '${escaped}'`
  ].join("\n");
  return [
    "cmd.exe /c",
    "powershell.exe",
    "-NoProfile",
    "-NonInteractive",
    "-ExecutionPolicy Bypass",
    "-EncodedCommand",
    encodePowerShell(script)
  ].join(" ");
}
function clampTimeoutMs(raw) {
  const n = raw === void 0 ? 6e4 : Number(raw);
  if (!Number.isFinite(n)) return 6e4;
  return Math.max(1e3, Math.min(3e5, Math.round(n)));
}
var MAX_CAPTURE = 32768;
function truncateCapture(text) {
  if (text.length <= MAX_CAPTURE) return { text, truncated: false };
  return { text: `${text.slice(0, MAX_CAPTURE)}
\u2026[truncated ${String(text.length - MAX_CAPTURE)} chars]`, truncated: true };
}

// src/server/inspect.ts
var INSPECT_TIMEOUT_MS = 25e3;
var SIGNIFICANT_VIRTUAL_BYTES = 1024 * 1024 * 1024;
var INSPECT_SCRIPT = [
  "LC_ALL=C",
  "export LC_ALL",
  'echo "@@INSP_OS@@"',
  "uname -s 2>/dev/null",
  "if [ -r /etc/os-release ]; then",
  '  grep PRETTY_NAME /etc/os-release 2>/dev/null | sed -n "1p"',
  "fi",
  'echo "@@INSP_LOAD@@"',
  "if [ -r /proc/loadavg ]; then",
  "  cat /proc/loadavg 2>/dev/null",
  "elif command -v sysctl >/dev/null 2>&1; then",
  "  sysctl -n vm.loadavg 2>/dev/null || uptime 2>/dev/null",
  "else",
  "  uptime 2>/dev/null",
  "fi",
  'echo "@@INSP_DISKS@@"',
  "if df -PTk >/dev/null 2>&1; then",
  "  df -PTk 2>/dev/null",
  "else",
  "  df -Pk 2>/dev/null",
  "fi",
  'echo "@@INSP_TOP_CPU@@"',
  "if ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pcpu >/dev/null 2>&1; then",
  "  ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pcpu 2>/dev/null | head -n 10",
  "elif ps -axo pid=,user=,%cpu=,%mem=,command= -r >/dev/null 2>&1; then",
  "  ps -axo pid=,user=,%cpu=,%mem=,command= -r 2>/dev/null | head -n 10",
  "else",
  "  ps -eo pid,user,pcpu,pmem,args 2>/dev/null | sed 1d | head -n 10",
  "fi",
  'echo "@@INSP_TOP_MEM@@"',
  "if ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pmem >/dev/null 2>&1; then",
  "  ps -eo pid=,user=,pcpu=,pmem=,args= --sort=-pmem 2>/dev/null | head -n 10",
  "elif ps -axo pid=,user=,%cpu=,%mem=,command= -m >/dev/null 2>&1; then",
  "  ps -axo pid=,user=,%cpu=,%mem=,command= -m 2>/dev/null | head -n 10",
  "else",
  "  ps -eo pid,user,pcpu,pmem,args 2>/dev/null | sed 1d | head -n 10",
  "fi",
  'echo "@@INSP_DOCKER@@"',
  "if command -v docker >/dev/null 2>&1; then",
  "  docker ps -a --format '{{.ID}}	{{.Names}}	{{.Image}}	{{.Status}}	{{.State}}' 2>/dev/null | head -n 50",
  "fi",
  'echo "@@INSP_FAILED@@"',
  "if command -v systemctl >/dev/null 2>&1; then",
  "  systemctl --failed --no-legend --no-pager --plain 2>/dev/null | head -n 50",
  "fi",
  'echo "@@INSP_PORTS@@"',
  "if command -v ss >/dev/null 2>&1; then",
  "  ss -tulnpH 2>/dev/null || ss -tulnp 2>/dev/null",
  "elif command -v netstat >/dev/null 2>&1; then",
  "  netstat -tulnp 2>/dev/null || lsof -i -P -n -sTCP:LISTEN 2>/dev/null",
  "elif command -v lsof >/dev/null 2>&1; then",
  "  lsof -i -P -n -sTCP:LISTEN 2>/dev/null",
  "fi"
].join("\n");
var WINDOWS_INSPECT_SCRIPT = [
  "$ProgressPreference='SilentlyContinue'",
  "$ErrorActionPreference='SilentlyContinue'",
  "[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false",
  "$os = Get-CimInstance Win32_OperatingSystem",
  "$totalMem = [double]($os.TotalVisibleMemorySize * 1024)",
  "Write-Output '@@INSP_OS@@'",
  "Write-Output 'Windows'",
  "$cap = [string]$os.Caption",
  "if ([string]::IsNullOrWhiteSpace($cap)) { $cap = 'Windows' }",
  `Write-Output ('PRETTY_NAME="' + $cap + '"')`,
  "Write-Output '@@INSP_DISKS@@'",
  'Get-CimInstance Win32_LogicalDisk -Filter "DriveType=3" | Sort-Object DeviceID | ForEach-Object {',
  "  if ($_.Size -gt 0) {",
  "    $totK = [int64]($_.Size / 1024)",
  "    $usedK = [int64](($_.Size - $_.FreeSpace) / 1024)",
  "    $freeK = [int64]($_.FreeSpace / 1024)",
  "    $pct = [int][math]::Round((($_.Size - $_.FreeSpace) * 100.0) / $_.Size)",
  '    $fs = if ($_.FileSystem) { $_.FileSystem } else { "NTFS" }',
  '    Write-Output ($_.DeviceID + " " + $fs + " " + $totK + " " + $usedK + " " + $freeK + " " + $pct + "% " + $_.DeviceID + "\\")',
  "  }",
  "}",
  "Write-Output '@@INSP_TOP_CPU@@'",
  "Get-Process | Sort-Object CPU -Descending | Select-Object -First 10 | ForEach-Object {",
  "  $cpu = if ($null -ne $_.CPU) { [math]::Round($_.CPU, 1) } else { 0 }",
  "  $mem = if ($totalMem -gt 0) { [math]::Round(($_.WorkingSet64 * 100.0) / $totalMem, 1) } else { 0 }",
  '  Write-Output ($_.Id.ToString() + " system " + $cpu + " " + $mem + " " + $_.ProcessName)',
  "}",
  "Write-Output '@@INSP_TOP_MEM@@'",
  "Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 10 | ForEach-Object {",
  "  $cpu = if ($null -ne $_.CPU) { [math]::Round($_.CPU, 1) } else { 0 }",
  "  $mem = if ($totalMem -gt 0) { [math]::Round(($_.WorkingSet64 * 100.0) / $totalMem, 1) } else { 0 }",
  '  Write-Output ($_.Id.ToString() + " system " + $cpu + " " + $mem + " " + $_.ProcessName)',
  "}",
  "Write-Output '@@INSP_DOCKER@@'",
  "if (Get-Command docker -ErrorAction SilentlyContinue) {",
  '  docker ps -a --format "{{.ID}}`t{{.Names}}`t{{.Image}}`t{{.Status}}`t{{.State}}" 2>$null | Select-Object -First 50',
  "}",
  "Write-Output '@@INSP_PORTS@@'",
  "Get-NetTCPConnection -State Listen 2>$null | Select-Object -First 100 | ForEach-Object {",
  "  $p = (Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue).ProcessName",
  '  $proc = if ($p) { $p + " (pid " + $_.OwningProcess + ")" } else { "" }',
  '  Write-Output ("winport tcp " + $_.LocalAddress + " " + $_.LocalPort + " " + $proc)',
  "}"
].join("\n");
var WINDOWS_INSPECT_COMMAND = [
  "cmd.exe /c",
  "powershell.exe",
  "-NoProfile",
  "-NonInteractive",
  "-ExecutionPolicy Bypass",
  "-EncodedCommand",
  encodePowerShell(WINDOWS_INSPECT_SCRIPT)
].join(" ");
function extractSection(text, marker) {
  const idx = text.indexOf(marker);
  if (idx < 0) return "";
  const rest = text.slice(idx + marker.length);
  const nextIdx = rest.indexOf("@@INSP_");
  return (nextIdx < 0 ? rest : rest.slice(0, nextIdx)).trim();
}
function parseOs(osSection) {
  if (osSection.length === 0) return void 0;
  const pretty = /PRETTY_NAME="?([^"\n]+)"?/.exec(osSection)?.[1]?.trim();
  if (pretty !== void 0 && pretty.length > 0) return pretty;
  const unameLine = osSection.split("\n").map((l) => l.trim()).find((l) => /^(Linux|Darwin|FreeBSD|OpenBSD|NetBSD|Windows|MINGW|MSYS|CYGWIN)/.test(l));
  if (unameLine === "Darwin") return "macOS";
  if (unameLine !== void 0 && /^(Windows|MINGW|MSYS|CYGWIN)/.test(unameLine)) return "Windows";
  return unameLine;
}
function parseLoadAvg(loadSection) {
  if (loadSection.length === 0) return void 0;
  const uptimeMatch = /load averages?:\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(loadSection);
  if (uptimeMatch !== null) {
    const vals = uptimeMatch.slice(1, 4).map(Number);
    if (vals.every(Number.isFinite)) return [vals[0], vals[1], vals[2]];
  }
  const plainMatch = /([\d.]+)\s+([\d.]+)\s+([\d.]+)/.exec(loadSection);
  if (plainMatch !== null) {
    const vals = plainMatch.slice(1, 4).map(Number);
    if (vals.every(Number.isFinite)) return [vals[0], vals[1], vals[2]];
  }
  return void 0;
}
var ALWAYS_NOISE_FS = /* @__PURE__ */ new Set([
  "devtmpfs",
  "devfs",
  "squashfs",
  "proc",
  "sysfs",
  "cgroup",
  "cgroup2",
  "autofs",
  "nsfs",
  "tracefs",
  "securityfs",
  "debugfs",
  "pstore",
  "mqueue",
  "hugetlbfs",
  "fusectl",
  "configfs",
  "binfmt_misc",
  "efivarfs",
  "devpts",
  "rpc_pipefs",
  "bpf",
  "udev"
]);
var CONDITIONAL_NOISE_FS = /* @__PURE__ */ new Set(["tmpfs", "overlay", "ramfs", "shm"]);
function isNoiseMount(mount) {
  return mount.startsWith("/snap/") || mount.startsWith("/run/") || mount === "/run" || mount.startsWith("/sys/") || mount === "/sys" || mount.startsWith("/proc/") || mount === "/proc" || mount.startsWith("/dev/") || mount === "/dev" || mount.startsWith("/System/Volumes/VM") || mount.startsWith("/System/Volumes/Preboot") || mount.startsWith("/System/Volumes/Update") || mount.startsWith("/System/Volumes/xarts") || mount.startsWith("/System/Volumes/iSCPreboot") || mount.startsWith("/System/Volumes/Hardware");
}
function parseDisksSection(sectionText) {
  const disks = [];
  const seenMounts = /* @__PURE__ */ new Set();
  for (const rawLine of sectionText.split("\n")) {
    const line = rawLine.trim();
    if (line.length === 0 || /^Filesystem\b/i.test(line)) continue;
    const tokens = line.split(/\s+/);
    let pctIdx = -1;
    for (let i = 3; i < tokens.length; i++) {
      if (/^\d+%$/.test(tokens[i])) {
        pctIdx = i;
        break;
      }
    }
    if (pctIdx < 4 || pctIdx >= tokens.length - 1) continue;
    const totalK = Number(tokens[pctIdx - 3]);
    const usedK = Number(tokens[pctIdx - 2]);
    const availK = Number(tokens[pctIdx - 1]);
    const usePercent = Number(tokens[pctIdx].slice(0, -1));
    if (![totalK, usedK, availK, usePercent].every(Number.isFinite) || totalK <= 0) continue;
    const mount = tokens.slice(pctIdx + 1).join(" ");
    if (mount.length === 0 || seenMounts.has(mount)) continue;
    const hasTypeCol = pctIdx >= 5;
    const fsType = hasTypeCol ? tokens[pctIdx - 4].toLowerCase() : "";
    const fsDev = hasTypeCol ? tokens.slice(0, pctIdx - 4).join(" ") : tokens.slice(0, pctIdx - 3).join(" ");
    const fsLower = fsDev.toLowerCase();
    const totalBytes = Math.round(totalK * 1024);
    const usedBytes = Math.max(0, Math.round(usedK * 1024));
    const availBytes = Math.max(0, Math.round(availK * 1024));
    if (ALWAYS_NOISE_FS.has(fsType) || ALWAYS_NOISE_FS.has(fsLower) || fsLower.startsWith("/dev/loop")) {
      continue;
    }
    if (isNoiseMount(mount)) continue;
    const isConditionalNoise = CONDITIONAL_NOISE_FS.has(fsType) || CONDITIONAL_NOISE_FS.has(fsLower);
    const isSignificant = mount === "/" || totalBytes >= SIGNIFICANT_VIRTUAL_BYTES && usePercent >= 80;
    if (isConditionalNoise && !isSignificant) continue;
    seenMounts.add(mount);
    disks.push({
      mount,
      fs: hasTypeCol && fsType.length > 0 && fsType !== fsLower ? `${fsDev} (${tokens[pctIdx - 4]})` : fsDev,
      totalBytes,
      usedBytes,
      availBytes,
      usePercent: Math.max(0, Math.min(100, Math.round(usePercent * 10) / 10))
    });
  }
  return disks;
}
function sanitizeProcessCommand(raw) {
  const redacted = raw.replace(/(--?(?:password|passwd|passphrase|secret|token|api[-_]?key)\s*[=\s]\s*)(?:"[^"]*"|'[^']*'|[^\s'"]+)/gi, "$1***").replace(/\b([A-Z0-9_]*(?:PASSWORD|PASSWD|SECRET|TOKEN|API_KEY)=)(?:"[^"]*"|'[^']*'|[^\s'"]+)/g, "$1***");
  return redacted.length > 200 ? `${redacted.slice(0, 197)}...` : redacted;
}
function parseProcessesSection(sectionText) {
  const procs = [];
  for (const rawLine of sectionText.split("\n")) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const m = /^(\d+)\s+(\S+)\s+([\d.,]+)\s+([\d.,]+)\s+(.+)$/.exec(line);
    if (m === null) continue;
    const pid = Number(m[1]);
    const cpu = Number(m[3].replace(",", "."));
    const mem = Number(m[4].replace(",", "."));
    if (!Number.isInteger(pid) || !Number.isFinite(cpu) || !Number.isFinite(mem)) continue;
    procs.push({
      pid,
      user: m[2],
      cpu: Math.round(cpu * 10) / 10,
      mem: Math.round(mem * 10) / 10,
      command: sanitizeProcessCommand(m[5].trim())
    });
    if (procs.length >= 10) break;
  }
  return procs;
}
function parseDockerSection(sectionText) {
  const out = [];
  for (const rawLine of sectionText.split("\n")) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    const parts = line.split("	");
    if (parts.length < 5) continue;
    out.push({
      id: parts[0].trim(),
      name: parts[1].trim(),
      image: parts[2].trim(),
      status: parts[3].trim(),
      state: parts[4].trim()
    });
  }
  return out;
}
function parseFailedUnitsSection(sectionText) {
  const out = [];
  for (const rawLine of sectionText.split("\n")) {
    const line = rawLine.trim().replace(/^[●*•]\s*/, "");
    if (line.length === 0 || /^\d+\s+loaded units/i.test(line)) continue;
    const m = /^(\S+)\s+(\S+)\s+(\S+)\s+(\S+)(?:\s+(.*))?$/.exec(line);
    if (m === null) continue;
    const unit = m[1];
    const active = m[3];
    if (!unit.includes(".") && active.toLowerCase() !== "failed") continue;
    out.push({
      unit,
      load: m[2],
      active,
      sub: m[4],
      description: (m[5] ?? "").trim()
    });
  }
  return out;
}
function splitHostPort(endpoint2) {
  const trimmed = endpoint2.trim();
  const lastColon = trimmed.lastIndexOf(":");
  if (lastColon < 0) return void 0;
  const portRaw = trimmed.slice(lastColon + 1);
  const port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return void 0;
  let address = trimmed.slice(0, lastColon);
  if (address.startsWith("[") && address.endsWith("]")) {
    address = address.slice(1, -1);
  }
  if (address.length === 0) address = "*";
  return { address, port };
}
function parseSsProcess(rest) {
  const m = /users:\(\("([^"]+)"(?:,pid=(\d+))?/.exec(rest);
  if (m === null) return void 0;
  return m[2] !== void 0 ? `${m[1]} (pid ${m[2]})` : m[1];
}
function parsePortsSection(sectionText) {
  const ports = [];
  const seen = /* @__PURE__ */ new Set();
  const add = (item) => {
    const key = `${item.proto}|${item.address}|${String(item.port)}`;
    if (seen.has(key)) return;
    seen.add(key);
    ports.push(item);
  };
  for (const rawLine of sectionText.split("\n")) {
    const line = rawLine.trim();
    if (line.length === 0) continue;
    if (/^(Netid|Proto|Active|COMMAND)\b/i.test(line)) continue;
    const winMatch = /^winport\s+(\S+)\s+(\S+)\s+(\d+)(?:\s+(.*))?$/.exec(line);
    if (winMatch !== null) {
      const port = Number(winMatch[3]);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) {
        const proc = winMatch[4]?.trim();
        add({ proto: winMatch[1].toLowerCase(), address: winMatch[2], port, process: proc || void 0 });
      }
      continue;
    }
    const tokens = line.split(/\s+/);
    const proto = tokens[0]?.toLowerCase() ?? "";
    if (/^(tcp|tcp6|udp|udp6)$/.test(proto) && tokens.length >= 6 && /^(LISTEN|UNCONN)$/i.test(tokens[1])) {
      const parsed = splitHostPort(tokens[4]);
      if (parsed !== void 0) {
        const rest = tokens.slice(6).join(" ");
        add({ proto, address: parsed.address, port: parsed.port, process: parseSsProcess(rest) });
      }
      continue;
    }
    if (/^(tcp|tcp6|udp|udp6)$/.test(proto) && tokens.length >= 6 && /^\d+$/.test(tokens[1])) {
      const isTcp = proto.startsWith("tcp");
      if (isTcp && tokens[5]?.toUpperCase() !== "LISTEN") continue;
      const parsed = splitHostPort(tokens[3]);
      if (parsed !== void 0) {
        const procTok = isTcp ? tokens[6] : tokens[5];
        const proc = procTok !== void 0 && procTok !== "-" ? procTok : void 0;
        add({ proto, address: parsed.address, port: parsed.port, process: proc });
      }
      continue;
    }
    const lsofMatch = /^(\S+)\s+(\d+)\s+\S+\s+\S+\s+\S+\s+\S+\s+\S+\s+(TCP|UDP)\s+(\S+)\s*(?:\(LISTEN\))?$/i.exec(line);
    if (lsofMatch !== null) {
      const parsed = splitHostPort(lsofMatch[4]);
      if (parsed !== void 0) {
        add({
          proto: lsofMatch[3].toLowerCase(),
          address: parsed.address,
          port: parsed.port,
          process: `${lsofMatch[1]} (pid ${lsofMatch[2]})`
        });
      }
    }
  }
  ports.sort((a, b) => a.port - b.port || a.proto.localeCompare(b.proto) || a.address.localeCompare(b.address));
  return ports.slice(0, 100);
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KiB", "MiB", "GiB", "TiB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  return `${v >= 10 || i === 0 ? v.toFixed(0) : v.toFixed(1)} ${units[i]}`;
}
function buildInspectAiSummary(report) {
  const lines = [];
  const osLabel = report.osName ? ` (${report.osName})` : "";
  lines.push(`### Host Diagnostics: ${report.hostName}${osLabel}`);
  lines.push(`- Host ID: \`${report.hostId}\` | Collected: ${report.collectedAt}`);
  if (report.loadAvg !== void 0) {
    lines.push(`- Load Avg (1m / 5m / 15m): ${report.loadAvg.map((n) => n.toFixed(2)).join(" / ")}`);
  }
  if (report.disks.length > 0) {
    lines.push("", "#### Disks");
    for (const d of report.disks) {
      const warn = d.usePercent >= 85 ? " **[HIGH]**" : "";
      lines.push(`- \`${d.mount}\` (${d.fs}): ${String(d.usePercent)}% used (${formatBytes(d.usedBytes)} / ${formatBytes(d.totalBytes)}, avail ${formatBytes(d.availBytes)})${warn}`);
    }
  }
  if (report.failedUnits.length > 0) {
    lines.push("", "#### Failed Systemd Units");
    for (const u of report.failedUnits.slice(0, 10)) {
      lines.push(`- \`${u.unit}\` (${u.active}/${u.sub})${u.description ? `: ${u.description}` : ""}`);
    }
  }
  if (report.topCpu.length > 0) {
    lines.push("", "#### Top CPU Processes");
    for (const p of report.topCpu.slice(0, 5)) {
      lines.push(`- PID ${String(p.pid)} (${p.user}) CPU ${String(p.cpu)}% MEM ${String(p.mem)}%: \`${p.command}\``);
    }
  }
  if (report.topMem.length > 0) {
    lines.push("", "#### Top Memory Processes");
    for (const p of report.topMem.slice(0, 5)) {
      lines.push(`- PID ${String(p.pid)} (${p.user}) MEM ${String(p.mem)}% CPU ${String(p.cpu)}%: \`${p.command}\``);
    }
  }
  if (report.containers.length > 0) {
    const running = report.containers.filter((c) => c.state.toLowerCase() === "running").length;
    const unhealthy = report.containers.filter((c) => c.state.toLowerCase() !== "running");
    lines.push("", `#### Docker Containers (${String(running)} running / ${String(report.containers.length)} total)`);
    const sample = [...unhealthy.slice(0, 5), ...report.containers.filter((c) => c.state.toLowerCase() === "running").slice(0, 5)];
    for (const c of sample) {
      lines.push(`- \`${c.name}\` (${c.image}): ${c.state} \u2014 ${c.status}`);
    }
  }
  if (report.ports.length > 0) {
    lines.push("", `#### Listening Ports (${String(report.ports.length)})`);
    const preview = report.ports.slice(0, 15).map((p) => {
      const proc = p.process ? ` [${p.process}]` : "";
      return `${p.proto} ${p.address}:${String(p.port)}${proc}`;
    });
    lines.push(`- ${preview.join(", ")}`);
  }
  return lines.join("\n");
}
function parseInspectOutput(raw, meta) {
  const text = raw.replace(/\r/g, "");
  const base = {
    hostId: meta.hostId,
    hostName: meta.hostName,
    collectedAt: meta.collectedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    osName: parseOs(extractSection(text, "@@INSP_OS@@")),
    loadAvg: parseLoadAvg(extractSection(text, "@@INSP_LOAD@@")),
    disks: parseDisksSection(extractSection(text, "@@INSP_DISKS@@")),
    topCpu: parseProcessesSection(extractSection(text, "@@INSP_TOP_CPU@@")),
    topMem: parseProcessesSection(extractSection(text, "@@INSP_TOP_MEM@@")),
    containers: parseDockerSection(extractSection(text, "@@INSP_DOCKER@@")),
    failedUnits: parseFailedUnitsSection(extractSection(text, "@@INSP_FAILED@@")),
    ports: parsePortsSection(extractSection(text, "@@INSP_PORTS@@"))
  };
  return {
    ...base,
    aiSummary: buildInspectAiSummary(base)
  };
}
function hasUsefulInspect(report) {
  return report.osName !== void 0 || report.disks.length > 0 || report.topCpu.length > 0 || report.topMem.length > 0 || report.ports.length > 0;
}
async function inspectHost(pool, host, knownOsName) {
  const meta = { hostId: host.id, hostName: host.name, collectedAt: (/* @__PURE__ */ new Date()).toISOString() };
  if (looksLikeWindows(knownOsName)) {
    const winRes = await pool.exec(host.id, WINDOWS_INSPECT_COMMAND, INSPECT_TIMEOUT_MS);
    return parseInspectOutput(winRes.stdout, meta);
  }
  let parsed;
  try {
    const posixRes = await pool.execSh(host.id, INSPECT_SCRIPT, INSPECT_TIMEOUT_MS);
    parsed = parseInspectOutput(posixRes.stdout, meta);
    if (hasUsefulInspect(parsed)) return parsed;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (!/exec 失败|No such file|not found|command/i.test(msg)) throw error;
  }
  try {
    const winRes = await pool.exec(host.id, WINDOWS_INSPECT_COMMAND, INSPECT_TIMEOUT_MS);
    const winParsed = parseInspectOutput(winRes.stdout, meta);
    if (hasUsefulInspect(winParsed)) return winParsed;
  } catch {
  }
  return parsed ?? parseInspectOutput("", meta);
}

// src/server/sftp.ts
import { posix } from "node:path";
import { defineTool } from "@deepseek-ai/dsh-tools";

// src/server/resolve-host.ts
function norm(s) {
  return s.trim().toLowerCase();
}
function label(h) {
  return `${h.name} (${h.id})`;
}
function resolveHost(hosts, query) {
  const q = query.trim();
  if (q.length === 0) return { ok: false, error: "host \u4E0D\u80FD\u4E3A\u7A7A" };
  const nq = norm(q);
  const byId = hosts.filter((h) => h.id === q);
  if (byId.length === 1) return { ok: true, host: byId[0] };
  const byName = hosts.filter((h) => norm(h.name) === nq);
  if (byName.length === 1) return { ok: true, host: byName[0] };
  if (byName.length > 1) {
    return { ok: false, error: `\u591A\u53F0\u4E3B\u673A\u540D\u53EB ${q}: ${byName.map(label).join(", ")}` };
  }
  const byAddr = hosts.filter((h) => {
    const host = norm(h.host);
    return host === nq || norm(`${h.username}@${h.host}`) === nq || norm(`${h.host}:${String(h.port)}`) === nq;
  });
  if (byAddr.length === 1) return { ok: true, host: byAddr[0] };
  if (byAddr.length > 1) {
    return { ok: false, error: `\u591A\u53F0\u4E3B\u673A\u5339\u914D ${q}: ${byAddr.map(label).join(", ")}` };
  }
  const fuzzy = hosts.filter(
    (h) => norm(h.id).includes(nq) || norm(h.name).includes(nq) || norm(h.host).includes(nq)
  );
  if (fuzzy.length === 1) return { ok: true, host: fuzzy[0] };
  if (fuzzy.length > 1) {
    return { ok: false, error: `\u591A\u53F0\u4E3B\u673A\u5339\u914D ${q}: ${fuzzy.map(label).join(", ")}` };
  }
  return { ok: false, error: `\u53F0\u8D26\u91CC\u6CA1\u6709\u4E3B\u673A ${q}` };
}

// src/server/sftp.ts
var SFTP_MAX_READ_BYTES = 512 * 1024;
var SFTP_MAX_WRITE_BYTES = 2 * 1024 * 1024;
var SFTP_MAX_UPLOAD_BYTES = 16 * 1024 * 1024;
var SFTP_MAX_UPLOAD_JSON_BODY_BYTES = 24 * 1024 * 1024;
var SFTP_OPEN_TIMEOUT_MS = 15e3;
var SFTP_LLM_MAX_ENTRIES = 200;
var S_IFMT = 61440;
var S_IFDIR = 16384;
var S_IFREG = 32768;
var S_IFLNK = 40960;
function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}
function messageOf2(error) {
  return error instanceof Error ? error.message : String(error);
}
function mapSftpError(error, fallbackMessage) {
  if (error instanceof Error && typeof error.status === "number") {
    return error;
  }
  const code = error?.code;
  const msg = messageOf2(error);
  if (code === 2 || /no such file|ENOENT/i.test(msg)) {
    return httpError(404, `${fallbackMessage}: \u8DEF\u5F84\u4E0D\u5B58\u5728`);
  }
  if (code === 3 || /permission denied|EACCES/i.test(msg)) {
    return httpError(403, `${fallbackMessage}: \u6743\u9650\u4E0D\u8DB3`);
  }
  if (/not empty|ENOTEMPTY/i.test(msg)) {
    return httpError(409, `${fallbackMessage}: \u76EE\u5F55\u975E\u7A7A`);
  }
  return httpError(500, `${fallbackMessage}: ${msg}`);
}
function isAbsoluteRemotePath(p) {
  return p.startsWith("/") || /^[A-Za-z]:\//.test(p);
}
function stripTrailingSlash(p) {
  if (p === "/" || /^[A-Za-z]:\/$/.test(p) || /^\/[A-Za-z]:\/$/.test(p)) return p;
  return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p;
}
function isRootRemotePath(p) {
  const clean = stripTrailingSlash(p);
  return clean === "/" || /^\/?[A-Za-z]:\/?$/.test(clean);
}
function normalizeRemotePath(raw, homeDir) {
  if (homeDir.includes("\0")) throw httpError(400, "\u4E3B\u76EE\u5F55\u8DEF\u5F84\u975E\u6CD5");
  const cleanHome = stripTrailingSlash(posix.normalize(homeDir.trim() || "/"));
  if (raw === void 0 || raw === null) return cleanHome;
  if (raw.includes("\0")) throw httpError(400, "\u8DEF\u5F84\u5305\u542B\u975E\u6CD5\u7A7A\u5B57\u8282");
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed === "~") return cleanHome;
  let combined;
  if (trimmed === "~/" || trimmed.startsWith("~/")) {
    const rest = trimmed.slice(2);
    combined = rest.length === 0 ? cleanHome : posix.join(cleanHome, rest);
  } else if (isAbsoluteRemotePath(trimmed)) {
    combined = trimmed;
  } else {
    combined = posix.join(cleanHome, trimmed);
  }
  return stripTrailingSlash(posix.normalize(combined));
}
function sanitizeUploadFilename(filename) {
  if (typeof filename !== "string") throw httpError(400, "filename \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
  if (filename.includes("\0") || /[\r\n]/.test(filename)) {
    throw httpError(400, "filename \u5305\u542B\u975E\u6CD5\u63A7\u5236\u5B57\u7B26");
  }
  const trimmed = filename.trim();
  if (trimmed.length === 0 || trimmed === "." || trimmed === "..") {
    throw httpError(400, "filename \u65E0\u6548");
  }
  if (trimmed.includes("/") || trimmed.includes("\\")) {
    throw httpError(400, "filename \u4E0D\u80FD\u5305\u542B\u8DEF\u5F84\u5206\u9694\u7B26");
  }
  return trimmed;
}
function buildContentDisposition(remotePath) {
  const base = posix.basename(remotePath) || "download";
  const cleaned = base.replace(/[\r\n\0/\\]/g, "_");
  const ascii = cleaned.replace(/[^\x20-\x7E]|["\\;]/g, "_").replace(/^_+$/, "") || "download";
  const encoded = encodeURIComponent(cleaned).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}
function entryKindFromStats(mode, stats, longname) {
  if (typeof stats?.isDirectory === "function" && stats.isDirectory()) return "dir";
  if (typeof stats?.isSymbolicLink === "function" && stats.isSymbolicLink()) return "symlink";
  if (typeof stats?.isFile === "function" && stats.isFile()) return "file";
  if (typeof mode === "number" && (mode & S_IFMT) !== 0) {
    const ft = mode & S_IFMT;
    if (ft === S_IFDIR) return "dir";
    if (ft === S_IFLNK) return "symlink";
    if (ft === S_IFREG) return "file";
    return "other";
  }
  const lead = longname?.[0];
  if (lead === "d") return "dir";
  if (lead === "l") return "symlink";
  if (lead === "-") return "file";
  return "other";
}
function formatPermissions(mode, kind) {
  const lead = kind === "dir" ? "d" : kind === "symlink" ? "l" : kind === "file" ? "-" : "?";
  const u = [
    (mode & 256) !== 0 ? "r" : "-",
    (mode & 128) !== 0 ? "w" : "-",
    (mode & 2048) !== 0 ? (mode & 64) !== 0 ? "s" : "S" : (mode & 64) !== 0 ? "x" : "-"
  ];
  const g = [
    (mode & 32) !== 0 ? "r" : "-",
    (mode & 16) !== 0 ? "w" : "-",
    (mode & 1024) !== 0 ? (mode & 8) !== 0 ? "s" : "S" : (mode & 8) !== 0 ? "x" : "-"
  ];
  const o = [
    (mode & 4) !== 0 ? "r" : "-",
    (mode & 2) !== 0 ? "w" : "-",
    (mode & 512) !== 0 ? (mode & 1) !== 0 ? "t" : "T" : (mode & 1) !== 0 ? "x" : "-"
  ];
  return `${lead}${u.join("")}${g.join("")}${o.join("")}`;
}
function normalizeMtimeMs(rawMtime) {
  if (typeof rawMtime !== "number" || !Number.isFinite(rawMtime) || rawMtime <= 0) return 0;
  return rawMtime < 1e12 ? Math.round(rawMtime * 1e3) : Math.round(rawMtime);
}
async function openSftp(pool, hostId) {
  const conn = await pool.connect(hostId);
  return new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(httpError(504, "\u6253\u5F00 SFTP \u4F1A\u8BDD\u8D85\u65F6"));
      }
    }, SFTP_OPEN_TIMEOUT_MS);
    try {
      conn.sftp((error, sftp) => {
        clearTimeout(timer);
        if (sftp !== void 0) {
          sftp.on("error", () => {
          });
        }
        if (settled) {
          try {
            sftp?.end();
          } catch {
          }
          return;
        }
        settled = true;
        if (error !== void 0 && error !== null || sftp === void 0) {
          reject(httpError(502, `\u6253\u5F00 SFTP \u5931\u8D25: ${error ? messageOf2(error) : "\u65E0\u8FD4\u56DE\u901A\u9053"}`));
          return;
        }
        resolve(sftp);
      });
    } catch (error) {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(httpError(502, `\u6253\u5F00 SFTP \u5931\u8D25: ${messageOf2(error)}`));
      }
    }
  });
}
async function withSftp(pool, hostId, fn) {
  const sftp = await openSftp(pool, hostId);
  try {
    return await fn(sftp);
  } finally {
    try {
      sftp.end();
    } catch {
    }
  }
}
function sftpRealpath(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.realpath(target, (err, absPath) => {
      if (err !== void 0 && err !== null) reject(err);
      else resolve(absPath);
    });
  });
}
function sftpReaddir(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.readdir(target, (err, list) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u8BFB\u53D6\u76EE\u5F55\u5931\u8D25"));
      else resolve(list);
    });
  });
}
function sftpStat(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.stat(target, (err, stats) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u83B7\u53D6\u6587\u4EF6\u4FE1\u606F\u5931\u8D25"));
      else resolve(stats);
    });
  });
}
function sftpLstat(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.lstat(target, (err, stats) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u83B7\u53D6\u8DEF\u5F84\u4FE1\u606F\u5931\u8D25"));
      else resolve(stats);
    });
  });
}
function sftpWriteFile(sftp, target, data) {
  return new Promise((resolve, reject) => {
    sftp.writeFile(target, data, (err) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u5199\u5165\u6587\u4EF6\u5931\u8D25"));
      else resolve();
    });
  });
}
function sftpMkdirRaw(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.mkdir(target, (err) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u521B\u5EFA\u76EE\u5F55\u5931\u8D25"));
      else resolve();
    });
  });
}
function sftpRenameRaw(sftp, from, to) {
  return new Promise((resolve, reject) => {
    sftp.rename(from, to, (err) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u91CD\u547D\u540D\u5931\u8D25"));
      else resolve();
    });
  });
}
function sftpUnlinkRaw(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.unlink(target, (err) => {
      if (err !== void 0 && err !== null) reject(mapSftpError(err, "\u5220\u9664\u6587\u4EF6\u5931\u8D25"));
      else resolve();
    });
  });
}
function sftpRmdirRaw(sftp, target) {
  return new Promise((resolve, reject) => {
    sftp.rmdir(target, (err) => {
      if (err !== void 0 && err !== null) {
        const code = err.code;
        const msg = messageOf2(err);
        if (code === 4 || /failure|not empty|ENOTEMPTY/i.test(msg)) {
          reject(httpError(409, "\u76EE\u5F55\u975E\u7A7A\u6216\u65E0\u6CD5\u5220\u9664\uFF08\u4EC5\u5141\u8BB8\u5220\u9664\u7A7A\u76EE\u5F55\uFF09"));
          return;
        }
        reject(mapSftpError(err, "\u5220\u9664\u76EE\u5F55\u5931\u8D25"));
      } else {
        resolve();
      }
    });
  });
}
async function resolvePathOnSftp(sftp, rawPath) {
  if (typeof rawPath === "string" && rawPath.includes("\0")) {
    throw httpError(400, "\u8DEF\u5F84\u5305\u542B\u975E\u6CD5\u7A7A\u5B57\u8282");
  }
  const trimmed = rawPath?.trim() ?? "";
  if (trimmed.length > 0 && isAbsoluteRemotePath(trimmed)) {
    return normalizeRemotePath(trimmed, "/");
  }
  let home = "/";
  try {
    home = await sftpRealpath(sftp, ".");
  } catch {
    home = "/";
  }
  return normalizeRemotePath(rawPath, home);
}
async function sftpList(pool, hostId, rawPath) {
  return withSftp(pool, hostId, async (sftp) => {
    const dirPath = await resolvePathOnSftp(sftp, rawPath);
    const rawEntries = await sftpReaddir(sftp, dirPath);
    const entries = [];
    for (const item of rawEntries) {
      if (item.filename === "." || item.filename === "..") continue;
      const mode = typeof item.attrs?.mode === "number" ? item.attrs.mode : 0;
      const kind = entryKindFromStats(mode, item.attrs, item.longname);
      const fullPath = dirPath === "/" ? `/${item.filename}` : posix.join(dirPath, item.filename);
      entries.push({
        name: item.filename,
        path: fullPath,
        kind,
        size: typeof item.attrs?.size === "number" && Number.isFinite(item.attrs.size) ? item.attrs.size : 0,
        mtime: normalizeMtimeMs(item.attrs?.mtime),
        mode,
        permissions: formatPermissions(mode, kind)
      });
    }
    entries.sort((a, b) => {
      const aDir = a.kind === "dir" ? 0 : 1;
      const bDir = b.kind === "dir" ? 0 : 1;
      if (aDir !== bDir) return aDir - bDir;
      return a.name.localeCompare(b.name);
    });
    return { ok: true, path: dirPath, entries };
  });
}
function readStreamCapped(sftp, target, maxBytes) {
  return new Promise((resolve, reject) => {
    const stream = sftp.createReadStream(target, { start: 0, end: maxBytes });
    const chunks = [];
    let total = 0;
    let settled = false;
    const finish = (buf) => {
      if (settled) return;
      settled = true;
      resolve(buf);
    };
    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(mapSftpError(err, "\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25"));
    };
    stream.on("data", (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      chunks.push(buf);
      total += buf.length;
      if (total > maxBytes) {
        finish(Buffer.concat(chunks, total));
        stream.destroy();
      }
    });
    stream.on("end", () => finish(Buffer.concat(chunks, total)));
    stream.on("error", fail);
    stream.on("close", () => finish(Buffer.concat(chunks, total)));
  });
}
async function sftpRead(pool, hostId, rawPath) {
  if (rawPath === void 0 || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, "path \u4E0D\u80FD\u4E3A\u7A7A");
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    const stats = await sftpStat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === "dir") {
      throw httpError(400, "\u76EE\u6807\u8DEF\u5F84\u662F\u76EE\u5F55\uFF0C\u65E0\u6CD5\u6309\u6587\u4EF6\u8BFB\u53D6");
    }
    const statSize = typeof stats.size === "number" && Number.isFinite(stats.size) ? stats.size : 0;
    const rawBuf = await readStreamCapped(sftp, remotePath, SFTP_MAX_READ_BYTES);
    const truncated = rawBuf.length > SFTP_MAX_READ_BYTES || statSize > SFTP_MAX_READ_BYTES;
    const slice = rawBuf.length > SFTP_MAX_READ_BYTES ? rawBuf.subarray(0, SFTP_MAX_READ_BYTES) : rawBuf;
    const reportedSize = Math.max(statSize, slice.length);
    const binary = slice.includes(0);
    return {
      ok: true,
      path: remotePath,
      size: reportedSize,
      content: binary ? "" : slice.toString("utf8"),
      truncated: binary ? false : truncated,
      binary
    };
  });
}
async function sftpWrite(pool, hostId, rawPath, content) {
  if (typeof rawPath !== "string" || rawPath.trim().length === 0) {
    throw httpError(400, "path \u4E0D\u80FD\u4E3A\u7A7A");
  }
  if (typeof content !== "string") {
    throw httpError(400, "content \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
  }
  const buf = Buffer.from(content, "utf8");
  if (buf.length > SFTP_MAX_WRITE_BYTES) {
    throw httpError(413, `\u5199\u5165\u5185\u5BB9\u8D85\u8FC7\u4E0A\u9650 (${Math.round(SFTP_MAX_WRITE_BYTES / (1024 * 1024))} MB)`);
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) throw httpError(400, "\u76EE\u6807\u6587\u4EF6\u8DEF\u5F84\u65E0\u6548");
    await sftpWriteFile(sftp, remotePath, buf);
    return { ok: true, path: remotePath, size: buf.length };
  });
}
async function sftpUpload(pool, hostId, rawDirPath, filename, data) {
  const safeName = sanitizeUploadFilename(filename);
  if (data.length > SFTP_MAX_UPLOAD_BYTES) {
    throw httpError(413, `\u4E0A\u4F20\u6587\u4EF6\u8D85\u8FC7\u4E0A\u9650 (${Math.round(SFTP_MAX_UPLOAD_BYTES / (1024 * 1024))} MB)`);
  }
  return withSftp(pool, hostId, async (sftp) => {
    const dirPath = await resolvePathOnSftp(sftp, rawDirPath);
    const targetPath = dirPath === "/" ? `/${safeName}` : posix.join(dirPath, safeName);
    if (posix.basename(targetPath) !== safeName) {
      throw httpError(400, "\u76EE\u6807\u6587\u4EF6\u540D\u975E\u6CD5");
    }
    await sftpWriteFile(sftp, targetPath, data);
    return { ok: true, path: targetPath, size: data.length };
  });
}
function readRawBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let rejected = false;
    req.on("data", (chunk) => {
      if (rejected) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        rejected = true;
        reject(httpError(413, "\u8BF7\u6C42\u4F53\u8D85\u8FC7\u5141\u8BB8\u4E0A\u9650"));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });
    req.on("end", () => {
      if (!rejected) resolve(Buffer.concat(chunks, total));
    });
    req.on("error", (err) => {
      if (!rejected) {
        rejected = true;
        reject(err);
      }
    });
  });
}
async function handleSftpUpload(req, url, pool, hostId) {
  const contentType = (req.headers["content-type"] ?? "").toLowerCase();
  if (contentType.startsWith("application/octet-stream")) {
    const dirParam = url.searchParams.get("path");
    const filename = url.searchParams.get("filename");
    const data2 = await readRawBody(req, SFTP_MAX_UPLOAD_BYTES);
    return sftpUpload(pool, hostId, dirParam, filename, data2);
  }
  const raw = await readRawBody(req, SFTP_MAX_UPLOAD_JSON_BODY_BYTES);
  let parsed;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    throw httpError(400, "JSON \u89E3\u6790\u5931\u8D25");
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw httpError(400, "\u4E0A\u4F20\u8BF7\u6C42\u4F53\u65E0\u6548");
  }
  if (parsed.path !== void 0 && parsed.path !== null && typeof parsed.path !== "string") {
    throw httpError(400, "path \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
  }
  if (typeof parsed.base64 !== "string") {
    throw httpError(400, "base64 \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
  }
  const compact = parsed.base64.replace(/\s+/g, "");
  if (compact.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw httpError(400, "base64 \u7F16\u7801\u65E0\u6548");
  }
  const data = Buffer.from(compact, "base64");
  return sftpUpload(pool, hostId, parsed.path, parsed.filename, data);
}
async function handleSftpDownload(res, pool, hostId, rawPath) {
  if (rawPath === void 0 || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, "path \u4E0D\u80FD\u4E3A\u7A7A");
  }
  const sftp = await openSftp(pool, hostId);
  let closed = false;
  const closeSftp = () => {
    if (closed) return;
    closed = true;
    try {
      sftp.end();
    } catch {
    }
  };
  try {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    const stats = await sftpStat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === "dir") {
      throw httpError(400, "\u65E0\u6CD5\u76F4\u63A5\u4E0B\u8F7D\u76EE\u5F55");
    }
    await new Promise((resolve, reject) => {
      const stream = sftp.createReadStream(remotePath);
      let headersSent = false;
      let settled = false;
      const done = (err) => {
        if (settled) return;
        settled = true;
        closeSftp();
        if (err !== void 0) reject(err);
        else resolve();
      };
      const sendHeaders = () => {
        if (headersSent) return;
        headersSent = true;
        const headers = {
          "content-type": "application/octet-stream",
          "content-disposition": buildContentDisposition(remotePath),
          "cache-control": "no-store"
        };
        if (typeof stats.size === "number" && Number.isFinite(stats.size) && stats.size > 0) {
          headers["content-length"] = String(stats.size);
        }
        res.writeHead(200, headers);
      };
      stream.once("data", (firstChunk) => {
        if (settled) return;
        sendHeaders();
        stream.pause();
        stream.unshift(firstChunk);
        stream.pipe(res);
      });
      stream.once("end", () => {
        if (!headersSent && !settled) {
          sendHeaders();
          res.end();
        }
      });
      stream.on("error", (err) => {
        if (!headersSent) {
          done(mapSftpError(err, "\u4E0B\u8F7D\u6587\u4EF6\u5931\u8D25"));
        } else {
          res.destroy(err);
          done();
        }
      });
      res.on("finish", () => done());
      res.on("close", () => {
        stream.destroy();
        done();
      });
    });
  } finally {
    closeSftp();
  }
}
async function sftpMkdir(pool, hostId, rawPath) {
  if (typeof rawPath !== "string" || rawPath.trim().length === 0) {
    throw httpError(400, "path \u4E0D\u80FD\u4E3A\u7A7A");
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) throw httpError(400, "\u65E0\u6CD5\u521B\u5EFA\u6839\u76EE\u5F55");
    await sftpMkdirRaw(sftp, remotePath);
    return { ok: true, path: remotePath };
  });
}
async function sftpRename(pool, hostId, rawFrom, rawTo) {
  if (typeof rawFrom !== "string" || rawFrom.trim().length === 0) {
    throw httpError(400, "from \u4E0D\u80FD\u4E3A\u7A7A");
  }
  if (typeof rawTo !== "string" || rawTo.trim().length === 0) {
    throw httpError(400, "to \u4E0D\u80FD\u4E3A\u7A7A");
  }
  return withSftp(pool, hostId, async (sftp) => {
    const fromPath = await resolvePathOnSftp(sftp, rawFrom);
    const toPath = await resolvePathOnSftp(sftp, rawTo);
    if (isRootRemotePath(fromPath) || isRootRemotePath(toPath)) {
      throw httpError(400, "\u7981\u6B62\u5BF9\u6839\u76EE\u5F55\u6267\u884C\u91CD\u547D\u540D");
    }
    await sftpRenameRaw(sftp, fromPath, toPath);
    return { ok: true };
  });
}
async function sftpDelete(pool, hostId, rawPath) {
  if (rawPath === void 0 || rawPath === null || rawPath.trim().length === 0) {
    throw httpError(400, "path \u4E0D\u80FD\u4E3A\u7A7A");
  }
  return withSftp(pool, hostId, async (sftp) => {
    const remotePath = await resolvePathOnSftp(sftp, rawPath);
    if (isRootRemotePath(remotePath)) {
      throw httpError(400, "\u7981\u6B62\u5220\u9664\u6839\u76EE\u5F55");
    }
    const stats = await sftpLstat(sftp, remotePath);
    if (entryKindFromStats(stats.mode, stats) === "dir") {
      await sftpRmdirRaw(sftp, remotePath);
    } else {
      await sftpUnlinkRaw(sftp, remotePath);
    }
    return { ok: true };
  });
}
function toPick(h) {
  return { id: h.id, name: h.name, host: h.host, port: h.port, username: h.username, tags: h.tags };
}
function registerSftpTools(ctx, store, pool) {
  ctx.systemPrompt?.section({
    name: "tool:server_deck_sftp",
    order: 126,
    text: "Use server_deck_sftp_list and server_deck_sftp_read for safe read-only remote directory listing and file inspection on Server Deck hosts."
  });
  ctx.tools.register(
    defineTool({
      name: "server_deck_sftp_list",
      description: "List files and directories on a Server Deck host via SFTP (read-only). Defaults to the remote home directory.",
      parameters: {
        host: {
          type: "string",
          required: true,
          description: "Host id, display name, IP, user@host, or unique substring."
        },
        path: {
          type: "string",
          description: "Remote directory path (default: remote home directory)."
        }
      },
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            hostId: { type: "string", required: true },
            name: { type: "string", required: true },
            path: { type: "string", required: true },
            totalEntries: { type: "integer", required: true },
            truncated: { type: "boolean", required: true },
            entries: {
              type: "array",
              required: true,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  name: { type: "string", required: true },
                  path: { type: "string", required: true },
                  kind: { type: "string", required: true },
                  size: { type: "integer", required: true },
                  mtime: { type: "integer", required: true },
                  permissions: { type: "string", required: true }
                }
              }
            }
          }
        },
        render: (_args, value) => {
          const head = `${value.name} (${value.hostId}) ${value.path} (${String(value.totalEntries)} items${value.truncated ? ", truncated" : ""})`;
          const lines = value.entries.map((e) => `${e.permissions} ${String(e.size).padStart(10, " ")} ${e.name}${e.kind === "dir" ? "/" : ""}`);
          return [{ type: "text", text: lines.length > 0 ? `${head}
${lines.join("\n")}` : head }];
        }
      },
      isConcurrencySafe: () => true,
      async execute(args) {
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const listed = await sftpList(pool, resolved.host.id, args.path);
        const truncated = listed.entries.length > SFTP_LLM_MAX_ENTRIES;
        const sliced = listed.entries.slice(0, SFTP_LLM_MAX_ENTRIES).map((e) => ({
          name: e.name,
          path: e.path,
          kind: e.kind,
          size: e.size,
          mtime: e.mtime,
          permissions: e.permissions
        }));
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          path: listed.path,
          totalEntries: listed.entries.length,
          truncated,
          entries: sliced
        };
      }
    })
  );
  ctx.tools.register(
    defineTool({
      name: "server_deck_sftp_read",
      description: "Read a remote text file on a Server Deck host via SFTP (read-only, safely truncated for LLM context). Binary files are detected and not dumped.",
      parameters: {
        host: {
          type: "string",
          required: true,
          description: "Host id, display name, IP, user@host, or unique substring."
        },
        path: {
          type: "string",
          required: true,
          description: "Remote file path to read."
        }
      },
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            hostId: { type: "string", required: true },
            name: { type: "string", required: true },
            path: { type: "string", required: true },
            size: { type: "integer", required: true },
            content: { type: "string", required: true },
            truncated: { type: "boolean", required: true },
            binary: { type: "boolean", required: true }
          }
        },
        render: (_args, value) => {
          const head = `${value.name} (${value.hostId}) ${value.path} (${String(value.size)} bytes${value.binary ? ", binary" : ""}${value.truncated ? ", truncated" : ""})`;
          if (value.binary) return [{ type: "text", text: `${head}
[binary file omitted]` }];
          return [{ type: "text", text: value.content.length > 0 ? `${head}
${value.content}` : head }];
        }
      },
      isConcurrencySafe: () => true,
      async execute(args) {
        const resolved = resolveHost(store.list().map(toPick), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const file = await sftpRead(pool, resolved.host.id, args.path);
        const capped = file.binary ? { text: "", truncated: false } : truncateCapture(file.content);
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          path: file.path,
          size: file.size,
          content: capped.text,
          truncated: file.truncated || capped.truncated,
          binary: file.binary
        };
      }
    })
  );
}

// src/server/snippets.ts
import { randomBytes as randomBytes2 } from "node:crypto";
import { mkdir as mkdir3, readFile as readFile5, rename as rename3, writeFile as writeFile3 } from "node:fs/promises";
import { join as join4 } from "node:path";

// src/server/tunnels.ts
import { randomBytes } from "node:crypto";
import { mkdir as mkdir2, readFile as readFile4, rename as rename2, writeFile as writeFile2 } from "node:fs/promises";
import { createServer } from "node:net";
import { homedir as homedir3 } from "node:os";
import { join as join3 } from "node:path";
var FORWARD_TIMEOUT_MS = 15e3;
var ALLOWED_LOCAL_HOSTS = /* @__PURE__ */ new Set(["127.0.0.1", "::1"]);
function defaultDshDir() {
  const env = process.env.DSH_HOME?.trim();
  return env !== void 0 && env.length > 0 ? env : join3(homedir3(), ".dsh");
}
function messageOf3(error) {
  return error instanceof Error ? error.message : String(error);
}
async function atomicWriteJson(filePath, dirPath, data) {
  await mkdir2(dirPath, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await writeFile2(tmp, `${JSON.stringify(data, null, 2)}
`, "utf8");
  await rename2(tmp, filePath);
}
function normalizeTunnelInput(raw, resolveHost2) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw httpError(400, "\u7AEF\u53E3\u8F6C\u53D1\u8BF7\u6C42\u65E0\u6548");
  }
  const input = raw;
  if (typeof input.hostId !== "string" || input.hostId.trim().length === 0) {
    throw httpError(400, "hostId \u4E3A\u5FC5\u586B");
  }
  const hostId = input.hostId.trim();
  const host = resolveHost2(hostId);
  if (host === void 0) {
    throw httpError(404, "\u76EE\u6807\u4E3B\u673A\u4E0D\u5B58\u5728");
  }
  let localHost = "127.0.0.1";
  if (input.localHost !== void 0 && input.localHost !== null && input.localHost !== "") {
    if (typeof input.localHost !== "string") throw httpError(400, "localHost \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
    const trimmed = input.localHost.trim();
    if (!ALLOWED_LOCAL_HOSTS.has(trimmed)) {
      throw httpError(400, "localHost \u4EC5\u5141\u8BB8\u56DE\u73AF\u5730\u5740 127.0.0.1 \u6216 ::1");
    }
    localHost = trimmed;
  }
  const localPort = Number(input.localPort);
  if (!Number.isInteger(localPort) || localPort !== 0 && (localPort < 1024 || localPort > 65535)) {
    throw httpError(400, "localPort \u5FC5\u987B\u4E3A 0 \u6216 1024-65535 \u4E4B\u95F4\u7684\u6574\u6570");
  }
  if (typeof input.remoteHost !== "string") {
    throw httpError(400, "remoteHost \u4E3A\u5FC5\u586B");
  }
  const remoteHost = input.remoteHost.trim();
  if (remoteHost.length === 0 || remoteHost.length > 255 || /[\s\0\r\n]/.test(remoteHost)) {
    throw httpError(400, "remoteHost \u65E0\u6548");
  }
  const remotePort = Number(input.remotePort);
  if (!Number.isInteger(remotePort) || remotePort < 1 || remotePort > 65535) {
    throw httpError(400, "remotePort \u5FC5\u987B\u4E3A 1-65535 \u4E4B\u95F4\u7684\u6574\u6570");
  }
  let name2 = "";
  if (input.name !== void 0 && input.name !== null) {
    if (typeof input.name !== "string") throw httpError(400, "name \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
    name2 = input.name.trim().slice(0, 120);
  }
  if (name2.length === 0) {
    name2 = `${host.name} :${String(localPort || "auto")} -> ${remoteHost}:${String(remotePort)}`;
  }
  return { hostId, name: name2, localHost, localPort, remoteHost, remotePort };
}
function isPersistedDefinition(v) {
  if (v === null || typeof v !== "object") return false;
  const o = v;
  return typeof o.id === "string" && o.id.length > 0 && typeof o.hostId === "string" && o.hostId.length > 0 && typeof o.name === "string" && (o.localHost === "127.0.0.1" || o.localHost === "::1") && typeof o.localPort === "number" && Number.isInteger(o.localPort) && (o.localPort === 0 || o.localPort >= 1024 && o.localPort <= 65535) && typeof o.remoteHost === "string" && o.remoteHost.length > 0 && typeof o.remotePort === "number" && Number.isInteger(o.remotePort) && o.remotePort >= 1 && o.remotePort <= 65535 && typeof o.createdAt === "string";
}
var TunnelManager = class {
  constructor(store, pool, dshDir) {
    this.store = store;
    this.pool = pool;
    this.dirPath = dshDir ?? defaultDshDir();
    this.filePath = join3(this.dirPath, "server-deck-tunnels.json");
  }
  store;
  pool;
  dirPath;
  filePath;
  definitions = [];
  runtimes = /* @__PURE__ */ new Map();
  loadPromise;
  loaded = false;
  disposed = false;
  async load() {
    if (this.loadPromise !== void 0) return this.loadPromise;
    this.loadPromise = (async () => {
      try {
        const raw = await readFile4(this.filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.tunnels)) {
          this.definitions = parsed.tunnels.filter(isPersistedDefinition);
        }
      } catch {
      } finally {
        this.loaded = true;
      }
    })();
    return this.loadPromise;
  }
  async ensureLoaded() {
    if (!this.loaded) await this.load();
  }
  async persist() {
    const blob = { version: 1, tunnels: this.definitions };
    await atomicWriteJson(this.filePath, this.dirPath, blob);
  }
  runtimeOf(id) {
    let rt = this.runtimes.get(id);
    if (rt === void 0) {
      rt = {
        state: "stopped",
        generation: 0,
        sockets: /* @__PURE__ */ new Set(),
        channels: /* @__PURE__ */ new Set(),
        activeConnections: 0
      };
      this.runtimes.set(id, rt);
    }
    return rt;
  }
  toStatus(def) {
    const rt = this.runtimes.get(def.id);
    return {
      id: def.id,
      hostId: def.hostId,
      name: def.name,
      localHost: def.localHost,
      localPort: def.localPort,
      boundPort: rt?.boundPort,
      remoteHost: def.remoteHost,
      remotePort: def.remotePort,
      state: rt?.state ?? "stopped",
      activeConnections: rt?.activeConnections ?? 0,
      error: rt?.error,
      createdAt: def.createdAt
    };
  }
  async list() {
    await this.ensureLoaded();
    return this.definitions.map((d) => this.toStatus(d));
  }
  async get(id) {
    await this.ensureLoaded();
    const def = this.definitions.find((d) => d.id === id);
    return def === void 0 ? void 0 : this.toStatus(def);
  }
  async create(input) {
    await this.ensureLoaded();
    const fields = normalizeTunnelInput(input, (id) => this.store.get(id));
    const def = {
      id: `tun_${Date.now().toString(36)}_${randomBytes(3).toString("hex")}`,
      ...fields,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.definitions.push(def);
    await this.persist();
    return this.toStatus(def);
  }
  async start(id) {
    await this.ensureLoaded();
    if (this.disposed) throw httpError(503, "\u63D2\u4EF6\u6B63\u5728\u5378\u8F7D\uFF0C\u65E0\u6CD5\u542F\u52A8\u7AEF\u53E3\u8F6C\u53D1");
    const def = this.definitions.find((d) => d.id === id);
    if (def === void 0) throw httpError(404, "\u7AEF\u53E3\u8F6C\u53D1\u89C4\u5219\u4E0D\u5B58\u5728");
    const rt = this.runtimeOf(id);
    if (rt.state === "running" && rt.server !== void 0) {
      return this.toStatus(def);
    }
    if (rt.starting !== void 0) {
      return rt.starting;
    }
    const startTask = this.startInternal(def, rt).finally(() => {
      if (rt.starting === startTask) rt.starting = void 0;
    });
    rt.starting = startTask;
    return startTask;
  }
  async startInternal(def, rt) {
    const gen = ++rt.generation;
    const host = this.store.get(def.hostId);
    if (host === void 0) {
      rt.state = "error";
      rt.error = "\u5173\u8054\u4E3B\u673A\u4E0D\u5B58\u5728";
      throw httpError(404, "\u5173\u8054\u4E3B\u673A\u4E0D\u5B58\u5728");
    }
    try {
      await this.pool.connect(def.hostId);
    } catch (error) {
      if (rt.generation === gen) {
        rt.state = "error";
        rt.error = messageOf3(error);
      }
      throw httpError(502, `SSH \u8FDE\u63A5\u5931\u8D25: ${messageOf3(error)}`);
    }
    if (this.disposed || rt.generation !== gen || !this.definitions.some((d) => d.id === def.id)) {
      throw httpError(409, "\u7AEF\u53E3\u8F6C\u53D1\u5DF2\u88AB\u79FB\u9664\u6216\u505C\u6B62");
    }
    if (!ALLOWED_LOCAL_HOSTS.has(def.localHost)) {
      rt.state = "error";
      rt.error = "\u7981\u6B62\u7ED1\u5B9A\u975E\u56DE\u73AF\u5730\u5740";
      throw httpError(400, rt.error);
    }
    const server = createServer((socket) => {
      this.handleLocalSocket(def, rt, socket);
    });
    try {
      await new Promise((resolve, reject) => {
        const onError = (err) => {
          server.off("listening", onListening);
          reject(err);
        };
        const onListening = () => {
          server.off("error", onError);
          resolve();
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen({ host: def.localHost, port: def.localPort, exclusive: true });
      });
    } catch (error) {
      try {
        server.close();
      } catch {
      }
      const errCode = error.code;
      const msg = errCode === "EADDRINUSE" ? `\u672C\u5730\u7AEF\u53E3 ${def.localHost}:${String(def.localPort)} \u5DF2\u88AB\u5360\u7528` : `\u76D1\u542C\u672C\u5730\u7AEF\u53E3\u5931\u8D25: ${messageOf3(error)}`;
      if (rt.generation === gen) {
        rt.state = "error";
        rt.error = msg;
        rt.boundPort = void 0;
      }
      throw httpError(errCode === "EADDRINUSE" ? 409 : 500, msg);
    }
    if (this.disposed || rt.generation !== gen || !this.definitions.some((d) => d.id === def.id)) {
      try {
        server.close();
      } catch {
      }
      throw httpError(409, "\u7AEF\u53E3\u8F6C\u53D1\u5DF2\u88AB\u79FB\u9664\u6216\u505C\u6B62");
    }
    const addr = server.address();
    rt.server = server;
    rt.boundPort = addr?.port ?? def.localPort;
    rt.state = "running";
    rt.error = void 0;
    server.on("error", (err) => {
      if (rt.server !== server) return;
      rt.state = "error";
      rt.error = messageOf3(err);
      this.teardownRuntime(rt, "error", rt.error);
    });
    server.on("close", () => {
      if (rt.server === server) {
        rt.server = void 0;
        rt.boundPort = void 0;
        if (rt.state === "running") rt.state = "stopped";
      }
    });
    return this.toStatus(def);
  }
  handleLocalSocket(def, rt, socket) {
    socket.pause();
    rt.sockets.add(socket);
    rt.activeConnections = rt.sockets.size;
    let closed = false;
    let channel;
    let timer;
    const cleanup = () => {
      if (closed) return;
      closed = true;
      if (timer !== void 0) {
        clearTimeout(timer);
        timer = void 0;
      }
      rt.sockets.delete(socket);
      rt.activeConnections = rt.sockets.size;
      if (channel !== void 0) {
        rt.channels.delete(channel);
        try {
          channel.close();
        } catch {
        }
        try {
          channel.destroy();
        } catch {
        }
      }
      if (!socket.destroyed) socket.destroy();
    };
    socket.once("close", cleanup);
    socket.on("error", cleanup);
    void (async () => {
      try {
        const conn = await this.pool.connect(def.hostId);
        if (closed || rt.state !== "running") {
          cleanup();
          return;
        }
        const srcPort = socket.localPort ?? 0;
        const stream = await new Promise((resolve, reject) => {
          let settled = false;
          timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              reject(new Error("\u7AEF\u53E3\u8F6C\u53D1\u5EFA\u7ACB\u8D85\u65F6"));
            }
          }, FORWARD_TIMEOUT_MS);
          try {
            conn.forwardOut(def.localHost, srcPort, def.remoteHost, def.remotePort, (err, ch) => {
              if (timer !== void 0) {
                clearTimeout(timer);
                timer = void 0;
              }
              if (settled) {
                try {
                  ch?.close();
                } catch {
                }
                return;
              }
              settled = true;
              if (err !== void 0 && err !== null || ch === void 0) {
                reject(err ?? new Error("\u8FDC\u7AEF\u62D2\u7EDD\u8F6C\u53D1"));
                return;
              }
              resolve(ch);
            });
          } catch (err) {
            if (timer !== void 0) {
              clearTimeout(timer);
              timer = void 0;
            }
            if (!settled) {
              settled = true;
              reject(err);
            }
          }
        });
        if (closed || rt.state !== "running" || socket.destroyed) {
          try {
            stream.close();
          } catch {
          }
          cleanup();
          return;
        }
        channel = stream;
        rt.channels.add(stream);
        stream.once("close", cleanup);
        stream.on("error", cleanup);
        socket.pipe(stream);
        stream.pipe(socket);
        socket.resume();
      } catch {
        cleanup();
      }
    })();
  }
  teardownRuntime(rt, nextState, error) {
    rt.generation += 1;
    const server = rt.server;
    rt.server = void 0;
    rt.boundPort = void 0;
    rt.state = nextState;
    rt.error = error;
    for (const ch of [...rt.channels]) {
      rt.channels.delete(ch);
      try {
        ch.close();
      } catch {
      }
      try {
        ch.destroy();
      } catch {
      }
    }
    for (const sock of [...rt.sockets]) {
      rt.sockets.delete(sock);
      try {
        sock.destroy();
      } catch {
      }
    }
    rt.activeConnections = 0;
    if (server === void 0) return Promise.resolve();
    return new Promise((resolve) => {
      try {
        server.close(() => resolve());
      } catch {
        resolve();
      }
    });
  }
  async stop(id) {
    await this.ensureLoaded();
    const def = this.definitions.find((d) => d.id === id);
    if (def === void 0) throw httpError(404, "\u7AEF\u53E3\u8F6C\u53D1\u89C4\u5219\u4E0D\u5B58\u5728");
    const rt = this.runtimeOf(id);
    await this.teardownRuntime(rt, "stopped", void 0);
    return this.toStatus(def);
  }
  async remove(id) {
    await this.ensureLoaded();
    const idx = this.definitions.findIndex((d) => d.id === id);
    if (idx < 0) return false;
    const rt = this.runtimes.get(id);
    this.definitions.splice(idx, 1);
    this.runtimes.delete(id);
    if (rt !== void 0) {
      await this.teardownRuntime(rt, "stopped", void 0);
    }
    await this.persist();
    return true;
  }
  /** 停止某台主机关联的全部运行中转发（如主机连接信息变更）。 */
  async stopForHost(hostId) {
    const matches = this.definitions.filter((d) => d.hostId === hostId);
    await Promise.all(
      matches.map((d) => {
        const rt = this.runtimes.get(d.id);
        return rt !== void 0 ? this.teardownRuntime(rt, "stopped", void 0) : Promise.resolve();
      })
    );
  }
  /** 主机被删除时，停止并移除该主机的全部转发规则。 */
  async removeForHost(hostId) {
    await this.ensureLoaded();
    const matching = this.definitions.filter((d) => d.hostId === hostId);
    if (matching.length === 0) return;
    this.definitions = this.definitions.filter((d) => d.hostId !== hostId);
    await Promise.all(
      matching.map((d) => {
        const rt = this.runtimes.get(d.id);
        this.runtimes.delete(d.id);
        return rt !== void 0 ? this.teardownRuntime(rt, "stopped", void 0) : Promise.resolve();
      })
    );
    await this.persist();
  }
  /** 插件卸载时停止全部监听端口和活跃转发会话（保留持久化定义）。 */
  stopAll() {
    this.disposed = true;
    const tasks = [];
    for (const rt of this.runtimes.values()) {
      tasks.push(this.teardownRuntime(rt, "stopped", void 0));
    }
    return Promise.all(tasks).then(() => void 0);
  }
};

// src/server/snippets.ts
var BATCH_CONCURRENCY = 4;
var MAX_BATCH_HOSTS = 50;
var MAX_COMMAND_LEN = 8192;
var BUILTIN_SNIPPETS = Object.freeze([
  {
    id: "builtin_disk_usage",
    name: "\u78C1\u76D8\u5360\u7528 (df -h)",
    command: "df -h",
    description: "\u67E5\u770B\u6240\u6709\u6302\u8F7D\u70B9\u78C1\u76D8\u5BB9\u91CF\u4E0E\u4F7F\u7528\u7387",
    tags: ["disk", "readonly"],
    autoRun: true,
    builtin: true
  },
  {
    id: "builtin_top_procs",
    name: "\u9AD8\u8D1F\u8F7D\u8FDB\u7A0B (Top CPU)",
    command: "ps aux --sort=-%cpu 2>/dev/null | head -n 15 || ps aux | head -n 15",
    description: "\u67E5\u770B CPU \u5360\u7528\u6700\u9AD8\u7684\u8FDB\u7A0B\u5217\u8868",
    tags: ["cpu", "process", "readonly"],
    autoRun: true,
    builtin: true
  },
  {
    id: "builtin_listen_ports",
    name: "\u76D1\u542C\u7AEF\u53E3 (ss / netstat)",
    command: "ss -tulnp 2>/dev/null || netstat -tulnp 2>/dev/null",
    description: "\u67E5\u770B\u5F53\u524D\u5904\u4E8E\u76D1\u542C\u72B6\u6001\u7684 TCP/UDP \u7AEF\u53E3\u53CA\u8FDB\u7A0B",
    tags: ["network", "readonly"],
    autoRun: true,
    builtin: true
  },
  {
    id: "builtin_docker_ps",
    name: "Docker \u5BB9\u5668\u72B6\u6001",
    command: 'docker ps -a --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}"',
    description: "\u5217\u51FA\u6240\u6709 Docker \u5BB9\u5668\u8FD0\u884C\u72B6\u6001\u4E0E\u7AEF\u53E3\u6620\u5C04",
    tags: ["docker", "readonly"],
    autoRun: true,
    builtin: true
  },
  {
    id: "builtin_systemd_failed",
    name: "Systemd \u5F02\u5E38\u670D\u52A1",
    command: "systemctl --failed --no-pager",
    description: "\u68C0\u67E5\u5904\u4E8E failed \u72B6\u6001\u7684 systemd \u670D\u52A1\u5355\u5143",
    tags: ["systemd", "readonly"],
    autoRun: true,
    builtin: true
  },
  {
    id: "builtin_journal_errors",
    name: "\u8FD1\u671F\u7CFB\u7EDF\u9519\u8BEF\u65E5\u5FD7",
    command: "journalctl -p err -n 30 --no-pager",
    description: "\u67E5\u770B\u6700\u8FD1 30 \u6761 error \u53CA\u4EE5\u4E0A\u7EA7\u522B\u7684 journald \u65E5\u5FD7",
    tags: ["logs", "systemd", "readonly"],
    autoRun: true,
    builtin: true
  }
]);
var BUILTIN_IDS = new Set(BUILTIN_SNIPPETS.map((s) => s.id));
function messageOf4(error) {
  return error instanceof Error ? error.message : String(error);
}
async function atomicWriteJson2(filePath, dirPath, data) {
  await mkdir3(dirPath, { recursive: true });
  const tmp = `${filePath}.${process.pid}.${randomBytes2(4).toString("hex")}.tmp`;
  await writeFile3(tmp, `${JSON.stringify(data, null, 2)}
`, "utf8");
  await rename3(tmp, filePath);
}
function normalizeSnippetFields(raw, requireAll) {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw httpError(400, "\u7247\u6BB5\u8BF7\u6C42\u4F53\u65E0\u6548");
  }
  const input = raw;
  const out = {};
  if (input.name !== void 0 || requireAll) {
    if (typeof input.name !== "string" || input.name.trim().length === 0) {
      throw httpError(400, "name \u4E0D\u80FD\u4E3A\u7A7A");
    }
    const name2 = input.name.trim();
    if (name2.length > 120) throw httpError(400, "name \u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7 120 \u5B57\u7B26");
    out.name = name2;
  }
  if (input.command !== void 0 || requireAll) {
    if (typeof input.command !== "string" || input.command.trim().length === 0) {
      throw httpError(400, "command \u4E0D\u80FD\u4E3A\u7A7A");
    }
    const command = input.command.trim();
    if (command.length > MAX_COMMAND_LEN) {
      throw httpError(400, `command \u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7 ${String(MAX_COMMAND_LEN)} \u5B57\u7B26`);
    }
    out.command = command;
  }
  if (input.description !== void 0) {
    if (input.description === null) {
      out.description = void 0;
    } else if (typeof input.description === "string") {
      const desc = input.description.trim();
      if (desc.length > 500) throw httpError(400, "description \u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7 500 \u5B57\u7B26");
      out.description = desc.length > 0 ? desc : void 0;
    } else {
      throw httpError(400, "description \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32");
    }
  }
  if (input.tags !== void 0) {
    if (input.tags === null) {
      out.tags = void 0;
    } else if (Array.isArray(input.tags) && input.tags.every((t) => typeof t === "string")) {
      const cleaned = [...new Set(input.tags.map((t) => t.trim()).filter((t) => t.length > 0))].slice(0, 20);
      out.tags = cleaned.length > 0 ? cleaned : void 0;
    } else {
      throw httpError(400, "tags \u5FC5\u987B\u4E3A\u5B57\u7B26\u4E32\u6570\u7EC4");
    }
  }
  if (input.autoRun !== void 0) {
    if (typeof input.autoRun !== "boolean") throw httpError(400, "autoRun \u5FC5\u987B\u4E3A\u5E03\u5C14\u503C");
    out.autoRun = input.autoRun;
  }
  return out;
}
function isPersistedSnippet(v) {
  if (v === null || typeof v !== "object") return false;
  const o = v;
  return typeof o.id === "string" && o.id.length > 0 && !BUILTIN_IDS.has(o.id) && typeof o.name === "string" && o.name.trim().length > 0 && typeof o.command === "string" && o.command.trim().length > 0;
}
var SnippetStore = class {
  dirPath;
  filePath;
  userSnippets = [];
  loadPromise;
  loaded = false;
  constructor(dshDir) {
    this.dirPath = dshDir ?? defaultDshDir();
    this.filePath = join4(this.dirPath, "server-deck-snippets.json");
  }
  async load() {
    if (this.loadPromise !== void 0) return this.loadPromise;
    this.loadPromise = (async () => {
      try {
        const raw = await readFile5(this.filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.snippets)) {
          this.userSnippets = parsed.snippets.filter(isPersistedSnippet).map((s) => ({
            id: s.id,
            name: s.name,
            command: s.command,
            description: typeof s.description === "string" && s.description.length > 0 ? s.description : void 0,
            tags: Array.isArray(s.tags) ? s.tags.filter((t) => typeof t === "string") : void 0,
            autoRun: typeof s.autoRun === "boolean" ? s.autoRun : void 0,
            builtin: false
          }));
        }
      } catch {
      } finally {
        this.loaded = true;
      }
    })();
    return this.loadPromise;
  }
  async ensureLoaded() {
    if (!this.loaded) await this.load();
  }
  async persist() {
    const blob = { version: 1, snippets: this.userSnippets };
    await atomicWriteJson2(this.filePath, this.dirPath, blob);
  }
  async list() {
    await this.ensureLoaded();
    return [...BUILTIN_SNIPPETS.map((s) => ({ ...s, tags: s.tags ? [...s.tags] : void 0 })), ...this.userSnippets];
  }
  async get(id) {
    await this.ensureLoaded();
    return BUILTIN_SNIPPETS.find((s) => s.id === id) ?? this.userSnippets.find((s) => s.id === id);
  }
  async create(input) {
    await this.ensureLoaded();
    const fields = normalizeSnippetFields(input, true);
    const entry = {
      id: `snp_${Date.now().toString(36)}_${randomBytes2(3).toString("hex")}`,
      name: fields.name,
      command: fields.command,
      description: fields.description,
      tags: fields.tags,
      autoRun: fields.autoRun ?? false,
      builtin: false
    };
    this.userSnippets.push(entry);
    await this.persist();
    return entry;
  }
  async update(id, input) {
    await this.ensureLoaded();
    if (BUILTIN_IDS.has(id)) {
      throw httpError(403, "\u5185\u7F6E\u9884\u8BBE\u7247\u6BB5\u4E0D\u53EF\u4FEE\u6539");
    }
    const idx = this.userSnippets.findIndex((s) => s.id === id);
    if (idx < 0) {
      throw httpError(404, "\u7247\u6BB5\u4E0D\u5B58\u5728");
    }
    const fields = normalizeSnippetFields(input, false);
    const next = {
      ...this.userSnippets[idx],
      ...fields,
      id,
      builtin: false
    };
    this.userSnippets[idx] = next;
    await this.persist();
    return next;
  }
  async remove(id) {
    await this.ensureLoaded();
    if (BUILTIN_IDS.has(id)) {
      throw httpError(403, "\u5185\u7F6E\u9884\u8BBE\u7247\u6BB5\u4E0D\u53EF\u5220\u9664");
    }
    const before = this.userSnippets.length;
    this.userSnippets = this.userSnippets.filter((s) => s.id !== id);
    if (this.userSnippets.length === before) return false;
    await this.persist();
    return true;
  }
};
async function executeBatchCommand(store, pool, recorder, rawBody) {
  if (rawBody === null || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    throw httpError(400, "\u6279\u91CF\u6267\u884C\u8BF7\u6C42\u4F53\u65E0\u6548");
  }
  const body = rawBody;
  if (!Array.isArray(body.hostIds) || body.hostIds.length === 0) {
    throw httpError(400, "hostIds \u5FC5\u987B\u4E3A\u975E\u7A7A\u6570\u7EC4");
  }
  const seen = /* @__PURE__ */ new Set();
  const hostIds = [];
  for (const item of body.hostIds) {
    if (typeof item !== "string" || item.trim().length === 0) {
      throw httpError(400, "hostIds \u5305\u542B\u65E0\u6548\u4E3B\u673A ID");
    }
    const id = item.trim();
    if (!seen.has(id)) {
      seen.add(id);
      hostIds.push(id);
    }
  }
  if (hostIds.length > MAX_BATCH_HOSTS) {
    throw httpError(400, `\u5355\u6B21\u6279\u91CF\u6267\u884C\u6700\u591A\u652F\u6301 ${String(MAX_BATCH_HOSTS)} \u53F0\u4E3B\u673A`);
  }
  if (typeof body.command !== "string" || body.command.trim().length === 0) {
    throw httpError(400, "command \u4E0D\u80FD\u4E3A\u7A7A");
  }
  const command = body.command.trim();
  if (command.length > MAX_COMMAND_LEN) {
    throw httpError(400, `command \u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7 ${String(MAX_COMMAND_LEN)} \u5B57\u7B26`);
  }
  const timeoutMs = clampTimeoutMs(
    body.timeoutMs === void 0 ? void 0 : Number(body.timeoutMs)
  );
  const statuses = recorder?.latestStatuses() ?? [];
  const osById = new Map(statuses.map((s) => [s.id, s.osName]));
  const results = new Array(hostIds.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < hostIds.length) {
      const idx = cursor++;
      const hostId = hostIds[idx];
      const host = store.get(hostId);
      if (host === void 0) {
        results[idx] = {
          hostId,
          name: hostId,
          ok: false,
          stdout: "",
          stderr: "",
          truncated: false,
          timedOut: false,
          durationMs: 0,
          error: "\u4E3B\u673A\u4E0D\u5B58\u5728"
        };
        continue;
      }
      const started = Date.now();
      try {
        const wrapped = wrapRemoteCommand(command, osById.get(hostId));
        const res = await pool.exec(hostId, wrapped, timeoutMs);
        const out = truncateCapture(res.stdout);
        const err = truncateCapture(res.stderr);
        const timedOut = res.code === null;
        results[idx] = {
          hostId,
          name: host.name,
          ok: res.code === 0,
          code: res.code === null ? void 0 : res.code,
          stdout: out.text,
          stderr: err.text,
          truncated: out.truncated || err.truncated,
          timedOut,
          durationMs: Date.now() - started
        };
      } catch (error) {
        results[idx] = {
          hostId,
          name: host.name,
          ok: false,
          stdout: "",
          stderr: "",
          truncated: false,
          timedOut: false,
          durationMs: Date.now() - started,
          error: messageOf4(error)
        };
      }
    }
  };
  const workers = Math.min(BATCH_CONCURRENCY, hostIds.length);
  await Promise.all(Array.from({ length: workers }, worker));
  return results;
}

// src/server/feature-router.ts
var DEFAULT_JSON_LIMIT = 256 * 1024;
var SFTP_WRITE_JSON_LIMIT = 3 * 1024 * 1024;
function sendJson(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
async function readJsonBody(req, maxBytes = DEFAULT_JSON_LIMIT) {
  const buf = await readRawBody(req, maxBytes);
  const text = buf.toString("utf8");
  if (text.trim().length === 0) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw httpError(400, "JSON \u89E3\u6790\u5931\u8D25");
  }
}
function decodeParam(raw) {
  try {
    return decodeURIComponent(raw);
  } catch {
    throw httpError(400, "URL \u53C2\u6570\u7F16\u7801\u65E0\u6548");
  }
}
function createFeatureRouter(deps) {
  const { store, ssh, recorder, tunnels, snippets } = deps;
  return async (req, res, url, path, method) => {
    const sftpMatch = /^\/hosts\/([^/]+)\/sftp(?:\/(list|read|write|upload|download|mkdir|rename))?$/.exec(path);
    if (sftpMatch !== null) {
      const id = decodeParam(sftpMatch[1]);
      const action = sftpMatch[2];
      const matched = action === "list" && method === "GET" || action === "read" && method === "GET" || action === "write" && method === "PUT" || action === "upload" && method === "POST" || action === "download" && method === "GET" || action === "mkdir" && method === "POST" || action === "rename" && method === "POST" || action === void 0 && method === "DELETE";
      if (!matched) return false;
      if (store.get(id) === void 0) {
        sendJson(res, 404, { error: "\u4E3B\u673A\u4E0D\u5B58\u5728" });
        return true;
      }
      if (action === "list" && method === "GET") {
        sendJson(res, 200, await sftpList(ssh, id, url.searchParams.get("path")));
        return true;
      }
      if (action === "read" && method === "GET") {
        sendJson(res, 200, await sftpRead(ssh, id, url.searchParams.get("path")));
        return true;
      }
      if (action === "write" && method === "PUT") {
        const body = await readJsonBody(req, SFTP_WRITE_JSON_LIMIT);
        sendJson(res, 200, await sftpWrite(ssh, id, body.path, body.content));
        return true;
      }
      if (action === "upload" && method === "POST") {
        sendJson(res, 200, await handleSftpUpload(req, url, ssh, id));
        return true;
      }
      if (action === "download" && method === "GET") {
        await handleSftpDownload(res, ssh, id, url.searchParams.get("path"));
        return true;
      }
      if (action === "mkdir" && method === "POST") {
        const body = await readJsonBody(req);
        sendJson(res, 200, await sftpMkdir(ssh, id, body.path));
        return true;
      }
      if (action === "rename" && method === "POST") {
        const body = await readJsonBody(req);
        sendJson(res, 200, await sftpRename(ssh, id, body.from, body.to));
        return true;
      }
      if (action === void 0 && method === "DELETE") {
        sendJson(res, 200, await sftpDelete(ssh, id, url.searchParams.get("path")));
        return true;
      }
    }
    const inspectMatch = /^\/hosts\/([^/]+)\/inspect$/.exec(path);
    if (inspectMatch !== null && method === "GET") {
      const id = decodeParam(inspectMatch[1]);
      const host = store.get(id);
      if (host === void 0) {
        sendJson(res, 404, { error: "\u4E3B\u673A\u4E0D\u5B58\u5728" });
        return true;
      }
      const knownOs = recorder?.latestStatuses().find((s) => s.id === id)?.osName;
      const report = await inspectHost(ssh, host, knownOs);
      sendJson(res, 200, { ok: true, report });
      return true;
    }
    if (tunnels !== void 0) {
      if (path === "/tunnels" && method === "GET") {
        sendJson(res, 200, { ok: true, tunnels: await tunnels.list() });
        return true;
      }
      if (path === "/tunnels" && method === "POST") {
        const body = await readJsonBody(req);
        const tunnel = await tunnels.create(body);
        sendJson(res, 201, { ok: true, tunnel });
        return true;
      }
      const tunnelMatch = /^\/tunnels\/([^/]+)(?:\/(start|stop))?$/.exec(path);
      if (tunnelMatch !== null) {
        const tid = decodeParam(tunnelMatch[1]);
        const action = tunnelMatch[2];
        if (action === "start" && method === "POST") {
          sendJson(res, 200, { ok: true, tunnel: await tunnels.start(tid) });
          return true;
        }
        if (action === "stop" && method === "POST") {
          sendJson(res, 200, { ok: true, tunnel: await tunnels.stop(tid) });
          return true;
        }
        if (action === void 0 && method === "DELETE") {
          const removed = await tunnels.remove(tid);
          sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: "\u7AEF\u53E3\u8F6C\u53D1\u89C4\u5219\u4E0D\u5B58\u5728" });
          return true;
        }
      }
    }
    if (path === "/snippets/batch-exec" && method === "POST") {
      const body = await readJsonBody(req);
      const results = await executeBatchCommand(store, ssh, recorder, body);
      sendJson(res, 200, { ok: true, results });
      return true;
    }
    if (snippets !== void 0) {
      if (path === "/snippets" && method === "GET") {
        sendJson(res, 200, { ok: true, snippets: await snippets.list() });
        return true;
      }
      if (path === "/snippets" && method === "POST") {
        const body = await readJsonBody(req);
        const snippet = await snippets.create(body);
        sendJson(res, 201, { ok: true, snippet });
        return true;
      }
      const snippetMatch = /^\/snippets\/([^/]+)$/.exec(path);
      if (snippetMatch !== null) {
        const sid = decodeParam(snippetMatch[1]);
        if (method === "PATCH") {
          const body = await readJsonBody(req);
          const snippet = await snippets.update(sid, body);
          sendJson(res, 200, { ok: true, snippet });
          return true;
        }
        if (method === "DELETE") {
          const removed = await snippets.remove(sid);
          sendJson(res, removed ? 200 : 404, removed ? { ok: true } : { error: "\u7247\u6BB5\u4E0D\u5B58\u5728" });
          return true;
        }
      }
    }
    return false;
  };
}

// src/server/router.ts
function sendJson2(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk.toString("utf8");
      if (data.length > 256 * 1024) {
        reject(new Error("\u8BF7\u6C42\u4F53\u8FC7\u5927"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}
async function readJsonBody2(req) {
  const text = await readBody(req);
  if (text.trim().length === 0) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw Object.assign(new Error("JSON \u89E3\u6790\u5931\u8D25"), { status: 400 });
  }
}
function parseMs(raw) {
  if (raw === null || raw.length === 0) return void 0;
  const n = Number(raw);
  return Number.isFinite(n) ? n : void 0;
}
function createApiRouter(store, ssh, metrics, recorder, backfill, connection, readImportConfig, features) {
  const importer = createSshImporter(store, readImportConfig, (id) => ssh.close(id));
  const handleFeature = createFeatureRouter({
    store,
    ssh,
    recorder,
    tunnels: features?.tunnels,
    snippets: features?.snippets
  });
  return async (req, res, peer) => {
    const rejection = requestRejection(req, connection, peer);
    if (rejection !== void 0) {
      sendJson2(res, rejection.status, { error: rejection.error });
      return;
    }
    const url = new URL(req.url ?? "/", "http://loopback");
    const raw = url.pathname;
    const stripped = raw.startsWith("/server-deck/api") ? raw.slice("/server-deck/api".length) : raw;
    const path = stripped.replace(/\/+$/, "") || "/";
    const method = req.method ?? "GET";
    try {
      if (path === "/hosts" && method === "GET") {
        sendJson2(res, 200, { ok: true, hosts: store.list() });
        return;
      }
      if (path === "/hosts" && method === "POST") {
        const body = await readJsonBody2(req);
        const entry = await store.create(body);
        sendJson2(res, 201, { ok: true, host: entry });
        return;
      }
      if (path === "/status" && method === "GET") {
        const force = url.searchParams.get("force") === "1" || url.searchParams.get("force") === "true";
        const statuses = force ? await recorder.tick(true) : recorder.latestStatuses();
        sendJson2(res, 200, { ok: true, statuses });
        return;
      }
      if (path === "/metrics/settings" && method === "GET") {
        sendJson2(res, 200, { ok: true, settings: metrics.getSettings() });
        return;
      }
      if (path === "/metrics/settings" && method === "PATCH") {
        const body = await readJsonBody2(req);
        const merged = normalizeSettings({ ...metrics.getSettings(), ...body });
        const settings = await metrics.saveSettings(merged);
        recorder.arm();
        sendJson2(res, 200, { ok: true, settings });
        return;
      }
      if (path === "/metrics" && method === "GET") {
        const rangeRaw = url.searchParams.get("range") ?? "3h";
        if (!isMetricRangeKind(rangeRaw)) {
          sendJson2(res, 400, { error: "range \u5FC5\u987B\u662F 3h | today | 7d | 30d | custom" });
          return;
        }
        const bucketRaw = url.searchParams.get("bucket") ?? "auto";
        if (bucketRaw !== "auto" && !isMetricBucket(bucketRaw)) {
          sendJson2(res, 400, { error: "bucket \u65E0\u6548" });
          return;
        }
        const now = Date.now();
        const customFrom = parseMs(url.searchParams.get("from"));
        const customTo = parseMs(url.searchParams.get("to"));
        const { from, to } = resolveRange(
          rangeRaw,
          now,
          rangeRaw === "custom" && customFrom !== void 0 && customTo !== void 0 ? { from: customFrom, to: customTo } : void 0
        );
        const { requested, bucketUsed } = resolveBucket(to - from, bucketRaw === "auto" ? "auto" : bucketRaw);
        const hostParam = url.searchParams.get("hostId");
        const ids = hostParam !== null && hostParam.length > 0 ? [assertHostId(hostParam)] : store.list().map((h) => h.id);
        const series = [];
        for (const id of ids) {
          if (backfill !== void 0) {
            try {
              await backfill.ensure(id, from, to);
            } catch {
            }
          }
          const samples = await metrics.query(id, from, to);
          series.push(buildSeries(id, samples, from, to, bucketUsed));
        }
        sendJson2(res, 200, {
          ok: true,
          from,
          to,
          range: rangeRaw,
          bucket: requested,
          bucketUsed,
          allowedBuckets: allowedBuckets(to - from),
          series
        });
        return;
      }
      if (path === "/import-ssh-config" && method === "POST") {
        const body = await readJsonBody2(req);
        if (body === null || typeof body !== "object" || Array.isArray(body)) {
          sendJson2(res, 400, { error: "\u5BFC\u5165\u8BF7\u6C42\u65E0\u6548" });
        } else if (body.action === void 0 || body.action === "preview") {
          sendJson2(res, 200, { ok: true, ...await importer.preview() });
        } else if (body.action === "confirm") {
          sendJson2(res, 200, { ok: true, ...await importer.confirm(body) });
        } else {
          sendJson2(res, 400, { error: "\u5BFC\u5165 action \u5FC5\u987B\u662F preview \u6216 confirm" });
        }
        return;
      }
      const m = /^\/hosts\/([^/]+)(\/test)?$/.exec(path);
      if (m !== null) {
        const id = decodeURIComponent(m[1]);
        if (method === "PATCH") {
          const body = await readJsonBody2(req);
          const before = store.get(id);
          const affected = store.dependents(id);
          const entry = await store.update(id, body);
          const connectionChanged = ["host", "port", "username", "auth", "keyPath", "jumpHostId"].some((field) => before?.[field] !== entry[field]) || [body.password, body.passphrase].some((value) => value === null || typeof value === "string" && value.length > 0);
          if (connectionChanged) {
            for (const hostId of affected) {
              ssh.close(hostId);
              if (features?.tunnels !== void 0) await features.tunnels.stopForHost(hostId);
            }
          }
          sendJson2(res, 200, { ok: true, host: entry });
          return;
        }
        if (method === "DELETE") {
          const affected = store.dependents(id);
          for (const hostId of affected) {
            ssh.close(hostId);
            if (hostId !== id && features?.tunnels !== void 0) {
              await features.tunnels.stopForHost(hostId);
            }
          }
          if (features?.tunnels !== void 0) await features.tunnels.removeForHost(id);
          recorder.forget(id);
          const removed = await store.remove(id);
          if (removed) await metrics.removeHost(id);
          sendJson2(res, removed ? 200 : 404, removed ? { ok: true } : { error: "\u4E3B\u673A\u4E0D\u5B58\u5728" });
          return;
        }
        if (method === "POST" && m[2] === "/test") {
          const host = store.get(id);
          if (host === void 0) {
            sendJson2(res, 404, { error: "\u4E3B\u673A\u4E0D\u5B58\u5728" });
            return;
          }
          const result = await ssh.test(host);
          sendJson2(res, 200, result);
          return;
        }
      }
      if (await handleFeature(req, res, url, path, method)) return;
      sendJson2(res, 404, { error: `\u672A\u77E5\u8DEF\u7531 ${method} ${path}` });
    } catch (error) {
      if (res.headersSent) return;
      const status = error.status ?? 500;
      sendJson2(res, status, { error: error instanceof Error ? error.message : String(error) });
    }
  };
}

// src/server/pty.ts
import { STATUS_CODES } from "node:http";
import { WebSocketServer } from "ws";
function createPtyRoute(pool, resolveHostId, connection) {
  const wss = new WebSocketServer({ noServer: true });
  let disposed = false;
  return {
    path: "/server-deck/ws/pty",
    auth: "required",
    handler(req, socket, head, peer) {
      const rejection = disposed ? { status: 503 } : requestRejection(req, connection, peer);
      if (rejection !== void 0) {
        socket.end(`HTTP/1.1 ${rejection.status} ${STATUS_CODES[rejection.status]}\r
Connection: close\r
Content-Length: 0\r
\r
`);
        return;
      }
      const url = new URL(req.url ?? "/", "http://loopback");
      const hostId = url.searchParams.get("host") ?? "";
      const cols = Math.max(2, Math.min(500, Number(url.searchParams.get("cols")) || 80));
      const rows = Math.max(2, Math.min(300, Number(url.searchParams.get("rows")) || 24));
      if (hostId.length === 0 || !resolveHostId(hostId)) {
        socket.destroy();
        return;
      }
      wss.handleUpgrade(req, socket, head, (ws) => {
        void bridge(ws, pool, hostId, cols, rows);
      });
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const ws of wss.clients) ws.terminate();
      wss.close();
    }
  };
}
async function bridge(ws, pool, hostId, cols, rows) {
  let stream = null;
  let closed = false;
  const closeBoth = () => {
    closed = true;
    const current = stream;
    stream = null;
    if (current !== null) {
      try {
        current.end();
        current.close();
      } catch {
      }
    }
    if (ws.readyState === ws.OPEN) ws.close(1e3, "closed");
  };
  ws.on("close", closeBoth);
  ws.on("error", closeBoth);
  try {
    stream = await pool.shell(hostId, cols, rows);
  } catch (error) {
    if (ws.readyState === ws.OPEN) {
      ws.send(`\x1B[31m[server-deck] ${error instanceof Error ? error.message : String(error)}\x1B[0m\r
`);
      ws.close(1011, "shell failed");
    }
    return;
  }
  if (closed || ws.readyState !== ws.OPEN) {
    closeBoth();
    return;
  }
  stream.on("data", (chunk) => {
    if (ws.readyState === ws.OPEN) ws.send(chunk);
  });
  stream.on("close", () => {
    stream = null;
    if (ws.readyState === ws.OPEN) ws.close(1e3, "stream closed");
  });
  stream.stderr?.on?.("data", () => {
  });
  ws.on("message", (data) => {
    if (stream === null) return;
    const text = typeof data === "string" ? data : data.toString("utf8");
    if (text.startsWith('{"type":"resize"')) {
      try {
        const msg = JSON.parse(text);
        const c = Math.max(2, Math.min(500, Number(msg.cols) || cols));
        const r = Math.max(2, Math.min(300, Number(msg.rows) || rows));
        stream.setWindow(r, c, 0, 0);
      } catch {
      }
      return;
    }
    stream.write(Buffer.isBuffer(data) ? data : Buffer.from(data));
  });
}

// src/server/metric-store.ts
import { appendFile, mkdir as mkdir4, readdir, readFile as readFile6, rename as rename4, rm, writeFile as writeFile4 } from "node:fs/promises";
import { homedir as homedir4 } from "node:os";
import { join as join5 } from "node:path";
var DEFAULT_METRICS_DIR = join5(homedir4(), ".dsh", "server-deck-metrics");
var RAW_KEEP_MS = 3 * 36e5 + 5 * 6e4;
var M1_KEEP_MS = 24 * 36e5 + 10 * 6e4;
var M15_KEEP_MS = 7 * 24 * 36e5 + 60 * 6e4;
var H1_KEEP_MS = 31 * 24 * 36e5 + 60 * 6e4;
var COMPACT_EVERY_MS = 5 * 6e4;
function layerFile(root, hostId, layer) {
  return join5(root, hostId, `${layer}.jsonl`);
}
async function atomicWrite2(path, data) {
  const tmp = `${path}.${process.pid}.tmp`;
  await writeFile4(tmp, data, "utf8");
  await rename4(tmp, path);
}
function parseLine(line) {
  const t = line.trim();
  if (t.length === 0) return void 0;
  try {
    const o = JSON.parse(t);
    if (typeof o.t !== "number" || !Number.isFinite(o.t)) return void 0;
    return o;
  } catch {
    return void 0;
  }
}
async function readJsonl(path) {
  try {
    const text = await readFile6(path, "utf8");
    const out = [];
    for (const line of text.split("\n")) {
      const s = parseLine(line);
      if (s !== void 0) out.push(s);
    }
    return out;
  } catch {
    return [];
  }
}
function pointToSample(p) {
  return {
    t: p.t,
    cpu: p.cpu,
    mem: p.mem,
    disk: p.disk,
    latencyMs: p.latencyMs,
    online: p.online
  };
}
var MetricStore = class {
  constructor(rootDir = DEFAULT_METRICS_DIR) {
    this.rootDir = rootDir;
  }
  rootDir;
  lastCompactAt = 0;
  settings = { ...DEFAULT_SETTINGS };
  latest = /* @__PURE__ */ new Map();
  /** 内存环形缓冲,供 3h 细粒度查询,避免每次读盘。 */
  rawCache = /* @__PURE__ */ new Map();
  /** 当月流量累加器。 */
  netMonth = /* @__PURE__ */ new Map();
  /** 已删除主机:挡住在途 compact/append 把目录重建出来(竞态)。 */
  removed = /* @__PURE__ */ new Set();
  /** 每主机写锁:append / compact / removeHost 串行,防压缩旧读数覆盖新行。 */
  locks = /* @__PURE__ */ new Map();
  withLock(hostId, fn) {
    const prev = this.locks.get(hostId) ?? Promise.resolve();
    const next = prev.then(fn, fn);
    this.locks.set(hostId, next.catch(() => {
    }));
    return next;
  }
  async load() {
    await mkdir4(this.rootDir, { recursive: true });
    try {
      const raw = JSON.parse(await readFile6(join5(this.rootDir, "settings.json"), "utf8"));
      this.settings = normalizeSettings(raw);
      if (raw.collectIntervalSec === 30) {
        this.settings = { ...this.settings, collectIntervalSec: 10 };
        await this.saveSettings(this.settings).catch(() => {
        });
      }
    } catch {
      this.settings = { ...DEFAULT_SETTINGS };
    }
    let hostIds = [];
    try {
      hostIds = (await readdir(this.rootDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
    } catch {
      hostIds = [];
    }
    const now = Date.now();
    for (const id of hostIds) {
      const raw = await readJsonl(layerFile(this.rootDir, id, "raw"));
      const kept = raw.filter((s) => s.t >= now - RAW_KEEP_MS);
      this.rawCache.set(id, kept);
      const last = kept[kept.length - 1] ?? await this.newestFromLayers(id);
      if (last !== void 0) this.latest.set(id, last);
      try {
        const raw2 = JSON.parse(await readFile6(join5(this.rootDir, id, "net-month.json"), "utf8"));
        const state = normalizeNetMonth(raw2);
        if (state !== void 0) this.netMonth.set(id, state);
      } catch {
      }
    }
  }
  getSettings() {
    return this.settings;
  }
  async saveSettings(next) {
    this.settings = normalizeSettings(next);
    await mkdir4(this.rootDir, { recursive: true });
    await atomicWrite2(join5(this.rootDir, "settings.json"), JSON.stringify(this.settings, null, 2));
    return this.settings;
  }
  getLatest(hostId) {
    return this.latest.get(hostId);
  }
  allLatest() {
    return this.latest;
  }
  getNetMonth(hostId) {
    return this.netMonth.get(hostId);
  }
  /**
   * 用本次计数器推进当月累计并落盘。
   * 无计数器时只刷新月键(换月清零)。
   */
  async applyNetSample(hostId, now, rx, tx) {
    const next = accumulateNetMonth(this.netMonth.get(hostId), now, rx, tx);
    this.netMonth.set(hostId, next);
    if (this.removed.has(hostId)) return next;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId)) return;
      await mkdir4(join5(this.rootDir, hostId), { recursive: true });
      await atomicWrite2(join5(this.rootDir, hostId, "net-month.json"), `${JSON.stringify(next)}
`);
    });
    return next;
  }
  async append(hostId, sample) {
    if (this.removed.has(hostId)) return;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId)) return;
      await mkdir4(join5(this.rootDir, hostId), { recursive: true });
      await appendFile(layerFile(this.rootDir, hostId, "raw"), `${JSON.stringify(sample)}
`, "utf8");
      this.latest.set(hostId, sample);
      const buf = this.rawCache.get(hostId) ?? [];
      buf.push(sample);
      const cut = sample.t - RAW_KEEP_MS;
      this.rawCache.set(hostId, buf.filter((s) => s.t >= cut));
    });
    if (Date.now() - this.lastCompactAt > COMPACT_EVERY_MS) {
      this.lastCompactAt = Date.now();
      void this.compact(hostId).catch(() => {
      });
    }
  }
  /**
   * 取窗口内样本:短窗走 raw,长窗合并 rollup 层。
   * 返回的样本已按 t 升序,可能含各层粒度混杂——调用方再 rollup。
   */
  async query(hostId, from, to) {
    const span = to - from;
    if (span <= RAW_KEEP_MS) {
      const cached = this.rawCache.get(hostId);
      if (cached !== void 0) return cached.filter((s) => s.t >= from && s.t <= to);
      const raw = await readJsonl(layerFile(this.rootDir, hostId, "raw"));
      return raw.filter((s) => s.t >= from && s.t <= to);
    }
    const layers = span <= M1_KEEP_MS ? ["raw", "m1"] : span <= M15_KEEP_MS ? ["m1", "m15"] : ["m1", "m15", "h1"];
    const merged = [];
    const seen = /* @__PURE__ */ new Set();
    for (const layer of layers) {
      const rows = layer === "raw" && this.rawCache.has(hostId) ? this.rawCache.get(hostId) ?? [] : await readJsonl(layerFile(this.rootDir, hostId, layer));
      for (const s of rows) {
        if (s.t < from || s.t > to) continue;
        if (seen.has(s.t)) continue;
        seen.add(s.t);
        merged.push(s);
      }
    }
    merged.sort((a, b) => a.t - b.t);
    return merged;
  }
  /** 批量写入(sar 回填用):单次 append,锁内执行。 */
  async appendMany(hostId, samples) {
    if (samples.length === 0 || this.removed.has(hostId)) return;
    await this.withLock(hostId, async () => {
      if (this.removed.has(hostId)) return;
      await mkdir4(join5(this.rootDir, hostId), { recursive: true });
      const body = samples.map((s) => JSON.stringify(s)).join("\n");
      await appendFile(layerFile(this.rootDir, hostId, "raw"), `${body}
`, "utf8");
      let newest = this.latest.get(hostId);
      for (const s of samples) {
        if (newest === void 0 || s.t > newest.t) newest = s;
      }
      if (newest !== void 0) this.latest.set(hostId, newest);
      const cut = Date.now() - RAW_KEEP_MS;
      const merged = [...this.rawCache.get(hostId) ?? [], ...samples].filter((s) => s.t >= cut).sort((a, b) => a.t - b.t);
      this.rawCache.set(hostId, merged);
    });
  }
  /** 本地最早的样本时刻(跨 rollup 层);完全没有数据返回 undefined。 */
  async oldestT(hostId) {
    for (const layer of ["h1", "m15", "m1", "raw"]) {
      const rows = await readJsonl(layerFile(this.rootDir, hostId, layer));
      if (rows.length > 0) return rows[0].t;
    }
    return void 0;
  }
  async removeHost(hostId) {
    this.latest.delete(hostId);
    this.rawCache.delete(hostId);
    this.netMonth.delete(hostId);
    this.removed.add(hostId);
    await this.withLock(hostId, () => rm(join5(this.rootDir, hostId), { recursive: true, force: true, maxRetries: 3 }));
  }
  /** 把 raw 压进 m1/m15/h1 并裁剪过期行。公开给单测。 */
  async compact(hostId) {
    if (this.removed.has(hostId)) return;
    await this.withLock(hostId, () => this.doCompact(hostId));
  }
  async doCompact(hostId) {
    if (this.removed.has(hostId)) return;
    const now = Date.now();
    const raw = await readJsonl(layerFile(this.rootDir, hostId, "raw"));
    const rawKeep = raw.filter((s) => s.t >= now - RAW_KEEP_MS);
    await this.writeLayer(hostId, "raw", rawKeep);
    if (!this.removed.has(hostId)) this.rawCache.set(hostId, rawKeep);
    await this.mergeLayer(hostId, "m1", raw, now - M1_KEEP_MS, now, BUCKET_MS["1m"]);
    const m1 = await readJsonl(layerFile(this.rootDir, hostId, "m1"));
    await this.mergeLayer(hostId, "m15", m1, now - M15_KEEP_MS, now, BUCKET_MS["15m"]);
    const m15 = await readJsonl(layerFile(this.rootDir, hostId, "m15"));
    await this.mergeLayer(hostId, "h1", m15, now - H1_KEEP_MS, now, BUCKET_MS["1h"]);
  }
  async mergeLayer(hostId, layer, source, keepFrom, now, bucketMs) {
    const existing = await readJsonl(layerFile(this.rootDir, hostId, layer));
    const rolled = rollup(source, keepFrom, now, bucketMs).map(pointToSample);
    const byT = /* @__PURE__ */ new Map();
    for (const s of existing) {
      if (s.t >= keepFrom) byT.set(s.t, s);
    }
    for (const s of rolled) byT.set(s.t, s);
    const next = [...byT.values()].sort((a, b) => a.t - b.t);
    await this.writeLayer(hostId, layer, next);
  }
  async writeLayer(hostId, layer, rows) {
    if (this.removed.has(hostId)) return;
    await mkdir4(join5(this.rootDir, hostId), { recursive: true });
    const body = rows.map((s) => JSON.stringify(s)).join("\n");
    await atomicWrite2(layerFile(this.rootDir, hostId, layer), body.length === 0 ? "" : `${body}
`);
  }
  async newestFromLayers(hostId) {
    for (const layer of ["raw", "m1", "m15", "h1"]) {
      const rows = await readJsonl(layerFile(this.rootDir, hostId, layer));
      if (rows.length > 0) return rows[rows.length - 1];
    }
    return void 0;
  }
};

// src/server/recorder.ts
var PROBE_TIMEOUT_MS = 2e4;
var PROBE_CONCURRENCY = 4;
var FULL_META_MS = 10 * 6e4;
var MetricRecorder = class {
  constructor(hosts, ssh, metrics) {
    this.hosts = hosts;
    this.ssh = ssh;
    this.metrics = metrics;
  }
  hosts;
  ssh;
  metrics;
  timer;
  ticking;
  generation = 0;
  // Preserve manual tick() before start(); only an explicit stop disables it.
  stopped = false;
  lastFullAt = /* @__PURE__ */ new Map();
  meta = /* @__PURE__ */ new Map();
  snapshots = /* @__PURE__ */ new Map();
  start() {
    this.stop();
    this.stopped = false;
    const tick = () => {
      void this.tick(false);
    };
    tick();
    this.arm();
  }
  stop() {
    this.stopped = true;
    this.generation += 1;
    if (this.timer !== void 0) {
      clearInterval(this.timer);
      this.timer = void 0;
    }
  }
  /** 采集周期被设置页改掉后重武装。 */
  arm() {
    if (this.stopped) return;
    if (this.timer !== void 0) {
      clearInterval(this.timer);
      this.timer = void 0;
    }
    const sec = this.metrics.getSettings().collectIntervalSec;
    this.timer = setInterval(() => {
      void this.tick(false);
    }, sec * 1e3);
  }
  latestStatuses() {
    return this.hosts.list().map((h) => this.snapshots.get(h.id) ?? { id: h.id, state: "unknown" });
  }
  latestOf(id) {
    return this.snapshots.get(id) ?? { id, state: "unknown" };
  }
  forget(id) {
    this.snapshots.delete(id);
    this.meta.delete(id);
    this.lastFullAt.delete(id);
  }
  isCurrent(generation) {
    return !this.stopped && generation === this.generation;
  }
  /** force=true 忽略 recording 开关,给工具栏「刷新」用。 */
  async tick(force) {
    const generation = this.generation;
    if (this.stopped || this.ticking === generation) return this.latestStatuses();
    const settings = this.metrics.getSettings();
    if (!force && !settings.recording) return this.latestStatuses();
    this.ticking = generation;
    try {
      const paused = new Set(settings.pausedHostIds);
      const hosts = [...this.hosts.list()];
      const results = /* @__PURE__ */ new Map();
      for (const h of hosts) {
        results.set(h.id, { id: h.id, state: "probing", probedAt: (/* @__PURE__ */ new Date()).toISOString() });
      }
      let cursor = 0;
      const worker = async () => {
        while (this.isCurrent(generation) && cursor < hosts.length) {
          const host = hosts[cursor++];
          if (!force && paused.has(host.id)) {
            const prev = this.snapshots.get(host.id);
            results.set(host.id, prev ?? { id: host.id, state: "unknown" });
            continue;
          }
          const status = await this.probeOne(host.id, generation);
          if (!this.isCurrent(generation)) return;
          if (status !== void 0) results.set(host.id, status);
        }
      };
      await Promise.all(Array.from({ length: Math.min(PROBE_CONCURRENCY, Math.max(1, hosts.length)) }, worker));
      if (!this.isCurrent(generation)) return this.latestStatuses();
      const out = hosts.map((h) => results.get(h.id) ?? { id: h.id, state: "unknown" });
      for (const s of out) this.snapshots.set(s.id, s);
      return out;
    } finally {
      if (this.ticking === generation) this.ticking = void 0;
    }
  }
  async probeOne(id, generation) {
    const now = Date.now();
    const base = { id, state: "probing", probedAt: (/* @__PURE__ */ new Date()).toISOString(), ...this.meta.get(id) };
    try {
      await this.ssh.connect(id);
      if (!this.isCurrent(generation)) return;
      const started = Date.now();
      const posix2 = await this.ssh.execSh(id, PROBE_SCRIPT, PROBE_TIMEOUT_MS);
      if (!this.isCurrent(generation)) return;
      let parsed = parseProbeOutput(posix2.stdout);
      if (!hasUsefulMetrics(parsed)) {
        const win = await this.ssh.exec(id, WINDOWS_PROBE_COMMAND, PROBE_TIMEOUT_MS);
        if (!this.isCurrent(generation)) return;
        const winParsed = parseProbeOutput(win.stdout);
        if (hasUsefulMetrics(winParsed)) parsed = winParsed;
      }
      const latencyMs = Date.now() - started;
      const needFull = (this.lastFullAt.get(id) ?? 0) + FULL_META_MS < now;
      if (needFull) {
        this.lastFullAt.set(id, now);
        this.meta.set(id, {
          osName: parsed.osName,
          uptimeText: parsed.uptimeText,
          cores: parsed.cores
        });
      }
      const prevNet = this.metrics.getNetMonth(id);
      const month = await this.metrics.applyNetSample(id, now, parsed.netRxBytes, parsed.netTxBytes).catch(() => accumulateNetMonth(prevNet, now, parsed.netRxBytes, parsed.netTxBytes));
      if (!this.isCurrent(generation)) return;
      let netRxBps = parsed.netRxBps;
      let netTxBps = parsed.netTxBps;
      const dtSec = prevNet?.lastT !== void 0 ? (now - prevNet.lastT) / 1e3 : 0;
      if (netRxBps === void 0 && parsed.netRxBytes !== void 0 && prevNet?.lastRx !== void 0 && dtSec > 0 && parsed.netRxBytes >= prevNet.lastRx) {
        netRxBps = Math.round((parsed.netRxBytes - prevNet.lastRx) / dtSec);
      }
      if (netTxBps === void 0 && parsed.netTxBytes !== void 0 && prevNet?.lastTx !== void 0 && dtSec > 0 && parsed.netTxBytes >= prevNet.lastTx) {
        netTxBps = Math.round((parsed.netTxBytes - prevNet.lastTx) / dtSec);
      }
      const status = {
        ...base,
        ...this.meta.get(id),
        cpuPercent: parsed.cpuPercent,
        memPercent: parsed.memPercent,
        diskPercent: parsed.diskPercent,
        netRxBps,
        netTxBps,
        monthRxBytes: month.rxBytes,
        monthTxBytes: month.txBytes,
        monthKey: month.ym,
        state: "online",
        latencyMs,
        probedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await this.metrics.append(id, {
        t: now,
        cpu: parsed.cpuPercent,
        mem: parsed.memPercent,
        disk: parsed.diskPercent,
        latencyMs,
        online: true
      });
      if (!this.isCurrent(generation)) return;
      return status;
    } catch (error) {
      if (!this.isCurrent(generation)) return;
      const month = this.metrics.getNetMonth(id);
      const status = {
        ...base,
        state: "offline",
        error: error instanceof Error ? error.message : String(error),
        probedAt: (/* @__PURE__ */ new Date()).toISOString(),
        monthRxBytes: month?.rxBytes,
        monthTxBytes: month?.txBytes,
        monthKey: month?.ym
      };
      await this.metrics.append(id, { t: now, online: false }).catch(() => {
      });
      if (!this.isCurrent(generation)) return;
      return status;
    }
  }
};

// src/server/backfill.ts
var ATTEMPT_GAP_MS = 10 * 6e4;
var SAR_TIMEOUT_MS = 12e3;
function clamp01(n) {
  return Math.max(0, Math.min(100, Math.round(n * 10) / 10));
}
function headerIndex(line, token) {
  return line.trim().split(/\s+/).indexOf(token);
}
function parseSarRows(raw) {
  const [cpuPart, memPart = ""] = raw.split("@@SAR-R@@");
  const rows = /* @__PURE__ */ new Map();
  const cpuLines = cpuPart.split("\n");
  const cpuHeader = cpuLines.find((l) => l.includes("%idle"));
  const idleIdx = cpuHeader !== void 0 ? headerIndex(cpuHeader, "%idle") : -1;
  if (idleIdx >= 0) {
    for (const line of cpuLines) {
      const cols = line.trim().split(/\s+/);
      if (!/^\d{1,2}:\d{2}:\d{2}$/.test(cols[0] ?? "") || cols[1] !== "all") continue;
      const idle = Number(cols[idleIdx]);
      if (!Number.isFinite(idle)) continue;
      const [h, m, s] = cols[0].split(":").map(Number);
      rows.set(cols[0], { h, m, s, cpu: clamp01(100 - idle) });
    }
  }
  const memLines = memPart.split("\n");
  const memHeader = memLines.find((l) => l.includes("%memused"));
  const memIdx = memHeader !== void 0 ? headerIndex(memHeader, "%memused") : -1;
  if (memIdx >= 0) {
    for (const line of memLines) {
      const cols = line.trim().split(/\s+/);
      if (!/^\d{1,2}:\d{2}:\d{2}$/.test(cols[0] ?? "")) continue;
      const mem = Number(cols[memIdx]);
      if (!Number.isFinite(mem)) continue;
      const [h, m, s] = cols[0].split(":").map(Number);
      const exist = rows.get(cols[0]);
      if (exist !== void 0) exist.mem = clamp01(mem);
      else rows.set(cols[0], { h, m, s, mem: clamp01(mem) });
    }
  }
  return [...rows.values()];
}
function sarRowsToSamples(rows, from, to, now) {
  if (rows.length === 0) return [];
  const base = new Date(now);
  const y = base.getFullYear();
  const mo = base.getMonth();
  const d = base.getDate();
  const build = (utc) => rows.flatMap((r) => {
    const t = utc ? Date.UTC(y, mo, d, r.h, r.m, r.s) : new Date(y, mo, d, r.h, r.m, r.s).getTime();
    if (t < from - 6e4 || t > to) return [];
    return [{ t, cpu: r.cpu, mem: r.mem, online: true }];
  });
  const localHits = build(false);
  const utcHits = build(true);
  const pick = utcHits.length > localHits.length ? utcHits : localHits;
  return pick.sort((a, b) => a.t - b.t);
}
var SarBackfill = class {
  constructor(pool, metrics) {
    this.pool = pool;
    this.metrics = metrics;
  }
  pool;
  metrics;
  lastAttempt = /* @__PURE__ */ new Map();
  /** 查询前调用:需要且允许时,从服务器 sar 回填一段历史。 */
  async ensure(hostId, from, to) {
    const now = Date.now();
    const last = this.lastAttempt.get(hostId) ?? 0;
    if (now - last < ATTEMPT_GAP_MS) return;
    const oldest = await this.metrics.oldestT(hostId);
    if (oldest !== void 0 && from >= oldest - 6e4) return;
    this.lastAttempt.set(hostId, now);
    try {
      const { stdout } = await this.pool.execSh(hostId, SAR_SCRIPT, SAR_TIMEOUT_MS);
      const samples = sarRowsToSamples(parseSarRows(stdout), from, to, now);
      if (samples.length > 0) await this.metrics.appendMany(hostId, samples);
    } catch {
    }
  }
};

// src/server/exec-tools.ts
import { defineTool as defineTool2 } from "@deepseek-ai/dsh-tools";
function toPick2(h) {
  return { id: h.id, name: h.name, host: h.host, port: h.port, username: h.username, tags: h.tags };
}
function registerExecTools(ctx, store, pool, recorder) {
  ctx.systemPrompt.section({
    name: "tool:server_deck",
    order: 125,
    text: [
      "Use server_deck_hosts then server_deck_exec to run a non-interactive command on a host from the Server Deck ledger (same SSH as the card terminal, not the open xterm).",
      "Identify the machine with id / name / IP. On Windows OpenSSH, commands are wrapped for PowerShell DefaultShell; prefix cmd.exe / powershell.exe if you need a specific interpreter.",
      "Do not use these tools for interactive sudo/password prompts \u2014 tell the user to open the card terminal."
    ].join(" ")
  });
  ctx.tools.register(
    defineTool2({
      name: "server_deck_hosts",
      description: "List Server Deck ledger hosts (id, name, address, username, tags, last probed OS). No secrets.",
      parameters: {},
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            hosts: {
              type: "array",
              required: true,
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: { type: "string", required: true },
                  name: { type: "string", required: true },
                  host: { type: "string", required: true },
                  port: { type: "integer", required: true },
                  username: { type: "string", required: true },
                  tags: { type: "array", items: { type: "string" } },
                  osName: { type: "string" },
                  state: { type: "string" }
                }
              }
            }
          }
        },
        render: (_args, value) => {
          const lines = value.hosts.map((h) => {
            const tag = h.tags !== void 0 && h.tags.length > 0 ? ` [${h.tags.join(",")}]` : "";
            const os = h.osName !== void 0 ? ` ${h.osName}` : "";
            const st = h.state !== void 0 ? ` ${h.state}` : "";
            return `- ${h.name} \`${h.id}\` ${h.username}@${h.host}:${String(h.port)}${os}${st}${tag}`;
          });
          return [{ type: "text", text: lines.length > 0 ? lines.join("\n") : "\u53F0\u8D26\u4E3A\u7A7A" }];
        }
      },
      isConcurrencySafe: () => true,
      async execute() {
        const statuses = recorder.latestStatuses();
        const hosts = store.list().map((h) => {
          const st = statuses.find((s) => s.id === h.id);
          return {
            id: h.id,
            name: h.name,
            host: h.host,
            port: h.port,
            username: h.username,
            tags: h.tags,
            osName: st?.osName,
            state: st?.state
          };
        });
        return { hosts };
      }
    })
  );
  ctx.tools.register(
    defineTool2({
      name: "server_deck_exec",
      description: "Run one non-interactive command on a Server Deck host over SSH. Returns exit code, stdout and stderr. Not the card xterm; no secrets in the result.",
      parameters: {
        host: {
          type: "string",
          required: true,
          description: "Host id, display name, IP, user@host, or unique substring."
        },
        command: {
          type: "string",
          required: true,
          description: "Command to run. Windows DefaultShell is PowerShell; prefix cmd.exe / powershell.exe to skip wrapping."
        },
        timeout_ms: {
          type: "integer",
          description: "Timeout in milliseconds (1000\u2013300000). Default 60000."
        }
      },
      timeoutMs: 31e4,
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            hostId: { type: "string", required: true },
            name: { type: "string", required: true },
            command: { type: "string", required: true },
            wrapped: { type: "boolean", required: true },
            code: { type: "integer" },
            stdout: { type: "string", required: true },
            stderr: { type: "string", required: true },
            truncated: { type: "boolean", required: true },
            timedOut: { type: "boolean", required: true }
          }
        },
        render: (_args, value) => {
          const code = value.code === void 0 ? "timeout" : String(value.code);
          const head = `${value.name} (${value.hostId}) exit ${code}${value.timedOut ? " timed out" : ""}`;
          const body = [value.stdout, value.stderr].filter((s) => s.length > 0).join("\n");
          return [{ type: "text", text: body.length > 0 ? `${head}
${body}` : head }];
        }
      },
      isConcurrencySafe: () => false,
      async execute(args) {
        const command = args.command.trim();
        if (command.length === 0) throw new Error("command \u4E0D\u80FD\u4E3A\u7A7A");
        const resolved = resolveHost(store.list().map(toPick2), args.host);
        if (!resolved.ok) throw new Error(resolved.error);
        const osName = recorder.latestStatuses().find((s) => s.id === resolved.host.id)?.osName;
        const wrappedCmd = wrapRemoteCommand(command, osName);
        const timeoutMs = clampTimeoutMs(args.timeout_ms);
        const result = await pool.exec(resolved.host.id, wrappedCmd, timeoutMs);
        const out = truncateCapture(result.stdout);
        const err = truncateCapture(result.stderr);
        return {
          hostId: resolved.host.id,
          name: resolved.host.name,
          command,
          wrapped: wrappedCmd !== command,
          code: result.code === null ? void 0 : result.code,
          stdout: out.text,
          stderr: err.text,
          truncated: out.truncated || err.truncated,
          timedOut: result.code === null
        };
      }
    })
  );
}

// src/index.ts
var name = "server-deck";
var inject = ["webServer", "connection", "tools", "systemPrompt"];
function apply(ctx) {
  const connection = ctx.get("connection");
  const store = new HostStore();
  const metrics = new MetricStore();
  const pool = new HostPool(
    (id) => store.get(id),
    (id) => store.getSecret(id)
  );
  const recorder = new MetricRecorder(store, pool, metrics);
  const backfill = new SarBackfill(pool, metrics);
  const tunnels = new TunnelManager(store, pool);
  const snippets = new SnippetStore();
  let disposed = false;
  void (async () => {
    try {
      await store.load();
    } catch (error) {
      console.warn("[server-deck] \u53F0\u8D26\u52A0\u8F7D\u5931\u8D25(\u5C06\u4EE5\u7A7A\u53F0\u8D26\u8FD0\u884C):", error);
    }
    try {
      await metrics.load();
    } catch (error) {
      console.warn("[server-deck] \u6307\u6807\u5E93\u52A0\u8F7D\u5931\u8D25(\u5C06\u4EE5\u7A7A\u5E8F\u5217\u8FD0\u884C):", error);
    }
    if (!disposed) {
      recorder.start();
      void tunnels.load().catch((error) => console.warn("[server-deck] \u7AEF\u53E3\u8F6C\u53D1\u914D\u7F6E\u52A0\u8F7D\u5931\u8D25:", error));
      void snippets.load().catch((error) => console.warn("[server-deck] \u7247\u6BB5\u5E93\u52A0\u8F7D\u5931\u8D25:", error));
    }
  })();
  ctx.effect(() => () => {
    disposed = true;
    recorder.stop();
    void tunnels.stopAll();
    pool.closeAll();
  }, "server-deck: dispose connections");
  ctx.effect(() => {
    const route = {
      kind: "prefix",
      path: "/server-deck/api",
      auth: "required",
      handler: createApiRouter(store, pool, metrics, recorder, backfill, connection, void 0, { tunnels, snippets })
    };
    return ctx.webServer.register(route);
  }, "server-deck: rest api");
  ctx.effect(() => {
    const route = createPtyRoute(pool, (id) => store.get(id) !== void 0, connection);
    const unregister = ctx.webServer.registerUpgrade(route);
    return () => {
      unregister();
      route.dispose();
    };
  }, "server-deck: pty upgrade route");
  registerExecTools(ctx, store, pool, recorder);
  registerSftpTools(ctx, store, pool);
}
export {
  apply,
  inject,
  name
};
//# sourceMappingURL=index.js.map
