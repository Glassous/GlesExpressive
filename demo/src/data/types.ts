export interface DocExample {
  title: string;
  note?: string;
  html: string;
  /** 纵向排列示例（data-m3e 等表单类组件） */
  column?: boolean;
  /** 初始化后执行的演示脚本（仅演示站使用） */
  run?: (root: HTMLElement) => void;
}

export interface DocTokenRow {
  label: string;
  token: string;
  value: string;
}

export interface ComponentDocData {
  lead: string;
  usage: string[];
  examples: DocExample[];
  anatomy?: string[];
  tokens?: DocTokenRow[];
  a11y: string[];
  dos: string[];
  donts: string[];
  code: string;
  webNote?: string;
  legacyExample?: DocExample;
}
