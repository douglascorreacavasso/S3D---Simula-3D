import argparse,json,hashlib,pathlib,subprocess,sys,shutil,os
p=argparse.ArgumentParser();p.add_argument('--out',required=True);a=p.parse_args()
S=pathlib.Path(__file__).resolve().parents[1];O=pathlib.Path(a.out).resolve();assert not O.exists();O.mkdir(parents=True)
subprocess.run([sys.executable,str(S/'ferramentas_instalador/construir.py'),'--projeto',str(S),'--saida',str(O/'build')],check=True)
payload=O/'build'/'_pyinstaller'/'dist'/'S3D-Experimental';assert (payload/'S3D-Experimental.exe').is_file()
for f in (S/'PROGRAMA/web').rglob('*'):
 if f.is_file():assert hashlib.sha256(f.read_bytes()).digest()==hashlib.sha256((payload/'web'/f.relative_to(S/'PROGRAMA/web')).read_bytes()).digest(),f
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
manifest={str(x.relative_to(payload)).replace('\\','/'):sha(x) for x in payload.rglob('*') if x.is_file()}
(O/'payload-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
prior=O/'prior';shutil.copytree(payload,prior);(prior/'versao.txt').write_text('0.0.9\n',encoding='ascii')
iscc=pathlib.Path(os.environ.get('ProgramFiles(x86)',r'C:\Program Files (x86)'))/'Inno Setup 6'/'ISCC.exe';assert iscc.is_file()
for ver,src in [('0.0.9',prior),('0.1.0',payload)]:
 subprocess.run([str(iscc),'/DAppVersion='+ver,'/DPayload='+str(src),'/DOutput='+str(O),str(S/'packaging/s3d-experimental.iss')],check=True)
receipt={'commit':subprocess.check_output(['git','-C',str(S),'rev-parse','HEAD'],text=True).strip(),'current':sha(O/'S3D-Experimental-Setup-0.1.0.exe'),'prior_synthetic':sha(O/'S3D-Experimental-Setup-0.0.9.exe'),'payload_count':len(manifest),'exe':manifest['S3D-Experimental.exe'],'manifest':sha(O/'payload-manifest.json'),'source_web_count':sum(x.is_file() for x in (S/'PROGRAMA/web').rglob('*'))}
(O/'build-receipt.json').write_text(json.dumps(receipt,indent=2),encoding='utf-8');print(receipt)
