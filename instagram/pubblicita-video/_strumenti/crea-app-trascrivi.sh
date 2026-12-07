#!/bin/sh
# Crea Trascrivi.app (serve perché macOS chieda il permesso per il riconoscimento vocale)
cd "$(dirname "$0")" && rm -rf Trascrivi.app && mkdir -p Trascrivi.app/Contents/MacOS
cat > Trascrivi.app/Contents/Info.plist <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>it.seproctermica.trascrivi</string>
<key>CFBundleName</key><string>Trascrivi SEPROC</string>
<key>CFBundleExecutable</key><string>trascrivi</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSUIElement</key><true/>
<key>NSSpeechRecognitionUsageDescription</key><string>Trascrive l'audio dei video SEPROC per creare i sottotitoli. L'audio resta sul Mac.</string>
</dict></plist>
P
swiftc -O trascrivi.swift -o Trascrivi.app/Contents/MacOS/trascrivi 2>&1 | grep -E "error" ; codesign -s - --force Trascrivi.app && echo creata
