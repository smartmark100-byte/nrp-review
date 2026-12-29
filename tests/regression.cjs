const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const { doses } = require("../src/clinical.ts");

for (let g = 300; g <= 6000; g++) {
  const d = doses(g);
  assert.equal(d.epiIvMax, 3*g/10000);
  assert.equal(d.epiEt, g/1000);
  assert.equal(d.epiIv, g/5000);
  assert.equal(d.capacity.includes("5 mL"), g > 5000);
}
console.log("PASS dose limits and syringe capacity for 5701 weights");

const server = http.createServer((req,res) => {
  const name = req.url.split("?")[0].slice(1) || "index.html";
  if (name === "empty") { res.writeHead(200,{"Content-Type":"text/html"}).end("<!doctype html>"); return; }
  if (!["index.html","sw.js","assets/app.js","assets/app.css","manifest.webmanifest","assets/tsn-nrp-2026-01-1.jpg","assets/tsn-nrp-2026-01-2.jpg"].includes(name)) {
    res.writeHead(404).end(); return;
  }
  res.setHeader("Content-Type", name.endsWith(".jpg") ? "image/jpeg" : name.endsWith(".js") ? "application/javascript" :
    name.endsWith(".css") ? "text/css" : name.endsWith(".html") ? "text/html; charset=utf-8" : "application/manifest+json");
  res.end(fs.readFileSync(name));
});
async function test() {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome",headless:true});
  try {
    const ctx = await browser.newContext({viewport:{width:390,height:844}});
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("dialog",d=>d.accept());
    page.setDefaultTimeout(4500);
    const click = (name) => page.getByRole("button",{name,exact:typeof name==="string"}).first().click();
    const has = async (text) => page.getByText(text,{exact:false}).first().waitFor();
    const session = () => page.evaluate(()=>JSON.parse(localStorage["nrp-review:duty.session"]));
    await page.addInitScript(()=>{
      window.offset=0;
      Date.now=()=>1700000000000+window.offset;
    });
    const time = async sec => {
      await page.evaluate(s=>window.offset=s*1000,sec);
      await page.waitForTimeout(560);
    };
    const origin="http://127.0.0.1:"+server.address().port;
    await page.goto(origin+"/empty");
    await page.evaluate(async()=>{
      await caches.open("another-app");
      await caches.open("nrp-review:"+location.origin+"/:old");
    });
    await page.goto(origin);
    await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
    assert.ok((await page.evaluate(()=>caches.keys())).includes("another-app"));
    await click("值班模式");
    await click(/39 週/); await click("完成"); await click(/確認個案並開始/);
    await click("開始正壓換氣");
    await time(20); await click(/從第一口/);
    assert.equal((await session()).since,1700000000000);
    await time(30); await has("現在評估");
    await click(/仍無呼吸/);
    assert.equal((await session()).stage,"eff");
    await click(/自主呼吸費力/); await click(/Apnea/);
    await time(50); await click(/現在才確認/);
    assert.equal((await session()).since,1700000050000);
    await time(80); await click("HR <60");
    await time(139); await has("距評估 HR 還有 1 秒");
    for (const s of [140,141,199,200]) { await time(s); await has("現在評估 HR"); }
    await click(/記錄評估/); await has("距評估 HR 還有");
    await click("記錄 ETT 給藥"); await has("不必等滿");
    await time(260); await click("記錄已給 IV/IO");
    await has("距 3 分鐘"); await time(440); await has("已達 3–5 分鐘");
    await time(561); await has("已超過 5 分鐘");
    await click("計算器"); await click(/24 週/); await click("值班模式");
    await page.reload(); await has("場次已鎖定");
    const saved = await session();
    assert.equal(saved.grams,3000);
    assert.deepEqual(saved.doses.map(d=>[d.route,d.ml]),[["ETT",3],["IV/IO",0.6]]);
    await click("記錄 ETT 給藥"); await has("已有血管內給藥紀錄");
    await click("更正本次資料");
    await page.getByLabel("更正體重").fill("2800");
    await click("確認更正");
    const corrected=await session();
    assert.equal(corrected.grams,2800);
    assert.equal(corrected.doses[0].grams,3000);
    assert.match(corrected.log.at(-1).label,/3000 g → 39 週 2800 g/);
    console.log("PASS ventilation, breathing, CPR, ETT to IV, case isolation and reload");
    await page.evaluate(()=>{
      const key="nrp-review:duty.session", s=JSON.parse(localStorage[key]);
      delete s.grams; delete s.weeks; delete s.doses; localStorage[key]=JSON.stringify(s);
      localStorage["nrp-review:cards.known"]=JSON.stringify(Array.from({length:95},(_,i)=>i));
    });
    await page.reload(); await has("僅供查閱");
    await click("測驗與閃卡"); await click("閃卡"); await click("只看更新內容"); await click("重設目前題組");
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage["nrp-review:cards.known"]).length),74);
    await click("模擬演練"); await click(/開始演練/);
    await page.evaluate(()=>{
      window.offset=20010;
      [...document.querySelectorAll("button")].find(b=>b.textContent.startsWith("保暖")).click();
    });
    await has("逾時未決策");
    console.log("PASS legacy session, flashcard filter, deadline between timer ticks");
    await page.evaluate(()=>{
      Storage.prototype.setItem=()=>{throw new Error("quota")};
    });
    await click("值班模式"); await click("清除舊場次");
    await click(/39 週/); await click("完成"); await click(/確認個案並開始/);
    await click("計算器"); await click("值班模式"); await has("場次已鎖定"); await has("瀏覽器儲存失敗");
    console.log("PASS storage fallback");
    await ctx.setOffline(true); await page.reload(); await click("值班模式"); await has("僅供查閱");
    const failed = await page.evaluate(async()=>{
      const key=(await caches.keys()).find(k=>k.startsWith("nrp-review:"));
      await (await caches.open(key)).delete("./assets/app.js");
      try {await fetch("./assets/app.js",{cache:"no-store"});return false;} catch {return true;}
    });
    assert.ok(failed);
    assert.deepEqual(errors,[]);
    console.log("PASS offline reload and missing JS");
  } finally { await browser.close(); }
}
server.listen(0,"127.0.0.1",()=>test().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close()));
