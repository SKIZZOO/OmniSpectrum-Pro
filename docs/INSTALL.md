# Installation and updates

[← Back to the project](../README.md) · [Effect gallery](GALLERY.md)

## The quick route

![Installation overview and example file placement](media/install.png)

1. **Download the [complete pack](https://github.com/SKIZZOO/OmniSpectrum-Pro/raw/refs/heads/main/Shareable_Packs/SignalRGB_Studio_Effects_Pack.zip)**, or choose an [individual studio](GALLERY.md).
2. In Windows File Explorer, right-click the ZIP and choose **Extract All**.
3. Press **Win + R** and open:

   ```text
   %USERPROFILE%\Documents\WhirlwindFX\Effects
   ```

4. Copy the extracted `.html` and `.png` pairs **directly into that folder**. You can leave `INSTALL.txt` out of the effects folder.
5. Fully exit SignalRGB, including its tray instance, then reopen it. Choose a studio from your Library and open its Customize controls.

No Node.js installation or bridge server is needed to use the effects in SignalRGB. The [official SignalRGB file-location guide](https://docs.signalrgb.com/guides/installation-setup/file-locations/) identifies this as the custom user effects directory. Interface labels can vary by SignalRGB version; the [official customization guide](https://docs.signalrgb.com/guides/effects-customization/how-to-customize-effects/) explains the Library and Customize pages.

### If the folder does not exist

Create `WhirlwindFX`, then `Effects`, inside your Windows Documents folder. Alternatively, run this in PowerShell:

```powershell
New-Item -ItemType Directory -Path "$env:USERPROFILE\Documents\WhirlwindFX\Effects" -Force
```

If Windows redirects Documents to another location, use that actual Documents folder instead of creating a competing copy in a different location.

### Correct file layout

```text
Documents/
└── WhirlwindFX/
    └── Effects/
        ├── SynthWave Studio.html
        ├── SynthWave Studio.png
        ├── Cosmic Studio.html
        ├── Cosmic Studio.png
        └── …the remaining studio pairs
```

Keep the base names identical. For example, `Cosmic Studio.html` belongs with `Cosmic Studio.png`. Do not put the files inside `Effects/SignalRGB_Studio_Effects_Pack/`, and do not rename the HTML to `.txt`.

## Updating an existing installation

1. Close SignalRGB.
2. Back up the currently installed HTML/PNG pairs **outside** both scanned effects directories.
3. Extract the new pack and replace the matching pairs in your user effects folder.
4. Reopen SignalRGB and select the effect again if necessary.

Use **one installation location**. This project recommends the user effects directory rather than maintaining another copy inside the version-specific application directory.

## Removing duplicate entries

There are two common causes:

| Cause | What to do |
| --- | --- |
| Same HTML installed in both the user folder and `Effects/Dynamic` | Back up one copy outside the scanned folders, then keep a single installation. |
| Old names from earlier versions | The active OmniSpectrum effect was identical to SpectraPulse. Keep **SpectraPulse Studio** for the current spectrum suite. Archive installed `OmniSpectrum Pro`, `OmniSpectrum Pro v1.0`, and `SpectraPulse Studio v1.0` entries if you want the curated current library. |

Historical files in the repository are preserved for reference. They are deliberately absent from the current complete pack.

### Optional scripted install

This route is for users who have downloaded the **repository**, have **Node.js 20.9+ and PowerShell 7**, and want verified file copies and backups. Ordinary ZIP installation above does not need these tools.

From the extracted repository:

```powershell
.\deploy_effects.ps1
```

The primary folder must already exist. The script validates the active effects, backs up existing and retired files, copies ten HTML/PNG pairs, and verifies SHA-256 hashes. Backups and original paths are recorded under `artifacts/deployment-backup-*/manifest.json` in your local checkout.

For a custom primary folder:

```powershell
.\deploy_effects.ps1 -Destination 'D:\YourActualDocuments\WhirlwindFX\Effects'
```

To consolidate an old application-folder installation, replace the placeholder below with the **actual path** from your machine. Do not run it with `VERSION` unchanged:

```powershell
.\deploy_effects.ps1 -ConsolidateFrom "$env:LOCALAPPDATA\VortxEngine\app-VERSION\Signal-x64\Effects\Dynamic"
```

Find your SignalRGB version in **Settings → About**, as described in the [official file-location guide](https://docs.signalrgb.com/guides/installation-setup/file-locations/). The script operates only on filenames in this project’s active and retired manifests. It verifies backups before removing duplicate or retired copies; other effects are preserved. It does not automatically consolidate unrelated third-party effects.

### Restoring a backup

Close SignalRGB. Open the backup’s `manifest.json` and inspect each original destination and backup path. Copy the saved files back to those original locations. Entries with actions such as `Retire` or `Consolidate` are files archived during cleanup. If reverting the entire installation, also remove newly introduced effect pairs you no longer want. Restart SignalRGB after restoration.

Backup folders are local to the machine that ran the installer; they are ignored by Git and are not included in GitHub downloads.

## Trying the effects without installing them

1. Download this repository using **Code → Download ZIP** on GitHub.
2. Extract it, then open `Preview.html` in a desktop browser.
3. Select a studio and scene, adjust its controls, and click the visual for tap effects.
4. In Music Studio, choose **Open song** and select a local audio file, or click **Test audio** for a simulated beat. Keep **React to music** enabled. Change **Genre and scene** while the song plays.

![Offline listening room with song selection, simulated beat, scene settings and keyboard grid](media/listening-room.png)

The browser preview processes audio locally and does not control RGB devices. Physical keypress routing is provided by SignalRGB, and [its official guide lists Keytap effects as a Pro feature](https://docs.signalrgb.com/guides/effects-customization/how-to-customize-effects/#reactive-keytap-effects).

## Still not showing up?

Check that the ZIP is extracted, Windows has not added a `.txt` extension, the HTML sits directly inside the correct user effects directory, and SignalRGB has been fully restarted. For missing settings, check the Effect controls on the Customize page. For device output issues, check that SignalRGB detects the device and that the effect is selected.

When reporting a problem, include the studio and scene names, SignalRGB version, device model, relevant settings, and whether the issue also happens in `Preview.html`. Do not include private installation backups or personal paths unless necessary.
