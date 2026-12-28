/*
 * MindBridge – Offline Storage Layer (IndexedDB v3 + LocalStorage)
 * Non-destructive schema upgrade: preserves all Phase 1–3 stores and adds `custom_audio` (Phase 4).
 * PINs are SHA-256 hashed locally (never plain text). Backups remain backwards-compatible with v1.0–v1.2.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeDB = (function () {
  'use strict';

  const DB_NAME = 'MindBridgeOfflineDB';
  const DB_VERSION = 3;
  const PREFS_KEY = 'mindbridge_prefs_v1';
  const ALL_STORES = ['checkins', 'diary', 'diary_cards', 'practice_log', 'exercises', 'safety_plan', 'coach_sessions', 'custom_audio'];
  let dbInstance = null;

  function openDB() {
    return new Promise((resolve, reject) => {
      if (dbInstance) return resolve(dbInstance);
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        ['checkins', 'diary', 'practice_log', 'coach_sessions', 'custom_audio'].forEach((store) => {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' });
          }
        });
        if (!db.objectStoreNames.contains('exercises')) {
          db.createObjectStore('exercises', { keyPath: 'lessonId' });
        }
        if (!db.objectStoreNames.contains('safety_plan')) {
          db.createObjectStore('safety_plan', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('diary_cards')) {
          db.createObjectStore('diary_cards', { keyPath: 'date' });
        }
      };

      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        resolve(dbInstance);
      };
      req.onerror = (e) => reject(e.target.error);
    });
  }

  async function put(storeName, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve(value);
      tx.onerror = (e) => reject(e.target.error);
    });
  }

  async function remove(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  }

  async function get(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  async function getAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = (e) => reject(e.target.error);
    });
  }

  async function clearStore(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = (e) => reject(e.target.error);
    });
  }

  function defaultSettings() {
    return {
      lang: 'en',
      theme: 'light',
      fontSize: 'md',
      highContrast: false,
      reducedMotion: false,
      pinHash: '',
      voiceGuidance: false,
      voiceSpeed: 'calm',
      chimeEnabled: true,
      audioVolume: 70,
      ambientSound: 'none',
      lastLessonId: 'm1_wise_mind',
      reminders: {
        morningEnabled: false,
        morningTime: '08:00',
        middayEnabled: false,
        middayTime: '13:00',
        eveningEnabled: false,
        eveningTime: '21:00',
        customEnabled: false,
        customTime: '20:00',
        customText: ''
      }
    };
  }

  function loadSettings() {
    const def = defaultSettings();
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign(def, parsed, {
          reminders: Object.assign(def.reminders, parsed.reminders || {})
        });
      }
    } catch (e) {}
    return def;
  }

  function saveSettings(settings) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(settings)); } catch (e) {}
    return settings;
  }

  function defaultSafetyPlan() {
    return {
      key: 'primary',
      warningSigns: '',
      triggers: '',
      internalCoping: '',
      distractionPeoplePlaces: '',
      supportPersonName: '',
      supportPersonPhone: '',
      clinicianName: '',
      clinicianClinic: '',
      clinicianPhone: '',
      emergencyServiceLabel: '',
      emergencyServicePhone: '',
      safeEnvironmentSteps: '',
      reasonsToStaySafe: '',
      preferredHospital: '',
      updatedAt: ''
    };
  }

  async function getSafetyPlan() {
    const row = await get('safety_plan', 'primary');
    return row ? Object.assign(defaultSafetyPlan(), row) : defaultSafetyPlan();
  }

  async function saveSafetyPlan(plan) {
    const record = Object.assign(defaultSafetyPlan(), plan, {
      key: 'primary',
      updatedAt: new Date().toISOString()
    });
    return put('safety_plan', record);
  }

  async function hashPin(pinStr) {
    const enc = new TextEncoder().encode('MindBridge::LocalPinSalt::2026::' + String(pinStr));
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < enc.length; i++) { h ^= enc[i]; h = Math.imul(h, 16777619); }
    return 'local_' + (h >>> 0).toString(16);
  }

  async function exportAllData() {
    const data = {};
    for (const s of ALL_STORES) {
      data[s] = await getAll(s);
    }
    return {
      app: 'MindBridge – DBT Skills & Emotional Wellness Coach',
      developer: 'Dr. Yohanis Ewunetu',
      version: '2.0.0',
      exportedAt: new Date().toISOString(),
      preferences: loadSettings(),
      data
    };
  }

  async function importAllData(payload) {
    if (!payload || !payload.data) throw new Error('Invalid MindBridge backup file.');
    const KEY_FIELD = {
      checkins: 'id', diary: 'id', diary_cards: 'date',
      practice_log: 'id', exercises: 'lessonId',
      safety_plan: 'key', coach_sessions: 'id', custom_audio: 'id'
    };
    for (const s of ALL_STORES) {
      if (Array.isArray(payload.data[s])) {
        const kf = KEY_FIELD[s];
        const validItems = payload.data[s].filter((it) => it && typeof it === 'object' && typeof it[kf] === 'string' && it[kf].trim().length > 0);
        await clearStore(s);
        for (const item of validItems) {
          await put(s, item);
        }
      }
    }
    if (payload.preferences && typeof payload.preferences === 'object') {
      const def = defaultSettings();
      saveSettings(Object.assign(def, payload.preferences, {
        reminders: Object.assign(def.reminders, payload.preferences.reminders || {})
      }));
    }
    return true;
  }

  async function wipeAllData() {
    for (const s of ALL_STORES) await clearStore(s);
    try { localStorage.removeItem(PREFS_KEY); } catch (e) {}
    return true;
  }

  return {
    openDB, put, remove, get, getAll,
    defaultSettings, loadSettings, saveSettings,
    defaultSafetyPlan, getSafetyPlan, saveSafetyPlan,
    hashPin, exportAllData, importAllData, wipeAllData
  };
})();
