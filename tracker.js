/**
 * InkWise Website Privacy-Transparent Visitor Tracker
 * ---------------------------------------------------
 * Collects standard legal visit parameters (IP, GeoIP country/region/city,
 * date/time, page, referrer, UTM tags, device/OS/browser) and sends them to
 * your private Google Apps Script collector endpoint.
 */
(function () {
  const cfg = window.INKWISE_DATA || {};
  const endpoint = (cfg.analyticsEndpoint || '').trim();
  if (!endpoint) return;

  const OPTOUT_KEY = 'inkwise_analytics_optout';
  if (localStorage.getItem(OPTOUT_KEY) === '1') return;

  const SESSION_KEY = 'inkwise_visit_session_id';
  const SESSION_SEEN_KEY = 'inkwise_visit_session_seen';
  const GEO_CACHE_KEY = 'inkwise_geo_cache_v1';

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatLocalDate(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function formatLocalTime(d) {
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
  }

  function formatUtcOffset(d) {
    const offsetMin = -d.getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const abs = Math.abs(offsetMin);
    return `UTC${sign}${pad2(Math.floor(abs / 60))}:${pad2(abs % 60)}`;
  }

  function getSessionInfo() {
    let sid = '';
    let isNew = false;
    try {
      sid = sessionStorage.getItem(SESSION_KEY) || '';
      if (!sid) {
        sid =
          (window.crypto && crypto.randomUUID && crypto.randomUUID()) ||
          `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem(SESSION_KEY, sid);
      }
      isNew = sessionStorage.getItem(SESSION_SEEN_KEY) !== '1';
      sessionStorage.setItem(SESSION_SEEN_KEY, '1');
    } catch {
      sid = `s_${Date.now().toString(36)}`;
      isNew = true;
    }
    return { sid, isNew };
  }

  function detectBrowser(ua) {
    if (/Edg\//i.test(ua)) return 'Microsoft Edge';
    if (/OPR\//i.test(ua) || /Opera/i.test(ua)) return 'Opera';
    if (/Brave/i.test(ua)) return 'Brave';
    if (/Vivaldi/i.test(ua)) return 'Vivaldi';
    if (/Firefox\//i.test(ua)) return 'Firefox';
    if (/Chrome\//i.test(ua) && !/Chromium/i.test(ua)) return 'Chrome';
    if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) return 'Safari';
    return 'Other';
  }

  function detectOS(ua) {
    if (/Windows NT/i.test(ua)) return 'Windows';
    if (/Android/i.test(ua)) return 'Android';
    if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS';
    if (/Mac OS X|Macintosh/i.test(ua)) return 'macOS';
    if (/CrOS/i.test(ua)) return 'ChromeOS';
    if (/Linux/i.test(ua)) return 'Linux';
    return 'Other';
  }

  function detectDeviceType(ua) {
    if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
      return 'Tablet';
    }
    if (/Mobile|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) {
      return 'Mobile';
    }
    return 'Desktop';
  }

  async function fetchWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function resolveGeoInfo() {
    try {
      const cached = sessionStorage.getItem(GEO_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.ip) return parsed;
      }
    } catch {
      // ignore storage errors
    }

    const browserTz =
      (Intl && Intl.DateTimeFormat && Intl.DateTimeFormat().resolvedOptions().timeZone) || '';

    const fallback = {
      ip: 'Unavailable',
      country: 'Unknown',
      countryCode: '',
      region: '',
      city: '',
      timezone: browserTz,
      isp: '',
      asn: '',
    };

    // Tier 1: ipwho.is
    try {
      const d = await fetchWithTimeout('https://ipwho.is/', 3500);
      if (d && d.success !== false && d.ip) {
        const geo = {
          ip: d.ip || 'Unavailable',
          country: d.country || 'Unknown',
          countryCode: d.country_code || '',
          region: d.region || '',
          city: d.city || '',
          timezone: (d.timezone && d.timezone.id) || browserTz,
          isp: (d.connection && (d.connection.isp || d.connection.org)) || '',
          asn: d.connection && d.connection.asn ? `AS${d.connection.asn}` : '',
        };
        try {
          sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(geo));
        } catch {}
        return geo;
      }
    } catch {
      // try next provider
    }

    // Tier 2: ipapi.co
    try {
      const d = await fetchWithTimeout('https://ipapi.co/json/', 3500);
      if (d && d.ip) {
        const geo = {
          ip: d.ip,
          country: d.country_name || d.country || 'Unknown',
          countryCode: d.country_code || '',
          region: d.region || '',
          city: d.city || '',
          timezone: d.timezone || browserTz,
          isp: d.org || '',
          asn: d.asn || '',
        };
        try {
          sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(geo));
        } catch {}
        return geo;
      }
    } catch {
      // try next provider
    }

    // Tier 3: api.ipify.org (IP only)
    try {
      const d = await fetchWithTimeout('https://api.ipify.org?format=json', 3000);
      if (d && d.ip) {
        fallback.ip = d.ip;
      }
    } catch {
      // blocked by privacy extension / offline
    }

    return fallback;
  }

  function buildPayload(eventType, geo, sessionInfo) {
    const now = new Date();
    const utcIso = now.toISOString();
    const ua = navigator.userAgent || '';
    const params = new URLSearchParams(window.location.search || '');
    const rawRef = document.referrer || '';
    let refDomain = 'Direct';
    if (rawRef) {
      try {
        refDomain = new URL(rawRef).hostname || rawRef;
      } catch {
        refDomain = rawRef;
      }
    }

    return {
      action: 'track',
      eventType: eventType || 'pageview',
      timestampUtc: utcIso,
      visitDateLocal: formatLocalDate(now),
      visitTimeLocal: formatLocalTime(now),
      utcDate: utcIso.slice(0, 10),
      utcTime: utcIso.slice(11, 19),
      utcOffset: formatUtcOffset(now),
      ip: geo.ip,
      country: geo.country,
      countryCode: geo.countryCode,
      region: geo.region,
      city: geo.city,
      timezone: geo.timezone,
      isp: geo.isp,
      asn: geo.asn,
      pagePath: window.location.pathname || '/',
      pageUrl: `${window.location.origin}${window.location.pathname}${window.location.search}`,
      pageTitle: document.title || '',
      referrer: rawRef || 'Direct',
      referrerDomain: refDomain,
      utmSource: params.get('utm_source') || '',
      utmMedium: params.get('utm_medium') || '',
      utmCampaign: params.get('utm_campaign') || '',
      deviceType: detectDeviceType(ua),
      os: detectOS(ua),
      browser: detectBrowser(ua),
      language: navigator.language || '',
      screenResolution:
        window.screen && window.screen.width ? `${window.screen.width}x${window.screen.height}` : '',
      viewportSize: `${window.innerWidth || 0}x${window.innerHeight || 0}`,
      sessionId: sessionInfo.sid,
      isNewSession: sessionInfo.isNew,
      userAgent: ua,
    };
  }

  function sendBeaconPayload(payload, useBeacon) {
    const body = JSON.stringify(payload);
    if (useBeacon && navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body,
      keepalive: true,
    }).catch(() => {});
  }

  let cachedGeoPromise = null;
  function getGeoOnce() {
    if (!cachedGeoPromise) cachedGeoPromise = resolveGeoInfo();
    return cachedGeoPromise;
  }

  async function initTracking() {
    const sessionInfo = getSessionInfo();
    const geo = await getGeoOnce();
    const pagePayload = buildPayload('pageview', geo, sessionInfo);
    sendBeaconPayload(pagePayload, false);

    // Track outbound Windows Store & Android APK download clicks
    document.querySelectorAll('.js-store-link, .js-android-link').forEach((link) => {
      link.addEventListener('click', () => {
        if (localStorage.getItem(OPTOUT_KEY) === '1') return;
        const clickPayload = buildPayload('download_click', geo, {
          sid: sessionInfo.sid,
          isNew: false,
        });
        sendBeaconPayload(clickPayload, true);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTracking);
  } else {
    initTracking();
  }
})();
