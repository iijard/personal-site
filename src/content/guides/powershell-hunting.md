---

title: PowerShell Hunting Guide
summary: Use PowerShell to check a Windows computer for anything that should not be there, from logging through to a practice lab.
audience: People learning to investigate Windows who can already run basic PowerShell.
color: cyan
step: 2
order: 2
updated: 2026-12-06
sources:

- title: "NIST SP 800-86: Guide to Integrating Forensic Techniques into Incident Response"
  url: https://csrc.nist.gov/pubs/sp/800/86/final
- title: "NIST SP 800-61 Rev. 3: Incident Response Recommendations"
  url: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- title: "RFC 3227: Guidelines for Evidence Collection and Archiving"
  url: https://www.rfc-editor.org/info/rfc3227/
- title: "Microsoft Learn: PowerShell logging on Windows"
  url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows
- title: "Microsoft Support: PowerShell 2.0 removal from Windows"
  url: https://support.microsoft.com/en-us/topic/powershell-2-0-removal-from-windows-fe6d1edc-2ed2-4c33-b297-afe82a64200a
- title: "Microsoft Learn: command line process auditing"
  url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/component-updates/command-line-process-auditing
- title: "Microsoft Learn: Sysmon"
  url: https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon
- title: "Microsoft Learn: Autoruns"
  url: https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns
- title: "Microsoft Learn: Get-WinEvent"
  url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent
- title: "Microsoft Learn: event 4624, successful sign-in"
  url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624
- title: "Microsoft Learn: event 4688, process created"
  url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688
- title: "Microsoft Learn: event 4698, scheduled task created"
  url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4698
- title: "Microsoft Learn: event 1102, audit log cleared"
  url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-1102
- title: "Microsoft Learn: Microsoft Defender Antivirus event IDs"
  url: https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus
- title: "MITRE ATT&CK T1059.001: PowerShell"
  url: https://attack.mitre.org/techniques/T1059/001/
- title: "MITRE ATT&CK T1053.005: Scheduled Task"
  url: https://attack.mitre.org/techniques/T1053/005/
- title: "MITRE ATT&CK T1547.001: Registry Run Keys and Startup Folder"
  url: https://attack.mitre.org/techniques/T1547/001/
- title: "MITRE ATT&CK T1546.003: WMI Event Subscription"
  url: https://attack.mitre.org/techniques/T1546/003/
- title: "MITRE ATT&CK T1546.012: Image File Execution Options Injection"
  url: https://attack.mitre.org/techniques/T1546/012/
- title: "MITRE ATT&CK T1546.008: Accessibility Features"
  url: https://attack.mitre.org/techniques/T1546/008/
- title: "MITRE ATT&CK T1543.003: Windows Service"
  url: https://attack.mitre.org/techniques/T1543/003/
- title: "MITRE ATT&CK T1574.001: DLL hijacking"
  url: https://attack.mitre.org/techniques/T1574/001/
- title: "MITRE ATT&CK T1218: System Binary Proxy Execution"
  url: https://attack.mitre.org/techniques/T1218/
- title: "MITRE ATT&CK T1685: Disable or Modify Tools"
  url: https://attack.mitre.org/techniques/T1685/
- title: "MITRE ATT&CK T1685.005: Clear Windows Event Logs"
  url: https://attack.mitre.org/techniques/T1685/005/
- title: "MITRE ATT&CK T1110.003: Password Spraying"
  url: https://attack.mitre.org/techniques/T1110/003/
- title: "MITRE ATT&CK T1558.003: Kerberoasting"
  url: https://attack.mitre.org/techniques/T1558/003/
- title: "MITRE ATT&CK T1558.004: AS-REP Roasting"
  url: https://attack.mitre.org/techniques/T1558/004/
- title: "MITRE ATT&CK T1557.002: ARP Cache Poisoning"
  url: https://attack.mitre.org/techniques/T1557/002/
