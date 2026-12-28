from pathlib import Path
import argparse,sys,threading,http.server,functools,json,urllib.parse,os
from playwright.sync_api import sync_playwright
A=argparse.ArgumentParser();A.add_argument('--web',required=True);A.add_argument('--proof',required=True);A.add_argument('--edge',action='store_true');A.add_argument('--local-guard',action='store_true');A.add_argument('--url',default='');a=A.parse_args()
if a.local_guard:
 import psutil
 p=psutil.Process();p.nice(psutil.BELOW_NORMAL_PRIORITY_CLASS);p.cpu_affinity(p.cpu_affinity()[:1]);r=psutil.virtual_memory().available/2**30;c=psutil.cpu_percent(1);print('guard',r,c,flush=True);assert r>=10.5 and c<55
root=Path(a.web);out=Path(a.proof);external=[];errors=[];blocked=[]
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*x):pass
 def do_POST(self):blocked.append(self.path);self.send_error(403)
srv=None
if not a.url:
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(root)));threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=a.url or 'http://127.0.0.1:'+str(srv.server_port)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,**({'channel':'msedge'} if a.edge else {}))
  page=browser.new_page(viewport={'width':1366,'height':768},accept_downloads=True)
  def route(x):
   if x.request.url.startswith(origin+'/') or x.request.url.startswith('blob:'):x.continue_()
   else:external.append(urllib.parse.urlparse(x.request.url).hostname);x.abort()
  page.route('**/*',route);page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(origin+'/',wait_until='domcontentloaded');page.locator('a[href="simulacao/index.html"]').click();page.locator('#s3dCainOpen').click();page.locator('#scRun').click();page.locator('.sc-card').first.wait_for(timeout=20000);assert page.locator('.sc-card').count()>=1 and page.locator('#scMethod').input_value()=='baseline'
  count=page.locator('.sc-card').count();page.locator('.sc-card').first.get_by_role('button',name='Útil',exact=True).click();assert 'useful' in page.locator('.sc-card').first.inner_text()
  with page.expect_download() as d:page.locator('.sc-card').first.get_by_role('button',name='Exportar recibo JSON').click()
  r=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));assert r['schema']=='s3d.cain-virtual-experiments/1' and r['fabricationReady'] is False and r['device'] is False
  page.locator('#scGoal').select_option('rc');page.locator('#scMethod').select_option('adaptive');page.locator('#scRun').click();page.locator('.sc-card').first.wait_for(timeout=20000);count2=page.locator('.sc-card').count();assert count2>=1
  graph_key='grafo-aprendizado:S3D-CAIN-R24-virtual-only'
  legacy=page.evaluate("localStorage.getItem('s3d.cain-virtual-experiment-feedback.v1')")
  page.evaluate("localStorage.setItem('grafo-aprendizado:S3D-host-QA','separate')") # fixture only
  assert count2>=2
  learned=page.locator('.sc-card').last.get_attribute('data-signature')
  page.locator('.sc-card').last.get_by_role('button',name='Útil',exact=True).click()
  page.wait_for_function("(k)=>JSON.parse(localStorage.getItem(k)||'null')?.eventos.length===1",arg=graph_key)
  persisted=page.evaluate("(k)=>localStorage.getItem(k)",graph_key)
  page.reload(wait_until='domcontentloaded');page.locator('#s3dCainOpen').click();page.locator('#scGoal').select_option('rc');page.locator('#scMethod').select_option('adaptive');page.locator('#scRun').click();page.locator('.sc-card').first.wait_for(timeout=20000)
  assert page.locator('.sc-card').first.get_attribute('data-signature')==learned
  assert page.evaluate("(k)=>localStorage.getItem(k)",graph_key)==persisted
  page.locator('.sc-card').first.get_by_role('button',name='Não útil',exact=True).click()
  page.locator('.sc-card').first.get_by_text('Feedback CAIN já registrado (imutável).').wait_for(timeout=20000)
  assert page.evaluate("(k)=>localStorage.getItem(k)",graph_key)==persisted
  page.locator('.sc-card').nth(1).get_by_role('button',name='Não útil',exact=True).click()
  page.wait_for_function("(k)=>JSON.parse(localStorage.getItem(k)||'null')?.eventos.length===2",arg=graph_key)
  graph=json.loads(page.evaluate("(k)=>localStorage.getItem(k)",graph_key))
  assert sum(x['acertos'] for x in graph['arestas'].values())==1 and sum(x['erros'] for x in graph['arestas'].values())==1
  assert page.evaluate("localStorage.getItem('grafo-aprendizado:S3D-host-QA')")=='separate'
  assert page.evaluate("localStorage.getItem('s3d.cain-virtual-experiment-feedback.v1')")==legacy
  # New concrete configuration: previously unseen, receiver-verified, then reload and generate again.
  page.locator('#scConfigGoal').select_option('match');page.locator('#scConfigRun').click();page.locator('.sc-config-card').wait_for(timeout=20000)
  first=page.locator('.sc-config-card').get_attribute('data-recipe');page.locator('.sc-config-card').get_by_role('button',name='Util',exact=True).click()
  page.wait_for_function("(k)=>JSON.parse(localStorage.getItem(k)||'null')?.eventos.length===3",arg=graph_key)
  page.reload(wait_until='domcontentloaded');page.locator('#s3dCainOpen').click();page.locator('#scConfigRun').click();page.locator('.sc-config-card').wait_for(timeout=20000)
  second=page.locator('.sc-config-card').get_attribute('data-recipe');assert second!=first
  assert first.split('/')[0]==second.split('/')[0] and first.split('/')[-1]==second.split('/')[-1]
  # Existing native flow, explicit fallback only on native abstention; same analogy goal.
  page.locator('#scGoal').select_option('transfer');page.locator('#scHorizon').fill('1');page.locator('#scFallback').check();page.locator('#scRun').click();page.locator('.sc-config-card').wait_for(timeout=20000)
  assert 'Busca nativa absteve' in page.locator('#scStatus').inner_text()
  assert page.locator('.sc-config-card').get_attribute('data-recipe') not in [first,second]
  with page.expect_download() as config_dl:page.locator('.sc-config-card').get_by_role('button',name='Exportar recibo do experimento').click()
  config_receipt=json.loads(Path(config_dl.value.path()).read_text(encoding='utf-8'));assert config_receipt['schema']=='s3d.cain-virtual-config/1' and config_receipt['goalResolved']=='transfer' and config_receipt['device'] is False
  assert len(json.loads(page.evaluate("localStorage.getItem('s3d.cain-virtual-config-catalog.v1')")))==3
  page.locator('#scFallback').uncheck()
  page.screenshot(path=str(out.with_suffix('.png')))
  page.locator('#scGoal').select_option('mixed');page.locator('#scHorizon').fill('1');page.locator('#scRun').click();page.wait_for_function("document.getElementById('scRun').disabled===false");assert page.locator('.sc-card').count()==0 and page.locator('#scStatus').inner_text().startswith('Absten')
  page.locator('#s3dCainDialog .sc-head button').click();assert page.locator('#s3dCainDialog').is_hidden()
  proof={'baseline':count,'adaptive':count2,'blocked':0,'feedback':True,'graph_feedback':True,'graph_events':2,'graph_reload':True,'graph_dedup':True,'graph_isolated':True,'novel_configurations':3,'native_fallback':True,'receipt':r['schema'],'errors':errors,'external_blocked':external,'posts_blocked':blocked};print(json.dumps(proof,ensure_ascii=True));out.write_text(json.dumps(proof,indent=2),encoding='utf-8');assert not errors and not blocked and all(x in {'me.kis.v2.scr.kaspersky-labs.com'} for x in external)
  browser.close()
finally:
 if srv:srv.shutdown()
