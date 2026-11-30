const { spawnSync } = require('node:child_process');
const path = require('node:path');

const result = spawnSync(
  process.execPath,
  ['--test', path.join(__dirname, '..', 'test', 'persistence.integration.test.js')],
  {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, RUN_MONGODB_INTEGRATION: '1' },
    stdio: 'inherit',
  }
);

if (result.error) {
  console.error('Could not start the database integration test:', result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
