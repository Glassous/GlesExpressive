import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

export const docsActions: Record<string, ComponentDocData> = {
  'button-groups': {
    lead:
      '按钮组把同一语义层级的多个动作组织在一起。M3E 提供 standard（等距排列，放不下时自动收入“更多”菜单）与 connected（2px 相连，选中项形变为全圆角胶囊）两种形态。',
    usage: [
      'standard：一组并列的 tonal / outlined 操作按钮，空间不足时自动溢出，适合响应式工具栏。',
      'connected：单选或多选的分段式选择（例如对齐方式、筛选条件），选中后与相邻项形状互补。',
      '需要“主操作 + 附加选项”时改用 Split button，而不是把主按钮塞进按钮组。',
      'M3 基线的 Segmented buttons 已淘汰，见页面底部 Legacy 说明。',
    ],
    examples: [
      {
        title: 'Standard — 溢出测量与更多菜单',
        note: '容器宽度不足时，右侧按钮自动收入 more_horiz 菜单；可尝试拖动窗口或缩小示例容器宽度。',
        html: `<div style="width: 100%; max-width: 460px">
  <div class="m3e-btn-group m3e-btn-group--standard" data-m3e="button-group">
    <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">${ic('thumb_up')}Like</button>
    <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">${ic('comment')}Comment</button>
    <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">${ic('share')}Share</button>
    <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">${ic('bookmark')}Save</button>
    <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">${ic('download')}Download</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm m3e-btn-group__overflow" aria-label="More actions">${ic('more_horiz')}</button>
  </div>
</div>`,
      },
      {
        title: 'Connected — 单选（互斥）',
        note: '通过 data-m3e-toggle-group="single" 实现互斥；选中项变为全圆角，未选中项保持 8px 内角。',
        html: `<div class="m3e-btn-group m3e-btn-group--connected" role="group" aria-label="对齐方式" data-m3e-toggle-group="single" style="max-width: 520px">
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="true">${ic('format_align_left')}Left</button>
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="false">${ic('format_align_center')}Center</button>
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="false">${ic('format_align_right')}Right</button>
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="false">${ic('format_align_justify')}Justify</button>
</div>`,
      },
      {
        title: 'Connected — 多选',
        note: '去掉单选组属性即可多选；按压时内角收缩为 4px，选中后展开为胶囊形。',
        html: `<div class="m3e-btn-group m3e-btn-group--connected" role="group" aria-label="通知渠道" style="max-width: 520px">
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e="toggle" aria-pressed="true">${ic('mail')}Email</button>
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e="toggle" aria-pressed="false">${ic('sms')}SMS</button>
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e="toggle" aria-pressed="true">${ic('notifications')}Push</button>
</div>`,
      },
      {
        title: 'Standard — 图标按钮组（48px 触控目标）',
        html: `<div class="m3e-btn-group m3e-btn-group--standard" data-m3e="button-group">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--sm" aria-label="Bold">${ic('format_bold')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm" aria-label="Italic">${ic('format_italic')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--outlined m3e-icon-btn--sm" aria-label="Underline">${ic('format_underlined')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm m3e-btn-group__overflow" aria-label="More">${ic('more_horiz')}</button>
</div>`,
      },
    ],
    anatomy: [
      'Standard：.m3e-btn-group.m3e-btn-group--standard + 若干 .m3e-btn + 末尾 .m3e-btn-group__overflow；data-m3e="button-group" 负责溢出测量。',
      'Connected：.m3e-btn-group.m3e-btn-group--connected，子项为带 data-m3e="toggle" 的 .m3e-btn；单选组加 data-m3e-toggle-group="single" 与相同 data-m3e-toggle-name。',
      '溢出菜单由 JS 在打开时动态创建 .m3e-menu，不需要手写菜单标记。',
    ],
    tokens: [
      { label: 'Standard 间距', token: 'ButtonGroupSmallTokens.BetweenSpace', value: '12px（ContainerHeight 40）' },
      { label: 'Connected 间距', token: 'ConnectedButtonGroupSmallTokens.BetweenSpace', value: '2px（ContainerHeight 40）' },
      { label: 'Connected 内角', token: 'CornerSmall / CornerExtraSmall', value: '8px，按压时 4px' },
      { label: '选中形状', token: 'CornerFull', value: '9999px 胶囊' },
    ],
    a11y: [
      '容器使用 role="group" 并提供 aria-label 描述整组用途。',
      'Connected 按钮使用 aria-pressed 表达选中状态；互斥组只允许一个 pressed=true。',
      '溢出按钮带 aria-haspopup="menu"、aria-expanded，菜单打开后自动聚焦首项并支持上下键 / Home / End / Esc。',
      '所有按钮可聚焦（Tab 顺序与视觉顺序一致），XS/S 尺寸通过 ::before 扩展 48px 触控区域。',
    ],
    dos: [
      '一组内按钮使用相同尺寸与样式，避免视觉层级混乱。',
      'Connected 组项数控制在 2–5 个，文字保持简短。',
      '空间受限时保留溢出按钮，让它承接放不下的动作。',
    ],
    donts: [
      '不要把 filled 与 text 按钮混在同一个按钮组里。',
      '不要给 connected 组里的单项再单独设置 border-radius。',
      '不要在按钮组里放两个 filled 主操作。',
    ],
    code: `<div class="m3e-btn-group m3e-btn-group--standard" data-m3e="button-group">
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">Like</button>
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">Comment</button>
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm">Share</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm m3e-btn-group__overflow" aria-label="More actions">
    <span class="m3e-icon">more_horiz</span>
  </button>
</div>

<div class="m3e-btn-group m3e-btn-group--connected" role="group" aria-label="Alignment"
     data-m3e-toggle-group="single">
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm"
          data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="true">Left</button>
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm"
          data-m3e="toggle" data-m3e-toggle-name="align" aria-pressed="false">Center</button>
</div>`,
    legacyExample: {
      title: 'Legacy — Segmented buttons（仅 legacy.css）',
      note: '使用 @gles/m3e/legacy.css 与 m3e-legacy-* 类名；新设计请使用上方 Button groups。',
      html: `<div class="m3e-legacy-segmented" role="group" aria-label="View">
  <button type="button" class="m3e-legacy-segment" aria-pressed="true"><span class="m3e-icon">calendar_view_day</span>Day</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Week</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Month</button>
</div>`,
    },
  },

  buttons: {
    lead:
      '按钮触发即时动作。M3E 提供五种样式（filled / tonal / elevated / outlined / text）、五档尺寸（32 / 40 / 56 / 96 / 136）以及 round / square / pressed 形状行为，并内置四种 Toggle 按钮。',
    usage: [
      'filled：页面唯一或最主要的动作（每屏尽量只放一个 filled）。',
      'tonal：次要但重要的动作，或与 filled 搭配的辅助动作。',
      'elevated：需要从背景中“浮起”的动作，常用于内容卡片上；outlined：低优先级的强调动作。',
      'text：对话框内操作、列表内联操作或最轻量的动作。',
      '尺寸按容器选择：xs(32) 紧凑工具栏 / sm(40) 默认 / md(56) 强调 / lg(96)、xl(136) 大屏或表现力场景。',
      'Toggle 按钮用于开关状态（例如收藏、静音），通过 aria-pressed 表达。',
    ],
    examples: [
      {
        title: '五种样式（Medium 56px 与默认 40px 对照）',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">${ic('add')}Filled</button>
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--md">${ic('send')}Tonal</button>
<button type="button" class="m3e-btn m3e-btn--elevated m3e-btn--md">${ic('edit')}Elevated</button>
<button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--md">${ic('chat')}Outlined</button>
<button type="button" class="m3e-btn m3e-btn--text m3e-btn--md">${ic('more_horiz')}Text</button>`,
      },
      {
        title: '五档尺寸：32 / 40 / 56 / 96 / 136',
        note: '高度与图标尺寸随 token 缩放；xs 与 sm 通过伪元素把可点区域补足到 48px。',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--xs">${ic('add')}XS 32</button>
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm">${ic('add')}Small 40</button>
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">${ic('add')}Medium 56</button>
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--lg">${ic('add')}Large 96</button>
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--xl">${ic('add')}XL 136</button>`,
      },
      {
        title: '形状：Round / Square / 按压形变',
        note: '默认全圆角；--square 为 12–28px 圆角；按住按钮可查看按压时圆角收缩的 expressive 形变。',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">Round</button>
<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md m3e-btn--square">Square</button>
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--md">${ic('favorite')}按住看形变</button>
<button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--md m3e-btn--icon-only" aria-label="收藏">${ic('favorite')}</button>`,
      },
      {
        title: 'Toggle 按钮（Filled / Tonal / Outlined / Text）',
        note: '点击切换 aria-pressed；选中态使用对应容器色，图标自动切换 FILL 轴。',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e="toggle" aria-pressed="false">${ic('favorite')}Filled Toggle</button>
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e="toggle" aria-pressed="true">${ic('bookmark')}Tonal Toggle</button>
<button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e="toggle" aria-pressed="false">${ic('thumb_up')}Outlined Toggle</button>
<button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e="toggle" aria-pressed="false">${ic('star')}Text Toggle</button>`,
      },
      {
        title: '禁用态（38% 内容透明度）',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" disabled>${ic('add')}Disabled</button>
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" disabled>Tonal</button>
<button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" disabled>Outlined</button>`,
      },
    ],
    tokens: [
      { label: 'XS 高度 / 图标', token: 'ButtonXSmallTokens.ContainerHeight', value: '32px / 图标 20px，内边距 16px' },
      { label: 'Small（默认）', token: 'ButtonSmallTokens.ContainerHeight', value: '40px / 图标 20px，内边距 16px' },
      { label: 'Medium', token: 'ButtonMediumTokens.ContainerHeight', value: '56px / 图标 24px，内边距 24px' },
      { label: 'Large', token: 'ButtonLargeTokens.ContainerHeight', value: '96px / 图标 32px，内边距 48px' },
      { label: 'XLarge', token: 'ButtonXLargeTokens.ContainerHeight', value: '136px / 图标 40px，内边距 64px' },
      { label: 'Square 圆角', token: 'Button*Tokens.ContainerShape', value: 'XS 12 / S 12 / M 16 / L 28 / XL 28px' },
      { label: '按压圆角', token: 'Button*Tokens.PressedContainerShape', value: 'XS 8 / S 8 / M 12 / L 16 / XL 16px' },
      { label: '状态层透明度', token: 'StateTokens.*', value: '悬停 0.08 / 聚焦 0.10 / 按压 0.10 / 禁用 0.38' },
    ],
    a11y: [
      '使用原生 <button type="button">（表单提交用 submit），可自动获得 Enter / Space 激活。',
      '纯图标按钮必须提供 aria-label；装饰性图标加 aria-hidden="true"。',
      'Toggle 按钮用 aria-pressed 表达当前状态，事件 m3e:toggle 的 detail.value 为布尔值。',
      '焦点环为 3px secondary 描边（CSS 变量 --m3e-state-focus-ring-width），触控目标不小于 48×48px。',
      '文本按钮默认内容色为 onSurfaceVariant（官方 TextButtonTokens），需要主色时通过 --m3e-btn-content 覆写。',
    ],
    dos: [
      '每个区域只保留一个 filled 主按钮，层级用 tonal / outlined / text 递减。',
      '标签用动词短语（“保存更改”“发送邀请”），保持简短。',
      '图标与文字同时出现时，图标放在文字前（leading）。',
      '保持按钮在页面中的位置稳定，加载时用禁用或内联进度替代消失。',
    ],
    donts: [
      '不要用多种鲜艳颜色区分同层级按钮。',
      '不要在按钮里放长段落或换行文本。',
      '不要给禁用按钮仅降低对比度到不可读：使用官方 38% 透明度并保证容器同时弱化。',
      '不要在同一对话框里放两个 filled 按钮。',
    ],
    code: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--md">
  <span class="m3e-icon" aria-hidden="true">add</span>Add item
</button>

<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm"
        data-m3e="toggle" aria-pressed="false">
  <span class="m3e-icon" aria-hidden="true">favorite</span>Favorite
</button>

<script type="module">
  import '@gles/m3e/style.css';
  import { initM3E } from '@gles/m3e';
  initM3E();
</script>`,
  },

  'extended-fabs': {
    lead:
      '扩展 FAB 在 FAB 基础上增加文字标签，用于需要更明确说明的主要操作。高度 56 / 80 / 96，圆角 16 / 20 / 28，默认 primaryContainer 容器；文字统一使用 labelLarge（不随尺寸放大），图标与文字间距 8 / 16 / 20。',
    usage: [
      '用于页面最主要且需要文字解释的动作（如“新建文档”“Compose”）。',
      'Small（56）用于 compact 窗口；Medium（80）用于常规页面；Large（96）用于大屏首屏。',
      '每个屏幕最多一个扩展 FAB，且不要与普通 FAB 同时使用。',
    ],
    examples: [
      {
        title: '三档尺寸',
        html: `<button type="button" class="m3e-ext-fab m3e-ext-fab--sm" data-m3e="fab">${ic('edit')}<span>Compose</span></button>
<button type="button" class="m3e-ext-fab m3e-ext-fab--md" data-m3e="fab">${ic('edit')}<span>Compose</span></button>
<button type="button" class="m3e-ext-fab m3e-ext-fab--lg" data-m3e="fab">${ic('edit')}<span>Compose</span></button>`,
      },
      {
        title: '容器色变体',
        html: `<button type="button" class="m3e-ext-fab m3e-ext-fab--sm m3e-ext-fab--primary" data-m3e="fab">${ic('add')}<span>Primary</span></button>
<button type="button" class="m3e-ext-fab m3e-ext-fab--sm m3e-ext-fab--secondary" data-m3e="fab">${ic('add')}<span>Secondary</span></button>
<button type="button" class="m3e-ext-fab m3e-ext-fab--sm m3e-ext-fab--tertiary" data-m3e="fab">${ic('add')}<span>Tertiary</span></button>
<button type="button" class="m3e-ext-fab m3e-ext-fab--sm m3e-ext-fab--flat" data-m3e="fab">${ic('add')}<span>Flat</span></button>`,
      },
      {
        title: '禁用态',
        html: `<button type="button" class="m3e-ext-fab m3e-ext-fab--sm" disabled>${ic('edit')}<span>Disabled</span></button>`,
      },
    ],
    tokens: [
      { label: 'Small', token: 'ExtendedFabSmallTokens', value: '56px 高 / 图标 24px / 圆角 16px / 左右 16px / 间距 8px' },
      { label: 'Medium', token: 'ExtendedFabMediumTokens', value: '80px 高 / 图标 28px / 圆角 20px / 左右 26px / 间距 16px' },
      { label: 'Large', token: 'ExtendedFabLargeTokens', value: '96px 高 / 图标 32px / 圆角 28px / 左右 28px / 间距 20px' },
      { label: '容器色', token: 'FabPrimaryContainerTokens.ContainerColor', value: 'primaryContainer / onPrimaryContainer（默认）' },
      { label: '文字', token: 'ExtendedFabPrimaryTokens.LabelTextFont', value: 'LabelLarge（三档尺寸统一）' },
      { label: '高度', token: 'ExtendedFab*Tokens.ContainerElevation', value: 'Level3（悬停 Level4，按压 Level3）' },
    ],
    a11y: [
      '使用原生 <button>，文字标签即为无障碍名称；若图标与文字重复表达，图标加 aria-hidden="true"。',
      '按压状态通过 data-m3e="fab" 跟踪（pointerdown / keydown），用于驱动形状与阴影动效。',
      '触控目标至少 56px 高，满足 48px 要求。',
    ],
    dos: [
      '文字使用 1–2 个词，说明动作结果。',
      '放在屏幕右下角（RTL 自动镜像到左下角），并避开导航栏与系统手势区。',
      '与页面唯一主操作对应。',
    ],
    donts: [
      '不要把扩展 FAB 用作导航入口或普通次要按钮。',
      '不要超长文本撑宽按钮。',
      '不要同时出现多个扩展 FAB。',
    ],
    code: `<button type="button" class="m3e-ext-fab m3e-ext-fab--md" data-m3e="fab">
  <span class="m3e-icon" aria-hidden="true">edit</span>
  <span>Compose</span>
</button>`,
  },

  'fab-menu': {
    lead:
      'FAB 菜单把一个主 FAB 展开为一列相关动作。触发的 FAB 展开后形变为 primary 圆形并旋转图标，动作项带文字标签，按索引交错进入，背后有 32% 遮罩。',
    usage: [
      '用于 2–4 个强相关的快捷创建动作，展开前只占用一个 FAB 的空间。',
      '动作项应为同级、互不依赖的操作；不会频繁切换的场景。',
      '单个动作直接使用 FAB；需要菜单选项（而非动作）时使用 Split button。',
    ],
    examples: [
      {
        title: 'FAB Menu — 展开与收起',
        note: '点击 + 展开；再次点击触发按钮、点击遮罩或按 Esc 收起；支持上下方向键在动作项间移动。',
        column: true,
        html: `<div style="padding: 24px 0 0; display: flex; justify-content: flex-end; min-height: 340px; width: 100%">
  <div class="m3e-fab-menu" data-m3e="fab-menu">
    <div class="m3e-fab-menu__scrim"></div>
    <div class="m3e-fab-menu__items">
      <button type="button" class="m3e-fab-menu__item" style="--m3e-index: 0" aria-label="Add photo">
        <span class="m3e-fab-menu__label">Add photo</span>
        <span class="m3e-fab-menu__item-fab">${ic('photo_camera')}</span>
      </button>
      <button type="button" class="m3e-fab-menu__item" style="--m3e-index: 1" aria-label="Add note">
        <span class="m3e-fab-menu__label">Add note</span>
        <span class="m3e-fab-menu__item-fab">${ic('edit_note')}</span>
      </button>
      <button type="button" class="m3e-fab-menu__item" style="--m3e-index: 2" aria-label="Record audio">
        <span class="m3e-fab-menu__label">Record audio</span>
        <span class="m3e-fab-menu__item-fab">${ic('mic')}</span>
      </button>
    </div>
    <button type="button" class="m3e-fab-menu__trigger" aria-label="Create">${ic('add')}</button>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-fab-menu[data-m3e="fab-menu"]，内含 __scrim、__items（动作列表）与 __trigger（主 FAB）。',
      '动作项 .m3e-fab-menu__item 需设置 --m3e-index 控制交错延迟，内部为 __label 与 __item-fab。',
      '事件：m3e:fab-menu-open、m3e:fab-menu-close、m3e:fab-menu-select（detail.label / detail.item / detail.index）。',
    ],
    tokens: [
      { label: '触发 / 动作项尺寸', token: 'FabMenuBaselineTokens.ContainerSize', value: '56px 高；圆角全圆' },
      { label: '展开后触发按钮', token: 'OffFabColor / ToggleFAB', value: 'primary 容器 + onPrimary 图标，图标旋转 45° 成 close（20px）' },
      { label: '动作项容器', token: 'OnFabContainerColor', value: 'primaryContainer / onPrimaryContainer（单个胶囊表面）' },
      { label: '动作项内边距 / 间距', token: 'FloatingActionButtonMenuTokens', value: '左右 24px、图标与文字间距 8px、图标 24px、标签 titleMedium' },
      { label: '动作项间距', token: 'FabMenuBaselineTokens', value: 'ListItemBetweenSpace = 4px' },
    ],
    a11y: [
      '触发按钮使用 aria-haspopup="menu"，展开/收起同步 aria-expanded。',
      '每个动作项提供 aria-label（或可见标签），支持键盘聚焦；Esc 收起并把焦点归还触发按钮。',
      '遮罩点击收起菜单并归还焦点。',
      '标签与 FAB 共同构成可读名称，文字不截断。',
    ],
    dos: [
      '动作项数量控制在 2–4 个，标签用动宾短语。',
      '将菜单锚定在屏幕角落附近，展开方向朝向页面内部。',
      '保持动作项图标语义清晰、彼此不重复。',
    ],
    donts: [
      '不要在菜单里混入导航跳转或表单输入。',
      '不要把 5 个以上动作塞进 FAB 菜单（改用底部面板）。',
      '不要让标签超出动作行宽或与遮罩对比不足。',
    ],
    code: `<div class="m3e-fab-menu" data-m3e="fab-menu">
  <div class="m3e-fab-menu__scrim"></div>
  <div class="m3e-fab-menu__items">
    <button type="button" class="m3e-fab-menu__item" style="--m3e-index: 0" aria-label="Add photo">
      <span class="m3e-fab-menu__label">Add photo</span>
      <span class="m3e-fab-menu__item-fab"><span class="m3e-icon">photo_camera</span></span>
    </button>
    <button type="button" class="m3e-fab-menu__item" style="--m3e-index: 1" aria-label="Add note">
      <span class="m3e-fab-menu__label">Add note</span>
      <span class="m3e-fab-menu__item-fab"><span class="m3e-icon">edit_note</span></span>
    </button>
  </div>
  <button type="button" class="m3e-fab-menu__trigger" aria-label="Create">
    <span class="m3e-icon">add</span>
  </button>
</div>`,
  },

  fabs: {
    lead:
      'FAB 代表页面最高优先级的创建/操作入口。M3E 定义 40（Small）/ 56（基线）/ 80（Medium）/ 96（Large）四档尺寸与 primary / secondary / tertiary / flat 容器变体，并支持 Toggle FAB 双态形变。',
    usage: [
      '每个页面通常只保留一个 FAB，放在角落并避开导航栏。',
      '40（Small）用于紧凑布局；56（基线）用于常规布局；80（Medium）与 96（Large）用于表现力更强的大屏场景。',
      'Toggle FAB 用于切换状态，按下后圆角从 16px 展开为全圆 28px 并切换为 primary 容器。',
      '需要文字说明时改用 Extended FAB；需要展开多个动作时改用 FAB menu。',
    ],
    examples: [
      {
        title: '四档尺寸：40 / 56 / 80 / 96',
        html: `<button type="button" class="m3e-fab m3e-fab--xs" data-m3e="fab" aria-label="Edit">${ic('edit')}</button>
<button type="button" class="m3e-fab m3e-fab--sm" data-m3e="fab" aria-label="Edit">${ic('edit')}</button>
<button type="button" class="m3e-fab m3e-fab--md" data-m3e="fab" aria-label="Edit">${ic('edit')}</button>
<button type="button" class="m3e-fab m3e-fab--lg" data-m3e="fab" aria-label="Edit">${ic('edit')}</button>`,
      },
      {
        title: '容器色变体',
        html: `<button type="button" class="m3e-fab m3e-fab--sm m3e-fab--primary" data-m3e="fab" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-fab m3e-fab--sm m3e-fab--secondary" data-m3e="fab" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-fab m3e-fab--sm m3e-fab--tertiary" data-m3e="fab" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-fab m3e-fab--sm m3e-fab--flat" data-m3e="fab" aria-label="Add">${ic('add')}</button>`,
      },
      {
        title: 'Toggle FAB — 双态形变',
        note: '点击切换：容器 primaryContainer → primary，圆角 16 → 28，图标旋转 45°。',
        html: `<button type="button" class="m3e-fab m3e-fab--toggle" data-m3e="fab toggle" aria-pressed="false" aria-label="Play">${ic('play_arrow')}</button>
<button type="button" class="m3e-fab m3e-fab--toggle" data-m3e="fab toggle" aria-pressed="true" aria-label="Pause">${ic('play_arrow')}</button>`,
      },
      {
        title: '禁用态',
        html: `<button type="button" class="m3e-fab m3e-fab--sm" disabled aria-label="Edit">${ic('edit')}</button>`,
      },
    ],
    tokens: [
      { label: 'Small（官方 SmallFloatingActionButton）', token: 'FabSmallTokens', value: '40px / 图标 24px / 圆角 12px' },
      { label: '基线', token: 'FabBaselineTokens', value: '56px / 图标 24px / 圆角 16px' },
      { label: 'Medium', token: 'FabMediumTokens', value: '80px / 图标 28px / 圆角 20px' },
      { label: 'Large', token: 'FabLargeTokens', value: '96px / 图标 36px（官方源码覆盖 token 的 32）/ 圆角 28px' },
      { label: '默认容器', token: 'FabPrimaryContainerTokens', value: 'primaryContainer / onPrimaryContainer' },
      { label: 'Secondary / Tertiary', token: 'FabSecondaryContainerTokens', value: 'secondaryContainer / tertiaryContainer 对应 on* 内容色' },
      { label: '高度', token: 'Fab*Tokens.ContainerElevation', value: 'Level3；悬停 Level4；按压 Level3' },
      { label: 'Toggle 选中态', token: 'ToggleFAB / FabMenu', value: 'primary 容器 + onPrimary 图标，圆角 28px，图标旋转 45°' },
    ],
    a11y: [
      '圆角按钮也必须提供 aria-label 或可见文字。',
      'Toggle FAB 使用 aria-pressed 表达选中；data-m3e="fab toggle" 同时驱动形变与切换。',
      '触控尺寸至少 56px；焦点环 3px primary。',
    ],
    dos: [
      '把 FAB 固定在右下角（RTL 镜像），与底部导航保持间距。',
      '图标使用语义清晰的 filled Material Symbol。',
      '滚动页面时保留 FAB 可见（或随滚动收起、回滚时形变返回）。',
    ],
    donts: [
      '不要在同一屏幕放置多个不同功能的 FAB。',
      '不要用 FAB 承载危险操作（删除等）而不加确认。',
      '不要把 FAB 放进卡片或列表项内部。',
    ],
    code: `<button type="button" class="m3e-fab m3e-fab--md" data-m3e="fab" aria-label="Edit">
  <span class="m3e-icon" aria-hidden="true">edit</span>
</button>

<button type="button" class="m3e-fab m3e-fab--toggle"
        data-m3e="fab toggle" aria-pressed="false" aria-label="Play">
  <span class="m3e-icon" aria-hidden="true">play_arrow</span>
</button>`,
  },

  'icon-buttons': {
    lead:
      '图标按钮用图标表达轻量操作，分为 standard / filled / tonal / outlined 四种样式、五档尺寸（32/40/56/96/136），并支持 toggle 选中时圆↔方形形变翻转。',
    usage: [
      'standard：最常用的低强调图标动作（返回、更多、关闭）。',
      'filled：列表项或工具栏中的主图标动作；tonal：次强调；outlined：带描边的中性动作。',
      '图标切换（Toggle）用于收藏、静音、展开状态等，通过 aria-pressed 表达。',
      '工具栏与按钮组中优先使用 sm(40) 或 xs(32)，并通过触控目标扩展保持 48px 可点区域。',
    ],
    examples: [
      {
        title: '四种样式',
        html: `<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Settings">${ic('settings')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--sm" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm" aria-label="Edit">${ic('edit')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--outlined m3e-icon-btn--sm" aria-label="Share">${ic('share')}</button>`,
      },
      {
        title: '五档尺寸：32 / 40 / 56 / 96 / 136',
        html: `<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--xs" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--sm" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--md" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--lg" aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--xl" aria-label="Add">${ic('add')}</button>`,
      },
      {
        title: '方形（Square）与 Toggle 形状翻转',
        note: '点击 Toggle 按钮：默认圆形 ↔ 选中方形（round→square），图标 FILL 轴同时切换。',
        html: `<button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm m3e-icon-btn--square" aria-label="Square">${ic('crop_square')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="false" aria-label="Favorite">${ic('favorite')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="true" aria-label="Bookmark">${ic('bookmark')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="false" aria-label="Star">${ic('star')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--outlined m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="false" aria-label="Pin">${ic('push_pin')}</button>`,
      },
      {
        title: '禁用态',
        html: `<button type="button" class="m3e-icon-btn m3e-icon-btn--filled m3e-icon-btn--sm" disabled aria-label="Add">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--outlined m3e-icon-btn--sm" disabled aria-label="Edit">${ic('edit')}</button>`,
      },
    ],
    tokens: [
      { label: '尺寸档（XS/S/M/L/XL）', token: '*IconButtonTokens.ContainerSize', value: '32 / 40 / 56 / 96 / 136px' },
      { label: '图标尺寸', token: '*IconButtonTokens.IconSize', value: '20 / 24 / 24 / 32 / 40px' },
      { label: 'Square 圆角', token: '*IconButtonTokens.ContainerShape', value: '12 / 12 / 16 / 28 / 28px' },
      { label: '按压圆角', token: '*IconButtonTokens.PressedContainerShape', value: '8 / 8 / 12 / 16 / 16px' },
      { label: '描边宽度', token: 'OutlinedIconButtonTokens.OutlineWidth', value: '1 / 1 / 1 / 2 / 3px' },
      { label: 'Toggle 选中形状', token: 'IconButtonTokens.ToggleSelectedContainer', value: '圆形与方形互换（round ↔ square）' },
    ],
    a11y: [
      '图标按钮无可读文本，必须提供 aria-label；装饰图标 aria-hidden="true"。',
      'Toggle 用 aria-pressed；同组互斥可加 data-m3e-radio-name 由 toggle 行为统一处理。',
      'xs/sm 通过 ::before 扩展到 48×48px 可点区域，布局上仍保留 8px 以上视觉间距。',
      '焦点环 3px primary，禁用态透明度 38%。',
    ],
    dos: [
      '使用标准 Material Symbols 图标，保持同组图标视觉重量一致。',
      '选中态同时改变容器色与轮廓（圆↔方）以强化状态表达。',
      '在工具栏中把相关图标成组排列，组内间距 4–8px。',
    ],
    donts: [
      '不要用图标按钮表达含糊的动作（必要时配合 Tooltip 说明）。',
      '不要给图标按钮加自定义彩色背景。',
      '不要把 filled 图标按钮放进密集列表行中而不再做层级区分。',
    ],
    code: `<button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm"
        aria-label="Edit">
  <span class="m3e-icon" aria-hidden="true">edit</span>
</button>

<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
        data-m3e="toggle" aria-pressed="false" aria-label="Favorite">
  <span class="m3e-icon" aria-hidden="true">favorite</span>
</button>`,
  },

  'segmented-buttons': {
    lead:
      'Segmented buttons 是 M3 基线的分段选择控件，在 M3E 中已被淘汰：新设计应使用 Button groups（connected）或 Split button。本页仅展示 legacy.css 中的兼容实现。',
    usage: [
      '仅用于维护既有 M3 界面；新项目不要选用。',
      '单选分段 → 改用 connected Button group（单选）；多选分段 → 改用 connected Button group（多选）。',
      '“主操作 + 下拉菜单” → 改用 Split button。',
      '如确需保留，请在页面中额外引入 @gles/m3e/legacy.css 并使用 m3e-legacy-* 类名。',
    ],
    examples: [
      {
        title: 'Legacy 预览：Outlined Segmented buttons',
        note: '来自 legacy.css 的 m3e-legacy-* 命名空间，不进入核心 m3e.css。',
        html: `<div class="m3e-legacy-segmented" role="group" aria-label="View">
  <button type="button" class="m3e-legacy-segment" aria-pressed="true"><span class="m3e-icon">calendar_view_day</span>Day</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Week</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Month</button>
</div>
<div class="m3e-legacy-segmented m3e-legacy-segmented--filled" role="group" aria-label="Density">
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Compact</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="true">Standard</button>
</div>`,
      },
    ],
    tokens: [
      { label: '高度 / 圆角', token: 'OutlinedSegmentedButtonTokens', value: '40px / 全圆角容器' },
      { label: '选中容器', token: 'OutlinedSegmentedButtonTokens.SelectedContainerColor', value: 'secondaryContainer / onSecondaryContainer' },
    ],
    a11y: [
      '使用 role="group" + aria-label 描述整组；段按钮使用 aria-pressed 表达选中。',
      '容器内边距与段宽保证 48px 触控目标。',
    ],
    dos: ['仅维护旧界面时使用，并计划迁移到 Button groups。', '保持 2–5 个简短选项。'],
    donts: ['不要在新设计中继续使用 Segmented buttons。', '不要把它与 connected Button group 混用在同一界面。'],
    code: `<!-- legacy.css 中提供 -->
<link rel="stylesheet" href="@gles/m3e/legacy.css" />

<div class="m3e-legacy-segmented" role="group" aria-label="View">
  <button type="button" class="m3e-legacy-segment" aria-pressed="true">Day</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Week</button>
  <button type="button" class="m3e-legacy-segment" aria-pressed="false">Month</button>
</div>`,
  },

  'split-buttons': {
    lead:
      '分体按钮由 leading（主操作）与 trailing（下拉菜单）两段胶囊组成。内角在悬停/按压时放大并在菜单展开时把 trailing 变为全圆，共五档尺寸与四种样式。',
    usage: [
      '主操作明确且需要附带少量相关选项（例如“发送”+“定时发送”）。',
      'leading 执行默认动作，trailing 展开菜单选择其他动作。',
      '样式与按钮一致（filled / tonal / elevated / outlined），尺寸覆盖 xs–xl。',
      '不要用于简单的单个动作或超过 6 个菜单选项。',
    ],
    examples: [
      {
        title: 'Filled — Small（默认）',
        html: `<div class="m3e-split-btn m3e-split-btn--filled" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm m3e-split-btn__leading"><span>Send</span></button>
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm m3e-split-btn__trailing" aria-label="More send options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Send now</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Schedule send</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Save draft</span></button>
  </div>
</div>`,
      },
      {
        title: '四种样式',
        html: `<div class="m3e-split-btn m3e-split-btn--tonal" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__leading">${ic('reply')}Reply</button>
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__trailing" aria-label="More reply options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Reply all</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Forward</span></button>
  </div>
</div>
<div class="m3e-split-btn m3e-split-btn--outlined" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__leading">${ic('save')}Save</button>
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__trailing" aria-label="More save options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Save as</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Save a copy</span></button>
  </div>
</div>
<div class="m3e-split-btn m3e-split-btn--elevated" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__leading">${ic('play_arrow')}Play</button>
  <button type="button" class="m3e-btn m3e-btn--sm m3e-split-btn__trailing" aria-label="More play options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Play next</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Play all</span></button>
  </div>
</div>`,
      },
      {
        title: '五档尺寸：XS 32 / S 40 / M 56 / L 96 / XL 136',
        html: `<div class="m3e-split-btn m3e-split-btn--xs m3e-split-btn--filled" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--xs m3e-split-btn__leading">XS</button>
  <button type="button" class="m3e-btn m3e-btn--xs m3e-split-btn__trailing" aria-label="Options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden><button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Option A</span></button></div>
</div>
<div class="m3e-split-btn m3e-split-btn--md m3e-split-btn--filled" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--md m3e-split-btn__leading">Medium</button>
  <button type="button" class="m3e-btn m3e-btn--md m3e-split-btn__trailing" aria-label="Options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden><button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Option A</span></button></div>
</div>
<div class="m3e-split-btn m3e-split-btn--lg m3e-split-btn--tonal" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--lg m3e-split-btn__leading">Large</button>
  <button type="button" class="m3e-btn m3e-btn--lg m3e-split-btn__trailing" aria-label="Options">${ic('arrow_drop_down')}</button>
  <div class="m3e-menu" hidden><button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">Option A</span></button></div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-split-btn（尺寸 --xs…--xl，样式 --filled / --tonal / --elevated / --outlined，data-m3e="split-button"）。',
      '两段按钮：.m3e-btn.m3e-split-btn__leading 与 .m3e-btn.m3e-split-btn__trailing；trailing 建议使用 arrow_drop_down 图标。',
      '紧随其后的 .m3e-menu（hidden）由行为接管：点击/方向键展开，锚定在 trailing 下方，外部点击或 Esc 关闭。',
      '事件：m3e:split-menu-open、m3e:split-menu-select（detail.label）。',
    ],
    tokens: [
      { label: '尺寸映射', token: 'SplitButton*Tokens.ContainerHeight', value: 'XS 32 / S 40 / M 56 / L 96 / XL 136px' },
      { label: '内角（静止）', token: 'SplitButton*Tokens.InnerCorner', value: 'XS 4 / S 4 / M 4 / L 8 / XL 12px' },
      { label: '内角（按压/悬停）', token: 'SplitButton*Tokens.PressedInnerCorner', value: 'XS 8 / S 12 / M 12 / L 20 / XL 20px' },
      { label: 'Icon 尺寸', token: 'SplitButton*Tokens.IconSize', value: 'XS/S 22 / M 26 / L 38 / XL 50px' },
      { label: 'Leading / Trailing 内边距', token: 'SplitButton*Tokens', value: 'XS 12/10/13，S 16/12/13，M 24/24/15，L 48/48/29，XL 64/64/43' },
    ],
    a11y: [
      'leading 为普通按钮语义；trailing 带 aria-haspopup="menu" 与 aria-expanded，并需要 aria-label 描述菜单用途。',
      '键盘：trailing 上 ArrowDown / ArrowUp 打开菜单并聚焦条目；菜单内上下键、Home、End 移动，Tab 关闭菜单。',
      'Esc 或外部点击关闭菜单并把焦点还给 trailing。',
    ],
    dos: [
      'leading 文字简洁表达默认动作，trailing 仅放下拉图标。',
      '菜单项按使用频率排序，首项与 leading 的默认动作区分开。',
      '保持 trailing 与 leading 使用相同样式与尺寸。',
    ],
    donts: [
      '不要让 leading 与 trailing 执行完全相同的动作。',
      '不要在菜单里放超过 6 个选项。',
      '不要把 trailing 改成文字按钮（会破坏两段胶囊的节奏）。',
    ],
    code: `<div class="m3e-split-btn m3e-split-btn--filled" data-m3e="split-button">
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm m3e-split-btn__leading">
    <span>Send</span>
  </button>
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm m3e-split-btn__trailing"
          aria-label="More send options">
    <span class="m3e-icon">arrow_drop_down</span>
  </button>
  <div class="m3e-menu" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem">
      <span class="m3e-menu__label">Send now</span>
    </button>
    <button type="button" class="m3e-menu__item" role="menuitem">
      <span class="m3e-menu__label">Schedule send</span>
    </button>
  </div>
</div>`,
  },
};
