$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
$distDir = Join-Path $root 'dist'
$zipPath = Join-Path $root 'undangan-hostinger-deploy.zip'

if (-not (Test-Path $distDir)) {
  throw "Folder dist tidak ditemukan. Jalankan npm run build terlebih dahulu."
}

if (Test-Path $zipPath) {
  Remove-Item $zipPath -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $baseLen = $distDir.TrimEnd('\', '/').Length + 1
  $files = Get-ChildItem -Path $distDir -Recurse -File -Force
  foreach ($file in $files) {
    $rel = $file.FullName.Substring($baseLen).Replace('\', '/')
    if ($rel -eq 'api/config.php' -or $rel -eq 'config.local.php') {
      continue
    }
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
      $zip,
      $file.FullName,
      $rel,
      [System.IO.Compression.CompressionLevel]::Optimal
    ) | Out-Null
  }
}
finally {
  $zip.Dispose()
}

Write-Output "Berhasil membuat arsip siap upload: $zipPath"
