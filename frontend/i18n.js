const en = {
  title:'Brand management', subtitle:'Local branding for your Home Assistant.', identity:'Identity', images:'Images', preview:'Live preview',
  brand_name:'Brand name', tab_title:'Browser tab title', overview_name:'Overview name', overview_icon:'Overview icon (mdi:home)', logo_size:'Logo size (16–40 px)',
  logo:'Light mode logo', dark_logo:'Dark mode logo (optional)', favicon:'Browser favicon',
  save:'Save settings', cancel:'Cancel changes', reset:'Restore Home Assistant', fieldReset:'Restore original', remove:'Delete', upload:'Upload / replace',
  import:'Import package', export:'Export saved package', language:'Page language', theme:'Page appearance', auto:'Follow Home Assistant', light:'Light', dark:'Dark', system:'Follow system',
  saved:'Saved. Refresh the page if you still see the previous branding.',
  hint:'PNG, JPEG or WebP, up to 2 MiB each; no animation. Images are stored locally with metadata removed. Blank text restores the Home Assistant original.',
  notice:'Preview is local until saved. Page language and appearance affect only your account in this browser. Companion native app names and launcher icons are unchanged.',
  resetConfirm:'Restore all original Home Assistant branding? This applies immediately.',
  importHint:'Package imported into the preview. Save settings to apply.', error:'Operation failed. Check the file, connection and administrator permissions.',
  invalid:'Invalid package or image. Use a version 1 ADO branding JSON package (max 15 MiB) and supported raster images.',
  conflict:'Another administrator saved a change. Cancel changes to reload the latest settings before saving.',
  admin:'Administrator access required.', loading:'Loading…', dirty:'Unsaved changes', unchanged:'All changes saved', overview:'Overview', browser:'Browser tab', menu:'Open sidebar', defaults:'Restore ADO Default Branding',
};
const zhHans = {
  title:'品牌管理', subtitle:'为 Home Assistant 配置本地企业品牌。', identity:'品牌信息', images:'品牌图片', preview:'实时效果预览',
  brand_name:'品牌名称', tab_title:'浏览器标签页标题', overview_name:'默认概览名称', overview_icon:'默认概览图标（mdi:home）', logo_size:'Logo 尺寸（16–40 像素）',
  logo:'浅色模式 Logo', dark_logo:'深色模式 Logo（可选）', favicon:'浏览器标签页图标',
  save:'保存设置', cancel:'取消修改', reset:'恢复 Home Assistant 原始品牌', fieldReset:'恢复原始设置', remove:'删除', upload:'上传／替换',
  import:'导入品牌配置', export:'导出已保存配置', language:'管理页面语言', theme:'管理页面主题', auto:'跟随 Home Assistant', light:'浅色', dark:'深色', system:'跟随系统',
  saved:'已保存。如果仍显示旧品牌，请刷新页面。',
  hint:'支持 PNG、JPEG、WebP，每张最多 2 MiB，不支持动画。图片保存在本地，并移除元数据。文字留空可恢复 Home Assistant 原始显示。',
  notice:'保存前仅在此处预览。语言和主题仅影响当前账号在此浏览器的管理页面。不会更改 Companion 原生应用名称和手机桌面图标。',
  resetConfirm:'恢复所有 Home Assistant 原始品牌？确认后立即生效。',
  importHint:'配置已导入预览，保存设置后生效。', error:'操作失败，请检查文件、连接和管理员权限。', invalid:'配置包或图片无效。请使用版本 1 的 ADO 品牌 JSON 配置包（最多 15 MiB）及支持的图片格式。',
  conflict:'其他管理员已保存更改。请取消修改，重新载入最新设置后再保存。',
  admin:'需要管理员权限。', loading:'正在加载…', dirty:'有未保存的修改', unchanged:'已保存所有修改', overview:'概览', browser:'浏览器标签页', menu:'打开侧边栏', defaults:'恢复 ADO 默认品牌',
};
const zhHK = {
  title:'品牌管理', subtitle:'為 Home Assistant 設定本地企業品牌。', identity:'品牌資料', images:'品牌圖片', preview:'即時效果預覽',
  brand_name:'品牌名稱', tab_title:'瀏覽器分頁標題', overview_name:'預設總覽名稱', overview_icon:'預設總覽圖示（mdi:home）', logo_size:'Logo 尺寸（16–40 像素）',
  logo:'淺色模式 Logo', dark_logo:'深色模式 Logo（選填）', favicon:'瀏覽器分頁圖示',
  save:'儲存設定', cancel:'取消修改', reset:'還原 Home Assistant 原有品牌', fieldReset:'還原原有設定', remove:'刪除', upload:'上載／更換',
  import:'匯入品牌設定', export:'匯出已儲存設定', language:'管理頁面語言', theme:'管理頁面主題', auto:'跟隨 Home Assistant', light:'淺色', dark:'深色', system:'跟隨系統',
  saved:'已儲存。如仍顯示舊品牌，請重新整理頁面。',
  hint:'支援 PNG、JPEG、WebP，每張最多 2 MiB，不支援動畫。圖片儲存在本地，並移除中繼資料。文字留空可還原 Home Assistant 原有顯示。',
  notice:'儲存前僅在此處預覽。語言及主題只影響目前帳戶在此瀏覽器的管理頁面。不會更改 Companion 原生應用程式名稱及手機主畫面圖示。',
  resetConfirm:'還原所有 Home Assistant 原有品牌？確認後即時生效。',
  importHint:'設定已匯入預覽，儲存設定後生效。', error:'操作失敗，請檢查檔案、連線及管理員權限。', invalid:'設定套件或圖片無效。請使用版本 1 的 ADO 品牌 JSON 設定套件（最多 15 MiB）及支援的圖片格式。',
  conflict:'其他管理員已儲存變更。請取消修改，重新載入最新設定後再儲存。',
  admin:'需要管理員權限。', loading:'載入中…', dirty:'有尚未儲存的修改', unchanged:'已儲存所有修改', overview:'總覽', browser:'瀏覽器分頁', menu:'開啟側邊欄', defaults:'還原 ADO 預設品牌',
};
export const messages = { en, 'zh-Hans':zhHans, 'zh-HK':zhHK };
export function resolveLanguage(value) {
  if (/^zh.*(hk|hant|tw)/i.test(value || '')) return 'zh-HK';
  if (/^zh/i.test(value || '')) return 'zh-Hans';
  return 'en';
}

