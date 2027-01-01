import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envModuleUrl = pathToFileURL(
  path.resolve(__dirname, '../dist/config/env.js')
).href;
const healthModuleUrl = pathToFileURL(
  path.resolve(__dirname, '../dist/services/health.service.js')
).href;

function runInFreshNode(extraEnv, scriptBody) {
  const cleanEnv = { ...process.env, ...extraEnv };
  if (extraEnv.WEBSITE_DB_NAME === undefined) {
    delete cleanEnv.WEBSITE_DB_NAME;
  }
  const output = execFileSync(process.execPath, ['-e', scriptBody], {
    env: cleanEnv,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return JSON.parse(output.trim().split('\n').pop());
}

test('WEBSITE_DB_NAME defaults to gameversex_website when unset or empty', () => {
  const script = `
    Promise.all([import(${JSON.stringify(envModuleUrl)}), import(${JSON.stringify(healthModuleUrl)})])
      .then(([envMod, healthMod]) => {
        const snap = healthMod.getHealthSnapshot();
        console.log(JSON.stringify({
          dbName: envMod.WEBSITE_DB_NAME,
          expectedName: snap.database.expectedName,
          name: snap.database.name,
          hasHost: 'host' in snap.database,
        }));
      });
  `;

  const unsetResult = runInFreshNode({ WEBSITE_DB_NAME: undefined }, script);
  assert.deepEqual(unsetResult, {
    dbName: 'gameversex_website',
    expectedName: 'gameversex_website',
    name: 'gameversex_website',
    hasHost: false,
  });

  const blankResult = runInFreshNode({ WEBSITE_DB_NAME: '   ' }, script);
  assert.deepEqual(blankResult, {
    dbName: 'gameversex_website',
    expectedName: 'gameversex_website',
    name: 'gameversex_website',
    hasHost: false,
  });
});

test('WEBSITE_DB_NAME respects gameversex_demo and health snapshot reports it cleanly', () => {
  const script = `
    Promise.all([import(${JSON.stringify(envModuleUrl)}), import(${JSON.stringify(healthModuleUrl)})])
      .then(([envMod, healthMod]) => {
        const snap = healthMod.getHealthSnapshot();
        console.log(JSON.stringify({
          dbName: envMod.WEBSITE_DB_NAME,
          expectedName: snap.database.expectedName,
          name: snap.database.name,
          hasHost: 'host' in snap.database,
          hasUri: 'uri' in snap.database,
        }));
      });
  `;

  const demoResult = runInFreshNode(
    { WEBSITE_DB_NAME: '  gameversex_demo  ' },
    script
  );
  assert.deepEqual(demoResult, {
    dbName: 'gameversex_demo',
    expectedName: 'gameversex_demo',
    name: 'gameversex_demo',
    hasHost: false,
    hasUri: false,
  });
});
