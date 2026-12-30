param(
  [string]$ProjectPath = (Join-Path $env:USERPROFILE 'Downloads\Aldahma-Tours-CMS\Aldahma-Tours-CMS')
)
$ErrorActionPreference = 'Stop'
$source = $PSScriptRoot
$target = (Resolve-Path -LiteralPath $ProjectPath).Path
if ($source -eq $target) { throw 'Choose the existing CMS project folder, not this extracted upgrade folder.' }
$targetPackage = Join-Path $target 'package.json'
if (!(Test-Path -LiteralPath $targetPackage) -or !(Test-Path -LiteralPath (Join-Path $target 'src\admin\Admin.jsx'))) {
    throw 'The target folder is not the existing Aldahma CMS project.'
}
$pkg = Get-Content -LiteralPath $targetPackage -Raw | ConvertFrom-Json
if ($pkg.name -ne 'aldahma-premium-v8') { throw 'Project name does not match Aldahma CMS.' }
# The existing server must already be stopped by its owner. No processes are killed.
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$backup = Join-Path (Split-Path -Parent $target) ('Aldahma_Backup_' + $stamp)
New-Item -ItemType Directory -Path $backup | Out-Null
$dirs = @('src','server','scripts','test','public','deploy')
$files = @('package.json','package-lock.json','vite.config.js','index.html','README.md','.gitignore','README-original.md','render.yaml','DEPLOY-FREE.md')
Write-Host "Backing up existing project to: $backup" -ForegroundColor Cyan
foreach ($dir in ($dirs + @('storage'))) {
    $src = Join-Path $target $dir
    if (Test-Path -LiteralPath $src) {
        & robocopy $src (Join-Path $backup $dir) /E /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
        if ($LASTEXITCODE -ge 8) { throw "Backup failed: $dir. No project files were updated." }
    }
}
foreach ($file in $files) {
    $old = Join-Path $target $file
    if (Test-Path -LiteralPath $old) { Copy-Item -LiteralPath $old -Destination $backup -Force }
}
Write-Host "Installing upgraded CMS code only. Existing storage and accounts will not be overwritten." -ForegroundColor Cyan
foreach ($dir in $dirs) {
    $src = Join-Path $source $dir
    if (!(Test-Path -LiteralPath $src)) { throw "Missing update directory: $dir" }
    & robocopy $src (Join-Path $target $dir) /E /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "Update failed on $dir. Restore from $backup if needed." }
}
foreach ($file in $files) {
    $new = Join-Path $source $file
    if (Test-Path -LiteralPath $new) { Copy-Item -LiteralPath $new -Destination $target -Force }
}
Write-Host 'UPDATE COMPLETE' -ForegroundColor Green
Write-Host "Original backup: $backup"
Write-Host "Project path: $target"
Write-Host 'Existing account and storage were not changed. Do not run setup-admin again.'
Write-Host 'Now run npm.cmd ci, npm.cmd run build, then npm.cmd run dev in the old project folder.'
