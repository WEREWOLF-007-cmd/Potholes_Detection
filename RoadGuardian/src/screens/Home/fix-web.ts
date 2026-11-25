import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('HomeScreen.web.tsx', 'utf8');
const lines = content.split('\n');

const filtered = lines.filter(line => 
  !line.includes('function getGreeting') && 
  !line.includes('function getActivityIcon') &&
  !line.includes('// ── Helper') &&
  !line.includes('const h = new Date') &&
  !line.includes('if (h < 12) return') &&
  !line.includes('if (h < 17) return') &&
  !line.includes("return 'Good Evening'") &&
  !line.includes("return 'Good Afternoon'") &&
  !line.includes("return 'Good Morning'") &&
  !line.includes("return type ===")
);

writeFileSync('HomeScreen.web.tsx', lines.join('\n'));
console.log('Done');