- title: LOLBAS, signed Windows programs that attackers misuse
  url: https://lolbas-project.github.io/
- title: SwiftOnSecurity Sysmon configuration
  url: https://github.com/SwiftOnSecurity/sysmon-config
- title: sysmon-modular configuration
  url: https://github.com/olafhartong/sysmon-modular
- title: Invoke-AtomicRedTeam
  url: https://github.com/redcanaryco/invoke-atomicredteam
- title: Eric Zimmerman's PECmd
  url: https://github.com/EricZimmerman/PECmd

---

This guide asks one question of a Windows computer: is anything here that should not be? It
works on a running machine, which is called **live response**. Running programs, network
connections and signed-in users disappear at shutdown, so only live response can see them.
Examining a disk afterwards can find things live response cannot, such as deleted files. That
side is the Forensics Field Guide.

<div class="callout security">
<p><b>Authorisation and a safe place.</b> Most commands need PowerShell opened as administrator. Run them only on computers you own or are authorised to examine. Practise anything that imitates an attack in a Windows virtual machine that you can roll back with a snapshot.</p>
</div>

You should already be comfortable with `Get-Member`, `Where-Object`, `Select-Object` and
`Export-Csv`. Every hunt below applies those four to a new source of data.

## Three rules

<div class="terms">
<div><b>Collect first, analyse second</b><span>Investigating changes the computer.</span></div>
<div><b>Save everything to one folder and record file hashes</b><span>(digital fingerprints), so you can later show that nothing was altered.</span></div>
<div><b>A compromised computer can lie</b><span>A rootkit can hide processes and files from the commands you run. If live results and later disk examination disagree, trust the disk.</span></div>
</div>

<figure>
<div class="flow">
<div><b>1. Logging</b><span>Switch on the logs you will need.</span></div>
<div><b>2. Volatile facts</b><span>Save what disappears at shutdown.</span></div>
<div><b>3. Processes</b><span>What is running, and from where.</span></div>
<div><b>4. Persistence</b><span>How something survives a restart.</span></div>
<div><b>5. Event logs</b><span>What the logs recorded.</span></div>
<div><b>6. Files</b><span>What was left behind.</span></div>
<div><b>7. Network</b><span>Who is talking to whom.</span></div>
</div>
<figcaption>The order of a hunt. Later parts cover baselines, many computers and Active Directory.</figcaption>
</figure>

## 1. Turn on logging

Windows' default logs miss much of what an investigator needs, and nothing can be logged after
the fact. Do this before anything happens.

Check whether script block logging is on. It records the code PowerShell actually ran, as event
4104. No output means it is not configured; Windows PowerShell still logs some blocks it
considers suspicious.

```powershell
Get-ItemProperty 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging' -EA SilentlyContinue
```

Turn it on for Windows PowerShell 5.1. On a managed network, use Group Policy. PowerShell 7 uses
a separate key under `PowerShellCore` and its own log, PowerShellCore/Operational.

```powershell
New-Item 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\PowerShell\ScriptBlockLogging' -Force |
  Set-ItemProperty -Name EnableScriptBlockLogging -Value 1
```

Record every new process as event 4688, then include its full command line. Create the `Audit`
key first if it does not exist. Command lines can contain typed passwords, so protect the
Security log.

```powershell
auditpol /set /subcategory:"Process Creation" /success:enable
Set-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit' -Name ProcessCreationIncludeCmdLine_Enabled -Value 1 -Type DWord
```

Install **Sysmon**, a free Microsoft tool that logs process starts with hashes and parent
processes, file creation, registry changes, DNS lookups and, if configured, network
connections. Give it a configuration file; the two community projects in the sources are good
starting points.

```powershell
.\Sysmon64.exe -accepteula -i sysmonconfig.xml
```

Make the Security log larger so history is not overwritten within hours, then check that the
logs are receiving events.

```powershell
wevtutil sl Security /ms:1073741824
Get-WinEvent -ListLog *Sysmon*, *PowerShell* | Select LogName, RecordCount, MaximumSizeInBytes
```

