import fs from "node:fs";
import path from "node:path";

export const LOCALES = ["zh", "en", "ja", "ko", "zh-TW"];

export const PAY_CANCEL_BASE_LANG = "en";
export const REPORT_PAID_BASE_LANG = "zh-CN";

export const payCancelMessages = [
  {
    key: "title",
    source: "Payment Cancelled",
    translations: {
      zh: "支付已取消",
      ja: "お支払いはキャンセルされました",
      ko: "결제가 취소되었습니다",
      "zh-TW": "付款已取消"
    }
  },
  {
    key: "status",
    source: "Payment Status",
    translations: {
      zh: "支付状态",
      ja: "決済ステータス",
      ko: "결제 상태",
      "zh-TW": "付款狀態"
    }
  },
  {
    key: "no_charge",
    source: "No charge has been made. You can safely start checkout again when ready.",
    translations: {
      zh: "本次未产生扣费。准备好后可再次发起支付。",
      ja: "課金は発生していません。準備ができたら、いつでも再度チェックアウトできます。",
      ko: "요금은 청구되지 않았습니다. 준비가 되면 언제든지 다시 결제를 시작할 수 있습니다.",
      "zh-TW": "本次未產生扣款。準備好後可再次發起付款。"
    }
  },
  {
    key: "email",
    source: "After a successful payment, the YEAR2026 report will be sent to your checkout email.",
    translations: {
      zh: "支付成功后，YEAR2026 报告会发送到你结算时填写的邮箱。",
      ja: "決済が完了すると、YEAR2026 レポートはチェックアウト時のメールアドレスに送信されます。",
      ko: "결제가 완료되면 YEAR2026 리포트가 결제 시 입력한 이메일로 전송됩니다.",
      "zh-TW": "付款成功後，YEAR2026 報告會寄送到你結帳時填寫的電子郵件。"
    }
  }
];

