/*
 * MindBridge – 100% Offline Calm Audio & Soundscape Engine (v2.0.0 – Final Release)
 * Plays precached local WAV harmonic bells, synthesizes offline ambient soundscapes
 * (Soft Highland Rain, Warm Breathing Pad, Gentle Night Breeze) via Web Audio API,
 * manages offline SpeechSynthesis narration, and supports private on-device voice clips.
 * Zero external servers or network requests.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeAudio = (function () {
  'use strict';

  let audioCtx = null;
  let ambientNodes = [];
  let ambientGain = null;
  let activeAmbientType = 'none';
  let customPlayer = null;
  let activeClipId = null;
  let mediaRecorder = null;
  let recordedChunks = [];

  const CUE_MAP = {
    inhale: './breath-in.wav',
    exhale: './breath-out.wav',
    chime: './calm-chime.wav'
  };

  function getContext() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (e) {}
    }
    return audioCtx;
  }

  function volumeScalar(volPercent) {
    const v = Number(volPercent);
    if (isNaN(v)) return 0.7;
    return Math.max(0, Math.min(1, v / 100));
  }

  function playSynthFallback(freq, vol) {
    try {
      const ctx = getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq || 432, ctx.currentTime);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(Math.max(0.002, 0.10 * vol), ctx.currentTime + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.85);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
    } catch (e) {}
  }

  function playCue(kind, settings) {
    if (!settings || !settings.chimeEnabled) return;
    const vol = volumeScalar(settings.audioVolume);
    if (vol <= 0.01) return;

    const src = CUE_MAP[kind] || CUE_MAP.chime;
    const freqMap = { inhale: 396, exhale: 297, chime: 432 };

    try {
      const a = new Audio(src);
      a.volume = vol;
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playSynthFallback(freqMap[kind] || 432, vol));
      }
    } catch (e) {
      playSynthFallback(freqMap[kind] || 432, vol);
    }
  }

  function stopAmbient() {
    try {
      if (ambientGain && audioCtx) {
        ambientGain.gain.cancelScheduledValues(audioCtx.currentTime);
        ambientGain.gain.setValueAtTime(ambientGain.gain.value, audioCtx.currentTime);
        ambientGain.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
      }
    } catch (e) {}
    const nodesToStop = ambientNodes.slice();
    ambientNodes = [];
    ambientGain = null;
    activeAmbientType = 'none';
    setTimeout(() => {
      nodesToStop.forEach((n) => {
        try { if (typeof n.stop === 'function') n.stop(); } catch (e) {}
        try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
      });
    }, 280);
  }

  function createNoiseBuffer(ctx, seconds) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.8;
    }
    return buf;
  }

  function startAmbient(type, volPercent) {
    stopAmbient();
    if (!type || type === 'none') return 'none';
    const ctx = getContext();
    if (!ctx) return 'none';

    const vol = volumeScalar(volPercent);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    ambientGain = master;

    if (type === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 4);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650;
      filter.Q.value = 0.6;
      src.connect(filter);
      filter.connect(master);
      master.gain.linearRampToValueAtTime(Math.max(0.001, 0.20 * vol), ctx.currentTime + 0.8);
      src.start();
      ambientNodes.push(src, filter, master);
    } else if (type === 'wind') {
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 4);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      src.connect(filter);
      filter.connect(master);
      master.gain.linearRampToValueAtTime(Math.max(0.001, 0.24 * vol), ctx.currentTime + 0.9);
      src.start();
      lfo.start();
      ambientNodes.push(src, lfo, lfoGain, filter, master);
    } else if (type === 'pad') {
      const freqs = [174.61, 261.63, 329.63];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        g.gain.value = idx === 0 ? 0.45 : 0.25;
        osc.connect(g);
        g.connect(master);
        osc.start();
        ambientNodes.push(osc, g);
      });
      master.gain.linearRampToValueAtTime(Math.max(0.001, 0.11 * vol), ctx.currentTime + 1.0);
      ambientNodes.push(master);
    }

    activeAmbientType = type;
    return activeAmbientType;
  }

  function setAmbientVolume(volPercent) {
    if (!ambientGain || !audioCtx || activeAmbientType === 'none') return;
    const vol = volumeScalar(volPercent);
    const scale = activeAmbientType === 'pad' ? 0.11 : (activeAmbientType === 'wind' ? 0.24 : 0.20);
    ambientGain.gain.linearRampToValueAtTime(Math.max(0.0001, scale * vol), audioCtx.currentTime + 0.15);
  }

  function getActiveAmbient() {
    return activeAmbientType;
  }

  function speak(text, settings) {
    if (!settings || !settings.voiceGuidance || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const speedMap = { slow: 0.74, calm: 0.88, normal: 1.0 };
      u.rate = speedMap[settings.voiceSpeed] || 0.88;
      u.volume = volumeScalar(settings.audioVolume);
      u.lang = settings.lang === 'am' ? 'am-ET' : 'en-US';
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
  }

  // Personal Offline Voice Clips (Record via MediaRecorder or Import File)
  function canRecord() {
    return Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof window.MediaRecorder !== 'undefined');
  }

  async function startRecording() {
    if (!canRecord()) throw new Error('Recording unsupported');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.start();
    return true;
  }

  function stopRecording() {
    return new Promise((resolve, reject) => {
      if (!mediaRecorder) return reject(new Error('No active recording'));
      const mr = mediaRecorder;
      mediaRecorder = null;
      mr.onstop = () => {
        try { mr.stream.getTracks().forEach((tr) => tr.stop()); } catch (e) {}
        const blob = new Blob(recordedChunks, { type: mr.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => resolve({ dataUrl: reader.result, mimeType: blob.type, size: blob.size });
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      };
      mr.stop();
    });
  }

  function isRecording() {
    return Boolean(mediaRecorder && mediaRecorder.state === 'recording');
  }

  function stopCustomClip() {
    if (customPlayer) {
      try { customPlayer.pause(); customPlayer.currentTime = 0; } catch (e) {}
      customPlayer = null;
    }
    activeClipId = null;
  }

  function playCustomClip(clip, volPercent, onEnd) {
    stopCustomClip();
    if (!clip || !clip.dataUrl) return;
    customPlayer = new Audio(clip.dataUrl);
    customPlayer.volume = volumeScalar(volPercent);
    activeClipId = clip.id;
    customPlayer.onended = () => {
      activeClipId = null;
      customPlayer = null;
      if (typeof onEnd === 'function') onEnd();
    };
    customPlayer.play().catch(() => { activeClipId = null; });
  }

  function getActiveClipId() {
    return activeClipId;
  }

  function stopAll() {
    stopAmbient();
    stopSpeech();
    stopCustomClip();
  }

  return {
    playCue,
    startAmbient,
    stopAmbient,
    setAmbientVolume,
    getActiveAmbient,
    speak,
    stopSpeech,
    canRecord,
    startRecording,
    stopRecording,
    isRecording,
    playCustomClip,
    stopCustomClip,
    getActiveClipId,
    stopAll
  };
})();
