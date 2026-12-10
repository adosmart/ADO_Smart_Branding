import { test, expect } from '@playwright/test';
const original = {brand_name:'',tab_title:'',overview_name:'',overview_icon:'',logo_size:28};
const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAarVyFEAAAAASUVORK5CYII=';
const bundle = {format:'ado-smart-branding',version:1,settings:{...original,brand_name:'ADO Smart System',tab_title:'ADO Smart System'},assets:{}};
async function setup(page) {
  await page.goto('http://127.0.0.1:9321/');
  await page.evaluate(async ({bundle}) => {
    const hass = {user:{id:'admin',is_admin:true}, language:'en',themes:{darkMode:false},panels:{home:{component_name:'home'}},
      callApi: async (method,path,data) => {
        if (method==='POST') { window.savedBundle=structuredClone(data.bundle); return {revision:'two'}; }
        return path.endsWith('export') ? structuredClone(window.savedBundle || bundle) : {revision:'one'};
      }};
    const ha=document.createElement('home-assistant');ha.hass=hass;document.body.replaceChildren(ha);
    const root=ha.attachShadow({mode:'open'}), main=document.createElement('home-assistant-main');root.append(main);
    const mr=main.attachShadow({mode:'open'}), sb=document.createElement('ha-sidebar');mr.append(sb);
    sb.attachShadow({mode:'open'}).innerHTML='<div class="menu"><button id="menu">Menu</button><div class="title"><!--lit-->Home Assistant</div></div><ha-list-item-button id="sidebar-panel-home"><ha-svg-icon slot="start"></ha-svg-icon><span slot="headline" class="item-text"><!--lit-->Overview</span></ha-list-item-button>';
    window.testHass=hass;
    const {BrandingAdapter}=await import('/frontend/compat.js');window.adapter=new BrandingAdapter();
    const {BrandingPanel}=await import('/frontend/panel.js');customElements.define('ado-test-panel',BrandingPanel);
    const panel=document.createElement('ado-test-panel');panel.hass=hass;document.body.append(panel);
  },{bundle});
  await expect(page.locator('ado-test-panel #brand_name')).toHaveValue('ADO Smart System');
}
test('sidebar, logo, favicon, title and original restore without changing panels',async ({page}) => {
  await setup(page);
  await page.evaluate(({pixel})=>{
    document.title='Overview – Home Assistant';
    const link=document.createElement('link');link.rel='icon';link.href='/original.ico';link.type='image/x-icon';document.head.append(link);
    window.panelsSnapshot=JSON.stringify(window.testHass.panels);
    window.adapter.set({active:true,settings:{brand_name:'ADO <Safe>',tab_title:'Custom tab',overview_name:'Client Home',overview_icon:'mdi:office-building',logo_size:32},assets:{logo:`data:image/png;base64,${pixel}`,favicon:`data:image/png;base64,${pixel}`}});
  },{pixel});
  await expect(page).toHaveTitle('Custom tab');
  await expect(page.locator('ha-sidebar .title')).toHaveText('ADO <Safe>');
  await expect(page.locator('ha-sidebar img')).toHaveCount(0);
  await expect(page.locator('#sidebar-panel-home .item-text')).toHaveText('Overview');
  await expect(page.locator('#sidebar-panel-home ha-icon')).toHaveCount(0);
  await expect(page.locator('[data-jump], #section-overview')).toHaveCount(0);
  await expect(page.locator('ha-sidebar #menu')).toBeVisible();
  await page.evaluate(()=>{document.title='Settings – Home Assistant';});
  await expect(page).toHaveTitle('Custom tab');
  await page.evaluate(()=>window.adapter.set({active:false}));
  await expect(page).toHaveTitle('Settings – Home Assistant');
  await expect(page.locator('ha-sidebar .title')).toHaveText('Home Assistant');
  await expect(page.locator('ha-sidebar img')).toHaveCount(0);
  expect(await page.evaluate(()=>document.querySelector('link[rel=icon]').getAttribute('href'))).toBe('/original.ico');
  expect(await page.evaluate(()=>JSON.stringify(testHass.panels)===panelsSnapshot)).toBe(true);
});
test('panel live preview, independent reset, cancel and save',async ({page})=>{
  await setup(page);
  await page.locator('#brand_name').fill('<img src=x onerror=alert(1)>');
  await expect(page.locator('#preview-brand')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#preview-brand img')).toHaveCount(0);
  await page.locator('[data-reset=brand_name]').click();
  await expect(page.locator('#brand_name')).toHaveValue('');
  await page.locator('#cancel').click();
  await expect(page.locator('#brand_name')).toHaveValue('ADO Smart System');
  await page.locator('#brand_name').fill('Customer Home');
  await page.locator('#save').click();
  await expect(page.locator('[role=status]')).toContainText('Saved.');
  expect(await page.evaluate(()=>window.savedBundle.settings.brand_name)).toBe('Customer Home');
});
test('language, theme, mobile layout and account scoped preferences',async ({page})=>{
  await setup(page);
  await page.locator('#language').selectOption('zh-HK');
  await expect(page.locator('h1')).toHaveText('品牌管理');
  await expect(page.locator('#save')).toHaveText('儲存設定');
  await expect(page.locator('#theme option')).toHaveCount(3);
  await page.locator('#theme').selectOption('dark');
  await expect(page.locator('ado-test-panel')).toHaveCSS('background-color','rgb(17, 17, 17)');
  await expect(page.locator('ado-test-panel')).toHaveCSS('color-scheme','dark');
  await page.setViewportSize({width:390,height:844});
  expect(await page.locator('ado-test-panel').evaluate(el=>el.shadowRoot.querySelector('main').scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(()=>{const p=document.querySelector('ado-test-panel');p.hass={...testHass,language:'zh-Hans',user:{id:'other',is_admin:true}};});
  // A different account must not inherit another admin's preference.
  await expect(page.locator('#language')).toHaveValue('auto');
});
test('missing shell selectors fail harmlessly; dark logo and resets',async ({page})=>{
  await setup(page);
  await page.evaluate(({pixel,original})=>{
    testHass.themes.darkMode=true;
    adapter.set({active:true,settings:original,assets:{}});
  },{pixel,original});
  await expect(page.locator('ha-sidebar img')).toHaveAttribute('src','/ado_smart_branding/brand/dark_logo.png');
  await expect(page.locator('head link[rel=icon]')).toHaveAttribute('href','/ado_smart_branding/brand/dark_icon.png');
  await page.evaluate(()=>{document.querySelector('home-assistant').remove();adapter.apply();adapter.dispose();});
  await expect(page.locator('ado-test-panel')).toBeVisible();
});


test('restore ADO defaults previews a hidden loading footer before saving', async ({ page }) => {
  await setup(page);
  await page.locator('#brand_name').fill('Customer Home');
  await page.locator('#loading_footer_mode').selectOption('custom');
  await page.locator('#loading_footer_text').fill('Customer footer');
  await page.locator('details summary').click();
  await page.getByRole('button', {name:'Restore ADO Default Branding'}).click();
  await expect(page.locator('#brand_name')).toHaveValue('');
  await expect(page.locator('#tab_title')).toHaveValue('')
  await expect(page.locator('#preview-tab')).toHaveText('ADO Smart System');
  await expect(page.locator('#loading_footer_mode')).toHaveValue('hidden');
  await expect(page.locator('#preview-loading-footer')).toBeHidden();
  expect(await page.evaluate(()=>window.savedBundle)).toBeUndefined();
  await page.locator('#save').click();
  await expect(page.locator('[role=status]')).toContainText('Saved.');
  expect(await page.evaluate(()=>window.savedBundle.settings.loading_footer_mode)).toBe('hidden');
});

test('sidebar keeps its logo node during reconciliation and theme changes', async ({page}) => {
  await setup(page);
  const result = await page.evaluate((settings) => {
    adapter.set({active:true, settings, assets:{}});
    const root = document.querySelector('home-assistant').shadowRoot
      .querySelector('home-assistant-main').shadowRoot.querySelector('ha-sidebar').shadowRoot;
    const title = root.querySelector('.title');
    const logo = title.querySelector('img');
    adapter.apply();
    adapter.apply();
    const retained = logo === title.querySelector('img');
    testHass.themes.darkMode = true;
    adapter.apply();
    const updated = logo === title.querySelector('img') &&
      logo.getAttribute('src').endsWith('/dark_logo.png');
    adapter.set({active:false});
    return {retained, updated, restored:title.textContent};
  }, original);
  expect(result).toEqual({retained:true, updated:true, restored:'Home Assistant'});
});