export const reportPaidMessages = [
  {
    key: "title_2026",
    source: "2026 年度报告",
    translations: {
      en: "2026 Annual Report",
      ja: "2026年 年次レポート",
      ko: "2026 연간 리포트",
      "zh-TW": "2026 年度報告"
    }
  },
  {
    key: "page_title",
    source: "报告下载",
    translations: {
      en: "Report Download",
      ja: "レポートダウンロード",
      ko: "리포트 다운로드",
      "zh-TW": "報告下載"
    }
  },
  {
    key: "hero_sub",
    source: "支付已完成，系统将自动为你准备下载。",
    translations: {
      en: "Payment completed. We are preparing your download automatically.",
      ja: "お支払いが完了しました。ダウンロードを自動で準備しています。",
      ko: "결제가 완료되었습니다. 다운로드를 자동으로 준비하고 있습니다.",
      "zh-TW": "付款已完成，系統將自動為你準備下載。"
    }
  },
  {
    key: "hero_sub_checking",
    source: "正在验证支付状态，请稍候。",
    translations: {
      en: "Verifying payment status. Please wait.",
      ja: "支払い状況を確認しています。しばらくお待ちください。",
      ko: "결제 상태를 확인하는 중입니다. 잠시만 기다려 주세요.",
      "zh-TW": "正在驗證付款狀態，請稍候。"
    }
  },
  {
    key: "hero_sub_paid_confirmed",
    source: "支付已确认，正在为你准备下载。",
    translations: {
      en: "Payment confirmed. Preparing your download.",
      ja: "お支払いを確認しました。ダウンロードを準備しています。",
      ko: "결제가 확인되었습니다. 다운로드를 준비하고 있습니다.",
      "zh-TW": "付款已確認，正在為你準備下載。"
    }
  },
  {
    key: "hero_sub_unpaid",
    source: "未检测到有效支付记录。",
    translations: {
      en: "No valid payment record was found.",
      ja: "有効な支払い記録が見つかりませんでした。",
      ko: "유효한 결제 기록을 찾을 수 없습니다.",
      "zh-TW": "未偵測到有效付款記錄。"
    }
  },
  {
    key: "report_type_2026",
    source: "报告类型：2026 年运势报告",
    translations: {
      en: "Report Type: 2026 Annual Fortune Report",
      ja: "レポート種類：2026年運勢レポート",
      ko: "리포트 유형: 2026 연간 운세 리포트",
      "zh-TW": "報告類型：2026 年運勢報告"
    }
  },
  {
    key: "report_type_deep",
    source: "报告类型：八字深度报告",
    translations: {
      en: "Report Type: BaZi In-Depth Report",
      ja: "レポート種類：八字詳細レポート",
      ko: "리포트 유형: 사주 심층 리포트",
      "zh-TW": "報告類型：八字深度報告"
    }
  },
  {
    key: "profile_info",
    source: "档案信息",
    translations: {
      en: "Profile Information",
      ja: "プロフィール情報",
      ko: "프로필 정보",
      "zh-TW": "檔案資訊"
    }
  },
  {
    key: "profile_loading",
    source: "正在读取档案信息...",
    translations: {
      en: "Loading profile information...",
      ja: "プロフィール情報を読み込み中...",
      ko: "프로필 정보를 불러오는 중...",
      "zh-TW": "正在讀取檔案資訊..."
    }
  },
  {
    key: "nickname",
    source: "昵称",
    translations: {
      en: "Nickname",
      ja: "ニックネーム",
      ko: "닉네임",
      "zh-TW": "暱稱"
    }
  },
  {
    key: "gender",
    source: "性别",
    translations: {
      en: "Gender",
      ja: "性別",
      ko: "성별",
      "zh-TW": "性別"
    }
  },
  {
    key: "birth_time",
    source: "出生时间",
    translations: {
      en: "Birth Time",
      ja: "生年月日・時刻",
      ko: "출생 일시",
      "zh-TW": "出生時間"
    }
  },
  {
    key: "birth_place",
    source: "出生地点",
    translations: {
      en: "Birth Place",
      ja: "出生地",
      ko: "출생지",
      "zh-TW": "出生地點"
    }
  },
  {
    key: "zodiac",
    source: "生肖",
    translations: {
      en: "Zodiac",
      ja: "干支",
      ko: "띠",
      "zh-TW": "生肖"
    }
  },
  {
    key: "timezone",
    source: "时区",
    translations: {
      en: "Time Zone",
      ja: "タイムゾーン",
      ko: "시간대",
      "zh-TW": "時區"
    }
  },
  {
    key: "checking_badge",
    source: "查询中",
    translations: {
      en: "Checking",
      ja: "確認中",
      ko: "확인 중",
      "zh-TW": "查詢中"
    }
  },
  {
    key: "checking_state",
    source: "正在查询报告状态...",
    translations: {
      en: "Checking report status...",
      ja: "レポート状態を確認中...",
      ko: "리포트 상태를 확인하는 중...",
      "zh-TW": "正在查詢報告狀態..."
    }
  },
  {
    key: "processing_badge",
    source: "生成中",
    translations: {
      en: "Processing",
      ja: "生成中",
      ko: "생성 중",
      "zh-TW": "生成中"
    }
  },
  {
    key: "processing_state",
    source: "报告生成中...",
    translations: {
      en: "Generating report...",
      ja: "レポート生成中...",
      ko: "리포트 생성 중...",
      "zh-TW": "報告生成中..."
    }
  },
  {
    key: "checking_meta",
    source: "请稍候，状态会自动刷新。",
    translations: {
      en: "Please wait. Status refreshes automatically.",
      ja: "しばらくお待ちください。状態は自動更新されます。",
      ko: "잠시만 기다려 주세요. 상태는 자동으로 새로고침됩니다.",
      "zh-TW": "請稍候，狀態會自動更新。"
    }
  },
  {
    key: "download_btn",
    source: "下载报告",
    translations: {
      en: "Download Report",
      ja: "レポートをダウンロード",
      ko: "리포트 다운로드",
      "zh-TW": "下載報告"
    }
  },
  {
    key: "download_prepare_runtime",
    source: "下载准备中（${remain}s）",
    translations: {
      en: "Preparing download (${remain}s)",
      ja: "ダウンロード準備中（${remain}秒）",
      ko: "다운로드 준비 중 (${remain}초)",
      "zh-TW": "下載準備中（${remain}s）"
    }
  },
  {
    key: "download_prepare_once",
    source: "下载准备中（${PREPARE_COUNTDOWN_SECONDS}s）",
    translations: {
      en: "Preparing download (${PREPARE_COUNTDOWN_SECONDS}s)",
      ja: "ダウンロード準備中（${PREPARE_COUNTDOWN_SECONDS}秒）",
      ko: "다운로드 준비 중 (${PREPARE_COUNTDOWN_SECONDS}초)",
      "zh-TW": "下載準備中（${PREPARE_COUNTDOWN_SECONDS}s）"
    }
  },
  {
    key: "download_preparing_meta",
    source: "正在准备文件，请稍候。",
    translations: {
      en: "Preparing your file. Please wait.",
      ja: "ファイルを準備しています。しばらくお待ちください。",
      ko: "파일을 준비 중입니다. 잠시만 기다려 주세요.",
      "zh-TW": "正在準備檔案，請稍候。"
    }
  },
  {
    key: "downloading_badge",
    source: "下载中",
    translations: {
      en: "Preparing",
      ja: "準備中",
      ko: "준비 중",
      "zh-TW": "下載中"
    }
  },
  {
    key: "bazi_report",
    source: "八字报告",
    translations: {
      en: "BaZi Report",
      ja: "八字レポート",
      ko: "사주 리포트",
      "zh-TW": "八字報告"
    }
  },
  {
    key: "retry",
    source: "请稍后重试",
    translations: {
      en: "Please try again later",
      ja: "しばらくしてから再試行してください",
      ko: "잠시 후 다시 시도해 주세요",
      "zh-TW": "請稍後再試"
    }
  },
  {
    key: "retry_period",
    source: "请稍后重试。",
    translations: {
      en: "Please try again later.",
      ja: "しばらくしてから再試行してください。",
      ko: "잠시 후 다시 시도해 주세요.",
      "zh-TW": "請稍後再試。"
    }
  },
  {
    key: "male",
    source: "男",
    translations: {
      en: "Male",
      ja: "男性",
      ko: "남성",
      "zh-TW": "男"
    }
  },
  {
    key: "female",
    source: "女",
    translations: {
      en: "Female",
      ja: "女性",
      ko: "여성",
      "zh-TW": "女"
    }
  },
  {
    key: "unknown",
    source: "未知",
    translations: {
      en: "Unknown",
      ja: "不明",
      ko: "알 수 없음",
      "zh-TW": "未知"
    }
  },
  {
    key: "ready_title",
    source: "报告已生成，可以下载",
    translations: {
      en: "Your report is ready to download",
      ja: "レポートの生成が完了しました。ダウンロードできます",
      ko: "리포트 생성이 완료되어 다운로드할 수 있습니다",
      "zh-TW": "報告已生成，可以下載"
    }
  },
  {
    key: "ready_meta",
    source: "点击下方按钮开始下载。",
    translations: {
      en: "Click the button below to start downloading.",
      ja: "下のボタンを押してダウンロードを開始してください。",
      ko: "아래 버튼을 눌러 다운로드를 시작하세요.",
      "zh-TW": "點擊下方按鈕開始下載。"
    }
  },
  {
    key: "ready_badge",
    source: "已就绪",
    translations: {
      en: "Ready",
      ja: "準備完了",
      ko: "준비 완료",
      "zh-TW": "已就緒"
    }
  },
  {
    key: "temp_unavailable",
    source: "当前暂时无法下载",
    translations: {
      en: "Download is temporarily unavailable",
      ja: "現在ダウンロードできません",
      ko: "현재 다운로드할 수 없습니다",
      "zh-TW": "目前暫時無法下載"
    }
  },
  {
    key: "error_badge",
    source: "异常",
    translations: {
      en: "Error",
      ja: "エラー",
      ko: "오류",
      "zh-TW": "異常"
    }
  },
  {
    key: "system_response_error",
    source: "系统响应异常，请稍后重试",
    translations: {
      en: "Unexpected system response. Please try again later",
      ja: "システム応答が異常です。しばらくして再試行してください",
      ko: "시스템 응답이 올바르지 않습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "系統回應異常，請稍後再試"
    }
  },
  {
    key: "network_error",
    source: "网络请求失败，请稍后重试",
    translations: {
      en: "Network request failed. Please try again later",
      ja: "ネットワークリクエストに失敗しました。しばらくして再試行してください",
      ko: "네트워크 요청에 실패했습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "網路請求失敗，請稍後再試"
    }
  },
  {
    key: "report_word",
    source: "报告",
    translations: {
      en: "Report",
      ja: "レポート",
      ko: "리포트",
      "zh-TW": "報告"
    }
  },
  {
    key: "filename_2026",
    source: "2026年度报告",
    translations: {
      en: "2026AnnualReport",
      ja: "2026年次レポート",
      ko: "2026연간리포트",
      "zh-TW": "2026年度報告"
    }
  },
  {
    key: "filename_deep",
    source: "深度报告",
    translations: {
      en: "InDepthReport",
      ja: "詳細レポート",
      ko: "심화리포트",
      "zh-TW": "深度報告"
    }
  },
  {
    key: "export_failed",
    source: "文件生成失败，请稍后重试",
    translations: {
      en: "File generation failed. Please try again later",
      ja: "ファイル生成に失敗しました。しばらくして再試行してください",
      ko: "파일 생성에 실패했습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "檔案生成失敗，請稍後再試"
    }
  },
  {
    key: "export_timeout",
    source: "文件生成超时，请稍后重试",
    translations: {
      en: "File generation timed out. Please try again later",
      ja: "ファイル生成がタイムアウトしました。しばらくして再試行してください",
      ko: "파일 생성 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "檔案生成逾時，請稍後再試"
    }
  },
  {
    key: "subreport_failed",
    source: "报告中有子报告生成失败，请稍后再试。",
    translations: {
      en: "One or more sub-reports failed to generate. Please try again later.",
      ja: "一部のサブレポートの生成に失敗しました。しばらくして再試行してください。",
      ko: "일부 하위 리포트 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.",
      "zh-TW": "報告中有子報告生成失敗，請稍後再試。"
    }
  },
  {
    key: "check_failed",
    source: "检查失败",
    translations: {
      en: "Check failed",
      ja: "確認に失敗しました",
      ko: "확인 실패",
      "zh-TW": "檢查失敗"
    }
  },
  {
    key: "invalid_page_params",
    source: "页面参数异常，请通过邮件中的链接打开。",
    translations: {
      en: "Invalid page parameters. Please open the link from your email.",
      ja: "ページパラメータが無効です。メール内のリンクから開いてください。",
      ko: "페이지 파라미터가 유효하지 않습니다. 이메일의 링크로 열어 주세요.",
      "zh-TW": "頁面參數異常，請透過郵件中的連結開啟。"
    }
  },
  {
    key: "invalid_types",
    source: "types 参数无效，请通过邮件中的链接打开。",
    translations: {
      en: "Invalid types parameter. Please open the link from your email.",
      ja: "types パラメータが無効です。メール内のリンクから開いてください。",
      ko: "types 파라미터가 유효하지 않습니다. 이메일의 링크로 열어 주세요.",
      "zh-TW": "types 參數無效，請透過郵件中的連結開啟。"
    }
  },
  {
    key: "invalid_type",
    source: "type 参数无效，请通过邮件中的链接打开。",
    translations: {
      en: "Invalid type parameter. Please open the link from your email.",
      ja: "type パラメータが無効です。メール内のリンクから開いてください。",
      ko: "type 파라미터가 유효하지 않습니다. 이메일의 링크로 열어 주세요.",
      "zh-TW": "type 參數無效，請透過郵件中的連結開啟。"
    }
  },
  {
    key: "profile_unavailable",
    source: "档案信息暂时无法读取",
    translations: {
      en: "Profile information is temporarily unavailable",
      ja: "プロフィール情報を一時的に取得できません",
      ko: "프로필 정보를 일시적으로 불러올 수 없습니다",
      "zh-TW": "檔案資訊暫時無法讀取"
    }
  },
  {
    key: "profile_payment_not_found",
    source: "未找到该档案对应的有效支付记录",
    translations: {
      en: "No valid payment record was found for this profile",
      ja: "このプロフィールに対応する有効な支払い記録が見つかりませんでした",
      ko: "이 프로필에 해당하는 유효한 결제 기록을 찾지 못했습니다",
      "zh-TW": "未找到此檔案對應的有效付款記錄"
    }
  },
  {
    key: "payment_not_completed",
    source: "未检测到支付成功，请先完成支付。",
    translations: {
      en: "No successful payment was detected. Please complete payment first.",
      ja: "支払い完了が確認できませんでした。先にお支払いを完了してください。",
      ko: "성공한 결제가 감지되지 않았습니다. 먼저 결제를 완료해 주세요.",
      "zh-TW": "未偵測到付款成功，請先完成付款。"
    }
  },
  {
    key: "still_generating",
    source: "报告还在生成中，请稍后再试。",
    translations: {
      en: "The report is still being generated. Please try again later.",
      ja: "レポートはまだ生成中です。しばらくして再試行してください。",
      ko: "리포트가 아직 생성 중입니다. 잠시 후 다시 시도해 주세요.",
      "zh-TW": "報告仍在生成中，請稍後再試。"
    }
  },
  {
    key: "create_export_failed",
    source: "导出任务创建失败，请稍后重试",
    translations: {
      en: "Failed to create export task. Please try again later",
      ja: "エクスポートタスクの作成に失敗しました。しばらくして再試行してください",
      ko: "내보내기 작업 생성에 실패했습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "建立匯出任務失敗，請稍後再試"
    }
  },
  {
    key: "download_failed",
    source: "下载失败，请稍后重试",
    translations: {
      en: "Download failed. Please try again later",
      ja: "ダウンロードに失敗しました。しばらくして再試行してください",
      ko: "다운로드에 실패했습니다. 잠시 후 다시 시도해 주세요",
      "zh-TW": "下載失敗，請稍後再試"
    }
  }
];

