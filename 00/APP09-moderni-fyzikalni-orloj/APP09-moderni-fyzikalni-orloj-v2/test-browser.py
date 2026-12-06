from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce')
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    def load(name,width):
        page.goto('about:blank');page.set_viewport_size({'width':width,'height':1000})
        s=(p/name).read_text().replace('<link rel="stylesheet" href="app.css">','<style>'+(p/'app.css').read_text()+'</style>').replace('<link rel="stylesheet" href="lesson.css">','<style>'+(p/'lesson.css').read_text()+'</style>').replace('<script src="orloj.js" defer></script>','')
        page.set_content(s.replace('</body>','<script>'+(p/'orloj.js').read_text()+'</script></body>'),wait_until='load')
        page.wait_for_timeout(200)
        assert page.locator('#utcInstant').inner_text(), errors
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,width,page.evaluate('document.documentElement.scrollWidth'))
    load('index.html',1440)
    results=page.evaluate('''()=>{let m=OrlojTest,checks=[];function check(n,x){checks.push([n,!!x])}const d=m.utcDate(2026,1,15,20),l=m.getLocalPartsForOffset(d,1,'Europe/Prague'),summer=m.getLocalPartsForOffset(m.utcDate(2026,7,15,20),1,'Europe/Prague');check('Prague winter',l.offset===1&&l.hour===21);check('Prague summer',summer.offset===2&&summer.hour===22);check('Tokyo tomorrow',m.getLocalPartsForOffset(d,9,'Asia/Tokyo').day===16);check('Kathmandu',m.getLocalPartsForOffset(d,5.75,'Asia/Kathmandu').offset===5.75);check('Kiritimati',m.getLocalPartsForOffset(d,14,'Pacific/Kiritimati').offset===14);check('year zero',m.validDate(0,2,29));check('invalid date',!m.validDate(1900,2,29)&&!m.validDate(2026,4,31));check('leap date',m.validDate(2000,2,29));check('month clip',m.calendarShift(m.utcDate(2026,1,31),1).getUTCDate()===28);check('month leap',m.calendarShift(m.utcDate(2024,1,31),1).getUTCDate()===29);check('year clip',m.calendarShift(m.utcDate(2024,2,29),12).getUTCDate()===28);check('JD epoch',m.getJulianDate(m.utcDate(2000,1,1,12))===2451545);check('JD Unix',m.getJulianDate(m.utcDate(1970,1,1))===2440587.5);check('GMST',Math.abs(m.getGMSTHours(2451545)-18.697374558)<1e-8);check('equinox day',Math.abs(m.hoursAbove(50,0)-12)<1e-9);check('polar night',m.hoursAbove(69.65,-23.44)===0);check('polar day',m.hoursAbove(69.65,23.44)===24);check('polar twilight',m.hoursAbove(69.65,-23.44,-6)>0);check('lunar new',m.getMoonInfo(2451550.26).illum<1e-8);check('lunar full',m.getMoonInfo(2451550.26+29.530588853/2).illum>.99999);check('lunar quarter',Math.abs(m.getMoonInfo(2451550.26+29.530588853/4).illum-.5)<1e-8);const j=m.jdnToJulian(2299161);check('Julian reform',j.year===1582&&j.month===10&&j.day===5);check('Maya 2012',m.getMayanCalendarInfo(2456283).longCount==='13.0.0.0.0'&&m.getMayanCalendarInfo(2456283).tzolkin==='4 Ajaw');check('Maya pre-epoch',m.getMayanCalendarInfo(0).longCount==='Před epochou GMT');check('Republic epoch',m.getFrenchRepublicanInfo(2375840).startsWith('1. Vendémiaire'));check('Republic limit',m.getFrenchRepublicanInfo(2451545).startsWith('Mimo'));check('JDN local',m.localJdn(m.getLocalPartsForOffset(d,9,'Asia/Tokyo'))===Math.floor(m.getJulianDate(d)+.5)+1);return checks}''')
    print(results,flush=True);assert all(x[1] for x in results)
    page.screenshot(path='/mnt/data/clock-lab-preview.png')
    for name in ['index.html','aplikace.html']:
        for width in [1440,390]:
            load(name,width)
            for k in ['zones','summer','midnight','fraction','dateLine','winter','solstice','polar','polarDay','south','reform','mayan','republic','newmoon','fullmoon']:
                page.locator(f'[data-scenario="{k}"]').first.evaluate('(e)=>e.click()')
                assert page.locator('#timeMode').inner_text()=='Pozastavený model'
                assert page.locator('#moonPhaseTitle').inner_text()!='--'
                if k=='polar': assert '0 h 00 min' in page.locator('#dayNightSummary').inner_text() and page.locator('#noonSunElev').inner_text().startswith('-')
                if k=='polarDay': assert '24 h 00 min' in page.locator('#dayNightSummary').inner_text()
                if k=='republic': assert page.locator('#calPrimaryLine').inner_text().startswith('1. Vendémiaire')
                if k=='mayan': assert '13.0.0.0.0' in page.locator('#calPrimaryLine').inner_text()
            page.locator('[data-scenario="zones"]').first.evaluate('(e)=>e.click()')
            page.locator('[data-shift-hours="24"]').evaluate('(e)=>e.click()')
            assert '2026-01-16' in page.locator('#utcInstant').inner_text()
            page.locator('[data-speed="1"]').evaluate('(e)=>e.click()');page.wait_for_timeout(250)
            assert '2026-01-16' in page.locator('#utcInstant').inner_text()
            page.locator('#btnPausePlay').evaluate('(e)=>e.click()')
            page.locator('#inpYearJump').fill('0');page.locator('#selMonthJump').select_option('2');page.locator('#inpDayJump').fill('29');page.locator('#btnApplyDateJump').evaluate('(e)=>e.click()');assert page.locator('#utcInstant').inner_text().startswith('0000-02-29')
            page.locator('#inpYearJump').fill('1900');page.locator('#btnApplyDateJump').evaluate('(e)=>e.click()');assert 'Neplatné' in page.locator('#dateStatus').inner_text()
            page.locator('[data-scenario="zones"]').first.evaluate('(e)=>e.click()');page.locator('[data-city-id="tokyo"]').evaluate('(e)=>e.click()');assert 'Tokio' in page.locator('#hdrLocationName').inner_text();assert 'UTC+09:00' in page.locator('#utcOffsetBadge').inner_text()
            page.locator('[data-scenario="newmoon"]').first.evaluate('(e)=>e.click()');page.locator('#moonQuarter').evaluate('(e)=>e.click()');assert '50 %' in page.locator('#moonIllumBadge').inner_text()
            page.locator('#scalePlanck').evaluate('(e)=>e.click()');assert '5,39' in page.locator('#scaleValueDisplay').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,width,page.evaluate('document.documentElement.scrollWidth'))
            if name=='aplikace.html' and width==1440:
                page.locator('[data-scenario="solstice"]').first.evaluate('(e)=>e.click()');page.evaluate('window.scrollTo(0,0)');page.screenshot(path='/mnt/data/clock-lab-orloj.png')
            print('PASS',name,width,flush=True)
    print('errors',errors,flush=True);assert not errors
    browser.close()
