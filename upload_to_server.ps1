# Залить webapp на VPS и показать команду для deploy_on_server.sh
# Запуск: правый клик → «Выполнить с PowerShell» или из PowerShell в этой папке.

$Server = "root@109.120.139.15"
$LocalDir = $PSScriptRoot
$RemoteDir = "/root/webapp"

Write-Host "Копирую файлы в ${Server}:${RemoteDir} ..."
& ssh.exe $Server "mkdir -p $RemoteDir"
& scp.exe "$LocalDir\reload_minute.html" "$LocalDir\breathe_together.html" `
    "$LocalDir\crystal_lines.html" "$LocalDir\wave_shapes.js" `
    "$LocalDir\deploy_on_server.sh" "${Server}:${RemoteDir}/"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Не удалось scp. Нужен SSH-ключ или пароль для $Server" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "На сервере выполни (подставь домен с HTTPS):"
Write-Host "  ssh $Server"
Write-Host "  cd $RemoteDir && sed -i 's/\r$//' deploy_on_server.sh && bash deploy_on_server.sh ТВОЙ.ПОДДОМЕН"
Write-Host ""
