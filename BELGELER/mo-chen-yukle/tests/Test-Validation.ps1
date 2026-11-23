$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '..\validation.ps1')

$cases = @(
    @{
        Name = 'impossible calendar date is rejected'
        Line = 'K-001 | (DOĞRULA: 2026-02-30) | sample'
        Today = '2026-11-23'
        Expected = 'Invalid'
    },
    @{
        Name = 'leap day is accepted'
        Line = 'K-001 | (DOĞRULA: 2024-02-29) | sample'
        Today = '2024-02-29'
        Expected = 'Current'
    },
    @{
        Name = 'current date is accepted'
        Line = 'K-001 | (DOĞRULA: 2026-11-23) | sample'
        Today = '2026-11-23'
        Expected = 'Current'
    },
    @{
        Name = 'empty date is rejected'
        Line = 'K-001 | (DOĞRULA: ) | sample'
        Today = '2026-11-23'
        Expected = 'Invalid'
    },
    @{
        Name = 'wrong date format is rejected'
        Line = 'K-001 | (DOĞRULA: 23.11.2026) | sample'
        Today = '2026-11-23'
        Expected = 'Invalid'
    },
    @{
        Name = 'valid past date is marked expired'
        Line = 'K-001 | (DOĞRULA: 2026-11-22) | sample'
        Today = '2026-11-23'
        Expected = 'Expired'
    },
    @{
        Name = 'missing closing parenthesis is rejected'
        Line = 'K-001 | (DOĞRULA: 2026-11-23 | sample'
        Today = '2026-11-23'
        Expected = 'Invalid'
    }
)

$failures = @()
foreach ($case in $cases) {
    $actual = Get-DogrulaRecordStatus -Line $case.Line -Label 'DOĞRULA' -Today $case.Today
    if ($actual.Status -ne $case.Expected) {
        $failures += "$($case.Name): expected $($case.Expected), got $($actual.Status)"
        Write-Error $failures[-1] -ErrorAction Continue
    } else {
        Write-Host "[PASS] $($case.Name)"
    }
}

if ($failures.Count -gt 0) {
    throw "$($failures.Count) date validation regression test(s) failed."
}

Write-Host "All $($cases.Count) date validation regression tests passed."
