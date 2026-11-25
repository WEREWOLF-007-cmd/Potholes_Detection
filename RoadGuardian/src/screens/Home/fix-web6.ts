import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('HomeScreen.web.tsx', 'utf8');
const lines = content.split('\n');

let inHelperSection = false;
const filtered = lines.filter((line) => {
  // Skip the orphaned function body lines
  const trimmed = line.trim();
  if (trimmed === 'const h = new Date().getHours();') return false;
  if (trimmed === "if (h < 12) return 'Good Morning';") return false;
  if (trimmed === "if (h < 17) return 'Good Afternoon';") return false;
  if (trimmed === "return 'Good Evening';") return false;
  if (trimmed === '}' && inHelperSection) {
    inHelperSection = false;
    return false;
  }
  if (trimmed === "return type === 'ride' ? 'bicycle' : 'warning';") return false;
  if (trimmed === '}' && inHelperSection) return false;
  if (trimmed === '// ── Helper') {
    inHelperSection = true;
    return false;
  }
  return true;
});

writeFileSync('HomeScreen.web.tsx', lines.join('\n'));
console.log('Done');