Attackers have started the old PowerShell 2.0 engine to avoid logging. Current Windows releases
remove it. On older systems, confirm it is disabled:

```powershell
Get-WindowsOptionalFeature -Online -FeatureName MicrosoftWindowsPowerShellV2Root
```

## 2. Save the volatile facts

In the first minutes of an investigation, save the current state to files, then analyse the
files. In a real incident, save to a separate drive, not the suspect disk.

```powershell
$out = "C:\IR\$env:COMPUTERNAME-$(Get-Date -f yyyyMMdd-HHmm)"
New-Item $out -ItemType Directory
Start-Transcript "$out\session.txt"

# Every process with its parent, path and command line
Get-CimInstance Win32_Process |
  Select ProcessId, ParentProcessId, Name, ExecutablePath, CommandLine, CreationDate |
  Export-Csv "$out\procs.csv" -NTI

# Network connections and the process that owns each
Get-NetTCPConnection |
  Select LocalAddress, LocalPort, RemoteAddress, RemotePort, State, OwningProcess, CreationTime |
  Export-Csv "$out\net.csv" -NTI

# Services, the file each runs and the account it runs as
Get-CimInstance Win32_Service | Select Name, State, StartMode, StartName, PathName |
  Export-Csv "$out\services.csv" -NTI

# Scheduled tasks and what each actually runs
Get-ScheduledTask |
  Select TaskPath, TaskName, State, @{n='Exec';e={$_.Actions.Execute}}, @{n='Args';e={$_.Actions.Arguments}} |
  Export-Csv "$out\tasks.csv" -NTI

# Who is an administrator, and who is signed in now
Get-LocalGroupMember Administrators | Export-Csv "$out\admins.csv" -NTI
quser 2>$null | Out-File "$out\sessions.txt"

Stop-Transcript
Get-ChildItem $out | Get-FileHash | Export-Csv "$out\..\hashes-$(Split-Path $out -Leaf).csv" -NTI
```

The last line stores the hash list outside the evidence folder.

## 3. Processes

Malware has to run somewhere. Look for the wrong parent, the wrong folder, no signature or a
command line built to hide.

Show each process with its parent's name. Odd pairs include a word processor starting
PowerShell, or a web server process starting a command shell.

```powershell
$p = Get-CimInstance Win32_Process; $byId = @{}; $p | % { $byId[$_.ProcessId] = $_.Name }
$p | Select Name, ProcessId, @{n='Parent';e={$byId[$_.ParentProcessId]}}, CommandLine
```

Find programs running from folders any user can write to, and running programs without a valid
signature. Some legitimate updaters do the first, so learn what is normal. An unsigned program
in a temporary folder is a strong lead.

```powershell
Get-Process | Where Path -match '\\AppData\\|\\Temp\\|\\ProgramData\\|\\Users\\Public\\' | Select Name, Id, Path
Get-Process | Where Path | Select -Unique Path | % { Get-AuthenticodeSignature $_.Path } |
  Where Status -ne 'Valid' | Select Path, Status
```

Search command lines for common marks of malicious PowerShell: encoded commands, download and
run, hidden windows and policy bypass. Administrators use some of these too, so read each hit.

```powershell
Get-CimInstance Win32_Process |
  Where CommandLine -match '-enc|-e |FromBase64|IEX|Invoke-Expression|DownloadString|-w hidden|bypass' |
  Select ProcessId, CommandLine
```

Decode an encoded command without running it. Paste the text into `$b64` first. PowerShell uses
UTF-16, which is why the encoding is `Unicode`.

```powershell
[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String($b64))
```

Check signed Windows tools that attackers borrow to download or run code. Seeing them is
normal; web addresses or odd file paths in their command lines are not.

```powershell
Get-CimInstance Win32_Process |
  Where Name -in 'rundll32.exe','regsvr32.exe','mshta.exe','certutil.exe','bitsadmin.exe','wmic.exe' |
  Select Name, CommandLine
```

