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
