import asyncio, os
from playwright.async_api import async_playwright
import sys
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots'); os.makedirs(OUT, exist_ok=True)
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:9123'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errs=[]
        page.on('console', lambda m: errs.append(f'{m.type}: {m.text}') if m.type in ('error','warning') else None)
        page.on('pageerror', lambda e: errs.append(f'pageerror: {e}'))
        async def shot(name, full=False):
            await page.wait_for_timeout(700); await page.screenshot(path=f'{OUT}/{name}.png', full_page=full)
        await page.goto(BASE + '/klangdeck'); await shot('01_home')
        await page.mouse.wheel(0, 900); await shot('02_home_scrolled')
        await page.click('#nav a[data-tab=search]'); await page.fill('.searchbox input','nova'); await page.wait_for_timeout(900); await shot('03_search')
        await page.click('.card.album >> nth=0'); await shot('04_album')
        await page.click('.track >> nth=2'); await page.wait_for_timeout(900); await shot('05_album_playing')
        await page.click('.detail-hero .sub a'); await shot('06_artist')
        await page.click('.track .more >> nth=0'); await shot('07_menu'); await page.mouse.click(195, 40)
        await page.click('#nav a[data-tab=library]'); await shot('08_library')
        await page.click('.tabs .chip[data-tab=albums]'); await shot('09_library_albums')
        await page.click('#nav a[data-tab=queue]'); await page.wait_for_timeout(600); await shot('10_queue')
        await page.click('#mini'); await shot('11_nowplaying')
        await page.click('.np-actions .btn >> nth=1'); await shot('12_players'); await page.mouse.click(195, 40)
        await page.go_back(); await page.wait_for_timeout(400)
        print('np hidden after back:', await page.is_hidden('#np'), 'hash', await page.evaluate('location.hash'))
        await page.click('#nav a[data-tab=home]'); await page.click('.card.mix >> nth=0'); await shot('13_mix')
        # Desktop
        await page.set_viewport_size({'width':1360,'height':860}); await page.click('#nav a[data-tab=home]'); await shot('14_desktop_home')
        print('\n'.join(errs) or 'no console errors')
        await b.close()
asyncio.run(main())
