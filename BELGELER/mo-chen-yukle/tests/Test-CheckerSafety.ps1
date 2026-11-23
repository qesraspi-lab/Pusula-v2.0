$ErrorActionPreference = 'Stop'

$sourceRoot = Split-Path -Parent $PSScriptRoot
$tempRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("mochen-checker-test-" + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null

try {
    Copy-Item (Join-Path $sourceRoot 'check.ps1') $tempRoot
    Copy-Item (Join-Path $sourceRoot 'validation.ps1') $tempRoot
    Copy-Item (Join-Path $sourceRoot 'DURUM.md') $tempRoot

    $testDir = Join-Path $tempRoot 'tests'
    New-Item -ItemType Directory -Path $testDir -Force | Out-Null

    @'
@{
    PyExe = 'cmd.exe'
    PyArgs = @('/c')
    TestFiles = @('tests\runner.cmd')
}
'@ | Set-Content -LiteralPath (Join-Path $tempRoot 'check.config.psd1') -Encoding ASCII

    @'
@echo off
echo %MOCHEN_TEST_DATA_DIR%> "%~dp0..\test-data-path.txt"
exit /b 7
'@ | Set-Content -LiteralPath (Join-Path $testDir 'runner.cmd') -Encoding ASCII

    Push-Location $tempRoot
    try {
        $defaultOutput = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $tempRoot 'check.ps1') -SkipLint 2>&1 | Out-String
        $defaultExitCode = $LASTEXITCODE
        if ($defaultExitCode -eq 0) {
            throw 'Checker returned success even though the test gate blocked execution.'
        }
        if ($defaultOutput -notmatch 'Testler varsayilan olarak engellendi') {
            throw 'Default safety gate did not report that tests were blocked.'
        }
        if (Test-Path -LiteralPath (Join-Path $tempRoot 'test-data-path.txt')) {
            throw 'A test command ran without explicit isolation-risk opt-in.'
        }
        Write-Host '[PASS] tests are blocked without explicit opt-in'

        $optInOutput = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $tempRoot 'check.ps1') -SkipLint -AllowUnisolatedTests 2>&1 | Out-String
        $optInExitCode = $LASTEXITCODE
        $pathMarker = Join-Path $tempRoot 'test-data-path.txt'
        if (-not (Test-Path -LiteralPath $pathMarker)) {
            throw "Explicit opt-in did not invoke the configured test command. Output: $optInOutput"
        }
        if ($optInExitCode -eq 0) {
            throw 'The deliberately failing test command unexpectedly returned success.'
        }

        $testDataPath = (Get-Content -LiteralPath $pathMarker -Raw).Trim()
        if ([string]::IsNullOrWhiteSpace($testDataPath)) {
            throw 'The test command did not receive MOCHEN_TEST_DATA_DIR.'
        }
        if (Test-Path -LiteralPath $testDataPath) {
            throw 'Temporary test data directory was not removed by the finally block.'
        }
        Write-Host '[PASS] explicit opt-in passes the temporary data directory'
        Write-Host '[PASS] temporary data directory is removed after a failing test'
    } finally {
        Pop-Location
    }
} finally {
    if (Test-Path -LiteralPath $tempRoot) {
        Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Write-Host 'All checker safety integration tests passed.'
exit 0
