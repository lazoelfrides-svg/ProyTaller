$ErrorActionPreference = 'Stop'

$url = 'https://mirrors.cloud.tencent.com/gradle/gradle-8.14.3-bin.zip'
$total = 137393837
$dir = 'C:\Users\ASUS\android-tools\gradle-parts'
$outFile = 'C:\Users\ASUS\android-tools\gradle-8.14.3-bin.zip'
$n = 8
$partSize = [math]::Ceiling($total / $n)

New-Item -ItemType Directory -Force $dir | Out-Null
$procs = @()

for ($i = 0; $i -lt $n; $i++) {
  $start = $i * $partSize
  $end = [math]::Min(($i + 1) * $partSize - 1, $total - 1)
  if ($start -ge $total) { break }

  $out = Join-Path $dir ("part{0:D2}" -f $i)
  $expected = $end - $start + 1

  if ((Test-Path $out) -and ((Get-Item $out).Length -eq $expected)) {
    Write-Host ("Parte {0} ya completa" -f $i)
    continue
  }
  if (Test-Path $out) { Remove-Item $out -Force }

  $args = @(
    '-s', '-L', '--fail', '--retry', '100', '--retry-delay', '2', '--retry-all-errors',
    '--speed-time', '60', '--speed-limit', '1024',
    '-r', "$start-$end", '-o', $out, $url
  )
  Write-Host ("Descargando parte {0}: bytes {1}-{2}" -f $i, $start, $end)
  $procs += Start-Process -FilePath 'curl.exe' -ArgumentList $args -NoNewWindow -PassThru
}

foreach ($p in $procs) { $p.WaitForExit() }

for ($i = 0; $i -lt $n; $i++) {
  $start = $i * $partSize
  $end = [math]::Min(($i + 1) * $partSize - 1, $total - 1)
  if ($start -ge $total) { break }
  $out = Join-Path $dir ("part{0:D2}" -f $i)
  $expected = $end - $start + 1
  $actual = if (Test-Path $out) { (Get-Item $out).Length } else { 0 }
  if ($actual -ne $expected) { throw "Parte $i incompleta: $actual de $expected bytes" }
}

if (Test-Path $outFile) { Remove-Item $outFile -Force }
$fs = [System.IO.File]::Create($outFile)
try {
  for ($i = 0; $i -lt $n; $i++) {
    $p = Join-Path $dir ("part{0:D2}" -f $i)
    if (Test-Path $p) {
      $in = [System.IO.File]::OpenRead($p)
      try { $in.CopyTo($fs) } finally { $in.Close() }
    }
  }
} finally {
  $fs.Close()
}

$len = (Get-Item $outFile).Length
Write-Host ("ZIP final: {0} bytes (esperado {1})" -f $len, $total)
if ($len -ne $total) { throw 'El ZIP final no coincide con el tamaño esperado' }
Write-Host 'Descarga completa'
