import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('HomeScreen.web.tsx', 'utf8');
const lines = content.split('\n');

const filtered = lines.filter((line, index) => {
  // Remove lines 289-296 (the orphaned function bodies)
  if (index >= 288 && index <= 295) {
    return false;
  }
  return true;
});

writeFileSync('HomeScreen.web.tsx', lines.join('\n'));
console.log('Done');