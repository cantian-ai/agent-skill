(() => {
  const SUPPORTED_LOCALES = ['zh', 'en', 'ja', 'ko', 'zh-TW'];
  const API_BASE = 'https://openapi.cantian.ai/rest';
  const SUPPORTED_CHECKOUT_TYPES = ['DEEP', 'YEAR2026'];
  const DEFAULT_CHECKOUT_TYPE = 'YEAR2026';
  const REPORT_TYPES_BY_CHECKOUT_TYPE = {
    YEAR2026: ['YEAR2026'],
    DEEP: ['LIFE', 'LOVE', 'WEALTH', 'CAREER'],
  };
  const REPORT_POLL_INTERVAL_MS = 5000;
  const EXPORT_POLL_INTERVAL_MS = 4000;
  const POLL_MAX_ROUNDS = 120;
  const PREPARE_COUNTDOWN_SECONDS = 5;

  const LOCALE_ALIASES = {
    zh: 'zh',
    'zh-cn': 'zh',
    'zh-tw': 'zh-TW',
    en: 'en',
    ja: 'ja',
    ko: 'ko',
  };

  const localeSelectEl = document.getElementById('localeSelect');
  const profileLoadingEl = document.getElementById('profileLoading');
  const profileGridEl = document.getElementById('profileGrid');
  const pNicknameEl = document.getElementById('pNickname');
  const pGenderEl = document.getElementById('pGender');
  const pSolarTimeEl = document.getElementById('pSolarTime');
  const pLocationEl = document.getElementById('pLocation');
  const pZodiacEl = document.getElementById('pZodiac');
  const pTimezoneEl = document.getElementById('pTimezone');
  const statusCardEl = document.getElementById('statusCard');
  const stateBadgeEl = document.getElementById('stateBadge');
  const reportStateEl = document.getElementById('reportState');
  const stateMetaEl = document.getElementById('stateMeta');
  const downloadBtnEl = document.getElementById('downloadBtn');
  const reportTypeHintEl = document.getElementById('reportTypeHint');
  const heroSubEl = document.getElementById('heroSub');

  // If this isn't the report_paid page, do nothing.
  if (!downloadBtnEl || !statusCardEl || !profileLoadingEl) {
    return;
  }

  const t = {
    hero_sub_paid_confirmed: '支付已确认，正在为你准备下载。',
    hero_sub_unpaid: '未检测到有效支付记录。',
    hero_sub_checking: '正在验证支付状态，请稍候。',
    countdown_prepare_with_remain: '下载准备中（${remain}s）',
    countdown_prepare_initial: '下载准备中（${PREPARE_COUNTDOWN_SECONDS}s）',
    countdown_preparing_file: '正在准备文件，请稍候。',
    countdown_badge: '下载中',
    page_title_2026: '2026 年度报告',
    page_title_deep: '八字报告',
    report_type_2026: '报告类型：2026 年运势报告',
    report_type_deep: '报告类型：八字深度报告',
    retry_later_short: '请稍后重试',
    retry_later: '请稍后重试。',
    gender_male: '男',
    gender_female: '女',
    gender_unknown: '未知',
    status_ready_title: '报告已生成，可以下载',
    status_ready_meta: '点击下方按钮开始下载。',
    status_ready_badge: '已就绪',
    status_error_title: '当前暂时无法下载',
    status_error_badge: '异常',
    status_processing_title: '报告生成中...',
    status_processing_meta: '请稍候，状态会自动刷新。',
    status_processing_badge: '生成中',
    system_response_error: '系统响应异常，请稍后重试',
    network_request_error: '网络请求失败，请稍后重试',
    fallback_file_name: '报告',
    year_file_label: '2026年度报告',
    deep_file_label: '深度报告',
    file_generation_failed: '文件生成失败，请稍后重试',
    file_generation_timeout: '文件生成超时，请稍后重试',
    check_failed: '检查失败',
    invalid_page_params: '页面参数异常，请通过邮件中的链接打开。',
    invalid_type_params: 'type 参数无效，请通过邮件中的链接打开。',
    profile_temp_unavailable: '档案信息暂时无法读取',
    unpaid_profile_tip: '未找到该档案对应的有效支付记录',
    unpaid_state_tip: '未检测到支付成功，请先完成支付。',
    report_generating_alert: '报告还在生成中，请稍后再试。',
    create_export_failed: '导出任务创建失败，请稍后重试',
    download_failed: '下载失败，请稍后重试',
    download_button: '下载报告',
  };

  Object.assign(t, window.__REPORT_PAID_I18N || {});

  let reportReady = false;
  let readyReports = [];
  let profileId = null;
  let checkoutType = DEFAULT_CHECKOUT_TYPE;
  let reportTypes = [...REPORT_TYPES_BY_CHECKOUT_TYPE[DEFAULT_CHECKOUT_TYPE]];
  let reportIds = [];
  let downloading = false;
  let hasDownloadedOnce = false;
  let profileNickname = null;

  class ApiRequestError extends Error {
    constructor(message, apiCode, httpStatus) {
      super(message);
      this.name = 'ApiRequestError';
      this.apiCode = typeof apiCode === 'number' ? apiCode : null;
      this.httpStatus = typeof httpStatus === 'number' ? httpStatus : null;
    }
  }

  function normalizeLocale(input) {
    if (typeof input !== 'string') return null;
    return LOCALE_ALIASES[input.trim().replace(/_/g, '-').toLowerCase()] || null;
  }

  function detectCurrentLocale() {
    const parts = window.location.pathname.split('/').filter((item) => item.length > 0);
    for (const part of parts) {
      const locale = normalizeLocale(part);
      if (locale) return locale;
    }
    return normalizeLocale(document.documentElement.lang) || 'en';
  }

  function buildLocaleUrl(nextLocale) {
    const url = new URL(window.location.href);
    const parts = url.pathname.split('/');
    let localeIndex = -1;

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      if (!part) continue;
      if (normalizeLocale(part)) {
        localeIndex = i;
        break;
      }
    }

    if (localeIndex >= 0) {
      parts[localeIndex] = nextLocale;
    } else {
      return url.toString();
    }

    url.pathname = parts.join('/').replace(/\/{2,}/g, '/');
    return url.toString();
  }

  function setupLocaleSwitcher() {
    if (!localeSelectEl) return;
    const current = detectCurrentLocale();
    localeSelectEl.value = current;
    localeSelectEl.addEventListener('change', () => {
      const nextLocale = localeSelectEl.value;
      if (!SUPPORTED_LOCALES.includes(nextLocale)) return;
      if (nextLocale === current) return;
      window.location.href = buildLocaleUrl(nextLocale);
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function formatTemplate(template, values) {
    return String(template || '').replace(/\$\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
      if (Object.prototype.hasOwnProperty.call(values, key)) {
        return String(values[key]);
      }
      return match;
    });
  }

  function setVisualState(type, title, meta, badgeText) {
    statusCardEl.classList.remove('ready', 'error');
    if (type === 'READY') statusCardEl.classList.add('ready');
    if (type === 'ERROR') statusCardEl.classList.add('error');
    stateBadgeEl.textContent = badgeText;
    reportStateEl.textContent = title;
    stateMetaEl.textContent = meta;
  }

  function setHeroSubText(status) {
    if (!heroSubEl) return;
    if (status === 'PAID') {
      heroSubEl.textContent = t.hero_sub_paid_confirmed;
      return;
    }
    if (status === 'UNPAID') {
      heroSubEl.textContent = t.hero_sub_unpaid;
      return;
    }
    heroSubEl.textContent = t.hero_sub_checking;
  }

  async function runPrepareCountdown(seconds) {
    for (let remain = seconds; remain >= 1; remain -= 1) {
      const title = formatTemplate(t.countdown_prepare_with_remain, { remain });
      downloadBtnEl.textContent = title;
      setVisualState('PROCESSING', title, t.countdown_preparing_file, t.countdown_badge);
      await sleep(1000);
    }
  }

  function parseCheckoutTypeFromQuery(params) {
    const source = (params.get('type') || '').trim();
    if (!source) return DEFAULT_CHECKOUT_TYPE;

    const tokens = source
      .split(',')
      .map((item) => item.trim().toUpperCase())
      .filter((item) => item.length > 0);
    if (tokens.length === 0) return DEFAULT_CHECKOUT_TYPE;

    if (tokens.length === 1 && SUPPORTED_CHECKOUT_TYPES.includes(tokens[0])) {
      return tokens[0];
    }

    return null;
  }

  function getReportTypesByCheckoutType(checkoutTypeValue) {
    const resolved = REPORT_TYPES_BY_CHECKOUT_TYPE[checkoutTypeValue];
    if (!resolved) return null;
    return [...resolved];
  }

  function getQueryState() {
    const params = new URLSearchParams(window.location.search);
    return {
      profileId: params.get('profileId'),
      checkoutType: parseCheckoutTypeFromQuery(params),
    };
  }

  function deriveReportIds(profileIdValue, typesValue) {
    return typesValue.map((type) => `${profileIdValue}_${type}`);
  }

  function applyPageMeta(checkoutTypeValue) {
    if (checkoutTypeValue === 'YEAR2026') {
      document.title = t.page_title_2026;
      if (reportTypeHintEl) reportTypeHintEl.textContent = t.report_type_2026;
    } else {
      document.title = t.page_title_deep;
      if (reportTypeHintEl) reportTypeHintEl.textContent = t.report_type_deep;
    }
  }

  function extractErrorMessage(body) {
    if (!body || typeof body !== 'object') return t.retry_later_short;
    return body.errorMessage || body.message || body.msg || body.error || t.retry_later_short;
  }

  function formatGender(gender) {
    if (gender === 1) return t.gender_male;
    if (gender === 0) return t.gender_female;
    return t.gender_unknown;
  }

  function formatSolarTime(solarTime) {
    if (!solarTime || typeof solarTime !== 'object') return '-';
    const { year, month, day, hour, minute } = solarTime;
    if (
      typeof year !== 'number' ||
      typeof month !== 'number' ||
      typeof day !== 'number' ||
      typeof hour !== 'number' ||
      typeof minute !== 'number'
    ) {
      return '-';
    }
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const hh = String(hour).padStart(2, '0');
    const mi = String(minute).padStart(2, '0');
    return `${year}-${mm}-${dd} ${hh}:${mi}`;
  }

  function renderProfile(profile) {
    pNicknameEl.textContent = profile.nickname || '-';
    profileNickname = typeof profile.nickname === 'string' && profile.nickname.trim() ? profile.nickname.trim() : null;
    pGenderEl.textContent = formatGender(profile.gender);
    pSolarTimeEl.textContent = formatSolarTime(profile.solarTime);
    pLocationEl.textContent = profile.location || '-';
    pZodiacEl.textContent = profile.zodiac || '-';
    pTimezoneEl.textContent = profile.timezone || '-';
    profileLoadingEl.style.display = 'none';
    profileGridEl.style.display = 'grid';
  }

  function setReportState(status, message) {
    if (status === 'READY') {
      setVisualState('READY', t.status_ready_title, t.status_ready_meta, t.status_ready_badge);
      downloadBtnEl.disabled = false;
      if (!downloading) downloadBtnEl.textContent = t.download_button;
      return;
    }

    if (status === 'ERROR') {
      setVisualState('ERROR', t.status_error_title, message || t.retry_later, t.status_error_badge);
      downloadBtnEl.disabled = true;
      if (!downloading) downloadBtnEl.textContent = t.download_button;
      return;
    }

    setVisualState('PROCESSING', t.status_processing_title, t.status_processing_meta, t.status_processing_badge);
    downloadBtnEl.disabled = true;
    if (!downloading) downloadBtnEl.textContent = t.download_button;
  }

  async function requestJson(path, init) {
    const resp = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init && init.headers ? init.headers : {}),
      },
    });

    const text = await resp.text();
    let body = null;

    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        throw new Error(t.system_response_error);
      }
    }

    if (!resp.ok) {
      const apiCode = body && typeof body === 'object' && typeof body.code === 'number' ? body.code : null;
      const errorMessage = apiCode !== null ? extractErrorMessage(body) : t.network_request_error;
      throw new ApiRequestError(errorMessage, apiCode, resp.status);
    }

    if (!body || typeof body !== 'object') {
      throw new Error(t.system_response_error);
    }

    if (body.code !== 1) {
      throw new ApiRequestError(extractErrorMessage(body), typeof body.code === 'number' ? body.code : null, resp.status);
    }

    return body;
  }

  async function fetchProfile(profileIdValue) {
    const body = await requestJson(`/profiles/${encodeURIComponent(profileIdValue)}`, { method: 'GET' });
    return body.data || {};
  }

  async function fetchReportsByIds(reportIdsValue) {
    const body = await requestJson('/reports/search', {
      method: 'POST',
      body: JSON.stringify({
        filter: {
          id: {
            $in: reportIdsValue,
          },
        },
        pagination: {
          offset: 0,
          limit: Math.max(reportIdsValue.length, 10),
        },
      }),
    });
    return body.data && Array.isArray(body.data.results) ? body.data.results : [];
  }

  function sanitizeFileName(name) {
    const cleaned = String(name)
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned || t.fallback_file_name;
  }

  function buildExportFileName(profileIdValue, checkoutTypeValue) {
    const baseName = profileNickname || profileIdValue;
    const reportLabel = checkoutTypeValue === 'YEAR2026' ? t.year_file_label : t.deep_file_label;
    return sanitizeFileName(`${baseName}_${reportLabel}`);
  }

  async function createExport(profileIdValue, reports) {
    const fileName = buildExportFileName(profileIdValue, checkoutType);
    const body = await requestJson('/exports/export-report', {
      method: 'POST',
      body: JSON.stringify({
        profileId: profileIdValue,
        reports,
        fileName,
      }),
    });
    return body.data && body.data.id ? body.data.id : null;
  }

  async function pollExport(exportId) {
    for (let i = 1; i <= POLL_MAX_ROUNDS; i += 1) {
      const body = await requestJson(`/exports/${encodeURIComponent(exportId)}`, { method: 'GET' });
      const status = body.data && body.data.status ? body.data.status : 'UNKNOWN';

      if (status === 'SUCCESS') return;
      if (status === 'FAILED') throw new Error(t.file_generation_failed);

      await sleep(EXPORT_POLL_INTERVAL_MS);
    }

    throw new Error(t.file_generation_timeout);
  }

  async function requestDownloadUrl(exportId) {
    const body = await requestJson('/exports/download-report', {
      method: 'POST',
      body: JSON.stringify({ id: exportId }),
    });
    return body.data.downloadUrl;
  }

  async function checkReportReadyLoop() {
    while (true) {
      try {
        const reports = await fetchReportsByIds(reportIds);
        const normalized = reports
          .map((report) => {
            const version = report && report.version ? report.version : {};
            const rawStatus = typeof version.status === 'string' ? version.status : 'PROCESSING';
            return {
              reportId: typeof report.id === 'string' ? report.id : '',
              status: rawStatus.trim().toUpperCase(),
              versionId: version.id || null,
            };
          })
          .filter((item) => item.reportId);
        const hasProcessing = normalized.length === 0 || normalized.some((item) => item.status === 'PROCESSING');
        if (hasProcessing) {
          reportReady = false;
          readyReports = [];
          setReportState('PROCESSING');
        } else {
          reportReady = true;
          readyReports = normalized.map((item) => ({
            reportId: item.reportId,
            versionId: item.versionId,
          }));
          setReportState('READY');
          return;
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : t.check_failed;
        setReportState('ERROR', message);
      }

      await sleep(REPORT_POLL_INTERVAL_MS);
    }
  }

  async function initPage() {
    setHeroSubText('CHECKING');
    const queryState = getQueryState();
    profileId = queryState.profileId;
    checkoutType = queryState.checkoutType;
    reportTypes = getReportTypesByCheckoutType(checkoutType);

    if (!profileId) {
      setReportState('ERROR', t.invalid_page_params);
      return;
    }

    if (!checkoutType || !reportTypes) {
      setReportState('ERROR', t.invalid_type_params);
      return;
    }

    applyPageMeta(checkoutType);
    reportIds = deriveReportIds(profileId, reportTypes);

    try {
      const profile = await fetchProfile(profileId);
      renderProfile(profile);
      setHeroSubText('PAID');
    } catch (error) {
      if (error instanceof ApiRequestError && error.apiCode === 404) {
        setHeroSubText('UNPAID');
        profileLoadingEl.textContent = t.unpaid_profile_tip;
        setReportState('ERROR', t.unpaid_state_tip);
        return;
      }
      profileLoadingEl.textContent = t.profile_temp_unavailable;
    }

    checkReportReadyLoop();
  }

  downloadBtnEl.addEventListener('click', async () => {
    if (downloading) return;

    if (!reportReady || readyReports.length === 0) {
      alert(t.report_generating_alert);
      return;
    }

    downloading = true;
    downloadBtnEl.disabled = true;
    downloadBtnEl.textContent = formatTemplate(t.countdown_prepare_initial, {
      PREPARE_COUNTDOWN_SECONDS,
    });

    try {
      if (!hasDownloadedOnce) {
        await runPrepareCountdown(PREPARE_COUNTDOWN_SECONDS);
      }

      const exportId = await createExport(profileId, readyReports);
      if (!exportId) throw new Error(t.create_export_failed);

      await pollExport(exportId);
      const downloadUrl = await requestDownloadUrl(exportId);
      window.open(downloadUrl, '_blank', 'noopener,noreferrer');
      hasDownloadedOnce = true;
      setReportState('READY');
    } catch (error) {
      const message = error instanceof Error ? error.message : t.download_failed;
      alert(message);
      if (reportReady) setReportState('READY');
    } finally {
      downloading = false;
      if (reportReady) {
        downloadBtnEl.disabled = false;
        downloadBtnEl.textContent = t.download_button;
      } else {
        downloadBtnEl.disabled = true;
        downloadBtnEl.textContent = t.download_button;
      }
    }
  });

  initPage();
  setupLocaleSwitcher();
})();
