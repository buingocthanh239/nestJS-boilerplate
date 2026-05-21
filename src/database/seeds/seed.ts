import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { dataSourceOptions } from '../data-source';

dotenv.config({ path: path.join(process.cwd(), '.env.development') });
dotenv.config({ path: path.join(process.cwd(), '.env'), override: false });

// ─── Constants ────────────────────────────────────────────────────────────────

const TOTAL_USERS = 50_000;
const TOTAL_EVENTS = 2_000_000;
const ORG_COUNT = 20;
const USER_BATCH = 1_000;
const SESSION_BATCH = 2_000;
const EVENT_BATCH = 2_000;

// ─── Reference data ───────────────────────────────────────────────────────────

const ORG_NAMES = [
  'Acme Corp',
  'TechNova',
  'DataSync',
  'CloudPeak',
  'InnovateLab',
  'PixelForge',
  'NexusIO',
  'StreamLine',
  'OmniTech',
  'FuturePath',
  'AlphaWave',
  'BetaCore',
  'GammaFlow',
  'DeltaHub',
  'EpsilonAI',
  'ZetaWorks',
  'EtaGroup',
  'ThetaLabs',
  'IotaNet',
  'KappaBase',
];

const PLAN_CYCLE = [
  'free',
  'free',
  'free',
  'free',
  'free',
  'pro',
  'pro',
  'pro',
  'enterprise',
  'enterprise',
];

const FEATURE_DEFS = [
  { key: 'dashboard', displayName: 'Dashboard', category: 'core' },
  { key: 'analytics', displayName: 'Analytics', category: 'insights' },
  { key: 'reports', displayName: 'Reports', category: 'insights' },
  { key: 'export', displayName: 'Data Export', category: 'data' },
  { key: 'api_access', displayName: 'API Access', category: 'developer' },
  { key: 'user_management', displayName: 'User Management', category: 'admin' },
  { key: 'billing', displayName: 'Billing', category: 'admin' },
  { key: 'notifications', displayName: 'Notifications', category: 'core' },
  { key: 'integrations', displayName: 'Integrations', category: 'developer' },
  { key: 'search', displayName: 'Advanced Search', category: 'core' },
  {
    key: 'bulk_actions',
    displayName: 'Bulk Actions',
    category: 'productivity',
  },
  { key: 'custom_fields', displayName: 'Custom Fields', category: 'data' },
  { key: 'audit_log', displayName: 'Audit Log', category: 'admin' },
  { key: 'collaboration', displayName: 'Collaboration', category: 'core' },
  { key: 'webhooks', displayName: 'Webhooks', category: 'developer' },
];

const ACTIONS = [
  'view',
  'click',
  'submit',
  'export',
  'create',
  'update',
  'delete',
  'search',
  'filter',
  'sort',
  'navigate',
  'download',
  'upload',
  'share',
  'comment',
];

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
];

const FIRST_NAMES = [
  'Alice',
  'Bob',
  'Charlie',
  'Diana',
  'Eve',
  'Frank',
  'Grace',
  'Henry',
  'Iris',
  'Jack',
  'Kate',
  'Leo',
  'Maya',
  'Noah',
  'Olivia',
  'Peter',
  'Quinn',
  'Rachel',
  'Sam',
  'Tina',
  'Uma',
  'Victor',
  'Wendy',
  'Xavier',
  'Yara',
  'Zach',
  'Aria',
  'Ben',
  'Clara',
  'David',
  'Elena',
  'Finn',
  'Gina',
  'Hugo',
  'Isla',
  'James',
  'Karen',
  'Liam',
  'Mia',
  'Nathan',
];

const LAST_NAMES = [
  'Smith',
  'Johnson',
  'Williams',
  'Brown',
  'Jones',
  'Garcia',
  'Miller',
  'Davis',
  'Wilson',
  'Moore',
  'Taylor',
  'Anderson',
  'Thomas',
  'Jackson',
  'White',
  'Harris',
  'Martin',
  'Thompson',
  'Robinson',
  'Clark',
  'Lewis',
  'Lee',
  'Walker',
  'Hall',
  'Allen',
  'Young',
  'Hernandez',
  'King',
  'Wright',
  'Lopez',
];

