param([switch]$CheckOnly, [switch]$NoPause, [switch]$NoBrowser)

$ErrorActionPreference = 'Stop'
$taskExitCode = 0
$taskOllamaProcess = $null
$taskOriginalDirectory = (Get-Location).Path
$taskSavedEnvironment = @{}
$taskLaunchDirectory = if ($PSScriptRoot) { $PSScriptRoot } else { $env:SHORTS_OFFICE_DIR }

function Assert-PortableFile([string]$FilePath) {
    if (-not (Test-Path -LiteralPath $FilePath -PathType Leaf)) {
        throw ('Paket dosyasi eksik: ' + $FilePath + '. ZIP dosyasini tamamen cikart.')
    }
    if ((Get-Item -LiteralPath $FilePath).Length -le 0) {
        throw ('Paket dosyasi bos: ' + $FilePath)
    }
}

function Find-PortablePort([int]$FirstPort, [int]$LastPort) {
    foreach ($taskCandidatePort in $FirstPort..$LastPort) {
        $taskListener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $taskCandidatePort)
        try {
            $taskListener.Start(1)
            return $taskCandidatePort
        } catch [System.Net.Sockets.SocketException] {
            # A different application owns this port; leave it running.
        } finally {
            $taskListener.Stop()
        }
    }
    throw ('Bos yerel port bulunamadi: ' + $FirstPort + '-' + $LastPort + '.')
}

function Show-PortableVoices {
    $taskSynth = $null
    try {
        Add-Type -AssemblyName System.Speech
        $taskSynth = [System.Speech.Synthesis.SpeechSynthesizer]::new()
        $taskVoices = @($taskSynth.GetInstalledVoices() | Where-Object { $_.Enabled })
        if ($taskVoices.Count -gt 0) {
            $taskVoiceNames = @($taskVoices | ForEach-Object { $_.VoiceInfo.Name + ' (' + $_.VoiceInfo.Culture.Name + ')' })
            Write-Host ('Windows sesleri: ' + ($taskVoiceNames -join ', '))
        } else {
            Write-Warning 'Etkin Windows sesi bulunamadi. Video duzenleyicisine kendi ses dosyani ekleyebilirsin.'
        }
        foreach ($taskLanguage in @('tr', 'en')) {
            if (-not @($taskVoices | Where-Object { $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq $taskLanguage }).Count) {
                Write-Warning ($taskLanguage + ' dilinde Windows sesi kurulu degil. Bu dilde otomatik seslendirme icin Windows ses paketi kur veya ses dosyasi ekle.')
            }
        }
    } catch {
        Write-Warning 'Windows ses motoru kullanilamiyor. Ses paketi kurabilir veya kendi ses dosyani ekleyebilirsin.'
    } finally {
        if ($null -ne $taskSynth) { $taskSynth.Dispose() }
    }
}

