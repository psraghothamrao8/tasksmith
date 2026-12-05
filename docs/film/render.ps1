$ErrorActionPreference = "Stop"

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

$FfmpegPath = "C:\Users\Admin\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.2-full_build\bin\ffmpeg.exe"

Write-Host "[1/4] Synthesizing procedural audio..."
python scripts/make_audio.py
if ($LASTEXITCODE -ne 0) { throw "Audio synthesis failed" }

New-Item -ItemType Directory -Force -Path "out\stills" | Out-Null

Write-Host "[2/4] Rendering 12 QA stills..."
$MidFrames = @{
  "s01" = 165
  "s02" = 525
  "s03" = 1130
  "s04" = 1510
  "s05" = 1960
  "s06" = 2560
  "s07" = 2810
  "s08" = 3190
  "s09" = 3610
  "s10" = 3890
  "s11" = 4140
  "s12" = 4380
}
foreach ($key in ($MidFrames.Keys | Sort-Object)) {
  $frame = $MidFrames[$key]
  npx remotion still TasksmithFilm "out/stills/$key.png" --frame=$frame
  if ($LASTEXITCODE -ne 0) { throw "Still render failed for $key" }
}

Write-Host "[3/4] Rendering TasksmithFilm (1920x1080, 30fps, 4500f)..."
npx remotion render TasksmithFilm out/tasksmith_film.mp4 --codec=h264 --crf=18 --concurrency=2
if ($LASTEXITCODE -ne 0) { throw "TasksmithFilm render failed" }

$FilmSizeMB = (Get-Item "out/tasksmith_film.mp4").Length / 1MB
if ($FilmSizeMB -gt 90) {
  Write-Host "Re-encoding tasksmith_film.mp4 (size $([math]::Round($FilmSizeMB, 2)) MB > 90 MB)..."
  & $FfmpegPath -y -i out/tasksmith_film.mp4 -c:v libx264 -crf 22 -preset slow -c:a aac -b:a 192k out/tasksmith_film_reencoded.mp4
  if ($LASTEXITCODE -ne 0) { throw "ffmpeg re-encode failed" }
  Move-Item -Force out/tasksmith_film_reencoded.mp4 out/tasksmith_film.mp4
}

Write-Host "[4/4] Rendering TasksmithShort (1080x1920, 30fps, 450f) and thumbnail..."
npx remotion render TasksmithShort out/tasksmith_short.mp4 --codec=h264 --crf=20 --concurrency=2
if ($LASTEXITCODE -ne 0) { throw "TasksmithShort render failed" }

npx remotion still TasksmithFilm out/stills/thumb_src.png --frame=2560
if ($LASTEXITCODE -ne 0) { throw "Thumbnail still render failed" }
& $FfmpegPath -y -i out/stills/thumb_src.png -vf "scale=1280:720" out/thumbnail_1280x720.png
if ($LASTEXITCODE -ne 0) { throw "Thumbnail scale failed" }
Remove-Item -Force out/stills/thumb_src.png -ErrorAction SilentlyContinue

Write-Host "Done. Outputs in out/:"
Get-ChildItem out/*.mp4, out/*.png | Format-Table Name, Length -AutoSize