// ─── SQL helpers (no parameterization — avoids the $65535 param limit) ────────

function sq(s: string): string {
  return `'${s.replace(/'/g, "''")}'`;
}

function sqj(obj: Record<string, unknown> | null): string {
  if (obj === null) return 'NULL';
  return `'${JSON.stringify(obj).replace(/'/g, "''")}'`;
}

function sqn(s: string | null): string {
  return s === null ? 'NULL' : sq(s);
}

function sqBool(b: boolean): string {
  return b ? 'true' : 'false';
}

function sqInt(n: number | null): string {
  return n === null ? 'NULL' : String(n);
}

function sdt(d: Date): string {
  return `'${d.toISOString().replace('T', ' ').slice(0, 19)}+00'`;
}

// ─── Random helpers ───────────────────────────────────────────────────────────

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randDate(daysBack: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - randInt(0, daysBack));
  d.setHours(randInt(0, 23), randInt(0, 59), randInt(0, 59), 0);
  return d;
}

function addSeconds(d: Date, secs: number): Date {
  return new Date(d.getTime() + secs * 1000);
}

function randIp(): string {
  return `${randInt(10, 199)}.${randInt(0, 255)}.${randInt(0, 255)}.${randInt(
    1,
    254,
  )}`;
}

function elapsed(start: number): string {
  const s = ((Date.now() - start) / 1000).toFixed(1);
  return `${s}s`;
}

// ─── Batch insert helper ──────────────────────────────────────────────────────

