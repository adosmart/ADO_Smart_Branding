import { messages, resolveLanguage } from './i18n.js';
import { style, layout } from './style.js';
const defaults = {brand_name:'', surface_branding:'ado', tab_title:'', overview_name:'', overview_icon:'', logo_size:28,
  loading_logo_mode:'ado', loading_footer_mode:'hidden', loading_footer_text:'',
  login_logo_mode:'ado', login_welcome:'' };
const original = {...defaults, brand_name:'', tab_title:'', surface_branding:'original', loading_logo_mode:'original', loading_footer_mode:'original', login_logo_mode:'original'};
const kinds = ['logo','dark_logo','favicon','loading_logo','login_logo'];
const clone = value => JSON.parse(JSON.stringify(value));
// Text and attributes are always escaped; uploaded images are base64 rasters.
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export class BrandingPanel extends HTMLElement {
  constructor() {
    super(); this.attachShadow({mode:'open'}); this.prefs = {language:'auto', theme:'system'};
    this.busy = false; this.status = ''; this.media = matchMedia('(prefers-color-scheme: dark)');
    this.onTheme = () => this.appearance();
  }
  set hass(value) {
    const prev = this._hass; this._hass = value;
    const userChanged = prev?.user?.id !== value?.user?.id;
    if (userChanged) {
      this.prefs = {language:'auto', theme:'system'};
      try { this.prefs = {...this.prefs, ...JSON.parse(localStorage.getItem(this.prefKey) || '{}')}; } catch { /* optional storage */ }
      if (!['light', 'dark', 'system'].includes(this.prefs.theme)) this.prefs.theme = 'system';
    }
    if (!this.loaded && !this.loading && value?.user?.is_admin && this.isConnected) this.load();
    if (userChanged || !prev || prev.language !== value?.language || prev.themes !== value?.themes) {
      this.appearance(); if (this.loaded && (userChanged || this.prefs.language === 'auto')) this.render();
    }
  }
  get hass() { return this._hass; }
  set narrow(value) { this._narrow = value; const menu = this.shadowRoot?.querySelector('ha-menu-button'); if (menu) menu.narrow = value; }
  get narrow() { return this._narrow; }
  get prefKey() { return `ado-branding-page:${this.hass?.user?.id || 'anonymous'}`; }
  get t() { return messages[this.prefs.language === 'auto' ? resolveLanguage(this.hass?.language) : this.prefs.language] || messages.en; }
  connectedCallback() {
    this.media.addEventListener('change', this.onTheme);
    this.render(); if (this.hass?.user?.is_admin && !this.loaded) this.load();
  }
  disconnectedCallback() { this.media.removeEventListener('change', this.onTheme); }
  appearance() {
    const mode = this.prefs.theme;
    const dark = mode === 'dark' || (mode === 'system' && (this.hass?.themes?.darkMode ?? this.media.matches));
    this.dark = Boolean(dark); this.toggleAttribute('data-dark', this.dark);
    // Inherit the active HA palette when its mode matches. Use HA's default
    // surface and text colors when previewing the opposite appearance.
    const palette = dark === this.hass?.themes?.darkMode ? {} : dark ? {
      '--primary-background-color':'#111111','--card-background-color':'#1c1c1c','--secondary-background-color':'#282828',
      '--primary-text-color':'#e1e1e1','--secondary-text-color':'#9b9b9b','--divider-color':'rgba(225,225,225,.12)',
      '--input-fill-color':'rgba(255,255,255,.05)',
    } : {
      '--primary-background-color':'#fafafa','--card-background-color':'#fff','--secondary-background-color':'#e5e5e5',
      '--primary-text-color':'#212121','--secondary-text-color':'#727272','--divider-color':'rgba(0,0,0,.12)',
      '--input-fill-color':'rgba(0,0,0,.04)',
    };
    for (const key of ['--primary-background-color','--card-background-color','--secondary-background-color','--primary-text-color','--secondary-text-color','--divider-color','--primary-color','--text-primary-color','--input-fill-color']) {
      if (palette[key]) this.style.setProperty(key, palette[key]); else this.style.removeProperty(key);
    }
    this.style.colorScheme = dark ? 'dark' : 'light'; this.preview();
  }
  async load() {
    this.loading = true;
    try {
      const state = await this.hass.callApi('GET','ado_smart_branding/config');
      const bundle = await this.hass.callApi('GET','ado_smart_branding/export');
      this.revision = state.revision; bundle.settings = {...original, ...bundle.settings}; this.saved = clone(bundle); this.draft = bundle; this.loaded = true; this.status = '';
    } catch { this.status = this.t.error; }
    finally { this.loading = false; this.render(); }
  }
  assetSrc(kind) { const data = this.draft?.assets[kind]; return data ? `data:image/png;base64,${data}` : ''; }
  dirty() { return JSON.stringify(this.draft) !== JSON.stringify(this.saved); }
  async operate(action) {
    if (this.busy) return;
    this.busy = true; this.render();
    try { await action(); }
    catch (error) { this.status = error?.status_code === 409 || error?.status === 409 ? this.t.conflict : this.t.error; }
    finally { this.busy = false; this.render(); }
  }
  async save() {
    await this.operate(async () => {
      const state = await this.hass.callApi('POST','ado_smart_branding/config',{revision:this.revision,bundle:this.draft});
      this.revision = state.revision;
      // Read canonical, sanitized images back from the saved document.
      const bundle = await this.hass.callApi('GET','ado_smart_branding/export');
      bundle.settings = {...original, ...bundle.settings}; this.saved = clone(bundle); this.draft = bundle; this.status = this.t.saved;
    });
  }
  async image(kind, file) {
    if (!file) return;
    try {
      if (file.size > 2*1024*1024 || !['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error();
      const data = await new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload=()=>resolve(reader.result.split(',')[1]); reader.onerror=reject; reader.readAsDataURL(file); });
      // Backend is authoritative; decoding here is only a helpful preview check.
      const image = new Image(); image.src = `data:${file.type};base64,${data}`; await image.decode();
      if (image.width > 4096 || image.height > 4096 || image.width*image.height > 8_000_000) throw Error();
      this.draft.assets[kind] = data;
      if (kind === 'logo') delete this.draft.assets.dark_logo;
      if (kind === 'logo' || kind === 'favicon') this.draft.settings.surface_branding = 'ado';
      if (kind === 'loading_logo' || kind === 'login_logo') this.draft.settings[kind + '_mode'] = 'upload';
      this.status = ''; this.render();
    } catch { this.status = this.t.invalid; this.render(); }
  }
  async importFile(file) {
    if (!file) return;
    try {
      if (file.size > 15*1024*1024) throw Error();
      const bundle = JSON.parse(await file.text());
      if (bundle.format !== 'ado-smart-branding' || bundle.version !== 1 || !bundle.settings || !bundle.assets ||
          Object.keys(bundle).sort().join() !== ['assets','format','settings','version'].join() ||
          Object.keys(bundle.settings).some(key => !Object.hasOwn(defaults, key)) ||
          Object.keys(bundle.assets).some(k => !kinds.includes(k))) throw Error();
      if (!['brand_name','tab_title','overview_name','overview_icon','logo_size'].every(key => Object.hasOwn(bundle.settings,key))) throw Error();
      if (!Object.hasOwn(bundle.settings, 'surface_branding')) {
        bundle.settings.surface_branding = 'ado';
        if (bundle.settings.brand_name === 'ADO Smart System') bundle.settings.brand_name = '';
      }
      bundle.settings = {...original, ...bundle.settings};
      const modes = {surface_branding:['ado','original'],loading_logo_mode:['original','ado','upload'], login_logo_mode:['original','ado','upload'], loading_footer_mode:['original','hidden','custom']};
      for (const [key, choices] of Object.entries(modes)) if (!choices.includes(bundle.settings[key])) throw Error();
      for (const [key,value] of Object.entries(bundle.settings)) {
        if (key === 'logo_size' ? !Number.isInteger(value) || value < 16 || value > 40 : typeof value !== 'string' || value.length > 80 || /[\x00-\x1f]/.test(value)) throw Error();
      }
      if (bundle.settings.overview_icon && !/^mdi:[a-z0-9-]{1,64}$/.test(bundle.settings.overview_icon)) throw Error();
      for (const data of Object.values(bundle.assets)) {
        if (typeof data !== 'string' || data.length > 2796212 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(data)) throw Error();
        const img = new Image(); img.src=`data:image/png;base64,${data}`; await img.decode();
        if (img.width > 4096 || img.height > 4096 || img.width*img.height > 8_000_000) throw Error();
      }
      this.draft = bundle; this.status = this.t.importHint;
    } catch { this.status = this.t.invalid; }
    this.render();
  }
  async exportFile() {
    await this.operate(async () => {
      const bundle = await this.hass.callApi('GET','ado_smart_branding/export');
      const url = URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
      const a = document.createElement('a'); a.href=url; a.download='ado-smart-branding.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }
  preview() {
    const root = this.shadowRoot, s = this.draft?.settings;
    if (!s || !root.querySelector('.mock')) return;
    const put = (id,value) => { root.getElementById(id).textContent = value; };
    const stock = s.surface_branding === 'original';
    const brand = '/ado_smart_branding/brand/' + (this.dark ? 'dark_' : '');
    const img = root.getElementById('preview-logo');
    img.hidden = Boolean(s.brand_name.trim()) || stock;
    img.src = (this.dark && this.assetSrc('dark_logo')) || this.assetSrc('logo') || this.assetSrc('dark_logo') || brand + 'logo.png';
    img.style.height = s.logo_size + 'px';
    put('preview-brand', s.brand_name.trim() || (stock ? 'Home Assistant' : ''));
    put('preview-tab', s.tab_title || (stock ? 'Home Assistant' : 'ADO Smart System'));
    const icon = root.getElementById('preview-favicon');
    icon.src = this.assetSrc('favicon') || (stock ? '/static/icons/favicon.ico' : brand + 'icon.png');
    root.getElementById('panel-logo').src = brand + 'logo.png';
    for (const page of ['loading', 'login']) {
      const mode = s[page + '_logo_mode'];
      const logo = root.getElementById('preview-' + page + '-logo');
      logo.src = (mode === 'upload' && this.assetSrc(page + '_logo')) ||
        (mode === 'ado' ? '/ado_smart_branding/brand/' + (this.dark ? 'dark_' : '') + 'logo.png'
          : page === 'loading' ? '/static/images/home-assistant-logo-loading.svg' : '/static/icons/favicon-192x192.png');
    }
    if (!stock && s.loading_footer_mode === 'original') s.loading_footer_mode = 'hidden';
    root.getElementById('loading_footer_mode').value = s.loading_footer_mode;
    const footer = root.getElementById('preview-loading-footer');
    footer.hidden = s.loading_footer_mode === 'hidden';
    footer.textContent = (s.loading_footer_mode === 'custom' && s.loading_footer_text) || 'Open Home Foundation';
    put('preview-login-welcome', s.login_welcome || this.t.welcome);
    root.getElementById('brand_name').placeholder = this.t.brandPlaceholder;
    root.getElementById('tab_title').placeholder = stock ? this.t.stockTabPlaceholder : this.t.tabPlaceholder;
    root.querySelector('[data-delete="logo"]').disabled = this.busy || (!this.assetSrc('logo') && !this.assetSrc('dark_logo'));
    root.querySelector('#section-sidebar .asset').hidden = Boolean(s.brand_name.trim());
    root.getElementById('loading_footer_text').closest('.field').hidden = s.loading_footer_mode !== 'custom';
    root.getElementById('loading_footer_text').disabled = this.busy || s.loading_footer_mode !== 'custom';
    put('dirty',this.dirty() ? this.t.dirty : this.t.unchanged);
  }
  render() {
    const t = this.t, s = this.draft?.settings;
    this.lang = this.prefs.language === 'auto' ? resolveLanguage(this.hass?.language) : this.prefs.language;
    if (!this.hass?.user?.is_admin) { this.shadowRoot.innerHTML=`<style>${style}${layout}</style><main>${esc(t.admin)}</main>`; return; }
    if (!s) { this.shadowRoot.innerHTML=`<style>${style}${layout}</style><main role="status">${esc(this.status || t.loading)}</main>`; return; }
    const select = (key, values) => `<label>${esc(t[key])}<select id="${key}">${values.map(([v,label])=>`<option value="${v}" ${this.prefs[key]===v?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
    const field = key => `<div class="field"><label for="${key}">${esc(t[key])}</label><div class="row"><input id="${key}" data-field="${key}" ${key==='logo_size'?'type="number" min="16" max="40" step="1"':'type="text" maxlength="80"'} value="${esc(s[key])}"><button data-reset="${key}">${esc(t.fieldReset)}</button></div></div>`;
    const mode = (key, choices) => `<label class="field" for="${key}">${esc(t[key])}<select id="${key}" data-field="${key}">${choices.map(choice=>`<option value="${choice}" ${s[key]===choice?'selected':''}>${esc(t[choice === 'upload' ? 'uploaded' : choice])}</option>`).join('')}</select></label>`;
    const asset = kind => `<div class="asset"><label for="file-${kind}">${esc(t[kind])}</label><div class="asset-row">${this.assetSrc(kind)?`<img class="image-preview" src="${esc(this.assetSrc(kind))}" alt="">`:`<span class="asset-empty">${esc(t.noImage)}</span>`}<input id="file-${kind}" data-image="${kind}" type="file" accept="image/png,image/jpeg,image/webp" hidden><button data-upload="${kind}">${esc(t.upload)}</button><button data-delete="${kind}" ${!this.assetSrc(kind)?'disabled':''}>${esc(t.remove)}</button></div></div>`;
    const section = (id, icon, content, preview) => `<section id="section-${id}" class="card surface"><h2><ha-icon icon="${icon}"></ha-icon>${esc(t[id])}</h2><div class="surface-preview mock">${preview}</div>${content}</section>`;
    this.shadowRoot.innerHTML = `<style>${style}${layout}</style>
      <header><ha-menu-button></ha-menu-button><img id="panel-logo" alt="ADO"><div class="heading"><strong>ADO Smart Branding</strong><h1>${esc(t.title)}</h1></div>
      <div class="preferences">${select('theme',[['system',t.system],['dark',t.dark],['light',t.light]])}${select('language',[['auto',t.auto],['zh-Hans','简体中文'],['zh-HK','繁體中文（香港）'],['en','English']])}</div></header>
      <main><div class="surfaces">
      ${section('sidebar','mdi:page-layout-sidebar-left',field('brand_name')+asset('logo'),'<div class="brand"><img id="preview-logo" alt="ADO"><span id="preview-brand"></span></div>')}
      ${section('browser','mdi:tab',field('tab_title')+asset('favicon'),'<div class="tab"><img id="preview-favicon" alt=""><span id="preview-tab"></span></div>')}
      ${section('loadingPage','mdi:progress-clock',mode('loading_logo_mode',['ado','original','upload'])+asset('loading_logo')+mode('loading_footer_mode',s.surface_branding === 'original' ? ['original','hidden','custom'] : ['hidden','custom'])+field('loading_footer_text'),'<div class="scene loading-scene"><img id="preview-loading-logo" alt=""><small id="preview-loading-footer"></small></div>')}
      ${section('loginPage','mdi:login',mode('login_logo_mode',['ado','original','upload'])+asset('login_logo')+field('login_welcome'),'<div class="scene"><img id="preview-login-logo" alt=""><strong id="preview-login-welcome"></strong></div>')}
      </div><footer>
      <details><summary>${esc(t.more)}</summary><div class="actions"><button id="reset" class="danger">${esc(t.reset)}</button><button id="defaults">${esc(t.defaults)}</button><button id="import">${esc(t.import)}</button><button id="export">${esc(t.export)}</button></div></details>
      <div class="savebar"><span id="dirty" class="muted"></span><button id="cancel">${esc(t.cancel)}</button><button id="save" class="primary">${esc(t.save)}</button></div>
      <input id="package" type="file" accept="application/json,.json" hidden><div role="status" class="status">${esc(this.status)}</div></footer></main>`;
    const root = this.shadowRoot;
    root.querySelector('ha-menu-button').hass = this.hass;
    root.querySelector('ha-menu-button').narrow = this.narrow;
    for (const input of root.querySelectorAll('[data-field]')) input.oninput = () => { if (input.dataset.field === 'brand_name' || input.dataset.field === 'tab_title') this.draft.settings.surface_branding = 'ado'; this.draft.settings[input.dataset.field] = input.type === 'number' ? Number(input.value) : input.value; this.preview(); };
    for (const button of root.querySelectorAll('[data-reset]')) button.onclick = () => { if (button.dataset.reset === 'brand_name') this.draft.settings.surface_branding = 'ado'; this.draft.settings[button.dataset.reset] = original[button.dataset.reset]; this.render(); };
    for (const button of root.querySelectorAll('[data-upload]')) button.onclick = () => root.getElementById(`file-${button.dataset.upload}`).click();
    for (const input of root.querySelectorAll('[data-image]')) input.onchange = () => this.image(input.dataset.image,input.files[0]);
    for (const button of root.querySelectorAll('[data-delete]')) button.onclick = () => { const kind = button.dataset.delete; delete this.draft.assets[kind];
      if (kind === 'logo') delete this.draft.assets.dark_logo;
      if (this.draft.settings[kind + '_mode'] === 'upload') this.draft.settings[kind + '_mode'] = 'original';
      this.render(); };
    for (const key of ['language','theme']) root.getElementById(key).onchange = event => {
      this.prefs[key] = event.target.value;
      try { localStorage.setItem(this.prefKey,JSON.stringify(this.prefs)); } catch { /* optional storage */ }
      this.render(); this.appearance();
    };
    root.getElementById('save').onclick = () => this.save();
    root.getElementById('cancel').onclick = () => this.operate(()=>this.load());
    root.getElementById('reset').onclick = () => { if (confirm(t.resetConfirm)) { this.draft = {format:'ado-smart-branding',version:1,settings:{...original},assets:{}}; this.status=''; this.save(); } };
    root.getElementById('defaults').onclick = () => {
      this.draft.settings = {...defaults};
      this.draft.assets = {};
      this.status = '';
      this.render();
      this.shadowRoot.querySelector('details').open = true;
    };
    root.getElementById('import').onclick = () => root.getElementById('package').click();
    root.getElementById('package').onchange = event => this.importFile(event.target.files[0]);
    root.getElementById('export').onclick = () => this.exportFile();
    if (this.busy) for (const control of root.querySelectorAll('button,input,select')) control.disabled = true;
    this.appearance(); this.preview();
  }
}
