import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('MapScreen.web.tsx', 'utf8');

// Remove the duplicate imports
const newContent = content
  .replace("import { Ionicons } from '@expo/vector-icons';\n", '')
  .replace("import * as Speech from 'expo-speech';\n", '');

writeFileSync('MapScreen.web.tsx', newContent);
console.log('Done');