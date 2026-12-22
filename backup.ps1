$dir = "$PSScriptRoot\backup"
New-Item -ItemType Directory -Force $dir | Out-Null
$nama = "backup_$(Get-Date -Format yyyyMMdd_HHmmss).sql"
docker exec sbd-mysql sh -c 'mysqldump -uroot -p$MYSQL_ROOT_PASSWORD --single-transaction --routines --triggers --source-data=2 sbd_app > /tmp/backup_job.sql'
if ($LASTEXITCODE -ne 0) { "GAGAL dump"; exit 1 }
docker cp sbd-mysql:/tmp/backup_job.sql "$dir\$nama"
if ($LASTEXITCODE -ne 0) { "GAGAL salin"; exit 1 }
Get-ChildItem $dir -Filter backup_*.sql | Sort-Object Name -Descending | Select-Object -Skip 7 | Remove-Item
Get-ChildItem $dir
robocopy "$PSScriptRoot\backup" "$env:OneDrive\backup_sbd\backup" /MIR /R:2 /W:5 | Out-Null
if ($LASTEXITCODE -gt 7) { "GAGAL salin ke OneDrive"; exit 1 }
exit 0
