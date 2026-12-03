$fontDirectory = Join-Path $PSScriptRoot '../public/fonts/sece'
New-Item -ItemType Directory -Force -Path $fontDirectory | Out-Null
$fontCss = [IO.File]::ReadAllText((Join-Path $PSScriptRoot '../artifacts/scroll-audit/google-fonts.css'))
$fontUrls = [regex]::Matches($fontCss, 'https://fonts\.gstatic\.com/[^)]+') | ForEach-Object Value | Select-Object -Unique
$fontIndex = 0
foreach ($fontUrl in $fontUrls) {
  $fontIndex++
  $fontName = 'font-{0:d2}.ttf' -f $fontIndex
  Invoke-WebRequest -Uri $fontUrl -UseBasicParsing -TimeoutSec 30 -OutFile (Join-Path $fontDirectory $fontName)
  $fontCss = $fontCss.Replace($fontUrl, '/fonts/sece/' + $fontName)
}
[IO.File]::WriteAllText((Join-Path $fontDirectory 'fonts.css'), $fontCss)
foreach ($family in @('bricolagegrotesque','instrumentserif','sora')) {
  Invoke-WebRequest -Uri ('https://raw.githubusercontent.com/google/fonts/main/ofl/' + $family + '/OFL.txt') -UseBasicParsing -TimeoutSec 30 -OutFile (Join-Path $fontDirectory ($family + '-OFL.txt'))
}
