$base = "http://localhost:3000/api/debate"

function Invoke-Test {
  param([string]$Label, [string]$Body, [int]$Expected)

  Write-Host "`n--- $Label ---" -ForegroundColor Cyan
  try {
    $r    = Invoke-WebRequest -Uri $base -Method POST -ContentType "application/json" -Body $Body -TimeoutSec 10
    $code = [int]$r.StatusCode
    $j    = $r.Content | ConvertFrom-Json
    $ok   = $code -eq $Expected
    Write-Host "Status : $code  (expected $Expected)  $(if($ok){'✓'}else{'✗'})" -ForegroundColor $(if($ok){'Green'}else{'Red'})
    if ($j.success) { Write-Host "success: true" }
    else            { Write-Host "code   : $($j.error.code)`nmessage: $($j.error.message)" }
  }
  catch {
    $code = [int]$_.Exception.Response.StatusCode
    $sr   = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
    $j    = $sr.ReadToEnd() | ConvertFrom-Json
    $ok   = $code -eq $Expected
    Write-Host "Status : $code  (expected $Expected)  $(if($ok){'✓'}else{'✗'})" -ForegroundColor $(if($ok){'Green'}else{'Red'})
    Write-Host "code   : $($j.error.code)"
    Write-Host "message: $($j.error.message)"
  }
}

# ── Validation tests (no Gemini call needed) ──────────────────────────────────
Invoke-Test "Missing topic field"    '{}'                                    400
Invoke-Test "Empty topic"            '{"topic":"   "}'                       400
Invoke-Test "Topic too long (201c)"  "{`"topic`":`"$('A'*201)`"}"           400
Invoke-Test "Invalid JSON body"      'not-valid-json'                        400
Invoke-Test "topic is a number"      '{"topic":42}'                          400

# ── Method test ───────────────────────────────────────────────────────────────
Write-Host "`n--- GET not allowed ---" -ForegroundColor Cyan
try {
  Invoke-WebRequest -Uri $base -Method GET -TimeoutSec 5 | Out-Null
  Write-Host "Status : 200  ✗  (expected 405)" -ForegroundColor Red
}
catch {
  $code = [int]$_.Exception.Response.StatusCode
  $ok   = $code -eq 405
  Write-Host "Status : $code  (expected 405)  $(if($ok){'✓'}else{'✗'})" -ForegroundColor $(if($ok){'Green'}else{'Yellow'})
}

Write-Host "`n=== All validation tests complete ===" -ForegroundColor White