try {
    if (-not $taskLaunchDirectory) { throw 'Program klasoru bulunamadi. Baslat.cmd dosyasini kullan.' }
    $taskAppDirectory = [System.IO.Path]::GetFullPath($taskLaunchDirectory)
    Set-Location -LiteralPath $taskAppDirectory
    if (-not [System.Environment]::Is64BitOperatingSystem) { throw 'Bu paket 64 bit Windows gerektirir.' }

    $taskEnvironmentToClear = @(
        'GEMINI_API_KEY', 'GOOGLE_API_KEY', 'GROQ_API_KEY', 'OPENAI_API_KEY',
        'ANTHROPIC_API_KEY', 'AZURE_OPENAI_API_KEY', 'NODE_ENV', 'NODE_OPTIONS',
        'NODE_PATH', 'NODE_EXTRA_CA_CERTS', 'NODE_REDIRECT_WARNINGS', 'NODE_USE_ENV_PROXY',
        'HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'NO_PROXY'
    )
    $taskEnvironmentToSet = @(
        'AI_PROVIDER', 'OLLAMA_MODEL', 'OLLAMA_HOST', 'OLLAMA_MODELS', 'OLLAMA_NO_CLOUD',
        'OLLAMA_NUM_PARALLEL', 'OLLAMA_MAX_LOADED_MODELS', 'OFFICE_OLLAMA_PORT',
        'OFFICE_OPEN_BROWSER', 'OFFICE_DATA_DIR', 'OFFICE_CAN_RESTART', 'PORT'
    )
    $taskInheritedOllamaNames = @([System.Environment]::GetEnvironmentVariables('Process').Keys | Where-Object { [string]$_ -like 'OLLAMA_*' })
    $taskManagedNames = @($taskEnvironmentToClear + $taskEnvironmentToSet + $taskInheritedOllamaNames | Select-Object -Unique)
    foreach ($taskName in $taskManagedNames) {
        $taskSavedEnvironment[$taskName] = [System.Environment]::GetEnvironmentVariable($taskName, 'Process')
        [System.Environment]::SetEnvironmentVariable($taskName, $null, 'Process')
    }

    $taskNodePath = Join-Path $taskAppDirectory 'runtime\node\node.exe'
    $taskOllamaDirectory = Join-Path $taskAppDirectory 'outputs\ollama'
    $taskOllamaPath = Join-Path $taskOllamaDirectory 'runtime\ollama.exe'
    $taskModelDirectory = Join-Path $taskOllamaDirectory 'models'
    foreach ($taskRequiredPath in @(
        $taskNodePath, $taskOllamaPath,
        (Join-Path $taskAppDirectory 'server.mjs'),
        (Join-Path $taskAppDirectory 'local-model.mjs'),
        (Join-Path $taskAppDirectory 'providers.mjs'),
        (Join-Path $taskAppDirectory 'local-voice.ps1'),
        (Join-Path $taskAppDirectory 'dist\index.html')
    )) { Assert-PortableFile $taskRequiredPath }
    foreach ($taskLibrary in @(
        'ggml-base.dll', 'ggml.dll', 'ggml-cpu-x64.dll', 'libllama.dll',
        'libllama-common.dll', 'libllama-server-impl.dll', 'libmtmd.dll',
        'libomp.dll', 'libwinpthread-1.dll', 'libc++.dll', 'libunwind.dll', 'llama-server.exe'
    )) { Assert-PortableFile (Join-Path $taskOllamaDirectory ('runtime\lib\ollama\' + $taskLibrary)) }

    $taskNodeVersion = & $taskNodePath --version
    if ($LASTEXITCODE -ne 0 -or $taskNodeVersion -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 20) {
        throw 'Paketteki Node.js calistirilamadi veya surumu 20 altinda.'
    }
    & $taskNodePath --check (Join-Path $taskAppDirectory 'server.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Sunucu kodu kontrolu basarisiz.' }

    $taskManifestPath = Join-Path $taskModelDirectory 'manifests\registry.ollama.ai\library\qwen2.5\1.5b'
    Assert-PortableFile $taskManifestPath
    $taskManifest = Get-Content -LiteralPath $taskManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($null -eq $taskManifest.config -or -not @($taskManifest.layers).Count) { throw 'Yerel model manifesti gecersiz.' }
    foreach ($taskLayer in (@($taskManifest.config) + @($taskManifest.layers))) {
        if ($taskLayer.digest -notmatch '^sha256:[a-f0-9]{64}$' -or [long]$taskLayer.size -le 0) {
            throw 'Yerel model manifestinde gecersiz dosya kaydi var.'
        }
        $taskBlobPath = Join-Path $taskModelDirectory ('blobs\' + ($taskLayer.digest -replace ':', '-'))
        Assert-PortableFile $taskBlobPath
        if ((Get-Item -LiteralPath $taskBlobPath).Length -ne [long]$taskLayer.size) {
            throw ('Yerel model dosyasi eksik veya bozuk: ' + (Split-Path -Leaf $taskBlobPath))
        }
    }
    Write-Host ('Paket hazir. Node ' + $taskNodeVersion + '; yerel model qwen2.5:1.5b.')
    Show-PortableVoices

    if (-not $CheckOnly) {
        $taskUiPort = Find-PortablePort 4173 4183
        $taskModelPort = Find-PortablePort 11435 11450
        $env:AI_PROVIDER = 'ollama'
        $env:OLLAMA_MODEL = 'qwen2.5:1.5b'
        $env:OLLAMA_HOST = '127.0.0.1:' + $taskModelPort
        $env:OLLAMA_MODELS = $taskModelDirectory
        $env:OLLAMA_NO_CLOUD = '1'
        $env:OLLAMA_NUM_PARALLEL = '1'
        $env:OLLAMA_MAX_LOADED_MODELS = '1'
        $env:OFFICE_OLLAMA_PORT = [string]$taskModelPort
        $env:OFFICE_DATA_DIR = Join-Path $taskAppDirectory 'data\shorts'
        $env:OFFICE_OPEN_BROWSER = if ($NoBrowser) { '0' } else { '1' }
        $env:PORT = [string]$taskUiPort
        $env:OFFICE_CAN_RESTART = '1'
        $env:NO_PROXY = '127.0.0.1,localhost'

        Write-Host 'Yerel model motoru aciliyor. API anahtari gerekmez.'
        $taskOllamaProcess = Start-Process -FilePath $taskOllamaPath -ArgumentList @('serve') -WorkingDirectory $taskAppDirectory -WindowStyle Hidden -RedirectStandardOutput (Join-Path $taskOllamaDirectory 'launcher-stdout.log') -RedirectStandardError (Join-Path $taskOllamaDirectory 'launcher-stderr.log') -PassThru
        $taskReady = $false
        $taskDeadline = [DateTime]::UtcNow.AddSeconds(60)
        while ([DateTime]::UtcNow -lt $taskDeadline) {
            $taskOllamaProcess.Refresh()
            if ($taskOllamaProcess.HasExited) { throw 'Yerel motor durdu. outputs\ollama\launcher-stderr.log dosyasini kontrol et.' }
            try {
                $taskTags = Invoke-RestMethod -Uri ('http://127.0.0.1:' + $taskModelPort + '/api/tags') -TimeoutSec 2
                if (@($taskTags.models | Where-Object { $_.name -eq 'qwen2.5:1.5b' }).Count -gt 0) {
                    $taskReady = $true
                    break
                }
            } catch {
                # A newly started local server can take a few seconds to respond.
            }
            Start-Sleep -Milliseconds 300
        }
        if (-not $taskReady) { throw 'Yerel motor 60 saniyede hazir olmadi veya model bulunamadi. --check ile paketi denetle.' }

        Write-Host ('Ofis adresi: http://127.0.0.1:' + $taskUiPort + '/')
        Write-Host 'Bu pencereyi acik tut. Durdurmak icin Ctrl+C.'
        Write-Host 'Video kaydi icin Chrome veya Edge sekmesini acik ve gorunur tut.'
        # Exit code 42: the in-app update finished, open the new version on the same address.
        do {
            & $taskNodePath (Join-Path $taskAppDirectory 'server.mjs')
            $taskRestart = $LASTEXITCODE -eq 42
            if ($taskRestart) { Write-Host 'Program guncellendi, yeniden aciliyor.' }
        } while ($taskRestart)
        if ($LASTEXITCODE -ne 0) { throw ('Ofis sunucusu durdu. Cikis kodu: ' + $LASTEXITCODE) }
    }
} catch {
    $taskExitCode = 1
    Write-Host ''
    Write-Host ('Baslatma hatasi: ' + $_.Exception.Message) -ForegroundColor Red
} finally {
    if ($null -ne $taskOllamaProcess) {
        try {
            $taskOllamaProcess.Refresh()
            if (-not $taskOllamaProcess.HasExited) {
                # Only this launcher's owned process tree is stopped.
                & (Join-Path $env:SystemRoot 'System32\taskkill.exe') /PID $taskOllamaProcess.Id /T /F 2>&1 | Out-Null
            }
        } catch {
            Write-Warning 'Bu oturumun yerel model motoru kapatilamadi.'
        } finally {
            $taskOllamaProcess.Dispose()
        }
    }
    foreach ($taskName in $taskSavedEnvironment.Keys) {
        [System.Environment]::SetEnvironmentVariable($taskName, $taskSavedEnvironment[$taskName], 'Process')
    }
    Set-Location -LiteralPath $taskOriginalDirectory -ErrorAction SilentlyContinue
    if (-not $CheckOnly -and -not $NoPause) {
        Read-Host 'Pencereyi kapatmak icin Enter' | Out-Null
    }
}
exit $taskExitCode
