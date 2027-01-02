---

title: Forensics Field Guide
summary: What deleting really does, how data is recovered, the traces a system leaves, what it takes to sanitise a drive, and the tools examiners use.
audience: Students and new defenders learning disk and memory forensics, and anyone about to pass on a drive.
color: orange
step: 2
order: 4
updated: 2026-12-06
sources:

- title: "NIST SP 800-86: Guide to Integrating Forensic Techniques into Incident Response"
  url: https://csrc.nist.gov/pubs/sp/800/86/final
- title: "NIST SP 800-88 Rev. 2: Guidelines for Media Sanitization"
  url: https://csrc.nist.gov/pubs/sp/800/88/r2/final
- title: "NIST SP 800-61 Rev. 3: Incident Response Recommendations"
  url: https://csrc.nist.gov/pubs/sp/800/61/r3/final
- title: "RFC 3227: Guidelines for Evidence Collection and Archiving"
  url: https://www.rfc-editor.org/info/rfc3227/
- title: "MITRE ATT&CK T1070.004: Indicator Removal, File Deletion"
  url: https://attack.mitre.org/techniques/T1070/004/
- title: "Microsoft Learn: format command"
  url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/format
- title: "Microsoft Learn: format writes zeros to the whole disk from Windows Vista"
  url: https://learn.microsoft.com/en-us/previous-versions/troubleshoot/windows-server/format-command-not-write-zeros-to-disk
- title: "Peter Gutmann: Secure Deletion of Data from Magnetic and Solid-State Memory"
  url: https://www.cs.auckland.ac.nz/~pgut001/pubs/secure_del.html
- title: "Microsoft Learn: BitLocker"
  url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/
- title: "Apple Support: Protect data with FileVault"
  url: https://support.apple.com/guide/mac-help/protect-data-on-your-mac-with-filevault-mh11785/mac
- title: "cryptsetup and LUKS"
  url: https://gitlab.com/cryptsetup/cryptsetup
- title: "CGSecurity: TestDisk"
  url: https://www.cgsecurity.org/wiki/TestDisk
- title: "CGSecurity: PhotoRec"
  url: https://www.cgsecurity.org/wiki/PhotoRec
- title: "CGSecurity: file formats recovered by PhotoRec"
  url: https://www.cgsecurity.org/wiki/File_Formats_Recovered_By_PhotoRec
- title: "CGSecurity: TestDisk and PhotoRec downloads"
  url: https://www.cgsecurity.org/wiki/TestDisk_Download
- title: "The Sleuth Kit"
  url: https://www.sleuthkit.org/
- title: "Autopsy"
  url: https://www.autopsy.com/
- title: "bulk_extractor"
  url: https://github.com/simsong/bulk_extractor
- title: "Eric Zimmerman's tools"
  url: https://ericzimmerman.github.io/
- title: "Volatility 3"
  url: https://github.com/volatilityfoundation/volatility3
- title: "Volatility 3 release 2.26.0"
  url: https://github.com/volatilityfoundation/volatility3/releases/tag/v2.26.0
- title: "Volatility 2, archived repository"
  url: https://github.com/volatilityfoundation/volatility
- title: "Velociraptor documentation"
  url: https://docs.velociraptor.app/
- title: "ImHex"
  url: https://github.com/WerWolv/ImHex
- title: "ExifTool"
  url: https://exiftool.org/

---

<div class="callout security">
<p><b>Authority first.</b> Use these techniques on your own equipment, on training images, or on media you have written authority to examine. Recovering data from someone else's device without authority is unlawful in many places. In professional work, the authorisation and the chain of custody matter as much as the finding.</p>
</div>

## Deleting removes the reference, not the data

A file system holds two things: the data, which is the actual bytes on the storage, and the metadata, which records each file's name and where its bytes are. Ordinary deletion changes the second and leaves the first alone. The space is marked free, and the bytes stay until something else is written over them. That may take seconds or years.

Attackers delete files to cover their tracks too. MITRE ATT&CK lists this as File Deletion, T1070.004.

