import assert from 'node:assert/strict';
import test from 'node:test';
import { getHealthSnapshot } from '../dist/services/health.service.js';
import { getHealth } from '../dist/controllers/health.controller.js';

test('getHealthSnapshot excludes database host and connection secrets', () => {
  const snapshot = getHealthSnapshot();

  assert.equal(snapshot.service, 'gameversex-website-api');
  assert.ok(snapshot.database);
  assert.equal(snapshot.database.expectedName, 'gameversex_website');
  assert.equal(typeof snapshot.database.isConnected, 'boolean');
  assert.equal(typeof snapshot.database.state, 'string');
  assert.equal('host' in snapshot.database, false);
  assert.equal('uri' in snapshot.database, false);
  assert.ok(Array.isArray(snapshot.collections));
  assert.equal(typeof snapshot.timestamp, 'string');

  const serialized = JSON.stringify(snapshot);
  assert.doesNotMatch(serialized, /mongodb(\+srv)?:\/\//i);
  assert.doesNotMatch(serialized, /mongodb\.net/i);
  assert.doesNotMatch(serialized, /"host"\s*:/i);
});

test('getHealth returns matching HTTP status without database.host', () => {
  let statusCode = 0;
  let body = null;
  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    },
  };

  getHealth({}, res);

  assert.equal(statusCode, body.database.isConnected ? 200 : 503);
  assert.equal(body.ok, body.database.isConnected);
  assert.equal('host' in body.database, false);
});