For a suspicious process, see who owns it and which libraries it loaded. Replace 4812 with its
ID. A normal program loading a library from a user folder suggests DLL hijacking.

```powershell
Get-Process -Id 4812 -IncludeUserName
(Get-Process -Id 4812).Modules | Select ModuleName, FileName
```

## 4. Persistence: how something survives a restart

Windows has many places that can start a program automatically. **Autoruns** checks them nearly
all at once. These options cover every category, add hashes, check signatures and hide signed
Microsoft entries.

```powershell
.\autorunsc64.exe -accepteula -a * -c -h -s -m -nobanner > autoruns.csv
```

Then check the places worth knowing by hand.

```powershell
# Enabled scheduled tasks that run something outside the Windows folder
Get-ScheduledTask | Where State -ne Disabled |
  Select TaskName, @{n='Exec';e={$_.Actions.Execute}}, @{n='Args';e={$_.Actions.Arguments}} |
  Where Exec -notmatch '^%windir%|^C:\\Windows'

# The main Run keys: programs started at sign-in. Check the RunOnce keys too.
'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run',
'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run',
'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run' | % { Get-ItemProperty $_ -EA 0 }

# Startup folders for this user and for everyone
Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup",
  "$env:ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp"

# Automatic services stored outside the Windows folder
Get-CimInstance Win32_Service |
  Where { $_.PathName -notmatch 'C:\\Windows\\' -and $_.StartMode -eq 'Auto' } |
  Select Name, StartName, PathName

# WMI event subscriptions: no file, task or Run key. Usually empty or a few vendor entries.
'__EventFilter','CommandLineEventConsumer','__FilterToConsumerBinding' |
  % { Get-CimInstance -Namespace root/subscription -ClassName $_ }

# Folders and programs Microsoft Defender is told to ignore (needs administrator)
Get-MpPreference | Select ExclusionPath, ExclusionProcess, ExclusionExtension

# A "debugger" attached to a program, so something else runs in its place
Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options' |
  Where { $_.GetValue('Debugger') } | Select PSChildName, @{n='Debugger';e={$_.GetValue('Debugger')}}
```

Treat any Defender exclusion you did not add as serious. The last check should normally return
nothing. A well-known abuse sets a debugger on the accessibility program `sethc.exe` to get a
powerful command prompt on the sign-in screen.

## 5. Event logs

Logs hold the history. Filter inside the log engine, then pull named fields out of each event.

### Event numbers worth knowing

<div class="tw" tabindex="0" role="region" aria-label="Table: Log, ID, Means">

| Log                    | ID                  | Means                                                                                                                |
| ---------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Security               | 4624 and 4625       | Sign-in succeeded or failed. The logon type matters: 2 is at the keyboard, 3 over the network, 10 by Remote Desktop. |
| Security               | 4672                | A sign-in received administrator-level rights.                                                                       |
| Security               | 4688                | A process was created.                                                                                               |
| Security               | 4698                | A scheduled task was created (needs "Other Object Access" auditing).                                                 |
| Security               | 4720 and 4732       | A user was created, or added to a local group.                                                                       |
| Security and System    | 1102 and 104        | A log was cleared. Rarely innocent.                                                                                  |
| System                 | 7045                | A new service was installed.                                                                                         |
| PowerShell/Operational | 4104                | A script block was logged.                                                                                           |
| Sysmon                 | 1, 3, 11, 13 and 22 | Process start, network connection, file created, registry value set and DNS lookup.                                  |
| Defender               | 1116, 1117 and 5007 | Malware detected, action taken and settings changed.                                                                 |

</div>

### Queries

