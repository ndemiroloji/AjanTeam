$ErrorActionPreference = 'Stop'
try {
    $inputData = [Console]::In.ReadToEnd() | ConvertFrom-Json
    Add-Type -AssemblyName System.Speech
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    try {
        $language = if ($inputData.language -match '^(Türk|Turk|tr)') { 'tr' } elseif ($inputData.language -match '^(English|İngiliz|en)') { 'en' } else { throw 'Yerel ses için Türkçe veya İngilizce seç.' }
        $voice = $synth.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.TwoLetterISOLanguageName -eq $language } | Select-Object -First 1
        if (-not $voice) { throw 'Bu dil için Windows sesi kurulu değil. Video düzenleyicisine ses dosyası ekle.' }
        $synth.SelectVoice($voice.VoiceInfo.Name)
        $synth.SetOutputToWaveFile($inputData.output)
        $synth.Speak([string]$inputData.text)
        $synth.SetOutputToNull()
    } finally { $synth.Dispose() }
} catch {
    [Console]::Error.Write('Yerel Windows seslendirmesi kullanılamıyor. Uygun dilde ses kur veya ses dosyası ekle.')
    exit 1
}
