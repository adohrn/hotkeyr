use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(tag = "type", rename_all = "camelCase")]
pub enum Action {
    Shell {
        windows: Option<String>,
        mac: Option<String>,
        common: Option<String>,
    },
    Url {
        url: String,
    },
    ToggleWindow {
        pattern: String,
        #[serde(default)]
        use_regex: bool,
    },
}

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Binding {
    pub id: String,
    pub name: String,
    pub hotkey: String,
    pub enabled: bool,
    pub action: Action,
}

#[derive(Serialize, Deserialize, Default, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Config {
    pub bindings: Vec<Binding>,
}