```powershell
# Remote Desktop sign-ins only
Get-WinEvent -LogName Security -FilterXPath "*[System[EventID=4624] and EventData[Data[@Name='LogonType']='10']]"

# Logged scripts that look like download-and-run
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational'; Id=4104} |
  Select TimeCreated, @{n='Script';e={$_.Properties[2].Value}} |
  Where Script -match 'IEX|DownloadString|FromBase64|Net.WebClient'

# A week of failed sign-ins, grouped by account
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-7)} |
  % { ([xml]$_.ToXml()).Event.EventData.Data | ? Name -eq 'TargetUserName' } |
  Group-Object '#text' | Sort Count -Desc

# Services installed, with dates
Get-WinEvent -FilterHashtable @{LogName='System'; Id=7045} | Select TimeCreated, Message

# Has anyone cleared a log?
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=1102}, @{LogName='System'; Id=104} -EA 0

# Which programs make the most network connections (Sysmon)
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=3} -MaxEvents 2000 |
  % { ([xml]$_.ToXml()).Event.EventData.Data | ? Name -eq 'Image' } |
  Group-Object '#text' | Sort Count -Desc

# What Defender caught, did and changed
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Windows Defender/Operational'; Id=1116,1117,5007} |
  Select TimeCreated, Id, Message
```

Reading the results:

- Because event 4104 records code after PowerShell has decoded it, tricks that hide a command
  line often appear in plain text there.
- One account failing many times suggests password guessing. Many accounts each failing once or
  twice suggests password spraying.
- A service you cannot explain, especially with a random name or a command shell in its path, is
  a classic sign of tools used to move between computers.

To turn any event field into a column, look at one event's XML to find the field name, then:

```powershell
$e | % { $x = [xml]$_.ToXml(); [pscustomobject]@{ Time = $_.TimeCreated; User = ($x.Event.EventData.Data | ? Name -eq 'TargetUserName').'#text' } }
```

## 6. Files left behind

These traces often outlive the program that made them.

```powershell
# Programs and scripts written in the last week in user-writable places
Get-ChildItem $env:USERPROFILE, $env:TEMP, C:\ProgramData -Recurse -File -Include *.exe,*.dll,*.ps1,*.bat,*.vbs,*.js -EA 0 |
  Where LastWriteTime -gt (Get-Date).AddDays(-7) | Select FullName, LastWriteTime, Length

# Where a downloaded file came from (the "mark of the web")
Get-Content .\setup.exe -Stream Zone.Identifier

# Commands this user typed into PowerShell
Get-Content (Get-PSReadLineOption).HistorySavePath

# Programs that ran recently, even if since deleted
Get-ChildItem C:\Windows\Prefetch -Filter *.pf | Sort LastWriteTime -Desc | Select -First 30 Name, LastWriteTime

# Active lines in the hosts file, which overrides name lookups
Get-Content C:\Windows\System32\drivers\etc\hosts | Where { $_ -notmatch '^\s*#' -and $_.Trim() }

# Fingerprint a suspicious file
Get-FileHash .\suspicious.exe -Algorithm SHA256 | Select Hash
```

Search a malware service such as VirusTotal by hash rather than uploading the file. Uploads can
be seen by others, and you should never upload anything containing your own data.

## 7. Network

```powershell
# Live connections with the full path of the program behind each
Get-NetTCPConnection -State Established |
  Select RemoteAddress, RemotePort, @{n='Proc';e={(Get-Process -Id $_.OwningProcess).Path}} | Sort Proc

# Names looked up recently
Get-DnsClientCache | Select Entry, Data | Sort Entry

# Is web traffic being sent through a proxy?
Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' |
  Select ProxyEnable, ProxyServer, AutoConfigURL
netsh winhttp show proxy

# Inbound firewall openings for programs outside the usual folders
Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow | Get-NetFirewallApplicationFilter |
  Where Program -notmatch 'Windows|Program Files|Any|^System$' | Select Program

# Shared folders and who is connected
Get-SmbShare; Get-SmbSession

# Neighbours on the local network
Get-NetNeighbor -State Reachable | Select IPAddress, LinkLayerAddress
```

