# ============================================================================
# ASWI AVX - Automatic Google Play Store App Sync Script (Windows PowerShell)
# Run this script anytime you publish a new app on Google Play Store:
#   powershell -ExecutionPolicy Bypass -File .\sync-playstore.ps1
# ============================================================================

$ErrorActionPreference = "Stop"
$workspace = Split-Path -Parent $MyInvocation.MyCommand.Path
$jsonPath = Join-Path $workspace "playstore-apps.json"
$iconsDir = Join-Path $workspace "assets\icons"
$devUrl = "https://play.google.com/store/apps/developer?id=ASWI+AVX&hl=en_IN"

if (-not (Test-Path $iconsDir)) {
  New-Item -ItemType Directory -Path $iconsDir -Force | Out-Null
}

function Get-Utf8Page([string]$url) {
  $wc = New-Object System.Net.WebClient
  $wc.Encoding = [System.Text.Encoding]::UTF8
  $wc.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36")
  $wc.Headers.Add("Accept-Language", "en-IN,en;q=0.9")
  return $wc.DownloadString($url)
}

Write-Host "Syncing apps from $devUrl ..." -ForegroundColor Cyan
$devPage = Get-Utf8Page $devUrl

$pkgMatches = [regex]::Matches($devPage, '/store/apps/details\?id=([a-zA-Z0-9_.]+)')
$packageIds = $pkgMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique

if (-not $packageIds -or $packageIds.Count -eq 0) {
  Write-Warning "No public package IDs were parsed from the developer page. Keeping existing playstore-apps.json."
  exit 0
}

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$existingApps = @{}
if (Test-Path $jsonPath) {
  $rawJson = [System.IO.File]::ReadAllText($jsonPath, $utf8NoBom)
  $oldData = $rawJson | ConvertFrom-Json
  foreach ($a in $oldData.apps) {
    $key = if ($a.packageId) { $a.packageId } else { $a.id }
    $existingApps[$key] = $a
  }
}

$syncedApps = @()
$tones = @("cyan", "emerald", "indigo")
$toneIdx = 0

foreach ($pkg in $packageIds) {
  $detailUrl = "https://play.google.com/store/apps/details?id=$pkg&hl=en_IN"
  Write-Host "  Fetching $pkg ..."
  $html = Get-Utf8Page $detailUrl

  $title = $pkg
  if ($html -match '<meta property="og:title" content="([^"]+)"') {
    $decodedTitle = [System.Net.WebUtility]::HtmlDecode($matches[1])
    $title = ($decodedTitle -replace '\s*[-\u2013\u2014]\s*Apps on Google Play$', '').Trim()
  }

  $shortDesc = "Android utility app published by ASWI AVX on Google Play."
  if ($html -match '<meta name="description" content="([^"]+)"') {
    $shortDesc = [System.Net.WebUtility]::HtmlDecode($matches[1]).Trim()
  }

  $remoteIcon = ""
  if ($html -match '<meta property="og:image" content="([^"]+)"') {
    $remoteIcon = $matches[1] -replace '=s\d+.*$', '=w240-h240-rw'
  }

  $appId = ($pkg -replace '\.', '-')
  $localIconRel = ""
  if ($remoteIcon) {
    try {
      $iconFile = Join-Path $iconsDir "$appId.webp"
      $wcIcon = New-Object System.Net.WebClient
      $wcIcon.DownloadFile($remoteIcon, $iconFile)
      $localIconRel = "assets/icons/$appId.webp"
    } catch {
      $localIconRel = $remoteIcon
    }
  }

  $existing = $existingApps[$pkg]
  $tone = if ($existing -and $existing.badgeTone) { $existing.badgeTone } else { $tones[$toneIdx % $tones.Count] }
  $toneIdx += 1

  $appObj = [ordered]@{
    id = $appId
    packageId = $pkg
    title = $title
    category = "mobile"
    badge = if ($existing -and $existing.badge) { $existing.badge } else { "PLAY STORE | APP" }
    badgeTone = $tone
    version = if ($existing -and $existing.version) { $existing.version } else { "Live" }
    iconUrl = if ($localIconRel) { $localIconRel } elseif ($existing -and $existing.iconUrl) { $existing.iconUrl } else { "" }
    playStoreUrl = $detailUrl
    shortDesc = if ($existing -and $existing.shortDesc) { $existing.shortDesc } else { $shortDesc }
    features = if ($existing -and $existing.features) { $existing.features } else {
      @(
        "Published officially by ASWI AVX on Google Play Store",
        "Fast, lightweight utility experience built for Android",
        "Tap Open on Google Play to install directly"
      )
    }
    metrics = if ($existing -and $existing.metrics) { $existing.metrics } else {
      @(
        @{ label = "Developer"; value = "ASWI AVX" },
        @{ label = "Source"; value = "Google Play" },
        @{ label = "Platform"; value = "Android" }
      )
    }
    tags = if ($existing -and $existing.tags) { $existing.tags } else { @("Android", "Play Store", "ASWI AVX") }
  }

  $syncedApps += $appObj
}

foreach ($key in $existingApps.Keys) {
  $item = $existingApps[$key]
  if (-not $item.packageId) {
    $syncedApps += $item
  }
}

$output = [ordered]@{
  developerId = "ASWI AVX"
  developerUrl = $devUrl
  lastSynced = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ssK")
  apps = $syncedApps
}

$jsonOut = $output | ConvertTo-Json -Depth 6
[System.IO.File]::WriteAllText($jsonPath, $jsonOut, $utf8NoBom)
Write-Host "Done! Updated $jsonPath with $($syncedApps.Count) apps." -ForegroundColor Green
