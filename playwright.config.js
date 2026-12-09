import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'tests/browser', timeout:30000, workers:2,
  use:{headless:true, viewport:{width:1280,height:900}},
  projects:[{name:'chromium',use:{browserName:'chromium',launchOptions:{executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']}}}, ...(process.env.CROSS_BROWSER === '1' ? [{name:'firefox',use:{browserName:'firefox'}},{name:'webkit',use:{browserName:'webkit'}}] : [])],
  webServer:{command:'python3 -m http.server 9321 --bind 127.0.0.1',url:'http://127.0.0.1:9321',reuseExistingServer:false},
});
