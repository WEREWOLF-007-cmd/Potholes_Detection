import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('HomeScreen.web.tsx', 'utf8');

// Remove the orphaned function bodies (lines 289-296)
const newContent = content.replace(
  /\n\s*const h = new Date\(\)\.getHours\(\);\n\s*if \(h < 12\) return 'Good Morning';\n\s*if \(h < 17\) return 'Good Afternoon';\n\s*return 'Good Evening';\n\s*\}\n\s*return type === 'ride' \? 'bicycle' : 'warning';\n\s*\}/,
  ''
);

writeFileSync('HomeScreen.web.tsx', newContent);
console.log('Done');