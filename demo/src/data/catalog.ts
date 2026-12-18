import componentsJson from '../../../library/spec/components.json';
import baselineJson from '../../../library/spec/baseline.json';

export interface ComponentSpec {
  id: string;
  category: string;
  name_zh: string;
  name_en: string;
  status: string;
  specUrl: string;
  composeApis: string[];
  tokenSources: string[];
  css: string[];
  js: string[];
  demoRoute: string;
  webNotes: string;
  migration?: { deprecated: string; replacement: string; legacyCss?: string };
}

export const components = componentsJson.components as ComponentSpec[];
export const componentIds = components.map((c) => c.id);
export const baseline = baselineJson as Record<string, unknown>;

export const categoryOrder = ['操作', '日期时间', '加载进度', '导航', '容器', '其他'];

export const categories = categoryOrder
  .map((category) => ({
    category,
    items: components.filter((c) => c.category === category),
  }))
  .filter((g) => g.items.length > 0);

export interface FoundationMeta {
  id: string;
  title: string;
  en: string;
  icon: string;
}

export const foundations: FoundationMeta[] = [
  { id: 'color', title: '色彩', en: 'Color', icon: 'palette' },
  { id: 'typography', title: '排版', en: 'Typography', icon: 'format_size' },
  { id: 'shapes', title: '形状', en: 'Shapes', icon: 'shapes' },
  { id: 'motion', title: '动效', en: 'Motion', icon: 'animation' },
  { id: 'elevation', title: '高度', en: 'Elevation', icon: 'layers' },
  { id: 'states', title: '交互状态', en: 'States', icon: 'touch_app' },
  { id: 'accessibility', title: '无障碍', en: 'Accessibility', icon: 'accessibility_new' },
  { id: 'adaptive', title: '自适应', en: 'Adaptive', icon: 'devices' },
  { id: 'icons', title: '图标', en: 'Icons', icon: 'star' },
];

export function specOf(id: string): ComponentSpec | undefined {
  return components.find((c) => c.id === id);
}
