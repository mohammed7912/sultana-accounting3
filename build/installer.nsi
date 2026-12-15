Unicode true
!define VERSION "4.13.0"
!define DIST "${__FILEDIR__}\dist"
SetCompressor /FINAL zlib
Name "السلطنة للحسابات والمخزون"
OutFile "${DIST}\Sultana-Accounting-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Sultana"
InstallDirRegKey HKCU "Software\SultanaAccounting" "InstallDir"
RequestExecutionLevel user
BrandingText "السلطنة للحسابات والمبيعات المتكامل"
VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "Sultana Accounting"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "FileDescription" "Sultana Accounting Setup"
VIAddVersionKey "LegalCopyright" "Mohammed Elrasheed"
Page directory
Page instfiles
UninstPage uninstConfirm
UninstPage instfiles

Section "Install"
  nsExec::Exec 'taskkill /F /IM Sultana.exe'
  Sleep 600
  SetOutPath "$INSTDIR"
  File /r "${DIST}\win-unpacked\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\السلطنة للحسابات.lnk" "$INSTDIR\Sultana.exe" "" "$INSTDIR\icon.ico" 0
  CreateDirectory "$SMPROGRAMS\السلطنة للحسابات"
  CreateShortCut "$SMPROGRAMS\السلطنة للحسابات\السلطنة للحسابات.lnk" "$INSTDIR\Sultana.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\السلطنة للحسابات\إلغاء التثبيت.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\SultanaAccounting" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "DisplayName" "السلطنة للحسابات والمخزون"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "Publisher" "Mohammed Elrasheed"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "NoRepair" 1
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM Sultana.exe'
  Sleep 600
  Delete "$DESKTOP\السلطنة للحسابات.lnk"
  RMDir /r "$SMPROGRAMS\السلطنة للحسابات"
  ; لا نحذف المجلد كله إلا إذا كان فعلاً مجلد البرنامج (حماية إن اختار المستخدم مجلداً عاماً)
  IfFileExists "$INSTDIR\Sultana.exe" 0 +2
    RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting"
  DeleteRegKey HKCU "Software\SultanaAccounting"
SectionEnd
