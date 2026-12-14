// Meow Mail. Each bar has a day chord, a night chord and eight melody
// slots in MIDI pitches. Zero is a rest, -1 extends the previous note.
const C = [36,40,43], Dm = [38,41,45], Em = [40,43,47];
const F = [41,45,48], G = [43,47,50], Am = [45,48,52];
const song = [
  [C,  Am, 64,67,72,-1,  0,72,69,67],
  [G,  Em, 62,-1,67,71, -1, 0,67,62],
  [Am, F,  64,69,72,76, -1,72,69, 0],
  [F,  Dm, 65,-1,69, 0, 72,-1,69,65],
  [C,  Am, 64,67,72,-1, 76, 0,74,72],
  [Em, Em, 71,-1,67,64, -1, 0,64,67],
  [F,  Dm, 69, 0,72,69, 65,-1,64,65],
  [G,  G,  67,-1,-1, 0, 62, 0,67,71],

  [Am, Am, 72,-1,76, 0, 76,74,72,69],
  [Em, C,  67,-1,64,67, 71,-1, 0,67],
  [F,  Dm, 69,72,77,-1, 76, 0,74,72],
  [G,  Em, 71,67,62, 0, 67,-1,-1, 0],
  [F,  Dm, 65,69,72, 0, 72,74,76,-1],
  [G,  G,  74,-1,71, 0, 67,71,74, 0],
  [C,  Am, 76,72,67,64, 72,-1,-1, 0],
  [G,  Em, 67, 0,62,67, 71,-1,67, 0]
];
const hz = key => 440 * 2 ** ((key - 69) / 12);

export function createSoundtrack(context) {
  let bus, lowpass, beat = 0, next = 0;
  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * .06), context.sampleRate);
  const bits = noise.getChannelData(0);
  for (let i = 0; i < bits.length; i++) bits[i] = Math.random() > .5 ? 1 : -1;

  function unlock() {
    if (context.state !== 'running') context.resume().catch(() => {});
  }
  function start() {
    unlock();
    if (bus) return;
    bus = context.createGain();
    bus.connect(context.destination);
    lowpass = context.createBiquadFilter();
    lowpass.frequency.value = 2600;
    lowpass.Q.value = .25;
    lowpass.connect(bus);
    next = context.currentTime + .02;
  }
  function stop(rewind = false) {
    if (rewind) beat = 0;
    if (!bus) return;
    const now = context.currentTime;
    bus.gain.setValueAtTime(1, now);
    bus.gain.linearRampToValueAtTime(0, now + .018);
    lowpass = bus = null;
  }
  function note(wave, pitch, at, length, gain) {
    const amp = context.createGain();
    let source;
    if (wave === 'noise') {
      source = context.createBufferSource();
      source.buffer = noise;
    } else {
      source = context.createOscillator();
      source.type = wave === 'kick' ? 'sine' : wave;
      source.frequency.setValueAtTime(pitch, at);
      if (wave === 'kick') source.frequency.exponentialRampToValueAtTime(48, at + .09);
    }
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(gain, at + .005);
    amp.gain.exponentialRampToValueAtTime(gain * .55, at + length * .72);
    amp.gain.linearRampToValueAtTime(0, at + length);
    source.connect(amp).connect(wave === 'square' ? lowpass : bus);
    source.start(at);
    source.stop(at + length);
  }

  // Look ahead on the audio clock so frame timing doesn't quantize the groove.
  function play(run) {
    if (!bus || context.state !== 'running') return;
    const { night, boss } = run;
    const chase = run.storm !== null || (boss.hp > 0 && boss.state !== 'waiting');
    const eighth = 30 / (chase ? 146 : night ? 96 : 120);
    const now = context.currentTime;
    if (next < now) next = now + .01;
    while (next < now + .14) {
      const bar = song[Math.floor(beat / 8)], i = beat % 8;
      const chord = bar[night ? 1 : 0], pitch = bar[i + 2];
      if (pitch > 0) {
        let duration = night ? .9 : .64;
        for (let j = i + 3; bar[j] === -1; j++) duration++;
        note(night ? 'triangle' : 'square', hz(pitch), next, duration * eighth, night ? .077 : .034);
      }
      if (chase || i % 2 === 0) {
        const bass = chord[i === 4 || (chase && i % 2) ? 2 : 0];
        note('triangle', hz(bass), next, eighth * (chase ? .74 : 1.56), .105);
      }
      if (night || i % 2) {
        const arp = [0,1,2,1,0,2,1,2][i];
        note('square', hz(chord[arp] + 12), next, eighth * .45, night ? .013 : .016);
      }
      if (i % 4 === 0 || (chase && i === 3)) note('kick', 125, next, .105, .092);
      if (i % 4 === 2 || (chase && i % 2)) note('noise', 0, next, i % 2 ? .022 : .05, night ? .009 : .017);
      next += eighth;
      beat = (beat + 1) % (song.length * 8);
    }
  }
  function chime(notes) {
    if (!bus) return;
    notes.forEach((pitch, i) => note('triangle', pitch, context.currentTime + .078 * i, .145, .103));
  }
  return { unlock, start, stop, play, chime, close: () => context.close() };
}
