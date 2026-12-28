/*
 * MindBridge – Gentle User-Controlled Reminders & Offline Calendar Export (v2.0.0 – Final Release)
 * Strictly compassionate, non-punitive, and 100% opt-in. Supports in-app banners,
 * optional browser Notification API, and offline Android Calendar (.ics) recurring export.
 * Developed and owned by: Dr. Yohanis Ewunetu
 * ©2026 Dr. Yohanis Ewunetu. All rights reserved.
 */

window.MindBridgeReminders = (function () {
  'use strict';

  const DISMISS_KEY = 'mindbridge_rem_dismiss_v1';

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDismissedMap() {
    try {
      const raw = localStorage.getItem(DISMISS_KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.date === todayKey()) return obj.ids || {};
      }
    } catch (e) {}
    return {};
  }

  function dismissToday(remId) {
    const ids = getDismissedMap();
    ids[remId] = true;
    try {
      localStorage.setItem(DISMISS_KEY, JSON.stringify({ date: todayKey(), ids }));
    } catch (e) {}
  }

  function parseMinutes(hhmm) {
    const parts = String(hhmm || '').split(':');
    if (parts.length !== 2) return -1;
    const h = Number(parts[0]), m = Number(parts[1]);
    if (isNaN(h) || isNaN(m)) return -1;
    return h * 60 + m;
  }

  // Returns active non-dismissed gentle reminder banner if within its gentle window (up to 3 hours after set time)
  function getActiveBanner(reminders, t) {
    if (!reminders) return null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const dismissed = getDismissedMap();

    const slots = [
      { id: 'morning', enabled: reminders.morningEnabled, time: reminders.morningTime, text: t('remBannerMorning'), action: 'checkin' },
      { id: 'midday', enabled: reminders.middayEnabled, time: reminders.middayTime, text: t('remBannerMidday'), action: 'breath' },
      { id: 'custom', enabled: reminders.customEnabled, time: reminders.customTime, text: (reminders.customText ? (t('remBannerCustom') + ': ' + reminders.customText) : t('remBannerCustom')), action: 'card' },
      { id: 'evening', enabled: reminders.eveningEnabled, time: reminders.eveningTime, text: t('remBannerEvening'), action: 'evening' }
    ];

    for (const s of slots) {
      if (!s.enabled || dismissed[s.id]) continue;
      const targetMin = parseMinutes(s.time);
      if (targetMin >= 0 && nowMin >= targetMin && nowMin <= targetMin + 180) {
        return s;
      }
    }
    return null;
  }

  async function requestNotificationPermission() {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    try {
      return await Notification.requestPermission();
    } catch (e) {
      return 'denied';
    }
  }

  function maybeFireSoftNotification(reminders, t) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const active = getActiveBanner(reminders, t);
    if (!active) return;
    const firedKey = 'mindbridge_notif_fired_' + todayKey() + '_' + active.id;
    try {
      if (sessionStorage.getItem(firedKey)) return;
      sessionStorage.setItem(firedKey, '1');
      new Notification('MindBridge', { body: active.text, icon: './icon-192.png' });
    } catch (e) {}
  }

  // Generate offline RFC 5545 .ics calendar file for reliable native Android reminders even when browser is closed
  function exportRemindersICS(reminders, t) {
    const pad2 = (n) => String(n).padStart(2, '0');
    const now = new Date();
    const y = now.getFullYear(), mo = pad2(now.getMonth() + 1), d = pad2(now.getDate());
    const dtStamp = `${y}${mo}${d}T${pad2(now.getHours())}${pad2(now.getMinutes())}00`;

    const items = [];
    if (reminders.morningEnabled) items.push({ uid: 'morning', time: reminders.morningTime || '08:00', summary: t('remMorningLabel'), desc: t('remBannerMorning') });
    if (reminders.middayEnabled) items.push({ uid: 'midday', time: reminders.middayTime || '13:00', summary: t('remMiddayLabel'), desc: t('remBannerMidday') });
    if (reminders.eveningEnabled) items.push({ uid: 'evening', time: reminders.eveningTime || '21:00', summary: t('remEveningLabel'), desc: t('remBannerEvening') });
    if (reminders.customEnabled) items.push({ uid: 'custom', time: reminders.customTime || '20:00', summary: reminders.customText || t('remCustomLabel'), desc: t('remBannerCustom') });

    // If none toggled yet, include gentle morning & evening defaults so export is always useful
    if (!items.length) {
      items.push({ uid: 'morning', time: '08:00', summary: t('remMorningLabel'), desc: t('remBannerMorning') });
      items.push({ uid: 'evening', time: '21:00', summary: t('remEveningLabel'), desc: t('remBannerEvening') });
    }

    const escIcs = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//MindBridge DBT Coach//Dr Yohanis Ewunetu//EN',
      'CALSCALE:GREGORIAN'
    ];

    items.forEach((it) => {
      const [hh, mm] = (it.time || '08:00').split(':');
      const start = `${y}${mo}${d}T${pad2(hh)}${pad2(mm)}00`;
      const endMin = (Number(mm) + 10) % 60;
      const endHr = (Number(hh) + Math.floor((Number(mm) + 10) / 60)) % 24;
      const end = `${y}${mo}${d}T${pad2(endHr)}${pad2(endMin)}00`;
      lines.push(
        'BEGIN:VEVENT',
        `UID:mindbridge-${it.uid}@offline.local`,
        `DTSTAMP:${dtStamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:MindBridge – ${escIcs(it.summary)}`,
        `DESCRIPTION:${escIcs(it.desc)}`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${escIcs(it.summary)}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MindBridge_Gentle_Reminders.ics';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    getActiveBanner,
    dismissToday,
    requestNotificationPermission,
    maybeFireSoftNotification,
    exportRemindersICS
  };
})();
