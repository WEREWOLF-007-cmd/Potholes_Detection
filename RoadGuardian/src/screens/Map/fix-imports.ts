import { readFileSync, writeFileSync } from 'fs';

const content = readFileSync('MapScreen.web.tsx', 'utf8');
const lines = content.split('\n');

const filtered = lines.filter(line => 
  !line.includes("import { Ionicons } from '@expo/vector-icons';") &&
  !line.includes("import * as Speech from 'expo-speech';")
);

writeFileSync('MapScreen.web.tsx', lines.join('\n'));
console.log('Done');