Object.assign(en, {
  sidebar:'Sidebar', loadingPage:'Loading screen', loginPage:'Sign-in page', changes:'Changes',
  loading_logo_mode:'Loading logo', login_logo_mode:'Sign-in logo', loading_logo:'Custom loading logo',
  login_logo:'Custom sign-in logo', loading_footer_mode:'Loading screen footer',
  loading_footer_text:'Custom footer text', login_welcome:'Welcome message', welcome:'Welcome home!',
  original:'Home Assistant original', ado:'ADO (transparent)', uploaded:'Custom image', upload:'Upload / replace',
  hidden:'Hide', custom:'Custom text', noImage:'No custom image',
  refresh:'Reload the page to see loading and sign-in changes. Use a transparent PNG for a logo without a background.',
});
Object.assign(zhHans, {
  sidebar:'侧边栏', loadingPage:'加载页', loginPage:'登录页', changes:'应用更改',
  loading_logo_mode:'加载页标志来源', login_logo_mode:'登录页标志来源', loading_logo:'自定义加载页标志',
  login_logo:'自定义登录页标志', loading_footer_mode:'加载页底部文字',
  loading_footer_text:'自定义底部文字', login_welcome:'欢迎语', welcome:'欢迎回家！',
  original:'Home Assistant 原样', ado:'ADO 透明标志', uploaded:'自定义图片', upload:'上传／替换',
  hidden:'隐藏', custom:'自定义文字', noImage:'未上传图片',
  refresh:'刷新网页后可看到加载页及登录页的更改。上传透明 PNG 可保留镂空效果。',
});
Object.assign(zhHK, {
  sidebar:'側邊欄', loadingPage:'載入頁', loginPage:'登入頁', changes:'套用變更',
  loading_logo_mode:'載入頁標誌來源', login_logo_mode:'登入頁標誌來源', loading_logo:'自訂載入頁標誌',
  login_logo:'自訂登入頁標誌', loading_footer_mode:'載入頁底部文字',
  loading_footer_text:'自訂底部文字', login_welcome:'歡迎語', welcome:'歡迎回家！',
  original:'Home Assistant 原有樣式', ado:'ADO 透明標誌', uploaded:'自訂圖片', upload:'上載／更換',
  hidden:'隱藏', custom:'自訂文字', noImage:'未上載圖片',
  refresh:'重新整理網頁後可看到載入頁及登入頁的變更。上載透明 PNG 可保留鏤空效果。',
});

Object.assign(en, {logo:'Sidebar logo', more:'More options', brandPlaceholder:'Leave blank to show the ADO logo'});
Object.assign(zhHans, {logo:'侧边栏标志', more:'更多选项', brandPlaceholder:'留空显示 ADO 标志'});
Object.assign(zhHK, {logo:'側邊欄標誌', more:'更多選項', brandPlaceholder:'留空顯示 ADO 標誌'});

Object.assign(en, {tabPlaceholder:'Leave blank to show ADO Smart System', stockTabPlaceholder:'Leave blank to keep the Home Assistant title'});
Object.assign(zhHans, {tabPlaceholder:'留空显示 ADO Smart System', stockTabPlaceholder:'留空保留 Home Assistant 标题'});
Object.assign(zhHK, {tabPlaceholder:'留空顯示 ADO Smart System', stockTabPlaceholder:'留空保留 Home Assistant 標題'});
