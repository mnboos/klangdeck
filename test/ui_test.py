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
        # Handy im Querformat (Huawei P9 lite: 592x336 als App, 592x280 in Chrome mit Adressleiste)
        await page.set_viewport_size({'width':592,'height':280}); await shot('15_landscape_home')
        await page.click('.card.album >> nth=0'); await page.wait_for_selector('.detail-hero'); await shot('16_landscape_album')
        await page.click('#mini'); await shot('17_landscape_nowplaying')
        print('landscape np fits:', await page.evaluate("(n => n.scrollHeight <= n.clientHeight)(document.querySelector('#np'))"))
        await page.go_back()
        print('landscape volume in mini player:', await page.is_visible('#mini .mini-vol input'))
        # Flow meldet nur seine Stream-URL: das Herz braucht die ID des laufenden Titels
        async def next_song(selector):
            before = await page.inner_text('#mini .mini-title')
            await page.click(selector)
            await page.wait_for_function("t => document.querySelector('#mini .mini-title').textContent !== t", arg=before)
            await page.wait_for_selector('#mini .mini-like:visible')
            return await page.inner_text('#mini .mini-title')
        async def like():
            async with page.expect_request(lambda r: '"like"' in (r.post_data or '')) as req: await page.click('#mini .mini-like')
            await page.wait_for_selector('#mini .mini-like.liked')
            return (await req.value).post_data_json['params'][1][2:]
        await page.click('#nav a[data-tab=home]')
        first = await next_song('.flow-hero'); sent = await like(); await shot('18_landscape_flow_liked')
        assert sent == ['type:track', 'id:1001', 'action:add'], sent
        second = await next_song('#mini .mini-next')
        assert not await page.is_visible('#mini .mini-like.liked'), 'Herz des vorigen Titels blieb stehen'
        sent = await like()
        assert sent == ['type:track', 'id:1008', 'action:add'], sent
        print('flow likes ok:', first, '/', second)
        print('\n'.join(errs) or 'no console errors')
        await b.close()
asyncio.run(main())
