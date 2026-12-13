Unicode true
SetCompressor /FINAL zlib
Name "السلطنة للحسابات والمخزون"
OutFile "/home/claude/build/dist/Sultana-Accounting-Setup-4.11.0.exe"
InstallDir "$LOCALAPPDATA\Programs\Sultana"
InstallDirRegKey HKCU "Software\SultanaAccounting" "InstallDir"
RequestExecutionLevel user
BrandingText "السلطنة للحسابات والمبيعات المتكامل"
VIProductVersion "4.11.0.0"
VIAddVersionKey "ProductName" "Sultana Accounting"
VIAddVersionKey "FileVersion" "4.11.0"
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
  File /r "/home/claude/build/dist/win-unpacked/*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortCut "$DESKTOP\السلطنة للحسابات.lnk" "$INSTDIR\Sultana.exe" "" "$INSTDIR\icon.ico" 0
  CreateDirectory "$SMPROGRAMS\السلطنة للحسابات"
  CreateShortCut "$SMPROGRAMS\السلطنة للحسابات\السلطنة للحسابات.lnk" "$INSTDIR\Sultana.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortCut "$SMPROGRAMS\السلطنة للحسابات\إلغاء التثبيت.lnk" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\SultanaAccounting" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "DisplayName" "السلطنة للحسابات والمخزون"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting" "DisplayVersion" "4.11.0"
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
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\SultanaAccounting"
  DeleteRegKey HKCU "Software\SultanaAccounting"
SectionEnd
