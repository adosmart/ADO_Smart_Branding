import { BrandingAdapter } from './compat.js';
import { BrandingPanel } from './panel.js';
if (!customElements.get('ado-branding-panel')) customElements.define('ado-branding-panel', BrandingPanel);

// Module is loaded for authenticated HA sessions using extra_module_url.
// Keep the stream alive across unload/reload so existing tabs can restore/reapply.
if (!window.__adoBranding) {
  const adapter = new BrandingAdapter();
  window.__adoBranding = {adapter};
  let connection, pending = false, unsubscribe;
  async function connect() {
    const hass = document.querySelector('home-assistant')?.hass;
    if (!hass?.connection || pending) return;
    if (connection === hass.connection) return;
    pending = true;
    try {
      if (unsubscribe) unsubscribe();
      unsubscribe = await hass.connection.subscribeMessage(state => adapter.set(state), {type:'ado_smart_branding/subscribe'});
      connection = hass.connection;
    } catch { /* Not loaded yet or reconnecting: retry without affecting HA. */ }
    finally { pending = false; }
  }
  function refresh() { connect(); adapter.apply(); }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  // Bounded shell scan also handles sidebar recreation, routes and theme changes.
  setInterval(refresh, 1500);
}
