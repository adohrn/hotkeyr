export type ShellAction = {
  type: "shell";
  windows?: string;
  mac?: string;
  common?: string;
};

export type UrlAction = {
  type: "url";
  url: string;
};

export type ToggleWindowAction = {
  type: "toggleWindow";
  pattern: string;
  useRegex: boolean;
};

export type Action = ShellAction | UrlAction | ToggleWindowAction;

export interface Binding {
  id: string;
  name: string;
  hotkey: string;
  enabled: boolean;
  action: Action;
}
