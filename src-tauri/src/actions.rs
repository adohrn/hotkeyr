use crate::config::Action;

pub fn execute(action: &Action) -> Result<(), String> {
    match action {
        Action::Shell { windows, mac, common } => {
            let cmd = if cfg!(target_os = "windows") {
                windows.as_deref().or(common.as_deref())
            } else {
                mac.as_deref().or(common.as_deref())
            };
            if let Some(cmd) = cmd {
                shell_exec(cmd)?;
            }
        }
        Action::Url { url } => open_url(url)?,
        Action::ToggleWindow { pattern, use_regex } => toggle_window(pattern, *use_regex)?,
    }
    Ok(())
}

fn shell_exec(cmd: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("cmd")
            .args(["/C", cmd])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(not(target_os = "windows"))]
    {
        std::process::Command::new("sh")
            .args(["-c", cmd])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

fn toggle_window(pattern: &str, use_regex: bool) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let escaped = pattern.replace('\'', "''");
        let match_expr = if use_regex {
            format!("($_.ProcessName -match '{escaped}')")
        } else {
            format!("($_.ProcessName -like '*{escaped}*')")
        };
        // type_def is a plain string so PowerShell braces need no escaping here
        let type_def = r#"try{Add-Type -TypeDefinition 'using System;using System.Runtime.InteropServices;public class W32{[DllImport("user32.dll")]public static extern bool ShowWindow(IntPtr h,int n);[DllImport("user32.dll")]public static extern bool IsIconic(IntPtr h);}'}catch{}"#;
        let ps_script = format!(
            "{};foreach($p in (Get-Process|?{{$_.MainWindowHandle -ne [IntPtr]::Zero -and {}}})){{if([W32]::IsIconic($p.MainWindowHandle)){{[void][W32]::ShowWindow($p.MainWindowHandle,9)}}else{{[void][W32]::ShowWindow($p.MainWindowHandle,6)}}}}",
            type_def, match_expr
        );
        std::process::Command::new("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &ps_script])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        if use_regex {
            // Python3 is available on macOS and supports regex; osascript does not.
            let py_script = format!(
                concat!(
                    "import subprocess,re\n",
                    "r=subprocess.run(['osascript','-e','tell app \"System Events\" to get name of every process'],capture_output=True,text=True)\n",
                    "names=[n.strip() for n in r.stdout.strip().split(',') if n.strip()]\n",
                    "pat=re.compile({:?})\n",
                    "for name in names:\n",
                    " if pat.search(name):\n",
                    "  subprocess.run(['osascript','-e','tell application \"System Events\"','-e','set p to first process whose name is \"'+name+'\"','-e','set wins to every window of p','-e','if (count of wins) > 0 then','-e','if miniaturized of window 1 of p then','-e','repeat with w in wins','-e','set miniaturized of w to false','-e','end repeat','-e','set frontmost of p to true','-e','else','-e','repeat with w in wins','-e','set miniaturized of w to true','-e','end repeat','-e','end if','-e','end if','-e','end tell'])",
                ),
                pattern
            );
            std::process::Command::new("python3")
                .args(["-c", &py_script])
                .spawn()
                .map_err(|e| e.to_string())?;
        } else {
            let safe = pattern.replace('"', "\\\"");
            std::process::Command::new("osascript")
                .args([
                    "-e", "tell application \"System Events\"",
                    "-e", &format!("set matchedProcs to every process whose name contains \"{safe}\""),
                    "-e", "repeat with p in matchedProcs",
                    "-e", "set wins to every window of p",
                    "-e", "if (count of wins) > 0 then",
                    "-e", "if miniaturized of window 1 of p then",
                    "-e", "repeat with w in wins",
                    "-e", "set miniaturized of w to false",
                    "-e", "end repeat",
                    "-e", "set frontmost of p to true",
                    "-e", "else",
                    "-e", "repeat with w in wins",
                    "-e", "set miniaturized of w to true",
                    "-e", "end repeat",
                    "-e", "end if",
                    "-e", "end if",
                    "-e", "end repeat",
                    "-e", "end tell",
                ])
                .spawn()
                .map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

fn open_url(url: &str) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("cmd")
            .args(["/C", "start", "", url])
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(target_os = "macos")]
    {
        std::process::Command::new("open")
            .arg(url)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    {
        std::process::Command::new("xdg-open")
            .arg(url)
            .spawn()
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}
