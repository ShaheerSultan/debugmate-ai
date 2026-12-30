import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:5173');
  await page.evaluate(()=>document.fonts.ready);
  assert.ok(await page.getByText('No recent traces yet').isVisible());
  assert.equal(await page.getByRole('textbox',{name:'Trace editor'}).inputValue(),'');
  assert.equal(await page.getByRole('textbox',{name:'Execution context'}).inputValue(),'');
  assert.ok(await page.getByRole('heading',{name:/Ready to analyze/}).isVisible());
  for(const pattern of [/TypeError/,/CORS/,/Hydration/]){
    await page.getByRole('button',{name:'Sample Error'}).click();
    assert.match(await page.getByRole('textbox',{name:'Trace editor'}).inputValue(),pattern);
  }
  await page.route('**/api/analyze',route=>route.fulfill({status:503,json:{error:'Add your GROQ_API_KEY to .env.local and restart the server to analyze errors.'}}));
  await page.getByRole('button',{name:'Analyze Error'}).click();
  assert.match(await page.getByRole('alert').textContent(),/GROQ_API_KEY/);
  await page.unroute('**/api/analyze');
  // Test-only provider response exercises rendering and persistence without a paid API call.
  const result={headline:'Test diagnosis',rootCause:'Test cause',failingExpr:'value',diffSummary:'Test summary',filename:'example.js',fileRef:'example.js:1',tip:'Test tip',copyCode:'value',severity:'Low Severity',steps:['Test step'],diffLines:[{num:'1',kind:'add',text:'value'}]};
  await page.route('**/api/analyze',route=>route.fulfill({json:{result,model:'test'}}));
  await page.getByRole('button',{name:'Analyze Error'}).click();
  await page.getByRole('heading',{name:'Test diagnosis'}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('debugmate.recentSessions')).length),1);
  await page.reload();
  await page.getByRole('button',{name:/Test diagnosis/}).click();
  assert.ok(await page.getByRole('heading',{name:'Test diagnosis'}).isVisible());
  await page.getByRole('button',{name:'Root Cause'}).click();
  assert.ok(await page.getByText('Test cause').isVisible());
  await page.getByRole('button',{name:'New Trace'}).click();
  assert.equal(await page.getByRole('textbox',{name:'Trace editor'}).inputValue(),'');
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(errors,[]);
  console.log('Empty state, sample cycling, error handling and persistence checks passed.');
}finally{await browser.close();}