export const localeToLangTag = {
  zh: "zh-CN",
  en: "en",
  ja: "ja",
  ko: "ko",
  "zh-TW": "zh-TW"
};

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const publicRoot = path.join(repoRoot, "html", "public");

const payCancelSourcePath = path.join(publicRoot, "en", "pay_cancel.html");
const reportPaidSourcePath = path.join(publicRoot, "zh", "report_paid.html");

const payCancelSource = fs.readFileSync(payCancelSourcePath, "utf8");
const reportPaidSource = fs.readFileSync(reportPaidSourcePath, "utf8");

function applyLang(html, fromLang, toLang) {
  return html.replace(`<html lang="${fromLang}">`, `<html lang="${toLang}">`);
}

function applyMessages(source, locale, messages) {
  let output = source;
  const ordered = messages.slice().sort((a, b) => b.source.length - a.source.length);

  for (const item of ordered) {
    const translation = item.translations[locale];
    if (!translation) continue;
    output = output.split(item.source).join(translation);
  }

  return output;
}

for (const locale of LOCALES) {
  const targetDir = path.join(publicRoot, locale);
  fs.mkdirSync(targetDir, { recursive: true });

  const payCancelLang = localeToLangTag[locale];
  const payCancelLocalized = applyMessages(
    applyLang(payCancelSource, PAY_CANCEL_BASE_LANG, payCancelLang),
    locale,
    payCancelMessages
  );
  fs.writeFileSync(path.join(targetDir, "pay_cancel.html"), payCancelLocalized);

  const reportPaidLang = localeToLangTag[locale];
  const reportPaidLocalized = applyMessages(
    applyLang(reportPaidSource, REPORT_PAID_BASE_LANG, reportPaidLang),
    locale,
    reportPaidMessages
  );
  fs.writeFileSync(path.join(targetDir, "report_paid.html"), reportPaidLocalized);
}

console.log(`Generated localized pages for: ${LOCALES.join(", ")}`);
