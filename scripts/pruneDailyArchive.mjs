import fs from 'node:fs';
import path from 'node:path';
const cutoff = '2026-12-09';
const root = path.resolve(import.meta.dirname, '..');
const game = path.join(root, 'src/data/games', `game_${cutoff}.json`);
const solution = path.join(root, 'src/data/solutions', `game_${cutoff}_solution.json`);
const published = JSON.parse(fs.readFileSync(game, 'utf8'));
if (published.date !== cutoff || !Number.isFinite(published.bestScore) || !Number.isFinite(published.worstScore) || !fs.existsSync(solution)) throw new Error('Install the new solved daily game before pruning.');
let count = 0;
for (const [folder, pattern] of [['games', /^game_(\d{4}-\d{2}-\d{2})\.json$/], ['solutions', /^game_(\d{4}-\d{2}-\d{2})_solution\.json$/]]) {
  const dir = path.join(root, 'src/data', folder);
  for (const name of fs.readdirSync(dir)) {
    const match = name.match(pattern);
    if (match && match[1] < cutoff) { fs.unlinkSync(path.join(dir, name)); count++; }
  }
}
console.log(`Removed ${count} pre-${cutoff} archive files.`);
