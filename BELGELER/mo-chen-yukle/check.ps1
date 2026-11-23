# SINIR: Rapor eder, duzeltmez; onay uretmez. check.ps1 DURUM.md butunlugunu ve Python projelerini denetler. Testler, izolasyonlari kullanici tarafindan acikca yetkilendirilmedikce varsayilan olarak calistirilmaz.
param(
    [switch]$DurumOnly,
    [switch]$SkipLint,
    [switch]$SkipTests,
    [switch]$AllowNoTests,
    [switch]$AllowUnisolatedTests,
    [string]$Compare = ""
)

$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

# --- PROJE YAPILANDIRMASI ---
$DurumPath = "DURUM.md"
$PyExe = "py"
$PyArgs = @("-3.12")

# DersPlan gibi ozel test listesi olan projelerde doldur; bossa tests\ otomatik aranir.
$TestFiles = @()

$ExcludeDirs = @("arsiv", "arsiv_eski", "arsiv_yamalar", "dist", "build", ".git", "__pycache__", ".venv", "venv", "node_modules")

# Istege bagli yapilandirma dosyasi (script'i degistirmeden proje ayari): check.config.psd1
$ConfigPath = "check.config.psd1"
if (Test-Path $ConfigPath) {
    $cfg = Import-PowerShellDataFile $ConfigPath
    if ($cfg.ContainsKey("DurumPath"))   { $DurumPath = $cfg["DurumPath"] }
    if ($cfg.ContainsKey("PyExe"))       { $PyExe = $cfg["PyExe"]; $PyArgs = @() }
    if ($cfg.ContainsKey("PyArgs"))      { $PyArgs = @($cfg["PyArgs"]) }
    if ($cfg.ContainsKey("TestFiles"))   { $TestFiles = @($cfg["TestFiles"]) }
    if ($cfg.ContainsKey("ExcludeDirs")) { $ExcludeDirs = @($cfg["ExcludeDirs"]) }
}
$BaseRoot = $PWD.Path.TrimEnd('\', '/')

$Errors = New-Object System.Collections.Generic.List[string]
$Warnings = New-Object System.Collections.Generic.List[string]

function Add-Err([string]$msg) {
    $Errors.Add($msg)
    Write-Host "[HATA] $msg" -ForegroundColor Red
}

function Add-Warn([string]$msg) {
    $Warnings.Add($msg)
    Write-Host "[UYARI] $msg" -ForegroundColor Yellow
}

function Add-Ok([string]$msg) {
    Write-Host "[TAMAM] $msg" -ForegroundColor Green
}

$ValidationPath = Join-Path $PSScriptRoot "validation.ps1"
if (-not (Test-Path -LiteralPath $ValidationPath)) {
    throw "Dogrulama yardimcisi bulunamadi: $ValidationPath"
}
. $ValidationPath

function Is-Excluded([string]$fullPath) {
    $relPath = $fullPath
    if ($fullPath.StartsWith($BaseRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
        $relPath = $fullPath.Substring($BaseRoot.Length).TrimStart('\', '/')
    }
    foreach ($dir in $ExcludeDirs) {
        $escaped = [regex]::Escape($dir)
        if ($relPath -match "(?:^|[\\/])$escaped(?:[\\/]|$)") {
            return $true
        }
    }
    return $false
}

# ==========================================================
# 1. DURUM.MD BUTUNLUK, KIMLIK VE SAYAC KONTROLU
# ==========================================================
$PreviousTestMode = $env:MOCHEN_TEST_MODE
$PreviousTestDataDir = $env:MOCHEN_TEST_DATA_DIR
$PreviousPyCache = $env:PYTHONPYCACHEPREFIX
$TestDataRoot = $null
$scriptExitCode = 0

try {
    if (-not $DurumOnly) {
        $TestDataRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("mo-chen-tests-" + [guid]::NewGuid().ToString("N"))
        New-Item -ItemType Directory -Path $TestDataRoot -Force | Out-Null
        $env:PYTHONPYCACHEPREFIX = Join-Path $TestDataRoot "pycache"
        if ($AllowUnisolatedTests -and -not $SkipTests) {
            $env:MOCHEN_TEST_MODE = "1"
            $env:MOCHEN_TEST_DATA_DIR = Join-Path $TestDataRoot "test-data"
            New-Item -ItemType Directory -Path $env:MOCHEN_TEST_DATA_DIR -Force | Out-Null
        }
    }

Write-Host "`n=== 1. DURUM.md Denetimi ===" -ForegroundColor Cyan

if (-not (Test-Path $DurumPath)) {
    Add-Err "$DurumPath bulunamadi."
} else {
    $lines = [System.IO.File]::ReadAllLines((Resolve-Path $DurumPath), [System.Text.Encoding]::UTF8)

    # Unicode sabitleri (BOM bagimsiz eslesme)
    $L_Surum      = "S\u00FCr\u00FCm"
    $L_Kayitlar   = "Kay\u0131tlar"
    $L_KESIN      = "KES\u0130N"
    $L_DOGRULANDI = "DO\u011ERULANDI"
    $L_VARSAYIM   = "VARSAYIM"
    $L_DENENECEK  = "DENENECEK"
    $L_IPTAL      = "\u0130PTAL"
    $L_ACIK       = "A\u00C7IK"
    $L_TAMAM      = "TAMAM"
    $L_ARSIV      = "AR\u015E\u0130V"
    $L_AC         = "A\u00C7"
    $L_Calisma    = "\u00C7al\u0131\u015Fma Kurallar\u0131"
    $L_ArsivBas   = "Ar\u015Fiv"
    $L_Dogrula    = "DO\u011ERULA"
    $L_Kullanici  = "Kullan\u0131c\u0131"

    # 1.1 Kimlik satiri
    $headerVersion = $null
    $headerStatus = $null
    $headerApproved = $null
    $headerLine = $lines | Where-Object { $_ -match "^YZSS:\s*" } | Select-Object -First 1

    if (-not $headerLine) {
        Add-Err "YZSS kimlik satiri bulunamadi."
    } else {
        $rxHeader = [regex]::Match(
            $headerLine,
            "^YZSS:\s*\d+\.\d+\s*\|\s*$L_Surum`:\s*([^|]+?)\s*\|\s*Durum:\s*([^|]+?)\s*\|\s*Taban:\s*([^|]+?)\s*\|\s*Tarih:\s*([^|]+?)\s*\|\s*Kaynak:\s*([^|]+?)\s*\|\s*Onay:\s*(.+?)\s*$"
        )
        if (-not $rxHeader.Success) {
            Add-Err "Kimlik satiri bicimi gecersiz: $headerLine"
        } else {
            $headerVersion  = $rxHeader.Groups[1].Value.Trim()
            $headerStatus   = $rxHeader.Groups[2].Value.Trim()
            $taban          = $rxHeader.Groups[3].Value.Trim()
            $tarih          = $rxHeader.Groups[4].Value.Trim()
            $headerApproved = $rxHeader.Groups[6].Value.Trim()

            if ($headerVersion -notmatch "^v\d{3}$") {
                Add-Err "Surum bicimi gecersiz ('$headerVersion', beklenen 'vNNN')."
            }
            if ($headerStatus -notmatch "^(TASLAK|ONAYLI)$") {
                Add-Err "Durum gecersiz ('$headerStatus', yalniz 'TASLAK' veya 'ONAYLI' olabilir)."
            }
            if ($taban -notmatch "^(v\d{3}|yok)$") {
                Add-Err "Taban gecersiz ('$taban', beklenen 'vNNN' veya 'yok')."
            }
            if ($headerVersion -match "^v(\d{3})$" -and $taban -match "^v(\d{3})$") {
                if ([int]$taban.Substring(1) -ge [int]$headerVersion.Substring(1)) {
                    Add-Err "Taban ('$taban') Surum'den ('$headerVersion') kucuk olmali."
                }
            }
            if ($tarih -notmatch "^\d{4}-\d{2}-\d{2}$") {
                Add-Err "Tarih bicimi gecersiz ('$tarih', beklenen 'YYYY-MM-DD')."
            } elseif (-not (Test-IsoDate $tarih)) {
                Add-Err "Tarih takvimde bulunmuyor ('$tarih')."
            }
            if ($headerStatus -eq "ONAYLI") {
                if ($headerApproved -notmatch "^\d{4}-\d{2}-\d{2}$") {
                    Add-Err "ONAYLI dosyada Onay tarihi 'YYYY-MM-DD' olmalidir ('$headerApproved')."
                } elseif (-not (Test-IsoDate $headerApproved)) {
                    Add-Err "Onay tarihi takvimde bulunmuyor ('$headerApproved')."
                }
            }
            if ($headerStatus -eq "TASLAK" -and $headerApproved -ne "yok") {
                Add-Err "TASLAK dosyada Onay alani 'yok' olmalidir ('$headerApproved')."
            }
        }
    }

    # 1.2 Dosya sonu isareti
    $lastNonEmpty = ($lines | Where-Object { $_.Trim() -ne "" } | Select-Object -Last 1)
    if (-not $lastNonEmpty) {
        Add-Err "DURUM.md bos."
    } else {
        $rxEnd = [regex]::Match($lastNonEmpty.Trim(), "^=== DURUM SONU ([^\s=]+) ===$")
        if (-not $rxEnd.Success) {
            Add-Err "Dosya sonu isareti eksik veya bozuk: '$lastNonEmpty'"
        } elseif ($headerVersion -and $rxEnd.Groups[1].Value -ne $headerVersion) {
            Add-Err "Dosya sonu surumu ('$($rxEnd.Groups[1].Value)') kimlik surumuyle ('$headerVersion') uyusmuyor."
        }
    }

    # 1.3 Sayac satiri
    $declared = @{}
    $countLine = $lines | Where-Object { [regex]::IsMatch($_, "^$L_Kayitlar`:") } | Select-Object -First 1
    if (-not $countLine) {
        Add-Err "Kayitlar sayac satiri bulunamadi."
    } else {
        $rxCounts = [regex]::Match(
            $countLine,
            "$L_KESIN=(\d+)\s*\|\s*$L_DOGRULANDI=(\d+)\s*\|\s*$L_VARSAYIM=(\d+)\s*\|\s*$L_DENENECEK=(\d+)\s*\|\s*$L_IPTAL=(\d+)\s*\|\s*$L_ACIK=(\d+)\s*\|\s*$L_TAMAM=(\d+)\s*\|\s*$L_ARSIV=(\d+)"
        )
        if (-not $rxCounts.Success) {
            Add-Err "Kayitlar sayac satiri bicimi gecersiz: $countLine"
        } else {
            $declared["KESIN"]      = [int]$rxCounts.Groups[1].Value
            $declared["DOGRULANDI"] = [int]$rxCounts.Groups[2].Value
            $declared["VARSAYIM"]   = [int]$rxCounts.Groups[3].Value
            $declared["DENENECEK"]  = [int]$rxCounts.Groups[4].Value
            $declared["IPTAL"]      = [int]$rxCounts.Groups[5].Value
            $declared["ACIK"]       = [int]$rxCounts.Groups[6].Value
            $declared["TAMAM"]      = [int]$rxCounts.Groups[7].Value
            $declared["ARSIV"]      = [int]$rxCounts.Groups[8].Value
        }
    }

    # 1.4 Bolum bazli sayim ve kimlik tutarliligi
    $actual = @{
        "KESIN" = 0; "DOGRULANDI" = 0; "VARSAYIM" = 0; "DENENECEK" = 0
        "IPTAL" = 0; "ACIK" = 0; "TAMAM" = 0; "ARSIV" = 0
    }
    $kIds = New-Object System.Collections.Generic.List[int]
    $seenK = @{}
    $seenAC = @{}
    $hasRulesSection = $false
    $rulesContentLines = 0
    $section = ""
    $foundSections = @{}
    $notes8 = 0
    $todayStr = (Get-Date -Format "yyyy-MM-dd")

    foreach ($line in $lines) {
        if ($line -match "^##\s+(.+)$") {
            $secTitle = $Matches[1].Trim()
            if ($secTitle -match "^(\d)\.") { $foundSections[$Matches[1]] = $true }
            if ($secTitle -match "^2\.") { $section = "KARARLAR" }
            elseif ($secTitle -match "^5\.") { $section = "ACIK" }
            elseif ($secTitle -match "^6\.") { $section = "TAMAM" }
            elseif ([regex]::IsMatch($secTitle, "^7\.\s*$L_Calisma")) {
                $section = "KURALLAR"
                $hasRulesSection = $true
            }
            elseif ($secTitle -match "^8\.") { $section = "NOTLAR" }
            elseif ([regex]::IsMatch($secTitle, "^$L_ArsivBas\b")) { $section = "ARSIV" }
            else { $section = "DIGER" }
            continue
        }

        # Olasi gizli bilgi taramasi (deger yazdirilmaz)
        if ($line -match "(?i)(api[_-]?key|password|parola|token|secret)\s*[:=]\s*\S{8,}" -or $line -match "sk-[A-Za-z0-9]{20,}" -or $line -match "AKIA[0-9A-Z]{16}") {
            Add-Warn "Olasi gizli bilgi iceren satir (deger gosterilmedi): '$($line.Substring(0, [Math]::Min(30, $line.Length)))...'"
        }

        # DOĞRULA kaydini bagimsiz ve regresyon testli yardimciyla denetle.
        $dogResult = Get-DogrulaRecordStatus -Line $line -Label $L_Dogrula -Today $todayStr
        if ($dogResult.Status -eq "Invalid") {
            Add-Err "DOĞRULA kaydi gecersiz: $($line.Trim())"
        } elseif ($dogResult.Status -eq "Expired") {
            Add-Warn "Suresi gecmis DOĞRULA kaydi ($($dogResult.Date)): $($line.Trim())"
        }

        if ($section -eq "KARARLAR") {
            $rxK = [regex]::Match($line, "^(?:-\s*)?(K-(\d{3}))\s*\|\s*\[($L_KESIN|$L_DOGRULANDI|$L_VARSAYIM|$L_DENENECEK|$L_IPTAL)\](?:\s*\|\s*([^|]*))?")
            if ($rxK.Success) {
                $kCode   = $rxK.Groups[1].Value
                $kNum    = [int]$rxK.Groups[2].Value
                $kTag    = $rxK.Groups[3].Value
                $kSource = $rxK.Groups[4].Value

                if ($seenK.ContainsKey($kCode)) {
                    Add-Err "Yinelenen karar kimligi: $kCode"
                } else {
                    $seenK[$kCode] = $true
                    $kIds.Add($kNum)
                }

                if ($kSource -notmatch "^\s*\(KAYNAK:") {
                    Add-Err "Kaynak sutunu '(KAYNAK: ...)' bicimiyle baslamali ($kCode)."
                }

                if ([regex]::IsMatch($kTag, "^$L_KESIN$")) {
                    $actual["KESIN"]++
                    if ($kSource -notmatch "^\s*\(KAYNAK:.*$L_Kullanici") {
                        Add-Err "Dayanak kontrolu: [KESIN] kaydin '(KAYNAK: ...)' sutunu 'Kullanici' icermiyor ($kCode)."
                    }
                }
                elseif ([regex]::IsMatch($kTag, "^$L_DOGRULANDI$")) { $actual["DOGRULANDI"]++ }
                elseif ([regex]::IsMatch($kTag, "^$L_VARSAYIM$"))   { $actual["VARSAYIM"]++ }
                elseif ([regex]::IsMatch($kTag, "^$L_DENENECEK$"))  { $actual["DENENECEK"]++ }
                elseif ([regex]::IsMatch($kTag, "^$L_IPTAL$"))      { $actual["IPTAL"]++ }
            }
            elseif ($line -match "^(?:-\s*)?K-") {
                Add-Err "Bicimi bozuk karar satiri (sayilmadi): $($line.Trim().Substring(0, [Math]::Min(60, $line.Trim().Length)))"
            }
        }
        elseif ($section -eq "ACIK") {
            $rxOpen = [regex]::Match($line, "^-\s*\[\s\]\s*($L_AC-\d{3})\b")
            if ($rxOpen.Success) {
                $acCode = $rxOpen.Groups[1].Value
                if ($seenAC.ContainsKey($acCode)) { Add-Err "Yinelenen is kimligi: $acCode" }
                else { $seenAC[$acCode] = $true }
                $actual["ACIK"]++
            }
            elseif ([regex]::IsMatch($line, "^-\s*\[[xX]\]\s*$L_AC-\d{3}\b")) {
                Add-Err "Bolum 5 (Acik Isler) icinde tamamlanmis [x] kayit var: $($line.Trim())"
            }
            elseif ($line -match "^-\s*\[[ xX]\]") {
                Add-Err "Bicimi bozuk is satiri (sayilmadi): $($line.Trim().Substring(0, [Math]::Min(60, $line.Trim().Length)))"
            }
        }
        elseif ($section -eq "TAMAM") {
            $rxDone = [regex]::Match($line, "^-\s*\[[xX]\]\s*($L_AC-\d{3})\b")
            if ($rxDone.Success) {
                $acCode = $rxDone.Groups[1].Value
                if ($seenAC.ContainsKey($acCode)) { Add-Err "Yinelenen is kimligi: $acCode" }
                else { $seenAC[$acCode] = $true }
                $actual["TAMAM"]++
            }
            elseif ([regex]::IsMatch($line, "^-\s*\[\s\]\s*$L_AC-\d{3}\b")) {
                Add-Err "Bolum 6 (Tamamlanan Isler) icinde acik [ ] kayit var: $($line.Trim())"
            }
            elseif ($line -match "^-\s*\[[ xX]\]") {
                Add-Err "Bicimi bozuk is satiri (sayilmadi): $($line.Trim().Substring(0, [Math]::Min(60, $line.Trim().Length)))"
            }
        }
        elseif ($section -eq "KURALLAR") {
            if ($line.Trim() -ne "" -and $line -notmatch "^===") {
                $rulesContentLines++
            }
        }
        elseif ($section -eq "NOTLAR") {
            if ($line -match "^-\s*v\d{3}\b") { $notes8++ }
        }
        elseif ($section -eq "ARSIV") {
            $rxArc = [regex]::Match($line, "^(?:-\s*)?(?:\[[ xX]\]\s*)?(K-(\d{3})(?=\s*\|)|$L_AC-\d{3}(?=\s*:))")
            if ($rxArc.Success) {
                $id = $rxArc.Groups[1].Value
                if ($id -like "K-*") {
                    $rxTag = [regex]::Match($line, "^(?:-\s*)?K-\d{3}\s*\|\s*\[([^\]]+)\]")
                    if (-not $rxTag.Success -or -not [regex]::IsMatch($rxTag.Groups[1].Value, "^$L_IPTAL$")) {
                        Add-Err "Arsive yalniz [IPTAL] kararlar tasinabilir (YZSS 5.5): $id"
                    }
                } elseif ($line -match "^(?:-\s*)?\[ \]") {
                    Add-Err "Arsivde acik is [ ] olamaz; yalniz tamamlanmis [x] is tasinabilir: $id"
                } elseif ($line -notmatch "^-\s*\[[xX]\]") {
                    Add-Err "Arsivdeki is kaydi '- [x] AC-nnn:' bicimiyle yazilmali: $id"
                }
                if ($id -like "K-*") {
                    if ($seenK.ContainsKey($id)) { Add-Err "Arsivde yinelenen karar kimligi: $id" }
                    else { $seenK[$id] = $true; $kIds.Add([int]$rxArc.Groups[2].Value) }
                } else {
                    if ($seenAC.ContainsKey($id)) { Add-Err "Arsivde yinelenen is kimligi: $id" }
                    else { $seenAC[$id] = $true }
                }
                $actual["ARSIV"]++
            }
            elseif ($line -match "^(?:-\s*)?(?:\[[ xX]\]\s*)?(?:K|A[C\u00C7])-\d") {
                Add-Err "Arsivde bicimi bozuk kimlikli satir (kayit sayilmadi; arsiv notlari kimlikle baslamamali): $($line.Trim().Substring(0, [Math]::Min(60, $line.Trim().Length)))"
            }
        }
    }

    if (-not $hasRulesSection -or $rulesContentLines -eq 0) {
        Add-Err "Bolum 7 (Calisma Kurallari) eksik veya bos."
    }

    # 1.4b Zorunlu bolumler ve Bolum 8 siniri
    foreach ($n in @("0", "1", "2", "3", "4", "5", "6", "7", "8")) {
        if (-not $foundSections[$n]) { Add-Err "Zorunlu bolum eksik: Bolum $n." }
    }
    if ($notes8 -gt 5) {
        Add-Err "Bolum 8'de $notes8 degisiklik notu var; en fazla 5 tutulur (fazlasi ARSIVLE ile arsive tasinir)."
    }

    # 1.5 Sayac karsilastirma
    $mismatch = $false
    if ($declared.Count -gt 0) {
        foreach ($key in @("KESIN", "DOGRULANDI", "VARSAYIM", "DENENECEK", "IPTAL", "ACIK", "TAMAM", "ARSIV")) {
            if ($declared[$key] -ne $actual[$key]) {
                Add-Err "Sayac uyusmazligi [$key]: baslikta $($declared[$key]), gercekte $($actual[$key])."
                $mismatch = $true
            }
        }
        if ($mismatch) {
            Write-Host ("[BILGI] Gercek sayilar (dosya DEGISTIRILMEDI), basliga yapistirilabilir:`n" + "Kay$([char]0x0131)tlar: KES$([char]0x0130)N=$($actual['KESIN']) | DO$([char]0x011E)RULANDI=$($actual['DOGRULANDI']) | VARSAYIM=$($actual['VARSAYIM']) | DENENECEK=$($actual['DENENECEK']) | $([char]0x0130)PTAL=$($actual['IPTAL']) | A$([char]0x00C7)IK=$($actual['ACIK']) | TAMAM=$($actual['TAMAM']) | AR$([char]0x015E)$([char]0x0130)V=$($actual['ARSIV'])") -ForegroundColor Cyan
        }
    }

    # 1.6 K-nnn ardisik bosluk kontrolu
    if ($kIds.Count -gt 0) {
        $maxK = ($kIds | Measure-Object -Maximum).Maximum
        for ($i = 1; $i -le $maxK; $i++) {
            if ($kIds -notcontains $i) {
                $missing = ("K-{0:D3}" -f $i)
                Add-Err "Karar kimlik boslugu tespit edildi: $missing eksik."
            }
        }
    }

    if ($Errors.Count -eq 0) {
        Add-Ok "DURUM.md butunluk, kimlik ve sayac kontrolleri gecti."
    }
}


# ==========================================================
# 1b. KARAR KORUMASI: ONCEKI SURUMLE KARSILASTIRMA (-Compare)
# ==========================================================
if ($Compare -ne "") {
    Write-Host "`n=== 1b. Onceki Surumle Karsilastirma ($Compare) ===" -ForegroundColor Cyan
    if (-not (Test-Path $Compare) -or -not (Test-Path $DurumPath)) {
        Add-Err "Karsilastirma icin iki dosya da bulunmali: '$Compare' ve '$DurumPath'."
    } else {
        function Get-DurumRecords([string]$path) {
            $res = @{ K = @{}; AC = @{}; Ver = $null; Taban = $null }
            $ls = [System.IO.File]::ReadAllLines((Resolve-Path $path), [System.Text.Encoding]::UTF8)
            foreach ($l in $ls) {
                $h = [regex]::Match($l, "^YZSS:.*$L_Surum`:\s*(v\d{3})")
                if ($h.Success -and -not $res.Ver) { $res.Ver = $h.Groups[1].Value }
                $t = [regex]::Match($l, "^YZSS:.*Taban:\s*(v\d{3}|yok)")
                if ($t.Success -and -not $res.Taban) { $res.Taban = $t.Groups[1].Value }
                $m = [regex]::Match($l, "^(?:-\s*)?(K-\d{3})\s*\|\s*\[([^\]]+)\]")
                if ($m.Success) { $res.K[$m.Groups[1].Value] = @{ Tag = $m.Groups[2].Value; Line = $l.Trim() }; continue }
                $a = [regex]::Match($l, "^-\s*\[[ xX]\]\s*($L_AC-\d{3})\s*:")
                if ($a.Success) { $res.AC[$a.Groups[1].Value] = $l.Trim() }
            }
            return $res
        }
        $old = Get-DurumRecords $Compare
        $new = Get-DurumRecords $DurumPath
        $cmpErr = 0
        if ($old.Ver -and $new.Ver -and $new.Ver -ne $old.Ver) {
            if ($new.Taban -and $new.Taban -ne $old.Ver) {
                Add-Warn "Yeni dosyanin Tabani ($($new.Taban)) onceki dosyanin surumuyle ($($old.Ver)) ayni degil (bitisik olmayan surumler karsilastiriliyor olabilir)."
            }
        }
        foreach ($id in $old.K.Keys) {
            if (-not $new.K.ContainsKey($id)) {
                Add-Err "Karar kaydi silinmis veya kayip: $id"; $cmpErr++
                continue
            }
            $protected = [regex]::IsMatch($old.K[$id].Tag, "^($L_KESIN|$L_DOGRULANDI)$")
            if ($protected -and $old.K[$id].Line -ne $new.K[$id].Line) {
                $rxNote = "(?i)Eskiden:.*[\u015E\u015F]imdi:.*Gerek[\u00E7\u00C7]e:.*$"
                $noteNew = [regex]::Match($new.K[$id].Line, $rxNote).Value
                $noteOld = [regex]::Match($old.K[$id].Line, $rxNote).Value
                if ($noteNew -eq "" -or $noteNew -eq $noteOld) {
                    Add-Err "Korunan kayit YENI bir 'Eskiden: X | Simdi: Y | Gerekce: Z' notu olmadan degistirilmis: $id"; $cmpErr++
                } else {
                    Add-Warn "Korunan kayit degistirilmis (yeni Eskiden/Simdi/Gerekce notu var; kullanici onayi dogrulanmali): $id"
                }
            }
        }
        foreach ($id in $old.AC.Keys) {
            if (-not $new.AC.ContainsKey($id)) {
                Add-Err "Is kaydi silinmis veya kayip: $id"; $cmpErr++
            }
        }
        if ($cmpErr -eq 0) { Add-Ok "Karsilastirma: silinen kayit ve notsuz degisen korunan karar yok." }
    }
}

# ==========================================================
# 2. LINTER VE SOZDIZIMI KONTROLU
# ==========================================================
if (-not $DurumOnly -and -not $SkipLint) {
    Write-Host "`n=== 2. Linter ve Sozdizimi Denetimi ===" -ForegroundColor Cyan
    $pyFiles = @(Get-ChildItem -Recurse -Filter "*.py" -File | Where-Object { -not (Is-Excluded $_.FullName) })

    if ($pyFiles.Count -eq 0) {
        Add-Warn "Denetlenecek .py dosyasi bulunamadi."
    } else {
        $compileFailed = $false
        foreach ($f in $pyFiles) {
            & $PyExe @PyArgs -m py_compile $f.FullName 2>&1 | Out-Null
            if ($LASTEXITCODE -ne 0) {
                Add-Err "Sozdizimi hatasi (py_compile): $($f.Name)"
                $compileFailed = $true
            }
        }
        if (-not $compileFailed) {
            Add-Ok "$($pyFiles.Count) Python dosyasi py_compile kontrolunden gecti."
        }

        $ruffCmd = Get-Command "ruff" -ErrorAction SilentlyContinue
        $hasRuffModule = $false
        if (-not $ruffCmd) {
            & $PyExe @PyArgs -m ruff --version 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) { $hasRuffModule = $true }
        }

        if ($ruffCmd -or $hasRuffModule) {
            $ruffExcludeArgs = @()
            foreach ($dir in $ExcludeDirs) {
                $ruffExcludeArgs += @("--exclude", $dir)
            }
            if ($ruffCmd) {
                & ruff check . @ruffExcludeArgs
            } else {
                & $PyExe @PyArgs -m ruff check . @ruffExcludeArgs
            }
            if ($LASTEXITCODE -ne 0) {
                Add-Err "Ruff linter hatalari tespit edildi."
            } else {
                Add-Ok "Ruff linter hatasiz gecti."
            }
        } else {
            Add-Warn "ruff kurulu degil; yalniz py_compile calistirildi."
        }
    }
}

# ==========================================================
# 3. OTOMATIK TESTLER
# ==========================================================
if (-not $DurumOnly -and -not $SkipTests) {
    Write-Host "`n=== 3. Test Kosumu ===" -ForegroundColor Cyan
    $hasTests = ($TestFiles.Count -gt 0) -or (Test-Path "tests")

    if (-not $hasTests) {
        if ($AllowNoTests) {
            Add-Warn "TestFiles bos ve tests\ klasoru yok; test kosulmadi (-AllowNoTests ile izin verildi)."
        } else {
            Add-Err "Hic test kosulmadi (TestFiles bos ve tests\ yok). Test tanimla veya bilincli olarak -AllowNoTests kullan."
        }
    } elseif (-not $AllowUnisolatedTests) {
        Add-Err "Testler varsayilan olarak engellendi: izolasyon uyumu kanitlanmadi. Yalniz riski kabul eden yetkili kullanici -AllowUnisolatedTests parametresiyle acabilir."
    } else {
        Add-Warn "KULLANICI IZNI: Testler calistiriliyor. MOCHEN_TEST_MODE ve MOCHEN_TEST_DATA_DIR yalnizca isbirlikci izolasyon saglar; harici yan etkileri engellemez."
        if ($TestFiles.Count -gt 0) {
            foreach ($tf in $TestFiles) {
                if (-not (Test-Path $tf)) {
                    Add-Err "Tanimli test dosyasi bulunamadi: $tf"
                    continue
                }
                Write-Host "Calistiriliyor: $tf"
                & $PyExe @PyArgs $tf
                if ($LASTEXITCODE -ne 0) {
                    Add-Err "Test basarisiz: $tf (cikis kodu: $LASTEXITCODE)"
                } else {
                    Add-Ok "Test gecti: $tf"
                }
            }
        } else {
            & $PyExe @PyArgs -m pytest --version 2>&1 | Out-Null
            if ($LASTEXITCODE -eq 0) {
                & $PyExe @PyArgs -m pytest tests
                if ($LASTEXITCODE -ne 0) { Add-Err "pytest basarisiz." }
                else { Add-Ok "pytest basariyla gecti." }
            } else {
                & $PyExe @PyArgs -m unittest discover -s tests
                if ($LASTEXITCODE -ne 0) { Add-Err "unittest basarisiz." }
                else { Add-Ok "unittest basariyla gecti." }
            }
        }
    }
} elseif (-not $DurumOnly -and $SkipTests) {
    Add-Warn "Testler -SkipTests parametresiyle calistirilmadi; bu test basarisi anlamina gelmez."
}

# ==========================================================
# OZET
# ==========================================================
Write-Host "`n=== OZET ===" -ForegroundColor Cyan
Write-Host "Hata sayisi : $($Errors.Count)"
Write-Host "Uyari sayisi: $($Warnings.Count)"

if ($Errors.Count -gt 0) {
    $scriptExitCode = 1
}
} finally {
    if (-not $DurumOnly) {
        $env:MOCHEN_TEST_MODE = $PreviousTestMode
        $env:MOCHEN_TEST_DATA_DIR = $PreviousTestDataDir
        $env:PYTHONPYCACHEPREFIX = $PreviousPyCache
        if ($TestDataRoot -and (Test-Path -LiteralPath $TestDataRoot)) {
            Remove-Item -LiteralPath $TestDataRoot -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

exit $scriptExitCode