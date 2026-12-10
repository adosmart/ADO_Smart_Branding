/** The only HA DOM compatibility boundary. No prototype, router, hass state,
 * panel registry or dashboard configuration is changed. Missing selectors are
 * ignored; HA continues to run. Validated against frontend 20261125.5.
 */
export class BrandingAdapter {
  constructor(doc = document) {
    this.doc = doc;
    this.sidebars = new Map();
    this.attributes = new Map();
    this.inserted = new Set();
    this.state = { active: false };
    this.lastTitle = null;
    this.originalTitle = doc.title;
    this.titleObserver = new MutationObserver(() => this.title());
    this.titleObserver.observe(doc.head, { childList: true, subtree: true, characterData: true });
  }
  set(state) { this.state = state; this.receivedState = true; this.apply(); }
  attribute(node, key, value) {
    let saved = this.attributes.get(node);
    if (!saved) { saved = new Map(); this.attributes.set(node, saved); }
    const prev = saved.get(key);
    if (!prev || node.getAttribute(key) !== prev.applied) saved.set(key, {original:node.getAttribute(key), applied:value});
    else prev.applied = value;
    if (node.getAttribute(key) !== value) node.setAttribute(key,value);
  }
  restore(keepIcons = false) {
    const preserve = node => keepIcons && node.isConnected && node.matches?.('link[rel~="icon"]');
    for (const [node, attrs] of this.attributes) {
      if (preserve(node)) continue;
      for (const [key,val] of attrs) {
      if (node.getAttribute(key) === val.applied) {
        if (val.original === null) node.removeAttribute(key); else node.setAttribute(key,val.original);
      }
      }
      this.attributes.delete(node);
    }
    for (const node of this.inserted) {
      if (preserve(node)) continue;
      node.remove();
      this.inserted.delete(node);
    }
  }
  title() {
    const settings = this.state.settings;
    const desired = this.state.active &&
      (settings?.tab_title || (settings?.surface_branding !== 'original' && 'ADO Smart System'));
    if (this.doc.title !== this.lastTitle) this.originalTitle = this.doc.title;
    if (desired) {
      this.lastTitle = desired;
      if (this.doc.title !== desired) this.doc.title = desired;
    } else if (this.lastTitle) {
      if (this.doc.title === this.lastTitle) this.doc.title = this.originalTitle;
      this.lastTitle = null;
    }
  }
  roots() {
    const result = [this.doc];
    // Walk only known HA shell components; never traverse cards/entities.
    const shell = 'home-assistant,home-assistant-main,ha-drawer,partial-panel-resolver,ha-sidebar,ha-panel-home,ha-panel-lovelace,hui-root';
    for (let i = 0; i < result.length && i < 30; i++) {
      for (const el of result[i].querySelectorAll(shell)) {
        if (el.shadowRoot && !result.includes(el.shadowRoot)) result.push(el.shadowRoot);
      }
    }
    return result;
  }
  restoreSidebar(title, entry) {
    if (entry.name.textContent === '') entry.name.textContent = entry.originalName;
    entry.label.remove();
    entry.image?.remove();
    entry.style.remove();
    this.sidebars.delete(title);
  }
  updateSidebars(source, brandName, size, fallback) {
    const titles = new Map();
    if (source || brandName) {
      for (const root of this.roots()) {
        if (root.host?.localName !== 'ha-sidebar') continue;
        const title = root.querySelector('.title');
        if (title) titles.set(title, root);
      }
    }
    for (const [title, entry] of this.sidebars) {
      if (!titles.has(title) || entry.name.parentNode !== title) this.restoreSidebar(title, entry);
    }
    for (const [title, root] of titles) {
      let entry = this.sidebars.get(title);
      if (!entry) {
        // Preserve Lit's text node and comments so HA can render and restore it.
        const name = [...title.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
        if (!name) continue;
        const label = this.doc.createElement('span');
        label.style.cssText = 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:0.85em';
        const style = this.doc.createElement('style');
        style.textContent = '.menu .title{display:flex;align-items:center;gap:8px;overflow:hidden;box-sizing:border-box;padding-inline-end:12px}.menu>ha-icon-button{flex-shrink:0}';
        entry = {name, label, style, originalName: name.textContent};
        this.sidebars.set(title, entry);
      }
      if (entry.name.textContent !== '') {
        entry.originalName = entry.name.textContent;
        entry.name.textContent = '';
      }
      if (entry.style.parentNode !== root) root.append(entry.style);
      if (entry.label.parentNode !== title) title.append(entry.label);
      if (entry.label.textContent !== brandName) entry.label.textContent = brandName;
      entry.label.title = brandName;
      if (!source) {
        entry.image?.remove();
        entry.image = undefined;
        continue;
      }
      if (!entry.image) {
        entry.image = this.doc.createElement('img');
        entry.image.alt = 'ADO';
        entry.image.dataset.adoLogo = '';
      }
      const image = entry.image;
      if (entry.source !== source || entry.fallback !== fallback || !image.hasAttribute('src')) {
        entry.source = source;
        entry.fallback = fallback;
        image.onerror = () => {
          if (fallback && image.getAttribute('src') !== fallback) image.src = fallback;
        };
        if (image.getAttribute('src') !== source) image.src = source;
      }
      const imageStyle = `max-width:96px;height:${size || 28}px;object-fit:contain;flex:none`;
      if (image.getAttribute('style') !== imageStyle) image.setAttribute('style', imageStyle);
      if (image.parentNode !== title) title.prepend(image);
    }
  }
  add(node) { this.inserted.add(node); return node; }
  apply() {
    try {
      // Restore before applying a new snapshot so independent resets work.
      const ha = this.doc.querySelector('home-assistant');
      const dark = ha?.hass?.themes?.darkMode ?? matchMedia('(prefers-color-scheme: dark)').matches;
      const {active, settings: s, assets: a} = this.state;
      const stock = s?.surface_branding === 'original';
      const brand = '/ado_smart_branding/brand/' + (dark ? 'dark_' : '');
      const favicon = active && (a?.favicon || (!stock && brand + 'icon.png'));
      // Repeated shell checks should not reset the tab icon and reapply it.
      this.restore(Boolean(favicon && favicon === this.appliedFavicon));
      this.appliedFavicon = favicon;
      this.title();
      if (this.receivedState && (!this.state.active || this.state.settings?.surface_branding === 'original')) {
        for (const link of this.doc.head.querySelectorAll('link[data-ado-initial-icon]')) {
          link.href = '/static/icons/favicon.ico';
          link.type = 'image/x-icon';
        }
      }
      if (!active) {
        this.updateSidebars('', '', null, '');
        return;
      }
      if (favicon) {
        for (const link of this.doc.head.querySelectorAll('link[rel~="icon"]')) {
          this.attribute(link, 'href', favicon);
          this.attribute(link, 'type', 'image/png');
          // Omit vector-only sizes metadata for raster favicons.
          if (link.hasAttribute('sizes')) this.attribute(link, 'sizes', '');
        }
        if (!this.doc.head.querySelector('link[rel~="icon"]')) {
          const link = this.add(this.doc.createElement('link'));
          link.rel = 'icon'; link.href = favicon; link.type = 'image/png';
          this.doc.head.append(link);
        }
      }
      const fallback = !stock && brand + 'logo.png';
      const src = !s.brand_name && ((dark && a.dark_logo) || a.logo || a.dark_logo || fallback);
      this.updateSidebars(src, s.brand_name || '', s.logo_size, fallback);
    } catch (err) {
      this.restore();
      this.updateSidebars('', '', null, '');
      console.warn('ADO Smart Branding: display adapter skipped', err);
    }
  }
  dispose() { this.set({active:false}); this.titleObserver.disconnect(); }
}
