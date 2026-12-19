import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const targetDir = path.resolve(__dirname, '../../../client/public/audios');
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

function createMelodicWav(filename, durationSec, chords, title) {
  const filePath = path.join(targetDir, filename);
  const sampleRate = 44100;
  const numSamples = sampleRate * durationSec;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);

  // Sub-chunk 1 (fmt)
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);

  // Sub-chunk 2 (data)
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let envelope = 1;
    if (t < 0.3) envelope = t / 0.3;
    else if (t > durationSec - 0.5) envelope = (durationSec - t) / 0.5;

    // Harmonic arpeggio with pleasant frequency progression
    const chordIndex = Math.floor(t * 1.5) % chords.length;
    const baseFreq = chords[chordIndex];

    const s1 = Math.sin(2 * Math.PI * baseFreq * t) * 0.35;
    const s2 = Math.sin(2 * Math.PI * (baseFreq * 1.5) * t) * 0.2;
    const s3 = Math.sin(2 * Math.PI * (baseFreq * 0.5) * t) * 0.25;

    const sample = (s1 + s2 + s3) * envelope;
    const int16 = Math.max(-32768, Math.min(32767, Math.floor(sample * 32767)));
    buffer.writeInt16LE(int16, 44 + i * 2);
  }

  fs.writeFileSync(filePath, buffer);
  console.log(`Generated: ${filename} (${durationSec}s)`);
}

createMelodicWav('mern-audio-lecture.wav', 15, [261.63, 329.63, 392.00, 523.25], 'MERN Architecture Audio');
createMelodicWav('python-ai-audio-lecture.wav', 15, [220.00, 277.18, 329.63, 440.00], 'Python & AI Audio');
createMelodicWav('uiux-audio-lecture.wav', 15, [293.66, 369.99, 440.00, 587.33], 'UI/UX Audio');
createMelodicWav('devops-audio-lecture.wav', 15, [196.00, 246.94, 293.66, 392.00], 'DevOps Audio');