A proxy you did not set may mean someone is reading your traffic. Two addresses sharing one
hardware address, one of them your router, suggests ARP spoofing.

## 8. Baselines: knowing what normal looks like

Record a clean computer once, then compare later. You only have to read what changed. Keep a
copy of the baseline somewhere else.

```powershell
@{ Services = Get-CimInstance Win32_Service | Select Name, PathName, StartMode
   Tasks    = Get-ScheduledTask | Select TaskPath, TaskName
   Listen   = Get-NetTCPConnection -State Listen | Select LocalPort, OwningProcess
   Admins   = Get-LocalGroupMember Administrators | Select Name } |
  ConvertTo-Json -Depth 3 | Out-File "baseline-$(Get-Date -f yyyyMMdd).json"

# Later: "=>" is new since the baseline, "<=" has gone
$old = Get-Content .\baseline-20261001.json | ConvertFrom-Json
Compare-Object $old.Services (Get-CimInstance Win32_Service | Select Name, PathName, StartMode) -Property Name, PathName

# The same idea with Autoruns, and for a folder of tools
.\autorunsc64.exe -a * -c -h -s -m -nobanner > autoruns-today.csv
Compare-Object (Import-Csv autoruns-base.csv) (Import-Csv autoruns-today.csv) -Property 'Image Path'
Get-ChildItem .\tools -Recurse -File | Get-FileHash | Export-Csv tools-hashes.csv -NTI
```

## 9. Many computers and Active Directory

The same hunts work across a network if remote management (WinRM) is on. List target computers
in `hosts.txt`.

```powershell
Invoke-Command -ComputerName (Get-Content hosts.txt) -ScriptBlock { Get-LocalGroupMember Administrators } |
  Select PSComputerName, Name | Export-Csv admins-all.csv -NTI

# Reuse connections for several hunts, then close them
$s = New-PSSession -ComputerName (Get-Content hosts.txt)
Invoke-Command -Session $s { Get-Service | Where Status -eq 'Running' }
Remove-PSSession $s
```

To practise Active Directory, build a lab: a Windows Server evaluation virtual machine as domain
controller plus one or two clients.

```powershell
# Install the module on Windows 11 Pro (needs administrator)
Add-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0

# Everyone with domain administrator rights, including through nested groups
Get-ADGroupMember 'Domain Admins' -Recursive | Select Name, SamAccountName

# Enabled accounts unused for 90 days
Search-ADAccount -AccountInactive -UsersOnly -TimeSpan 90.00:00:00 | Where Enabled

# User accounts exposed to Kerberoasting; old passwords here matter
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName, PasswordLastSet |
  Select Name, PasswordLastSet

# Accounts exposed to AS-REP roasting; this should return nothing
Get-ADUser -Filter * -Properties DoesNotRequirePreAuth | Where DoesNotRequirePreAuth
```

Check the `Enterprise Admins` and `Administrators` groups too.

## 10. Practice ladder

Do every step in a Windows virtual machine with a snapshot. You plant something harmless, then
find it.

1. Turn on logging and confirm all three logs receive events.
2. Collect the volatile facts and a baseline on the clean machine, and copy them elsewhere.
3. Run `powershell -EncodedCommand` with an encoded `Write-Output 'hello'`. Find it in event
   4688, decode it, then find it in event 4104.
4. Create a scheduled task that opens Notepad at sign-in, and find it.
5. Add a Run key pointing at a copy of the calculator in your temporary folder, and find it.
6. Create a local user, add them to Administrators, and find events 4720 and 4732.
7. Add a Defender exclusion and find event 5007.
8. Use Invoke-AtomicRedTeam to run a few safe persistence tests, then hunt for them before
   reading what they did.
9. Run `wevtutil cl System`, find event 104, then find what else still recorded the activity.
10. Roll back the snapshot and write one page: what you planted, which hunts caught it and which
    missed it.

For any new hunt: work out where the evidence would be, fetch one example, look at its fields,
then filter, group and export.
