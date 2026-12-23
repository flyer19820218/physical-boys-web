import sys,base64,pathlib,asyncio
from playwright.async_api import async_playwright
here=pathlib.Path(__file__).parent
# export name -> original file name it replaces
PLATES={'rootHair':'root_photo','stomaOpen':'stoma_open','stomaClosed':'stoma_closed','celery':'celery_whole','cross':'stem_cross','longit':'stem_long'}
async def main(out):
    out=pathlib.Path(out);out.mkdir(parents=True,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.set_content('<body></body>')
        for f in [here.parent/'plant_structure_1224'/'kit.js',here/'plates.js']: await pg.add_script_tag(content=f.read_text())
        for fn,name in PLATES.items():
            u=await pg.evaluate(f"(()=>{{const e={fn}();return (e.canvas||e).toDataURL('image/webp',.93)}})()")
            (out/f'{name}.webp').write_bytes(base64.b64decode(u.split(',')[1]));print(name)
        await b.close()
asyncio.run(main(sys.argv[1]))
