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

export type Action = ShellAction | UrlAction;

export interface Binding {
  id: string;
  name: string;
  hotkey: string;
  enabled: boolean;
  action: Action;
}
