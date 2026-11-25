import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('HomeScreen.web.tsx', 'utf8');
const lines = content.split('\n');

// Remove lines 289-296 (0-indexed: 288-295)
const filtered = lines.filter((_, index) => {
  // Remove lines 289-296 (0-indexed: 288-295)
  if (index >= 288 && index <= 295) {
    return false;
  }
  return true;
});

writeFileSync('HomeScreen.web.tsx', lines.join('\n'));
console.log('Done');