async function flushBatch(
  ds: DataSource,
  sql: string,
  rows: string[],
): Promise<void> {
  if (rows.length === 0) return;
  await ds.query(`${sql} ${rows.join(',')}`);
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const globalStart = Date.now();
  console.log('🌱  Seed starting...\n');

  const ds = new DataSource(dataSourceOptions);
  await ds.initialize();
  console.log('✅  Database connected\n');

  const NOW = new Date();

  // ── 1. Organizations ────────────────────────────────────────────────────────
  console.log(`📦  Seeding ${ORG_COUNT} organizations...`);
  const t0 = Date.now();
  const orgIds: string[] = [];
  const orgSlugs: string[] = [];
  const orgRows: string[] = [];

  for (let i = 0; i < ORG_COUNT; i++) {
    const id = randomUUID();
    const slug = `org-${i + 1}`;
    const plan = PLAN_CYCLE[i % PLAN_CYCLE.length];
    const createdAt = randDate(730);

    orgIds.push(id);
    orgSlugs.push(slug);
    orgRows.push(
      `(${sq(id)},${sq(ORG_NAMES[i])},${sq(slug)},'${plan}',true,${sqj({
        timezone: 'UTC',
        theme: i % 2 === 0 ? 'dark' : 'light',
      })},${sdt(createdAt)},${sdt(createdAt)})`,
    );
  }

  await flushBatch(
    ds,
    'INSERT INTO organizations (id, name, slug, plan, is_active, settings, created_at, updated_at) VALUES',
    orgRows,
  );
  console.log(`    ✓ ${ORG_COUNT} orgs  (${elapsed(t0)})\n`);

  // ── 2. Features ─────────────────────────────────────────────────────────────
  console.log(`🔧  Seeding ${FEATURE_DEFS.length} features...`);
  const t1 = Date.now();
  const featureIds: string[] = [];
  const featureRows: string[] = [];

  for (const f of FEATURE_DEFS) {
    const id = randomUUID();
    featureIds.push(id);
    featureRows.push(
      `(${sq(id)},${sq(f.key)},${sq(f.displayName)},NULL,${sq(
        f.category,
      )},true,${sdt(NOW)},${sdt(NOW)})`,
    );
  }

  await flushBatch(
    ds,
    'INSERT INTO features (id, key, display_name, description, category, is_active, created_at, updated_at) VALUES',
    featureRows,
  );
  console.log(`    ✓ ${FEATURE_DEFS.length} features  (${elapsed(t1)})\n`);

  // ── 3. App Users (50 k) ─────────────────────────────────────────────────────
  console.log(`👥  Seeding ${TOTAL_USERS.toLocaleString()} users...`);
  const t2 = Date.now();
  const userIds: string[] = [];
  const userOrgIds: string[] = [];
  const usersPerOrg = Math.floor(TOTAL_USERS / ORG_COUNT);
  let batch: string[] = [];
  let insertedUsers = 0;

  for (let i = 0; i < TOTAL_USERS; i++) {
    const id = randomUUID();
    const orgIdx = Math.min(Math.floor(i / usersPerOrg), ORG_COUNT - 1);
    const orgId = orgIds[orgIdx];
    const orgSlug = orgSlugs[orgIdx];

    userIds.push(id);
    userOrgIds.push(orgId);

    const firstName = randItem(FIRST_NAMES);
    const lastName = randItem(LAST_NAMES);
    const email = `user_${i + 1}@${orgSlug}.example.com`;
    const displayName = `${firstName} ${lastName}`;
    const role = i % 20 === 0 ? 'admin' : i % 7 === 0 ? 'viewer' : 'member';
    const isActive = i % 10 !== 0;
    const lastSeenAt = isActive ? randDate(30) : null;
    const createdAt = randDate(365);

    batch.push(
      `(${sq(id)},${sq(orgId)},${sq(email)},${sq(
        displayName,
      )},'${role}',${sqBool(isActive)},${
        lastSeenAt ? sdt(lastSeenAt) : 'NULL'
      },${sdt(createdAt)},${sdt(createdAt)})`,
    );

    if (batch.length >= USER_BATCH) {
      await flushBatch(
        ds,
        'INSERT INTO app_users (id, org_id, email, display_name, role, is_active, last_seen_at, created_at, updated_at) VALUES',
        batch,
      );
      insertedUsers += batch.length;
      batch = [];
      process.stdout.write(
        `\r    ✓ ${insertedUsers.toLocaleString()} / ${TOTAL_USERS.toLocaleString()}`,
      );
    }
  }

  if (batch.length > 0) {
    await flushBatch(
      ds,
      'INSERT INTO app_users (id, org_id, email, display_name, role, is_active, last_seen_at, created_at, updated_at) VALUES',
      batch,
    );
    insertedUsers += batch.length;
  }
  console.log(
    `\n    ✓ ${insertedUsers.toLocaleString()} users  (${elapsed(t2)})\n`,
  );

  // ── 4. User Sessions (~150 k) ────────────────────────────────────────────────
  console.log(`🖥️   Seeding sessions (2–4 per user)...`);
  const t3 = Date.now();

  type SessionRef = {
    id: string;
    userId: string;
    orgId: string;
    startedAt: Date;
    durationSec: number;
  };

  const sessions: SessionRef[] = [];
  batch = [];
  let insertedSessions = 0;

  for (let i = 0; i < userIds.length; i++) {
    const userId = userIds[i];
    const orgId = userOrgIds[i];
    const sessionCount = randInt(2, 4);

    for (let s = 0; s < sessionCount; s++) {
      const sessionId = randomUUID();
      const startedAt = randDate(90);
      const durationSec = randInt(30, 7_200);
      const endedAt = addSeconds(startedAt, durationSec);
      const ip = randIp();
      const ua = randItem(USER_AGENTS);
      const authTokenId = `tok_${randomUUID()
        .replace(/-/g, '')
        .substring(0, 24)}`;

      sessions.push({ id: sessionId, userId, orgId, startedAt, durationSec });

      batch.push(
        `(${sq(sessionId)},${sq(userId)},${sq(orgId)},${sdt(startedAt)},${sdt(
          endedAt,
        )},${durationSec},${sq(ip)},${sq(ua)},${sq(authTokenId)},${sdt(
          startedAt,
        )},${sdt(startedAt)})`,
      );

      if (batch.length >= SESSION_BATCH) {
        await flushBatch(
          ds,
          'INSERT INTO user_sessions (id, user_id, org_id, started_at, ended_at, duration_seconds, ip_address, user_agent, auth_token_id, created_at, updated_at) VALUES',
          batch,
        );
        insertedSessions += batch.length;
        batch = [];
        process.stdout.write(
          `\r    ✓ ${insertedSessions.toLocaleString()} sessions`,
        );
      }
    }
  }

  if (batch.length > 0) {
    await flushBatch(
      ds,
      'INSERT INTO user_sessions (id, user_id, org_id, started_at, ended_at, duration_seconds, ip_address, user_agent, auth_token_id, created_at, updated_at) VALUES',
      batch,
    );
    insertedSessions += batch.length;
  }
  console.log(
    `\n    ✓ ${insertedSessions.toLocaleString()} sessions  (${elapsed(t3)})\n`,
  );

  // ── 5. Activity Events (2 M) ─────────────────────────────────────────────────
  console.log(
    `⚡  Seeding ${TOTAL_EVENTS.toLocaleString()} activity events...`,
  );
  const t4 = Date.now();

  let insertedEvents = 0;
  batch = [];
  let lastLog = 0;

  outer: for (const session of sessions) {
    const eventCount = randInt(10, 25);

    for (let e = 0; e < eventCount; e++) {
      if (insertedEvents + batch.length >= TOTAL_EVENTS) break outer;

      const eventId = randomUUID();
      const featureId = randItem(featureIds);
      const action = randItem(ACTIONS);
      const occurredAt = addSeconds(
        session.startedAt,
        randInt(0, session.durationSec),
      );
      const metadata: Record<string, unknown> | null =
        e % 3 === 0
          ? {
              page: randInt(1, 10),
              duration_ms: randInt(50, 8_000),
              source: randItem(['web', 'mobile', 'api']),
            }
          : null;

      batch.push(
        `(${sq(eventId)},${sq(session.id)},${sq(session.userId)},${sq(
          session.orgId,
        )},${sq(featureId)},${sq(action)},${sqj(metadata)},${sdt(
          occurredAt,
        )},${sdt(occurredAt)},${sdt(occurredAt)})`,
      );

      if (batch.length >= EVENT_BATCH) {
        await flushBatch(
          ds,
          'INSERT INTO activity_events (id, session_id, user_id, org_id, feature_id, action, metadata, occurred_at, created_at, updated_at) VALUES',
          batch,
        );
        insertedEvents += batch.length;
        batch = [];

        if (insertedEvents - lastLog >= 100_000) {
          const pct = ((insertedEvents / TOTAL_EVENTS) * 100).toFixed(0);
          process.stdout.write(
            `\r    ✓ ${insertedEvents.toLocaleString()} / ${TOTAL_EVENTS.toLocaleString()} (${pct}%)  ${elapsed(
              t4,
            )}`,
          );
          lastLog = insertedEvents;
        }
      }
    }
  }

  if (batch.length > 0) {
    await flushBatch(
      ds,
      'INSERT INTO activity_events (id, session_id, user_id, org_id, feature_id, action, metadata, occurred_at, created_at, updated_at) VALUES',
      batch,
    );
    insertedEvents += batch.length;
  }

  console.log(
    `\n    ✓ ${insertedEvents.toLocaleString()} events  (${elapsed(t4)})\n`,
  );

  // ── Summary ─────────────────────────────────────────────────────────────────
  await ds.destroy();
  console.log('─'.repeat(50));
  console.log(`🎉  Seed complete in ${elapsed(globalStart)}`);
  console.log(`    Organizations : ${ORG_COUNT}`);
  console.log(`    Features      : ${FEATURE_DEFS.length}`);
  console.log(`    Users         : ${insertedUsers.toLocaleString()}`);
  console.log(`    Sessions      : ${insertedSessions.toLocaleString()}`);
  console.log(`    Events        : ${insertedEvents.toLocaleString()}`);
  console.log('─'.repeat(50));
}

main().catch((err) => {
  console.error('\n❌  Seed failed:', err);
  process.exit(1);
});
