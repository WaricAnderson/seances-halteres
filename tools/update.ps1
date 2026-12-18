# Met à jour le catalogue des vidéos d'Oliver Sjöström et republie l'appli.
# Usage : .\tools\update.ps1            (met à jour, puis publie sur GitHub Pages)
#         .\tools\update.ps1 -NoPush    (met à jour sans publier)
#         .\tools\update.ps1 -Log       (écrit tout dans data\update.log : utilisé par la tâche planifiée)
param([switch]$NoPush, [switch]$Log)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
Set-Location $root
if ($Log) { Start-Transcript -Path "$root\data\update.log" -Append | Out-Null; Write-Host "=== $(Get-Date -Format 'yyyy-MM-dd HH:mm') ===" }
trap { Write-Host "ERREUR : $_"; if ($Log) { Stop-Transcript | Out-Null }; exit 1 }
$env:Path = [Environment]::GetEnvironmentVariable('Path','User') + ';' + [Environment]::GetEnvironmentVariable('Path','Machine')
$channel = 'https://www.youtube.com/@OliverSjostrom/videos'
$utf8 = New-Object System.Text.UTF8Encoding $false

Write-Host '1/4 Liste des vidéos de la chaîne…'
$flat = yt-dlp --flat-playlist --print "%(id)s`t%(duration)s`t%(view_count)s`t%(title)s" $channel 2>$null
if (-not $flat -or $flat.Count -lt 100) { throw "Liste vide ou incomplète ($($flat.Count) lignes) : YouTube a peut-être limité les requêtes, réessaie plus tard." }
[IO.File]::WriteAllLines("$root\data\catalog.tsv", [string[]]$flat, $utf8)

Write-Host '2/4 Détails (date, description) des nouvelles vidéos…'
$known = @{}
Get-Content "$root\data\full.tsv" -Encoding utf8 | ForEach-Object { $known[($_ -split "`t")[0]] = 1 }
$new = $flat | ForEach-Object { ($_ -split "`t")[0] } | Where-Object { $_.Length -eq 11 -and -not $known.ContainsKey($_) }
# On ne détaille que les 40 plus récentes inconnues pour éviter la limite de débit de YouTube
$new = @($new | Select-Object -First 40)
foreach ($id in $new) {
  $line = yt-dlp --skip-download --print "%(id)s`t%(upload_date)s`t%(duration)s`t%(view_count)s`t%(title)j`t%(description)j`t%(tags)j" "https://www.youtube.com/watch?v=$id" 2>$null
  if ($line) { [IO.File]::AppendAllLines("$root\data\full.tsv", [string[]]@($line), $utf8); Write-Host "   + $id" }
  Start-Sleep -Milliseconds 800
}
Write-Host "   $($new.Count) nouvelle(s) vidéo(s) détaillée(s)"

Write-Host '3/4 Génération de la page…'
node tools/build.mjs

Write-Host '4/4 Publication…'
git diff --quiet -- data/videos.json
if ($LASTEXITCODE -eq 0) {
  git checkout -q -- index.html data   # seule la date du pied de page aurait changé
  Write-Host 'Aucune nouvelle vidéo avec haltères : rien à publier.'; exit 0
}
node -e "const o=JSON.parse(require('child_process').execSync('git show HEAD:data/videos.json')).map(x=>x.id),n=require('./data/videos.json');n.filter(x=>!o.includes(x.id)).forEach(x=>console.log('   nouvelle : '+x.t))"
git add data index.html
git --no-pager diff --cached --stat
if ($NoPush) { Write-Host 'Changements prêts mais non publiés (-NoPush).'; exit 0 }
git commit -q -m "Catalogue mis à jour le $(Get-Date -Format 'yyyy-MM-dd')"
git push -q
Write-Host 'Publié : l''appli sera à jour d''ici une minute sur https://waricanderson.github.io/seances-halteres/'
