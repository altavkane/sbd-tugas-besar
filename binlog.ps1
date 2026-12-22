$dir = "$PSScriptRoot\binlog_backup"
New-Item -ItemType Directory -Force $dir | Out-Null
"FLUSH BINARY LOGS;" | docker exec -i sbd-mysql sh -c 'mysql -uroot -p$MYSQL_ROOT_PASSWORD'
if ($LASTEXITCODE -ne 0) { "GAGAL flush"; exit 1 }
foreach ($f in (docker exec sbd-mysql sh -c 'ls /var/lib/mysql/mysql-bin.0*')) {
  docker cp "sbd-mysql:$f" $dir
  if ($LASTEXITCODE -ne 0) { "GAGAL salin"; exit 1 }
}
robocopy "$PSScriptRoot\binlog_backup" "$env:OneDrive\backup_sbd\binlog_backup" /MIR /R:2 /W:5 | Out-Null
if ($LASTEXITCODE -gt 7) { "GAGAL salin binlog ke OneDrive"; exit 1 }
exit 0
