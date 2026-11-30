const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { once } = require('node:events');
const path = require('node:path');
const { test } = require('node:test');

require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
process.env.PORT = '0';
if (process.env.RUN_MONGODB_INTEGRATION === '1') process.env.NODE_ENV = 'test';

const mongoose = require('mongoose');
const User = require('../src/models/User');
const Pothole = require('../src/models/Pothole');

test('register, login, protected pothole write, and nearby retrieval persist in one database', {
  skip: process.env.RUN_MONGODB_INTEGRATION !== '1',
}, async () => {
  assert.ok(process.env.MONGODB_URI, 'MONGODB_URI must be configured');
  assert.ok(process.env.JWT_SECRET, 'JWT_SECRET must be configured');
  const { startServer } = require('../src/server');

  const testTag = crypto.randomUUID().replaceAll('-', '');
  const testEmail = `loop-${testTag}@example.museum`;
  const testPassword = `LoopTest@${testTag.slice(0, 10)}1`;
  const latitude = 12.345 + Math.random() / 10000;
  const longitude = 76.543 + Math.random() / 10000;
  let testUserId;
  let testPotholeId;
  let server;

  try {
    server = await startServer();
    if (!server.listening) await once(server, 'listening');
    await User.init();
    await Pothole.init();

    const apiUrl = `http://127.0.0.1:${server.address().port}/api`;
    const healthResponse = await fetch(`${apiUrl}/health`);
    const health = await healthResponse.json();
    assert.equal(healthResponse.status, 200);
    assert.equal(health.database, 'connected');
    assert.equal(health.databaseName, mongoose.connection.name);

    const registerResponse = await fetch(`${apiUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'LOOP Persistence Test', email: testEmail, password: testPassword }),
    });
    const registration = await registerResponse.json();
    testUserId = registration?.user?.id;
    assert.equal(registerResponse.status, 201, registration.message);
    assert.equal(registration.success, true);

    const persistedUser = await User.findById(testUserId).select('+password');
    assert.ok(persistedUser, 'registration user is present in the connected MongoDB database');
    assert.notEqual(persistedUser.password, testPassword, 'password is stored as a hash');

    const loginResponse = await fetch(`${apiUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: testPassword }),
    });
    const login = await loginResponse.json();
    assert.equal(loginResponse.status, 200, login.message);
    assert.equal(login.success, true);
    assert.equal(login.user.id, testUserId);
    assert.ok(login.token);

    const profileResponse = await fetch(`${apiUrl}/auth/profile`, {
      headers: { Authorization: `Bearer ${login.token}` },
    });
    const profile = await profileResponse.json();
    assert.equal(profileResponse.status, 200);
    assert.equal(profile.user.id, testUserId);

    const createResponse = await fetch(`${apiUrl}/potholes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${login.token}`,
      },
      body: JSON.stringify({ latitude, longitude, severity: 'medium', description: 'LOOP persistence test' }),
    });
    const createResult = await createResponse.json();
    assert.equal(createResponse.status, 201, createResult.message);
    assert.equal(createResult.success, true);
    testPotholeId = createResult.pothole._id;

    const persistedPothole = await Pothole.findById(testPotholeId).lean();
    assert.ok(persistedPothole, 'pothole report is present in the connected MongoDB database');
    assert.equal(String(persistedPothole.reportedBy), testUserId);

    const nearbyResponse = await fetch(
      `${apiUrl}/potholes/nearby?lat=${latitude}&lng=${longitude}&radius=0.1`
    );
    const nearbyResult = await nearbyResponse.json();
    assert.equal(nearbyResponse.status, 200);
    assert.equal(nearbyResult.success, true);
    assert.ok(
      nearbyResult.potholes.some((pothole) => pothole._id === testPotholeId),
      'nearby API returns the newly persisted report'
    );

    console.log(`Persistence integration passed against database "${mongoose.connection.name}".`);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (testPotholeId) await Pothole.deleteOne({ _id: testPotholeId });
    if (testUserId) await User.deleteOne({ _id: testUserId });
    await mongoose.disconnect();
  }
});
