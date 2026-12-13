// Gentle procedural ambient music engine (Web Audio API) — 4 rotating tracks, zero external dependencies

(function () {
  const TRACKS = [
    {
      name: '晨曦微光',
      tempoMs: 1150,
      chords: [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 392.00]  // G6
      ],
      melody: [523.25, 659.25, 587.33, 493.88, 523.25, 783.99, 659.25, 587.33],
      wave: 'sine'
    },
    {
      name: '星河漫游',
      tempoMs: 1350,
      chords: [
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 329.63, 392.00], // G6
        [220.00, 261.63, 329.63, 440.00], // Am
        [164.81, 196.00, 246.94, 329.63]  // Em7
      ],
      melody: [659.25, 783.99, 880.00, 783.99, 659.25, 587.33, 523.25, 659.25],
      wave: 'triangle'
    },
    {
      name: '落日余晖',
      tempoMs: 1280,
      chords: [
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [233.08, 293.66, 349.23, 440.00], // Bbmaj7
        [261.63, 329.63, 392.00, 440.00], // C6
        [220.00, 261.63, 329.63, 392.00]  // Am7
      ],
      melody: [587.33, 659.25, 523.25, 440.00, 523.25, 587.33, 698.46, 587.33],
      wave: 'sine'
    },
    {
      name: '静谧子夜',
      tempoMs: 1420,
      chords: [
        [196.00, 246.94, 293.66, 369.99], // Gmaj7
        [164.81, 196.00, 246.94, 329.63], // Em7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [293.66, 369.99, 440.00, 493.88]  // D6
      ],
      melody: [783.99, 739.99, 659.25, 587.33, 493.88, 587.33, 659.25, 783.99],
      wave: 'triangle'
    }
  ];

  let audioCtx = null;
  let masterGain = null;
  let isMuted = false;
  let isStarted = false;
  let trackIdx = 0;
  let stepIdx = 0;
  let timerId = null;

  const toggleBtn = document.getElementById('musicToggleBtn');
  const nextBtn = document.getElementById('musicNextBtn');

  function updateButtonUI() {
    if (!toggleBtn) return;
    if (isMuted) {
      toggleBtn.textContent = '🔇 音乐已关';
      toggleBtn.classList.add('muted');
    } else {
      const prefix = isStarted ? '🔊' : '🎵';
      toggleBtn.textContent = `${prefix} ${TRACKS[trackIdx].name}`;
      toggleBtn.classList.remove('muted');
    }
  }

  function ensureAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return false;
      audioCtx = new Ctx();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = isMuted ? 0 : 0.22;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return true;
  }

  function playSoftNote(freq, startTime, duration, vol, type = 'sine') {
    if (!audioCtx || !masterGain) return;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol, startTime + Math.min(0.45, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  function scheduleStep() {
    if (isMuted || !audioCtx) return;
    const track = TRACKS[trackIdx];
    const now = audioCtx.currentTime;

    // Play warm pad chord every 4 steps
    if (stepIdx % 4 === 0) {
      const chord = track.chords[Math.floor(stepIdx / 4) % track.chords.length];
      chord.forEach((freq, i) => {
        playSoftNote(freq * 0.5, now + i * 0.08, (track.tempoMs / 1000) * 4.2, 0.09, 'sine');
      });
    }

    // Play gentle bell/piano melody note on most steps
    if (stepIdx % 2 === 0 || Math.random() > 0.35) {
      const note = track.melody[stepIdx % track.melody.length];
      playSoftNote(note, now + 0.05, (track.tempoMs / 1000) * 2.2, 0.075, track.wave);
    }

    stepIdx++;
    // Rotate to next track every 32 steps (~40 seconds)
    if (stepIdx >= 32) {
      stepIdx = 0;
      trackIdx = (trackIdx + 1) % TRACKS.length;
      updateButtonUI();
    }

    timerId = setTimeout(scheduleStep, track.tempoMs);
  }

  function startPlayback() {
    if (isMuted) return;
    if (!ensureAudioCtx()) return;
    if (isStarted) return;
    isStarted = true;
    updateButtonUI();
    scheduleStep();
  }

  function stopPlayback() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    isStarted = false;
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', e => {
      e.stopPropagation();
      isMuted = !isMuted;
      if (isMuted) {
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.12);
        }
        stopPlayback();
      } else {
        if (ensureAudioCtx() && masterGain) {
          masterGain.gain.setTargetAtTime(0.22, audioCtx.currentTime, 0.15);
        }
        startPlayback();
      }
      updateButtonUI();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', e => {
      e.stopPropagation();
      trackIdx = (trackIdx + 1) % TRACKS.length;
      stepIdx = 0;
      if (isMuted) {
        isMuted = false;
        if (ensureAudioCtx() && masterGain) {
          masterGain.gain.setTargetAtTime(0.22, audioCtx.currentTime, 0.15);
        }
      }
      stopPlayback();
      startPlayback();
      updateButtonUI();
    });
  }

  // Auto-start gently on first user interaction (browser autoplay policy)
  const unlock = () => {
    if (!isMuted && !isStarted) {
      startPlayback();
    }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });

  updateButtonUI();
})();
