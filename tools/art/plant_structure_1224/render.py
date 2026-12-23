import sys,base64,pathlib,asyncio
from playwright.async_api import async_playwright
here=pathlib.Path(__file__).parent
async def main(names,out):
    out=pathlib.Path(out);out.mkdir(parents=True,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        pg.on('pageerror',lambda e:print('ERR',e))
        await pg.set_content('<body></body>')
        for f in (['kit.js','plates.js','own.js'] if 'v2' in str(out) else ['kit.js','atlas.js','plates.js']):
            if (here/f).exists(): await pg.add_script_tag(content=(here/f).read_text())
        for n in names:
            u=await pg.evaluate(f"{n}().toDataURL('image/webp',.93)")
            (out/f'{n}.webp').write_bytes(base64.b64decode(u.split(',')[1]));print(n)
        await b.close()
asyncio.run(main(sys.argv[2:],sys.argv[1]))
