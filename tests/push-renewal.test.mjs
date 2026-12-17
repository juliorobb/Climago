import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const app = await readFile(new URL("../app.js", import.meta.url), "utf8");

function extractFunction(source, name) {
  const marker = `async function ${name}(`;
  const start = source.indexOf(marker);
  if (start < 0) throw new Error(`No se encontró ${name} en app.js`);
  const open = source.indexOf("{", start);
  let depth = 0, quote = null, escaped = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Función ${name} sin cierre`);
}

const functionSource = extractFunction(app, "enablePushNotifications");

function setup({ subscribeOutcomes = [], saveOutcomes = [] } = {}) {
  const oldKey = new Uint8Array(65).fill(1); oldKey[0] = 4;
  const newKey = new Uint8Array(65).fill(2); newKey[0] = 4;
  const calls = { subscribe: [], saves: 0, status: [], unsubscribes: 0 };
  let active = {
    options: { applicationServerKey: oldKey },
    async unsubscribe() { calls.unsubscribes++; active = null; return true; },
    toJSON() { return { endpoint: "https://push.example/old", keys: { p256dh: "x", auth: "y" } }; }
  };
  const pushManager = {
    async getSubscription() { return active; },
    async subscribe(options) {
      calls.subscribe.push([...options.applicationServerKey]);
      const outcome = subscribeOutcomes.shift();
      if (outcome instanceof Error) throw outcome;
      active = {
        options: { applicationServerKey: options.applicationServerKey },
        async unsubscribe() { active = null; return true; },
        toJSON() { return { endpoint: "https://push.example/new", keys: { p256dh: "x", auth: "y" } }; }
      };
      return active;
    }
  };
  const button = { disabled: false, textContent: "" };
  const testButton = { disabled: true };
  const document = {
    getElementById(id) {
      if (id === "push-enable-button") return button;
      if (id === "push-test-button") return testButton;
      return null;
    }
  };
  const deps = {
    document,
    window: { Notification: {}, PushManager: {} },
    Notification: { permission: "granted" },
    navigator: { serviceWorker: { ready: Promise.resolve({ pushManager }) } },
    setPushStatus: message => calls.status.push(message),
    getSmnAlertLocation: () => ({ lat: -31.4, lon: -64.2, name: "Córdoba" }),
    getPushApplicationServerKey: async () => newKey,
    samePushKey: (a, b) => Boolean(a && b && a.length === b.length && a.every((byte, index) => byte === b[index])),
    savePushSubscription: async () => {
      calls.saves++;
      const outcome = saveOutcomes.shift();
      if (outcome instanceof Error) throw outcome;
    }
  };
  const executable = `return (${functionSource});`;
  const fn = new Function(...Object.keys(deps), executable)(...Object.values(deps));
  return { fn, calls, button, testButton, oldKey, newKey, getActive: () => active };
}

test("renovación exitosa: cancela clave anterior, crea y registra la nueva", async () => {
  const s = setup();
  await s.fn();
  assert.equal(s.calls.unsubscribes, 1);
  assert.equal(s.calls.subscribe.length, 1);
  assert.deepEqual(s.calls.subscribe[0], [...s.newKey]);
  assert.equal(s.calls.saves, 1);
  assert.match(s.calls.status.at(-1), /Notificaciones activadas/);
  assert.equal(s.testButton.disabled, false);
});

test("fallo al crear suscripción nueva: restaura y registra la anterior", async () => {
  const s = setup({ subscribeOutcomes: [new Error("falló subscribe nueva"), undefined] });
  await s.fn();
  assert.equal(s.calls.subscribe.length, 2);
  assert.deepEqual(s.calls.subscribe[0], [...s.newKey]);
  assert.deepEqual(s.calls.subscribe[1], [...s.oldKey]);
  assert.equal(s.calls.saves, 1);
  assert.match(s.calls.status.at(-1), /Se restauró la suscripción anterior/);
  assert.equal(s.testButton.disabled, true);
});

test("fallo al crear y al restaurar: informa fallo doble y no declara activación", async () => {
  const s = setup({ subscribeOutcomes: [new Error("falló subscribe nueva"), new Error("falló rollback")] });
  await s.fn();
  assert.equal(s.calls.subscribe.length, 2);
  assert.equal(s.calls.saves, 0);
  assert.match(s.calls.status.at(-1), /también la restauración/);
  assert.doesNotMatch(s.calls.status.at(-1), /Notificaciones activadas para/);
  assert.equal(s.testButton.disabled, true);
});
