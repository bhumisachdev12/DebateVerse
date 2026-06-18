$url  = "http://localhost:3000/api/debate"
$pass = 0
$fail = 0

function Check([string]$label, [string[]]$curlArgs, [int]$expected) {
    $raw    = & curl.exe --silent --write-out "|||%{http_code}" @curlArgs
    $parts  = $raw -split "\|\|\|"
    $body   = $parts[0].Trim()
    $code   = [int]$parts[1].Trim()
    $ok     = ($code -eq $expected)
    if ($ok) { $script:pass++ } else { $script:fail++ }
    $mark   = if ($ok) { "PASS" } else { "FAIL" }
    $color  = if ($ok) { "Green" } else { "Red" }
    Write-Host "  [$mark] $label  — HTTP $code (expected $expected)" -ForegroundColor $color
    if (-not $ok -and $body) {
        try { $j = $body | ConvertFrom-Json; Write-Host "         error.code: $($j.error.code)" -ForegroundColor DarkGray } catch {}
    }
    if ($ok -and $body) {
        try { $j = $body | ConvertFrom-Json; Write-Host "         error.code: $($j.error.code)" -ForegroundColor DarkGray } catch {}
    }
}

Write-Host ""
Write-Host "  DebateVerse — API Validation Tests" -ForegroundColor White
Write-Host "  ------------------------------------" -ForegroundColor DarkGray

# Validation: 400 cases
Check "Missing topic field"   @("-X","POST",$url,"-H","Content-Type: application/json","-d","{}") 400
Check "Empty topic (spaces)"  @("-X","POST",$url,"-H","Content-Type: application/json","-d","{`"topic`":`"   `"}") 400
Check "Topic too long 201c"   @("-X","POST",$url,"-H","Content-Type: application/json","-d","{`"topic`":`"$('A'*201)`"}") 400
Check "Invalid JSON body"     @("-X","POST",$url,"-H","Content-Type: application/json","-d","not-json") 400
Check "topic is a number"     @("-X","POST",$url,"-H","Content-Type: application/json","-d","{`"topic`":99}") 400
Check "topic is null"         @("-X","POST",$url,"-H","Content-Type: application/json","-d","{`"topic`":null}") 400

# Method: 405
Check "GET not allowed"       @("-X","GET",$url) 405
Check "PUT not allowed"       @("-X","PUT",$url) 405

# Page routes: 200
$home = & curl.exe --silent --write-out "|||%{http_code}" "http://localhost:3000/"
$homeCode = [int]($home -split "\|\|\|")[1].Trim()
$homeOk = $homeCode -eq 200
if ($homeOk) { $pass++ } else { $fail++ }
Write-Host "  [$(if($homeOk){'PASS'}else{'FAIL'})] Home page (/)  — HTTP $homeCode (expected 200)" -ForegroundColor $(if($homeOk){'Green'}else{'Red'})

$about = & curl.exe --silent --write-out "|||%{http_code}" "http://localhost:3000/about"
$aboutCode = [int]($about -split "\|\|\|")[1].Trim()
$aboutOk = $aboutCode -eq 200
if ($aboutOk) { $pass++ } else { $fail++ }
Write-Host "  [$(if($aboutOk){'PASS'}else{'FAIL'})] About page     — HTTP $aboutCode (expected 200)" -ForegroundColor $(if($aboutOk){'Green'}else{'Red'})

$nf = & curl.exe --silent --write-out "|||%{http_code}" "http://localhost:3000/does-not-exist"
$nfCode = [int]($nf -split "\|\|\|")[1].Trim()
$nfOk = $nfCode -eq 404
if ($nfOk) { $pass++ } else { $fail++ }
Write-Host "  [$(if($nfOk){'PASS'}else{'FAIL'})] 404 page       — HTTP $nfCode (expected 404)" -ForegroundColor $(if($nfOk){'Green'}else{'Red'})

Write-Host "  ------------------------------------" -ForegroundColor DarkGray
$color = if ($fail -eq 0) { "Green" } else { "Red" }
Write-Host "  $pass passed  |  $fail failed  |  $($pass+$fail) total" -ForegroundColor $color
Write-Host ""
