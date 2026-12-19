import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
const require = createRequire('/home/hatch/workspace/skill-installs/explainer-video/package.json');
const { chromium } = require('playwright-core');
const DIR = '/home/hatch/workspace/mcp-video-editor/setup-tutorial';
const data = JSON.parse(fs.readFileSync(DIR + '/timings.json', 'utf8'));
const FPS = 10, total = data.total, frames = Math.ceil(total * FPS);
const exe = process.env.CHROME_PATH;
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
await page.goto('file://' + DIR + '/scene.html');
await page.evaluate(d => window.setData(d), data);
const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-i', DIR + '/vo-full.m4a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
  '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-shortest',
  '/home/hatch/workspace/your_files/mcp-video-editor-setup-tutorial.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  const t = f / FPS;
  await page.evaluate(tt => window.seekTo(tt), t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 86 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 200 === 0) console.log(f, '/', frames, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
ff.stdin.end();
await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
await browser.close();
console.log('render seconds', ((Date.now() - t0) / 1000).toFixed(1), 'frames', frames);
