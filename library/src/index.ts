/**
 * @gles/m3e — Material 3 Expressive Web 组件库（行为入口）
 * CSS 先行：视觉由 dist/m3e.css 提供；本入口只注册行为增强。
 */
import './behaviors/icon-button';
import './behaviors/chip';
import './behaviors/fab';
import './behaviors/button-group';
import './behaviors/split-button';
import './behaviors/fab-menu';
import './behaviors/checkbox';
import './behaviors/slider';
import './behaviors/text-field';
import './behaviors/scroll-field';
import './behaviors/search';
import './behaviors/date-picker';
import './behaviors/time-picker';
import './behaviors/menu';
import './behaviors/dialog';
import './behaviors/sheet';
import './behaviors/snackbar';
import './behaviors/tooltip';
import './behaviors/tabs';
import './behaviors/carousel';
import './behaviors/navigation';
import './behaviors/app-bar';
import './behaviors/toolbar';
import './behaviors/progress';
import './behaviors/loading-indicator';

export { initM3E, destroyM3E, refreshM3E, registerBehavior, hasBehavior } from './behaviors/core/init';
export type { BehaviorContext, BehaviorFactory } from './behaviors/core/init';
export { emit, onCustom } from './behaviors/core/events';
export { morphShape, morphShapeCss, morphShapeData, getShapeIds, getShape } from './behaviors/core/shape-morph';
export type { ShapePoint } from './behaviors/core/shape-morph';
export { animateSpring, readSpringConfig } from './behaviors/core/spring';
export { trapFocus } from './behaviors/core/focus';
export { openLayer } from './behaviors/core/layer';
export { showSnackbar } from './behaviors/snackbar';
export type { SnackbarOptions, SnackbarHandle } from './behaviors/snackbar';
