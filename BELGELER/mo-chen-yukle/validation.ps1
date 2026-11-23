function Test-IsoDate {
    [CmdletBinding()]
    param(
        [AllowNull()]
        [string]$Value
    )

    if ([string]::IsNullOrWhiteSpace($Value) -or $Value -cnotmatch '^\d{4}-\d{2}-\d{2}$') {
        return $false
    }

    $parsedDate = [datetime]::MinValue
    return [datetime]::TryParseExact(
        $Value,
        'yyyy-MM-dd',
        [System.Globalization.CultureInfo]::InvariantCulture,
        [System.Globalization.DateTimeStyles]::None,
        [ref]$parsedDate
    )
}

function Get-DogrulaRecordStatus {
    [CmdletBinding()]
    param(
        [AllowEmptyString()]
        [string]$Line,

        [string]$Label = 'DOĞRULA',

        [string]$Today = (Get-Date -Format 'yyyy-MM-dd')
    )

    $labelPattern = [regex]::Escape($Label)
    $tagPattern = '\\(\\s*' + $labelPattern + '\\b'
    $tagMatch = [regex]::Match($Line, $tagPattern)
    if (-not $tagMatch.Success) {
        return [pscustomobject]@{
            Found = $false
            Status = 'Missing'
            Date = $null
        }
    }

    $recordPattern = '^\\(\\s*' + $labelPattern + '\\s*:\\s*([^\\)]*)\\)'
    $recordMatch = [regex]::Match($Line.Substring($tagMatch.Index), $recordPattern)

    if (-not $recordMatch.Success) {
        return [pscustomobject]@{
            Found = $true
            Status = 'Invalid'
            Date = $null
        }
    }

    $dateValue = $recordMatch.Groups[1].Value.Trim()
    if (-not (Test-IsoDate $dateValue) -or -not (Test-IsoDate $Today)) {
        return [pscustomobject]@{
            Found = $true
            Status = 'Invalid'
            Date = $dateValue
        }
    }

    $status = if ($Today -gt $dateValue) { 'Expired' } else { 'Current' }
    return [pscustomobject]@{
        Found = $true
        Status = $status
        Date = $dateValue
    }
}
