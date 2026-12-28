param([Parameter(Mandatory=$true)][string]$Build)
$ErrorActionPreference='Stop'
$B=(Resolve-Path -LiteralPath $Build).Path
$T=Join-Path $env:RUNNER_TEMP 'S3D-EXPERIMENTAL-install-test'
if(Test-Path -LiteralPath $T){throw 'QA target exists'}
$Profile=Join-Path $env:LOCALAPPDATA 'S3D-Simula3D-Experimental\perfil-janela'
if(Test-Path -LiteralPath $Profile){throw 'unexpected pre-existing CI profile'}
New-Item -ItemType Directory -Path $Profile -Force|Out-Null
$marker=Join-Path $Profile 'qa-fixture.txt'; Set-Content -LiteralPath $marker -Value 'synthetic profile retained' -Encoding utf8
$markerSHA=(Get-FileHash -LiteralPath $marker).Hash
function Invoke-Inno([string]$file,[string]$ver){
 $p=Start-Process -FilePath $file -ArgumentList "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /DIR=`"$T`" /TASKS=" -PassThru -Wait -WindowStyle Hidden
 if($p.ExitCode -ne 0){throw "setup failed $($p.ExitCode)"}
 $actual=(Get-Content -LiteralPath (Join-Path $T 'versao.txt') -Raw).Trim()
 if($actual -ne $ver){throw "payload version mismatch $actual"}
}
function Smoke{
 $p=Start-Process -FilePath (Join-Path $T 'S3D-Experimental.exe') -ArgumentList '--teste' -PassThru -Wait -WindowStyle Hidden
 if($p.ExitCode -ne 0){throw "frozen smoke failed $($p.ExitCode)"}
}
$prior=Join-Path $B 'S3D-Experimental-Setup-0.1.0.exe';$current=Join-Path $B 'S3D-Experimental-Setup-0.1.1.exe'
Invoke-Inno $prior '0.1.0';Smoke
Invoke-Inno $current '0.1.1';Smoke
Invoke-Inno $current '0.1.1';Smoke
$p=Start-Process -FilePath $prior -ArgumentList "/VERYSILENT /SUPPRESSMSGBOXES /NORESTART /DIR=`"$T`" /TASKS=" -PassThru -Wait -WindowStyle Hidden
if($p.ExitCode -eq 0 -or (Get-Content -LiteralPath (Join-Path $T 'versao.txt') -Raw).Trim() -ne '0.1.1'){throw 'downgrade not blocked'}
$m=Get-Content -LiteralPath (Join-Path $B 'payload-manifest.json') -Raw|ConvertFrom-Json -AsHashtable
foreach($name in $m.Keys){$f=Join-Path $T $name;if((Get-FileHash -LiteralPath $f).Hash.ToLowerInvariant() -ne $m[$name]){throw "payload hash mismatch $name"}}
python scripts/qa-cain-s3d.py --web (Join-Path $T 'web') --proof (Join-Path $B 'installed-ui.json') --edge
if($LASTEXITCODE -ne 0){throw 'installed UI failed'}
$u=Join-Path $T 'unins000.exe';$p=Start-Process -FilePath $u -ArgumentList '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART' -PassThru -Wait -WindowStyle Hidden
if($p.ExitCode -ne 0 -or (Test-Path -LiteralPath (Join-Path $T 'S3D-Experimental.exe'))){throw 'uninstall failed'}
if((Get-FileHash -LiteralPath $marker).Hash -ne $markerSHA){throw 'profile not preserved'}
Invoke-Inno $current '0.1.1';Smoke
$u=Join-Path $T 'unins000.exe';$p=Start-Process -FilePath $u -ArgumentList '/VERYSILENT /SUPPRESSMSGBOXES /NORESTART' -PassThru -Wait -WindowStyle Hidden
if($p.ExitCode -ne 0){throw 'cleanup uninstall failed'}
@{clean=$true;upgrade_from_synthetic=$true;repair=$true;downgrade_blocked=$true;uninstall=$true;profile_preserved=$true;frozen_native_selftest=$true;installed_web_ui=$true;payload_hashes=$m.Count}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $B 'install-proof.json') -Encoding utf8
