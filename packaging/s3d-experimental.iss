#define AppName "S3D Simula 3D Experimental"
#ifndef AppVersion
#define AppVersion "0.1.2"
#endif
#ifndef Payload
#error Payload must be supplied by the packaging command
#endif
#ifndef Output
#error Output must be supplied by the packaging command
#endif
[Setup]
AppId=S3D.Simula3D.Experimental
AppName={#AppName}
AppVersion={#AppVersion}
AppVerName={#AppName} {#AppVersion}
AppPublisher=Douglas Correa Cavasso
AppPublisherURL=https://github.com/douglascorreacavasso/S3D---Simula-3D
DefaultDirName={localappdata}\Programs\S3D-Simula3D-Experimental
DefaultGroupName={#AppName}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir={#Output}
OutputBaseFilename=S3D-Experimental-Setup-{#AppVersion}
Compression=lzma2
SolidCompression=yes
SetupIconFile=s3d-original-icon.ico
UninstallDisplayIcon={app}\S3D-Experimental.exe
CloseApplications=no
RestartApplications=no
[Tasks]
Name: desktopicon; Description: "Criar atalho na area de trabalho"; Flags: unchecked
[Files]
Source: "{#Payload}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{autoprograms}\{#AppName}"; Filename: "{app}\S3D-Experimental.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\{#AppName}"; Filename: "{app}\S3D-Experimental.exe"; WorkingDir: "{app}"; Tasks: desktopicon
[Code]
function VersionParts(var S: String; var V: Integer; NeedDot: Boolean): Boolean;
var P,I: Integer; T: String;
begin
  Result := False; P := Pos('.', S);
  if NeedDot then begin
    if P < 2 then Exit; T := Copy(S, 1, P-1); Delete(S, 1, P);
  end else begin
    if P <> 0 then Exit; T := S; S := '';
  end;
  if Length(T) = 0 then Exit;
  for I:=1 to Length(T) do if (T[I]<'0') or (T[I]>'9') then Exit;
  V:=StrToIntDef(T,-1); Result:=(V>=0) and (V<=9999);
end;
function ParseVersion(S: String; var A,B,C: Integer): Boolean;
begin
  Result:=VersionParts(S,A,True) and VersionParts(S,B,True) and VersionParts(S,C,False);
end;
function InitializeSetup(): Boolean;
var Old: String; A,B,C,X,Y,Z: Integer;
begin
  Result:=True;
  if RegQueryStringValue(HKCU,'Software\Microsoft\Windows\CurrentVersion\Uninstall\S3D.Simula3D.Experimental_is1','DisplayVersion',Old) then begin
    Result:=ParseVersion(Old,A,B,C) and ParseVersion('{#AppVersion}',X,Y,Z);
    if not Result then Exit;
    Result:=not((A>X) or ((A=X) and (B>Y)) or ((A=X) and (B=Y) and (C>Z)));
    if not Result then Log('Downgrade blocked');
  end;
end;
