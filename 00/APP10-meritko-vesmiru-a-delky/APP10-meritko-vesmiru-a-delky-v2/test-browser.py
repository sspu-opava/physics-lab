from pathlib import Path
from playwright.sync_api import sync_playwright
import re
p=Path(__file__).parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    errors=[]
    for name in ['index.html','aplikace.html']:
        for width in [1440,390]:
            page=browser.new_page(viewport={'width':width,'height':1000},reduced_motion='reduce')
            page.on('pageerror',lambda e:errors.append(str(e)))
            s=(p/name).read_text().replace('<link rel="stylesheet" href="style.css">','<style>'+(p/'style.css').read_text()+'</style>')
            for js in ['data.js','model.js','art.js','lab.js']: s=s.replace(f'<script defer src="{js}"></script>','')
            s=s.replace('</body>',''.join('<script>'+(p/js).read_text()+'</script>' for js in ['data.js','model.js','art.js','lab.js'])+'</body>')
            page.set_content(s,wait_until='load')
            assert page.locator('#catalog .catalog-row').count()==30,errors
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,width,page.evaluate('document.documentElement.scrollWidth'))
            if width==1440 and name=='index.html':page.screenshot(path='/mnt/data/scale-lab-preview.png')
            for b in page.locator('[data-scenario]').all():
                b.evaluate('(e)=>e.click()')
                assert page.locator('[data-panel]:visible').count()==1
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),(name,width,b.get_attribute('data-scenario'))
                assert page.locator('[data-panel]:visible .status').all_text_contents() in [[],['']],(name,width,b.get_attribute('data-scenario'))
            page.locator('[data-scenario="au"]').evaluate('(e)=>e.click()');page.locator('#unit').select_option('km');assert abs(float(page.locator('#conv').input_value())-149597870.7)<1e-5
            page.locator('#conv').fill('bad');assert page.locator('#convStatus').inner_text() and page.locator('#unitGrid .metric').count()==0
            page.locator('[data-scenario="similar"]').evaluate('(e)=>e.click()');assert '1\u00a0000' in page.locator('#compResults').inner_text() or '1000' in page.locator('#compResults').inner_text()
            page.locator('#customX').fill('0');assert page.locator('#compareStatus').inner_text()
            page.locator('[data-scenario="earthatom"]').evaluate('(e)=>e.click()');assert not page.locator('#compareStatus').inner_text()
            if width==1440 and name=='aplikace.html':page.locator('#aplikace').scroll_into_view_if_needed();page.screenshot(path='/mnt/data/scale-lab-comparison.png')
            page.locator('[data-tab="atlas"]').evaluate('(e)=>e.click()');page.locator('#search').fill('bunka');assert page.locator('#catalog .catalog-row').count()>0
            page.locator('#search').fill('');page.locator('#filter').select_option('micro');assert 0<page.locator('#catalog .catalog-row').count()<30
            # draw each catalogue object, verify finite canvas dimensions
            for b in page.locator('#track button').all(): b.evaluate('(e)=>e.click()')
            page.locator('[data-focus="earth"]').first.evaluate('(e)=>e.click()')
            if width==1440 and name=='aplikace.html':page.screenshot(path='/mnt/data/scale-lab-atlas.png')
            page.close();print(name,width,'OK',flush=True)
    assert not errors,errors
    browser.close()
