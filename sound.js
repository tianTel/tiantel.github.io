// Every sound is synthesized locally. Open the audio device only on request.
export function createSound() {
  let ctx, master, noise, birdTimer, sleepTimer, rainBand, patter, lowpass;
  let rain=0,night=0,inside=false,previous='';
  let enabled = false, active = true, lastStep = -1;
  const random = (a, b) => a + (b - a) * Math.random();
  const audible = () => ctx && enabled && active && ctx.state === 'running';

  function open() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = random(-1, 1);

    // Separate broad rainfall and the much brighter patter of nearby drops.
    lowpass=ctx.createBiquadFilter();
    lowpass.type='lowpass';
    lowpass.connect(master);
    rainBand=ctx.createGain();
    patter=ctx.createGain();
    for(const [hz,q,vol] of [[730,.66,rainBand],[4850,.81,patter]]){
      const [stream,band]=rustle(hz,q);
      vol.gain.value=0;
      stream.loop=true;
      band.connect(vol).connect(lowpass);
      stream.start(0,random(0,3));
    }
    weather(rain,night,inside);

    // Two independently moving bands for a breeze and rustling leaves.
    for (const [hz, level, speed] of [[380, .072, .117], [2800, .013, .23]]) {
      const [source, filter] = rustle(hz, 0.9);
      const volume = ctx.createGain(), depth = ctx.createGain(), lfo = ctx.createOscillator();
      volume.gain.value = level;
      depth.gain.value = level * .43;
      lfo.frequency.value = speed;
      lfo.connect(depth).connect(volume.gain);
      filter.connect(volume).connect(master);
      source.loop = true;
      source.start(0, Math.random());
      lfo.start();
    }
  }

  function weather(wet,dark,cover){
    rain=wet;night=dark;inside=cover;
    if(!ctx||!rainBand)return;
    const key=Math.round(wet*100)+':'+cover;
    if(previous===key)return;
    previous=key;
    rainBand.gain.setTargetAtTime(wet*(cover?.079:.18),ctx.currentTime,.2);
    patter.gain.setTargetAtTime(wet*(cover?.018:.062),ctx.currentTime,.19);
    lowpass.frequency.setTargetAtTime(cover?1450:13200,ctx.currentTime,.17);
  }

  function rustle(hz, q) {
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    source.connect(filter);
    return [source, filter];
  }

  function sound(start, duration, volume, hz, endHz, pan = 0) {
    const amp = ctx.createGain();
    let source;
    if (endHz) {
      source = ctx.createOscillator();
      source.frequency.setValueAtTime(hz, start);
      source.frequency.exponentialRampToValueAtTime(endHz, start + duration * .78);
      source.connect(amp);
    } else {
      const [sample, filter] = rustle(hz, .8);
      source = sample;
      filter.connect(amp);
    }
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(volume, start + Math.min(duration * .16, .009));
    amp.gain.exponentialRampToValueAtTime(.00001, start + duration);
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner();
      stereo.pan.value = pan;
      amp.connect(stereo).connect(master);
    } else amp.connect(master);
    if (endHz) source.start(start);
    else source.start(start, random(0, 3));
    source.stop(start + duration);
  }

  function birds() {
    if (!enabled || !active) return;
    if (audible() && rain<.09 && night>.6) {
      const pan=random(-.8,.8),start=ctx.currentTime,pitch=random(3550,4310);
      for(let i=0;i<6;i++)sound(start+i*.061,.052,inside?.0014:.004,pitch,pitch*.97,pan);
    } else if (audible() && rain<.14 && night<=.6) {
      const pitch = random(1450, 2150), pan = random(-.88, .88);
      let time = ctx.currentTime;
      for (let n = Math.floor(random(2, 5)); n > 0; n--) {
        const high = pitch * random(1.18, 1.42);
        sound(time, .135, .014, pitch, high, pan);
        sound(time + .047, .17, .009, high, pitch * .85, pan);
        time += random(.135, .25);
      }
    }
    birdTimer = setTimeout(birds, night>.6?random(1300,3100):random(3400,8200));
  }

  function sync() {
    if (!ctx) return;
    clearTimeout(birdTimer);
    clearTimeout(sleepTimer);
    const playing = enabled && active;
    master.gain.setTargetAtTime(playing ? .8 : 0, ctx.currentTime, playing ? .1 : .025);
    if (playing) {
      ctx.resume().catch(() => {});
      birdTimer = setTimeout(birds, random(800, 2300));
    } else {
      // Let short effects finish silently before suspending the device.
      sleepTimer = setTimeout(() => ctx.suspend().catch(() => {}), 1800);
    }
  }

  return {
    weather,
    setEnabled(value) {
      if (value && !ctx) {
        try { open(); } catch { ctx?.close().catch(() => {}); ctx = null; }
      }
      enabled = !!(value && ctx);
      sync();
      return enabled;
    },
    setActive(value) {
      if (active === value) return;
      active = value;
      sync();
    },
    step(running) {
      if (!audible() || ctx.currentTime - lastStep < .14) return;
      const t = lastStep = ctx.currentTime, strength = running ? 1.32 : 1;
      if(!inside&&rain>.03)sound(t+.02,.21,.095*rain,random(1850,2700));
      sound(t, .14, .087 * strength, random(115, 144), 62);
      sound(t, .11, .17 * strength, random(520, 810));
      sound(t + .042, .16, .056 * strength, random(1550, 2100));
    },
    capture(last) {
      if (!audible()) return;
      const t = ctx.currentTime;
      sound(t, .065, .28, 2500);
      sound(t + .061, .085, .29, 1210);
      sound(t + .065, .09, .076, 420, 155);
      const notes = last ? [523.25, 659.25, 784, 987.77, 1174.66] : [784, 1046.5];
      notes.forEach((hz, i) => sound(t + .14 + i * .094, last ? 1.18 : .69, .052, hz, hz));
    }
  };
}
