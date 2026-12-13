import fs from 'node:fs';
import path from 'node:path';

const androidDir = path.resolve('android');
const candidates = [
  path.join(androidDir, 'settings.gradle'),
  path.join(androidDir, 'build.gradle'),
  path.join(androidDir, 'app', 'build.gradle')
];

const mirror = "maven { url 'https://maven-central.storage-download.googleapis.com/maven2/' }";
let changed = 0;

for (const file of candidates) {
  if (!fs.existsSync(file)) continue;
  let text = fs.readFileSync(file, 'utf8');
  if (!text.includes('mavenCentral()')) continue;
  if (text.includes('maven-central.storage-download.googleapis.com')) continue;
  text = text.replace(/mavenCentral\(\)/g, mirror + '\n        mavenCentral()');
  fs.writeFileSync(file, text);
  changed++;
}

if (changed === 0) {
  const settings = candidates.filter(fs.existsSync).map(file => path.relative(process.cwd(), file));
  if (settings.length === 0) throw new Error('Generated Android Gradle files were not found.');
  console.log('No mavenCentral() declarations needed mirroring.');
} else {
  console.log('Added Google-hosted Maven Central mirror to ' + changed + ' Gradle file(s).');
}
