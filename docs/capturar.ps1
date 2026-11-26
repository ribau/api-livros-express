param([string]$Navegador = '')

$ErrorActionPreference = 'Stop'
if (-not $Navegador) {
    $candidatos = @(
        'C:\Program Files\Google\Chrome\Application\chrome.exe',
        'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
        'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        'C:\Program Files\Microsoft\Edge\Application\msedge.exe'
    )
    $Navegador = $candidatos | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $Navegador -or -not (Test-Path -LiteralPath $Navegador)) {
    throw 'Informe o caminho de um navegador Chrome ou Edge instalado pelo parâmetro -Navegador.'
}

$pastaEvidencias = Join-Path $PSScriptRoot 'evidencias'
$arquivoRelatorio = Join-Path $pastaEvidencias 'relatorio.html'
if (-not (Test-Path -LiteralPath $arquivoRelatorio)) {
    throw 'Gere o relatório primeiro com node docs/gerar-relatorio.cjs.'
}
$perfilCaptura = Join-Path $env:TEMP ('api-livros-capturas-' + [guid]::NewGuid().ToString('N'))
$uriRelatorio = ([uri]$arquivoRelatorio).AbsoluteUri
$numeros = @(1,2,3,4,5,6,7,8,9,10,11,53,54,57,64)
foreach ($numero in $numeros) {
    $nome = $numero.ToString('00') + '.png'
    $arquivoCaptura = Join-Path $pastaEvidencias $nome
    $argumentos = @(
        '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        '--disable-background-networking', ('--user-data-dir="' + $perfilCaptura + '"'),
        '--window-size=1440,1150', '--force-device-scale-factor=1', '--hide-scrollbars',
        '--virtual-time-budget=1000', ('--screenshot="' + $arquivoCaptura + '"'),
        ('"' + $uriRelatorio + '?teste=' + $numero + '"')
    )
    $processoCaptura = Start-Process -FilePath $Navegador -ArgumentList $argumentos -WindowStyle Hidden -Wait -PassThru
    if ($processoCaptura.ExitCode -ne 0 -or -not (Test-Path -LiteralPath $arquivoCaptura)) {
        throw ('Não foi possível capturar a verificação ' + $numero + '.')
    }
    Write-Output ('Print salvo: docs/evidencias/' + $nome)
}