## What each kind of "delete" leaves behind

From least to most thorough:

<div class="tw" tabindex="0" role="region" aria-label="Table: Operation, What it does, Recoverable?">

| Operation                                      | What it does                                                      | Recoverable?                                                        |
| ---------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| Move to the Recycle Bin or Trash               | The file is only moved.                                           | Trivially.                                                          |
| Empty the bin                                  | The space is marked free.                                         | Until it is overwritten.                                            |
| Quick format                                   | A new, empty file system is written on top.                       | Old data is mostly untouched.                                       |
| Delete a partition                             | Only the partition table entry goes.                              | The contents can still be carved.                                   |
| Full format (Windows Vista and later)          | Zeros are written over the volume.                                | Ordinary software recovery will not bring it back from a hard disk. |
| Whole-disk overwrite                           | Every location the system can address is written.                 | On flash storage, hidden copies may remain.                         |
| Device sanitise command or cryptographic erase | The device removes the data or destroys the key that protects it. | Not in practice, if done correctly.                                 |

</div>

## How recovery works

**Metadata recovery, or undelete.** If a deleted entry is still there, for example in the NTFS master file table or an orphaned inode, a tool can read the name, times and location and bring the file back with its original name.

**File carving.** When the metadata is gone, a tool scans the raw storage for byte patterns that mark known file types, often called magic numbers. Some common ones, in hexadecimal:

<div class="tw" tabindex="0" role="region" aria-label="Table: File type, Starts with (hex), Reads as">

| File type                           | Starts with (hex)         | Reads as   |
| ----------------------------------- | ------------------------- | ---------- |
| PDF                                 | `25 50 44 46`             | `%PDF`     |
| JPEG                                | `FF D8 FF`                |            |
| PNG                                 | `89 50 4E 47`             | `.PNG`     |
| ZIP, and Office formats built on it | `50 4B 03 04`             | `PK`       |
| GZIP                                | `1F 8B`                   |            |
| GPT partition header                | `45 46 49 20 50 41 52 54` | `EFI PART` |

</div>

Carving works with no file system at all. Its weak point is fragmented files, whose pieces are not next to each other.

## Traces a system keeps

Beyond deleted files, an operating system records what happened. These traces often say more than the files themselves.

<div class="tw" tabindex="0" role="region" aria-label="Table: Artefact, What it reveals">

| Artefact                                                        | What it reveals                                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `.DS_Store` (macOS)                                             | Names and layout of a folder's contents, which can outlive the files.              |
| `._` files, `.Spotlight-V100`, `.Trashes`, `.fseventsd` (macOS) | File attributes, search index, deleted items and file system event history.        |
| `Thumbs.db` and the thumbnail cache (Windows)                   | Small copies of pictures, even after the pictures are deleted.                     |
| `$Recycle.Bin`, `$MFT` and the USN journal (NTFS)               | Deleted-file records, the full file table and a log of changes.                    |
| `pagefile.sys`, `hiberfil.sys` and swap                         | Fragments of memory, which can include passwords, keys and documents.              |
| Volume Shadow Copies and APFS snapshots                         | Earlier copies of files the user believes are gone.                                |
| EXIF and document metadata                                      | Location, device details, author, edit history and times, carried inside the file. |

</div>

<div class="callout tip">
<p><b>You are a poor judge of what is sensitive.</b> A stick that holds &ldquo;only photos&rdquo; may also carry folder listings, thumbnails and location data.</p>
</div>

## Hard disks and flash storage behave differently

<div class="tw" tabindex="0" role="region" aria-label="Table: Hard disk, Flash storage (SSD, NVMe, USB stick, card, phone)">

