# memory after many room visits
from playwright.sync_api import sync_playwright
import subprocess
def mb():
    o=subprocess.run(['powershell','-c',"(Get-CimInstance Win32_Process -Filter \"name='chrome.exe'\" | ?{$_.CommandLine -match 'headless'} | Measure-Object WorkingSetSize -Sum).Sum/1MB"],capture_output=True,text=True).stdout;return round(float(o.strip().replace(',','.')))
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);pg=b.new_page(viewport=dict(width=1280,height=720));pg.on('crash',lambda *_:print('CRASH'))
    pg.goto('http://127.0.0.1:5192/#A-20-4-living');pg.wait_for_selector('.looking');print('start',mb())
    for i in range(16):
        h=['#A-20-1-living','#A-20-4-living'][i%2];pg.evaluate("h=>{location.hash=h}",h);pg.wait_for_function("h=>location.hash==h&&document.querySelector('.looking')&&!document.querySelector('.moving')",arg=h,timeout=20000)
        for t in('day','night','sunset'):pg.click(f'#light label:has(input[value={t}])');pg.wait_for_timeout(250)
        if i%5==4:print(i+1,'rooms',mb())
    b.close()
