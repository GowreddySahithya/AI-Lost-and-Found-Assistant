$nodePath = "c:\Users\Sahithya\OneDrive\Desktop\Project\node-v20.18.0-win-x64"
$env:PATH = "$nodePath;$env:PATH"
Set-Location "c:\Users\Sahithya\OneDrive\Desktop\Project\AI-Lost-And-Found\frontend"
& "$nodePath\npm.cmd" run dev
