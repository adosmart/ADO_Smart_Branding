export const style = `
:host{display:block;height:100%;overflow:auto;color:var(--primary-text-color,#212121);background:var(--primary-background-color,#fafafa);font:14px/1.5 var(--paper-font-body1_-_font-family,Roboto,Arial,sans-serif)}
*{box-sizing:border-box}header{display:flex;align-items:center;gap:12px;padding:12px 24px;border-bottom:1px solid var(--divider-color,#ddd);background:var(--card-background-color,#fff)}header h1{font-size:20px;margin:0;font-weight:500}main{max-width:1120px;margin:auto;padding:24px}p{color:var(--secondary-text-color,#666);margin:8px 0 16px}.preferences{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:20px}.preferences label{min-width:180px;flex:1}.columns{display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,330px);gap:20px}.card{background:var(--card-background-color,#fff);border:1px solid var(--divider-color,#ddd);border-radius:var(--ha-card-border-radius,12px);padding:22px;margin-bottom:20px}h2{font-size:17px;font-weight:500;margin:0 0 18px}label{display:block;font-weight:500}input,select{font:inherit;color:inherit;background:var(--input-fill-color,var(--card-background-color,#fff));border:1px solid var(--divider-color,#aaa);border-radius:6px;padding:10px;width:100%;min-height:44px;margin-top:6px}input:focus,select:focus{outline:2px solid var(--primary-color,#03a9f4);outline-offset:1px}.field{margin:0 0 14px}.row{display:flex;gap:8px;align-items:center}.row input{flex:1;min-width:0}button{font:inherit;font-weight:500;cursor:pointer;min-height:44px;border:1px solid var(--divider-color,#ccc);border-radius:20px;background:transparent;color:var(--primary-color,#0288d1);padding:8px 16px}button:hover{background:var(--secondary-background-color,#eee)}button:focus-visible{outline:2px solid var(--primary-color,#03a9f4);outline-offset:2px}button:disabled{opacity:.5;cursor:default}button.primary{background:var(--primary-color,#03a9f4);color:var(--text-primary-color,#fff);border-color:transparent}.actions{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}.image-preview{height:76px;max-width:100%;object-fit:contain;background:repeating-conic-gradient(#ddd 0% 25%,#eee 0% 50%) 50% / 16px 16px;border-radius:6px;margin:10px 0}.asset{border-top:1px solid var(--divider-color,#ddd);padding:16px 0}.asset:first-of-type{border:0}input[type=file]{padding:6px;font-size:13px}.mock{border:1px solid var(--divider-color,#ccc);border-radius:8px;overflow:hidden}.tab{padding:9px 12px;background:var(--secondary-background-color,#eee);display:flex;align-items:center;gap:8px}.tab img{width:16px;height:16px}.brand{padding:16px;display:flex;align-items:center;gap:8px;height:60px;font-weight:500;overflow:hidden}.brand img{object-fit:contain;flex-shrink:0}.overview{padding:14px;background:var(--secondary-background-color,#eee);display:flex;align-items:center;gap:12px}.status{padding:12px 0;min-height:44px;white-space:pre-wrap}.muted{color:var(--secondary-text-color,#666);font-size:12px}.sticky{position:sticky;top:20px}ha-menu-button{display:block} .danger{color:var(--error-color,#db4437)}
@media(max-width:760px){.columns{grid-template-columns:1fr}.sticky{position:static}main{padding:16px}.card{padding:16px}header{padding:12px 16px}.row button{font-size:12px;padding:6px 10px}}
header{position:sticky;top:0;z-index:2}.surface{scroll-margin-top:72px}.sticky{top:72px}.surface h2{display:flex;align-items:center;gap:10px}.surface h2 ha-icon{color:var(--primary-color,#03a9f4);--mdc-icon-size:20px}
.surface-preview{margin:0 0 18px}.asset-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px}.asset-row .image-preview{margin:0;height:48px;width:72px}.asset-empty{color:var(--secondary-text-color,#666);font-size:12px;margin-inline-end:4px}
.scene{display:grid;justify-items:center;align-content:center;gap:12px;min-height:112px;padding:16px;text-align:center;overflow-wrap:anywhere}.scene img{width:112px;height:48px;object-fit:contain}.loading-scene small{color:var(--secondary-text-color,#666)}[hidden]{display:none!important}
nav{display:flex;flex-wrap:wrap;gap:6px}nav button{padding:6px 10px;min-height:36px}.brand span,.tab span,.overview span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(max-width:760px){aside{grid-row:1}.preferences{margin-bottom:14px}}
`;

export const layout = `
:host{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
header{padding:14px 24px;gap:14px;flex-wrap:wrap}
header img{width:76px;max-height:28px;object-fit:contain}
.heading strong{font-size:16px;letter-spacing:-.025em}
.heading h1{font-size:12px;color:var(--secondary-text-color);margin:2px 0 0}
.preferences{margin:0 0 0 auto;gap:12px;flex-wrap:nowrap}
.preferences label{min-width:0;font-size:12px}
.preferences select{min-height:32px;padding:4px 8px}
main{max-width:970px}
.surfaces{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.surface{margin:0;border-radius:20px;padding:23px;min-width:0}
.surface h2{font-size:18px;letter-spacing:-.02em}
.mock{border:none;border-radius:14px;background:var(--secondary-background-color,#eee)}
.brand{height:64px}.brand img{width:auto;max-width:110px}
.tab{height:64px}.asset{padding:10px 0}
footer{padding-top:16px}.savebar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.savebar span{margin-inline-end:auto}
details{margin-bottom:12px}summary{cursor:pointer;color:var(--secondary-text-color)}
.status:empty{display:none}
@media(max-width:760px){.surfaces{grid-template-columns:1fr}.surface{padding:16px}.preferences{margin-inline-start:0}}
`;