|                            | Hard disk                                                                                                                                                             | Flash storage (SSD, NVMe, USB stick, card, phone)                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where a block lives        | In a fixed place, apart from a few remapped bad sectors.                                                                                                              | A controller decides where each write lands. There is no fixed mapping.                                                                                     |
| Overwriting                | Replaces what was there. NIST SP 800-88 Rev. 2 says several passes are not needed. The old 35-pass Gutmann method targeted encoding schemes modern drives do not use. | Cannot be trusted to reach everything. Copies can survive where no ordinary command can read them.                                                          |
| Hidden copies              | Few: only remapped bad sectors.                                                                                                                                       | Wear levelling leaves old cells as they were, and spare capacity the computer cannot address can hold copies. TRIM helps the drive but is not sanitisation. |
| A reliable way to clean it | Overwrite, or a Purge command.                                                                                                                                        | The device's own sanitise command, or cryptographic erase.                                                                                                  |

</div>

## Clear, Purge and Destroy

NIST SP 800-88 Rev. 2, published in September 2025, replaces Rev. 1. Pick the level from how sensitive the data is and where the device is going.

<div class="tw" tabindex="0" role="region" aria-label="Table: Tier, What it is, Use when">

| Tier    | What it is                                                                                                                                                                                                  | Use when                                                                                                                                                                                        |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clear   | Logical techniques applied to all user-addressable storage, such as an overwrite.                                                                                                                           | A drive stays under your control. It protects against simple, non-invasive recovery.                                                                                                            |
| Purge   | Makes recovery infeasible even with advanced laboratory techniques, while the device may still be reusable. Examples: the device's own sanitise commands for overwrite, block erase or cryptographic erase. | The data is sensitive or the device is leaving your control. NIST prefers Purge over Clear where it is possible, and points to the IEEE 2883 standard for techniques.                           |
| Destroy | The media is made unusable, by disintegrating, incinerating, melting, pulverising or shredding.                                                                                                             | Nothing else will do. As storage gets denser, NIST advises against relying on shredding or pulverising except for low-sensitivity data. Bending or drilling a drive may damage only part of it. |

</div>

<div class="callout security">
<p><b>Degaussing.</b> It erases magnetic media with a strong field. It does nothing to flash storage, many degaussers are too weak for modern disks, and Rev. 2 does not count it as a way to Destroy.</p>
</div>

Whatever you do, keep a record of the device, the method and the date. NIST's guideline includes a sample certificate of sanitisation.

## Encryption makes erasure clean

<div class="def">
<b>Cryptographic erase</b>
<p>If a drive has been encrypted for its whole life, destroying every copy of the key leaves only unreadable ciphertext, including in cells you cannot reach. This is <b>cryptographic erase</b>. NIST sets conditions for it, including at least 128 bits of cryptographic strength.</p>
</div>

<div class="callout good">
<p><b>Encrypt from the first day.</b> BitLocker on Windows, FileVault on macOS, LUKS on Linux. It protects against theft, and it makes disposal much simpler.</p>
</div>

- **Software encryption** runs on the main processor, with the key protected by a passphrase, a security chip or a key file.
- **Self-encrypting drives** encrypt in hardware with an internal key. Their cryptographic erase replaces that key, which is why it can finish in seconds.

Modern encryption such as AES-256 is not realistically broken by guessing the key. Recovery means finding the key: through a weak passphrase, a copy left in memory or swap, a badly configured system or a saved recovery key. That is also why you must remove every copy when you rely on cryptographic erase.

## Work on a copy

Image the device first, hash the image, work only on copies, and check the hash again at the end. Two matching SHA-256 values, written in your notes, show the evidence did not change. On real evidence, connect the original through a hardware write blocker, because an operating system may write to a disk as soon as it is mounted.

<figure>
<div class="flow">
<div><b>1. Image</b><span>Copy the device, through a hardware write blocker on real evidence.</span></div>
<div><b>2. Hash</b><span>Record a SHA-256 of the image in your notes.</span></div>
<div><b>3. Work on a copy</b><span>Never on the original image.</span></div>
<div><b>4. Check again</b><span>The hash must still match at the end.</span></div>
</div>
<figcaption>The working routine: the original is touched once.</figcaption>
</figure>

Collect the most short-lived evidence first. RFC 3227 calls this the order of volatility: memory and live state disappear long before data on disk. NIST SP 800-86 describes how forensic work fits into incident response.

