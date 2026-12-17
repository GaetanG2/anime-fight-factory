param(
    [Parameter(Mandatory = $true)]
    [string]$InputFile,

    [Parameter(Mandatory = $true)]
    [string]$OutputFile,

    [double]$TrimStart = 0.55,

    [ValidateSet("tiktok-letterbox", "tiktok-blur", "native")]
    [string]$Format = "tiktok-letterbox",

    [string]$Handle = "@KanonClash"
)

$ErrorActionPreference = "Stop"

$ffmpeg = Get-Command ffmpeg -ErrorAction SilentlyContinue
if (-not $ffmpeg) {
    $fallback = "C:\Users\gaeta\ffmpeg-9.0.2-essentials_build\ffmpeg-9.0.2-essentials_build\bin\ffmpeg.exe"
    if (Test-Path $fallback) { $ffmpegPath = $fallback }
    else { throw "ffmpeg introuvable. Installe FFmpeg ou ajoute-le au PATH." }
} else {
    $ffmpegPath = $ffmpeg.Source
}

$outDir = Split-Path -Parent $OutputFile
if ($outDir -and -not (Test-Path $outDir)) { New-Item -ItemType Directory -Force -Path $outDir | Out-Null }

$safeHandle = $Handle -replace ":", "\:" -replace "'", ""
$trimArg = $TrimStart.ToString("0.00", [System.Globalization.CultureInfo]::InvariantCulture)

if ($Format -eq "tiktok-letterbox") {
    $vf = "scale=1080:-2:flags=lanczos,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,drawtext=text='$safeHandle':fontcolor=white:fontsize=50:x=(w-text_w)/2:y=290,drawtext=text='$safeHandle':fontcolor=white@0.28:fontsize=30:x=48:y=720"
    & $ffmpegPath -y -ss $trimArg -i $InputFile -vf $vf -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OutputFile
}
elseif ($Format -eq "tiktok-blur") {
    $fc = "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=25:5[bg];[0:v]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,drawtext=text='$safeHandle':fontcolor=white@0.45:fontsize=36:x=(w-text_w)/2:y=160"
    & $ffmpegPath -y -ss $trimArg -i $InputFile -filter_complex $fc -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OutputFile
}
else {
    $vf = "drawtext=text='$safeHandle':fontcolor=white@0.35:fontsize=28:x=36:y=36"
    & $ffmpegPath -y -ss $trimArg -i $InputFile -vf $vf -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OutputFile
}

Write-Host "Export termine : $OutputFile" -ForegroundColor Green
