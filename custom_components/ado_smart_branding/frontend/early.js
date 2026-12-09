/* Scoped to the stock loading and sign-in HTML. Does not handle form fields. */
(() => {
  const config = JSON.parse(document.currentScript.dataset.ado);
  const loading = config.page === 'loading';
  if (loading) {
    const footer = document.querySelector('#ha-launch-screen .ohf-logo');
    if (footer && config.mode === 'hidden') footer.style.visibility = 'hidden';
    if (footer && config.mode === 'custom' && config.text) footer.textContent = config.text;
    return;
  }
  const authorize = document.querySelector('ha-authorize');
  if (!authorize || !config.text) return;
  // Only the initial username/password heading. MFA and recovery are owned by HA.
  const observer = new MutationObserver(update);
  function update() {
    const flow = authorize.querySelector('ha-auth-flow');
    const step = flow?.step;
    if (step?.type !== 'form' || step.step_id !== 'init' || step.handler?.[0] !== 'homeassistant') return;
    const heading = flow.querySelector('h1');
    const text = heading && [...heading.childNodes].find(node => node.nodeType === 3 && node.textContent.trim());
    if (text && text.textContent !== config.text) text.textContent = config.text;
  }
  observer.observe(authorize, { childList: true, subtree: true, characterData: true });
  update();
})();