## The toolset

Most of these are free. Check each licence, especially for paid work.

<div class="tw" tabindex="0" role="region" aria-label="Table: If you need to, Reach for">

| If you need to                                           | Reach for                                  |
| -------------------------------------------------------- | ------------------------------------------ |
| Copy a device                                            | `dd`, `dc3dd`, Guymager or FTK Imager      |
| Rebuild a lost partition table                           | TestDisk                                   |
| Recover files with no file system                        | PhotoRec, foremost or scalpel              |
| Scan an image for emails, web addresses and card numbers | Bulk_extractor                             |
| Analyse a whole case                                     | The Sleuth Kit or Autopsy                  |
| Parse Windows artefacts                                  | Eric Zimmerman's tools or KAPE             |
| Analyse a memory image                                   | Volatility 3                               |
| Search many machines for a trace                         | Velociraptor                               |
| Read bytes or metadata yourself                          | A hex editor, `xxd`, `hexdump` or ExifTool |

</div>

### Imaging

On Linux, `dd` copies a device and `dc3dd` adds hashing and progress. Guymager is a graphical imager that can write the E01 evidence format. FTK Imager is a free Windows option.

### Recovery and carving

- **TestDisk** repairs structure. It can rebuild lost partition tables and boot sectors, which gets files back with their names and folders. Try it first.
- **PhotoRec** ignores the file system and carves by file signature. It recovers content from formatted or damaged drives, but without original names or folders. The stable release of both was 7.2 (February 2024) when checked.
- **foremost** and **scalpel** are older carvers driven by configuration files, useful for one file type with your own rules.
- **bulk_extractor** scans an image for features such as email addresses, web addresses and card numbers, ignoring the file system. It is a fast first look.

### Whole-case analysis

- **The Sleuth Kit** is a set of command-line tools: `mmls` shows the partition layout, `fls` lists files including deleted entries, `icat` extracts a file by its inode and `mactime` builds a timeline.
- **Autopsy** is the graphical platform built on it, with keyword search, hash matching, web history, EXIF and registry analysis, deleted-file recovery, timelines and reports. If you learn one tool, start here, because it teaches the whole process.

### Windows traces

Eric Zimmerman's tools parse individual artefacts, for example `MFTECmd` for the file table and journal, `RECmd` and Registry Explorer for the registry, `PECmd` for prefetch, `LECmd` for shortcut files and `AmcacheParser` for Amcache. KAPE, a collector from the same author, gathers the relevant files and runs parsers over them. Its licence has conditions for commercial use.

### Memory and many machines

- **Volatility 3** analyses memory images: processes, network connections, loaded modules, injected code and more. Version 2.26.0 (May 2025) reached parity with Volatility 2, which is now archived. Older tutorials that use `--profile` do not carry over, because Volatility 3 resolves symbols itself.
- **Velociraptor** runs an agent across many machines and queries them with its own language, VQL. Use it when the question is which of many computers has a particular trace.

### Reading bytes yourself

A hex editor confirms what a tool told you. HxD on Windows and ImHex on several systems can open files and disks. Open evidence read-only. From a shell, `xxd` and `hexdump` do the same job, and reading samples from several places is a quick check on a wipe, though it is not proof. ExifTool reads the metadata inside files.

## Glossary

<div class="terms">
<div><b>Carving</b><span>Recovering files from raw storage by their content, without the file system.</span></div>
<div><b>Chain of custody</b><span>The record of who held the evidence, when, and what was done to it.</span></div>
<div><b>Hash</b><span>A short fingerprint of data that changes if the data changes.</span></div>
<div><b>Image</b><span>A bit-for-bit copy of a device.</span></div>
<div><b>Inode</b><span>The record a Unix-style file system keeps about a file.</span></div>
<div><b>Slack space</b><span>Unused room at the end of a file's last block, which can hold older data.</span></div>
<div><b>Write blocker</b><span>Hardware that lets you read a drive while preventing writes.</span></div>
</div>
