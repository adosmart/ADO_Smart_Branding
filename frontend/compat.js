/** The only HA DOM compatibility boundary. No prototype, router, hass state,
 * panel registry or dashboard configuration is changed. Missing selectors are
 * ignored; HA continues to run. Validated against frontend 20261125.5.
 */
export class BrandingAdapter {
  constructor(doc = document) {
    this.doc = doc;
    this.edits = new Map();
    this.attributes = new Map();
    this.inserted = new Set();
    this.state = { active: false };
    this.lastTitle = null;
    this.originalTitle = doc.title;
    this.titleObserver = new MutationObserver(() => this.title());
    this.titleObserver.observe(doc.head, { childList: true, subtree: true, characterData: true });
  }
  set(state) { this.state = state; this.apply(); }
  // Preserve Lit's marker comments: only modify text nodes, never innerHTML.
  text(element, value) {
    if (!element || !value) return;
    let node = [...element.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    this.property(node, 'textContent', value);
  }
  property(node, key, value) {
    let saved = this.edits.get(node);
    if (!saved) { saved = new Map(); this.edits.set(node, saved); }
    const prev = saved.get(key);
    // HA may rerender or change language: preserve its latest original value.
    if (!prev || node[key] !== prev.applied) saved.set(key, { original: node[key], applied: value });
    else prev.applied = value;
    if (node[key] !== value) node[key] = value;
  }
  attribute(node, key, value) {
    let saved = this.attributes.get(node);
    if (!saved) { saved = new Map(); this.attributes.set(node, saved); }
    const prev = saved.get(key);
    if (!prev || node.getAttribute(key) !== prev.applied) saved.set(key, {original:node.getAttribute(key), applied:value});
    else prev.applied = value;
    if (node.getAttribute(key) !== value) node.setAttribute(key,value);
  }
  restore() {
    for (const [node, attrs] of this.attributes) for (const [key,val] of attrs) {
      if (node.getAttribute(key) === val.applied) {
        if (val.original === null) node.removeAttribute(key); else node.setAttribute(key,val.original);
      }
    }
    this.attributes.clear();
    for (const [node, props] of this.edits) {
      for (const [key, val] of props) if (node[key] === val.applied) node[key] = val.original;
    }
    this.edits.clear();
    for (const node of this.inserted) node.remove();
    this.inserted.clear();
  }
  title() {
    const desired = this.state.active && this.state.settings?.tab_title;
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
  connectAppIcons(dark) {
    // Supervisor app PNGs have no theme variant. Adapt only Connect icons,
    // only on HA configuration pages, without touching cards or other apps.
    const path = this.doc.location?.pathname || '';
    if (!/^\/(?:config\/apps?(?:\/|$)|hassio(?:\/|$))/.test(path)) return;
    const roots = [this.doc];
    let visited = 0;
    const image = '/ado_smart_branding/brand/' + (dark ? 'dark_' : '') + 'icon.png';
    for (let i = 0; i < roots.length && i < 80; i++) {
      for (const el of roots[i].querySelectorAll('*')) {
        if (++visited > 12000) return;
        if (el.shadowRoot && !roots.includes(el.shadowRoot)) roots.push(el.shadowRoot);
        if (el.localName !== 'img') continue;
        let source;
        try { source = new URL(el.getAttribute('src') || '', this.doc.baseURI).pathname; }
        catch { continue; }
        if (/\/(?:addons|apps)\/[^/]*_ado_smart_connect\/(?:icon|logo)$/.test(source)) {
          this.attribute(el, 'src', image);
        }
      }
    }
  }
  add(node) { this.inserted.add(node); return node; }
  apply() {
    try {
      // Restore before applying a new snapshot so independent resets work.
      this.restore();
      this.title();
      if (!this.state.active) return;
      const { settings: s, assets: a } = this.state;
      const ha = this.doc.querySelector('home-assistant');
      const hass = ha?.hass;
      const dark = hass?.themes?.darkMode ?? matchMedia('(prefers-color-scheme: dark)').matches;
      this.connectAppIcons(dark);
      const stock = s.surface_branding === 'original';
      const brand = '/ado_smart_branding/brand/' + (dark ? 'dark_' : '');
      const favicon = a.favicon || (!stock && brand + 'icon.png');
      if (favicon) {
        for (const link of this.doc.head.querySelectorAll('link[rel~="icon"]')) {
          this.attribute(link, 'href', favicon);
          this.attribute(link, 'type', 'image/png');
          // HA favicon sizes (ICO / SVG) do not describe this PNG.
          this.attribute(link, 'sizes', 'any');
        }
        if (!this.doc.head.querySelector('link[rel~="icon"]')) {
          const link = this.add(this.doc.createElement('link'));
          link.rel = 'icon'; link.href = favicon; link.type = 'image/png';
          this.doc.head.append(link);
        }
      }
      for (const root of this.roots()) {
        const sidebar = root.host?.localName === 'ha-sidebar';
        if (sidebar) {
          const title = root.querySelector('.title');
          const src = !s.brand_name && ((dark && a.dark_logo) || a.logo || a.dark_logo || (!stock && brand + 'logo.png'));
          const name = title && [...title.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
          if (name && (src || s.brand_name)) {
            const label = this.add(this.doc.createElement('span'));
            label.textContent = s.brand_name || '';
            label.title = label.textContent;
            label.style.cssText = 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:0.85em';
            this.property(name, 'textContent', '');
            title.append(label);
            const style = this.add(this.doc.createElement('style'));
            style.textContent = '.menu .title{display:flex;align-items:center;gap:8px;overflow:hidden;box-sizing:border-box;padding-inline-end:12px}.menu>ha-icon-button{flex-shrink:0}';
            root.append(style);
            if (src) {
              const img = this.add(this.doc.createElement('img'));
              img.src = src; img.alt = 'ADO'; img.dataset.adoLogo = '';
              img.style.cssText = `max-width:96px;height:${s.logo_size || 28}px;object-fit:contain;flex:none`;
              title.prepend(img);
            }
          }
        }
      }
      // Discard detached nodes to avoid retaining old navigation views.
      for (const node of this.edits.keys()) {
        if (node instanceof Node && !node.isConnected) this.edits.delete(node);
      }
    } catch (err) {
      this.restore();
      console.warn('ADO Smart Branding: display adapter skipped', err);
    }
  }
  dispose() { this.state = { active: false }; this.restore(); this.title(); this.titleObserver.disconnect(); }
}
