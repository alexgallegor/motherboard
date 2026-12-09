const {defineConfig}=require('@playwright/test');
module.exports=defineConfig({
  testDir:'.',testMatch:'**/*.spec.cjs',timeout:60000,
  expect:{timeout:12000},retries:process.env.CI?1:0,workers:process.env.CI?2:undefined,
  use:{baseURL:'http://127.0.0.1:4173',viewport:{width:1680,height:980},headless:true,
    launchOptions:{args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']},
    trace:'retain-on-failure',screenshot:'only-on-failure'},
  webServer:{command:'cd .. && python3 -m http.server 4173 --bind 127.0.0.1',
    url:'http://127.0.0.1:4173/index.html',reuseExistingServer:!process.env.CI,timeout:30000},
  reporter:process.env.CI?[['github'],['html',{open:'never'}]]:[['list']]
});