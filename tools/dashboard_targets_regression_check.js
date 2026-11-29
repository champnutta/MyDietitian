#!/usr/bin/env node

const assert = require("node:assert/strict");
const { Timestamp } = require("firebase-admin/firestore");
const runtime = require("../services/backend/lib/runtime.js");

const NativeDate = Date;
const referenceTime = NativeDate.parse("2026-11-29T12:00:00+07:00");
global.Date = class FixedDate extends NativeDate {
  constructor(...args) { super(...(args.length ? args : [referenceTime])); }
  static now() { return referenceTime; }
};

const timestamp = (day, hour = "12:00") => Timestamp.fromDate(new Date(`2026-11-${day}T${hour}:00+07:00`));
const baseline = { calories: 2000, proteinG: 120, carbsG: 200, fatG: 60, fiberG: 25 };
const changed = { ...baseline, calories: 2100, carbsG: 210 };
const cut = { status: "active", type: "cut", startDate: "2026-11-20", weeks: 3,
  stepKcalPerWeek: 100, adjustMacro: "carbs", immediateStart: true, baseline };
const bulk = { ...cut, type: "bulk", startDate: "2026-11-28", baseline: changed };
const log = (day, caloriesKcal) => ({ loggedAt: timestamp(day, "00:30"), nutrients: { caloriesKcal } });
const event = (day, type, payload = {}) => ({ type, createdAt: timestamp(day), ...payload });
const initialEvents = [
  event(18, "web-settings-save", { target: baseline }),
  event(19, "weekly-program-save", { program: cut })
];
const history = {
  profileEvents: initialEvents,
  mealLogs: [log(17, 1900), log(20, 1900), log(26, 1500), log(27, 1950), log(28, 1900), log(29, 1800)],
  exerciseLogs: [{ loggedAt: timestamp(27), caloriesBurned: 150 }],
  weightLogs: []
};
let profile = { target: changed, program: { ...cut, baseline: changed } };

function snapshot(rows) {
  const docs = rows.map((row, index) => ({ id: String(index), data: () => row }));
  return { docs, forEach: (callback) => docs.forEach(callback) };
}

runtime.db = {
  collection(name) {
    let rows = history[name];
    return {
      doc() {
        return { get: async () => ({ exists: true, data: () => name === "profiles" ? profile : {
          canonicalUserId: "test-dashboard", expiresAt: Timestamp.fromMillis(referenceTime + 3600000)
        } }) };
      },
      where(field, op, value) {
        if (field === "loggedAt") {
          rows = rows.filter((row) => op === ">=" ? row.loggedAt >= value : row.loggedAt <= value);
        }
        return this;
      },
      select() { return this; },
      orderBy() { return this; },
      async get() { return snapshot(rows); }
    };
  }
};

const { getDashboardData } = require("../services/backend/lib/index.js");

async function dashboard(option = 14, offsetDays = 0) {
  let status = 200;
  let body;
  await getDashboardData({ method: "POST", get: () => undefined,
    body: { dashboardAccessToken: "fixture".repeat(6), option, offsetDays }
  }, {
    set() {},
    status(value) { status = value; return this; },
    json(value) { body = value; }
  });
  assert.equal(status, 200, JSON.stringify(body));
  return body;
}

function day(data, suffix) {
  return data.daily.find((row) => row.isoDate === `2026-11-${suffix}`);
}

async function main() {
  history.profileEvents = [...initialEvents, event(28, "web-settings-save", { target: changed })];
  const data = await dashboard();
  assert.equal(day(data, 17).target, null);
  assert.equal(day(data, 17).remainingCalories, null);
  assert.equal(day(data, 19).target.cal, 2000);
  assert.equal(day(data, 19).target.program, null);
  assert.equal(day(data, 20).target.c, 175);
  assert.equal(day(data, 20).remainingCalories, 0);
  assert.equal(day(data, 21).hasMealLog, false);
  assert.equal(day(data, 26).target.program.week, 1);
  assert.equal(day(data, 27).target.program.week, 2);
  assert.equal(day(data, 27).target.cal, 1800);
  assert.equal(day(data, 27).dynamicTargetCalories, 1950);
  assert.equal(day(data, 28).target.cal, 1900);
  assert.equal(day(data, 29).target.c, 160);
  assert.deepEqual(data.tdeeLine, data.daily.map((row) => row.dynamicTargetCalories));
  assert.equal(data.stats.totalDays, 6);
  assert.equal(data.stats.comparableDays, 4);
  assert.equal(data.stats.successDays, 3);
  assert.equal(data.dashboardProgram.schedule[2].startsOn, "2026-12-04");
  assert.equal(day(await dashboard(7, 7), 20).target.cal, 1900);

  history.profileEvents = [...initialEvents, event(28, "weekly-program-end")];
  profile = { target: baseline, program: { ...cut, status: "completed" } };
  const ended = await dashboard();
  assert.equal(day(ended, 27).target.cal, 1800);
  assert.equal(day(ended, 28).target.cal, 2000);
  assert.equal(ended.dashboardProgram, null);

  history.profileEvents = initialEvents;
  profile.program.createdAt = timestamp(19);
  profile.program.updatedAt = timestamp(28);
  assert.equal(day(await dashboard(), 28).target.program, null);

  history.profileEvents = [...initialEvents, event(28, "weekly-program-save", { program: bulk })];
  profile = { target: changed, program: bulk };
  const replaced = await dashboard();
  assert.equal(day(replaced, 27).target.program.type, "cut");
  assert.equal(day(replaced, 28).target.program.type, "bulk");
  assert.equal(day(replaced, 28).target.cal, 2200);
  assert.equal(day(replaced, 28).target.c, 235);

  profile = { target: changed, program: { ...bulk, startDate: "2026-11-30" } };
  const scheduled = await dashboard();
  assert.equal(day(scheduled, 29).target.cal, 2100);
  assert.equal(scheduled.dashboardProgram.week, null);
  assert.equal(scheduled.dashboardProgram.schedule[0].startsOn, "2026-11-30");
  console.log("Dashboard target regression checks passed.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
