import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('MapScreen.web.tsx', 'utf8');

// Add the missing imports after the leaflet imports
const newContent = content.replace(
  '}\n\nimport { useLocation } from',
  '}\n\nimport { Ionicons } from \'@expo/vector-icons\';\nimport * as Speech from \'expo-speech\';\nimport { useLocation } from'
);

writeFileSync('MapScreen.web.tsx', newContent);
console.log('Done');