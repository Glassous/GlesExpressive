import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

export const docsOther1: Record<string, ComponentDocData> = {
  badges: {
    lead:
      '徽标以小型视觉标记提示未读数量或状态：小圆点 6px，数字徽标高 16px（labelSmall），默认 error / onError。可叠加在图标按钮、导航项或头像上，也可静态展示。',
    usage: [
      '未读数量（1–99+）：数字徽标叠加在图标或导航项角落。',
      '仅提示“有新内容”而不需要数量：使用小圆点（--dot）。',
      '独立展示计数或标签：加 --static，脱离绝对定位。',
      '徽标只是辅助提示，无障碍名称中应同时说明未读数量。',
    ],
    examples: [
      {
        title: '叠加在图标按钮与导航项上',
        html: `<div class="m3e-badge-host">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Notifications, 3 unread">${ic('notifications')}</button>
  <span class="m3e-badge">3</span>
</div>
<div class="m3e-badge-host">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--tonal m3e-icon-btn--sm" aria-label="Inbox, 99+ unread">${ic('mail')}</button>
  <span class="m3e-badge">99+</span>
</div>
<div class="m3e-badge-host">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Messages, new">${ic('chat')}</button>
  <span class="m3e-badge m3e-badge--dot"></span>
</div>`,
      },
      {
        title: '静态展示与颜色变体',
        html: `<span class="m3e-badge m3e-badge--static">12</span>
<span class="m3e-badge m3e-badge--static m3e-badge--dot"></span>
<span class="m3e-badge m3e-badge--static m3e-badge--primary">New</span>
<span class="m3e-badge m3e-badge--static m3e-badge--secondary">Beta</span>
<span class="m3e-badge m3e-badge--static m3e-badge--tertiary">TIP</span>`,
      },
    ],
    tokens: [
      { label: '小圆点', token: 'BadgeTokens.BadgeSize', value: '6×6px 全圆' },
      { label: '数字徽标', token: 'BadgeTokens.LargeBadgeSize / BadgeShape', value: '高 16px，最小宽 16px，全圆，内边距 4px' },
      { label: '颜色', token: 'BadgeTokens.Color / ContentColor', value: 'error / onError' },
      { label: '字体', token: 'BadgeTokens.LargeBadgeTextFont', value: 'labelSmall（11px）' },
    ],
    a11y: [
      '徽标为视觉补充，宿主元素的 aria-label 应包含数量或状态（例如 “Notifications, 3 unread”）。',
      '徽标默认 pointer-events: none，不拦截宿主点击。',
      '避免只靠颜色区分徽标含义，静态徽标可直接显示文本。',
    ],
    dos: ['徽标紧贴宿主右上角（RTL 镜像到左上角）。', '超过 99 显示 “99+”。', '同一列表内保持徽标含义一致。'],
    donts: ['不要用徽标承载主要信息或可点击操作。', '不要在单个图标上叠加多个徽标。', '不要使用过大字号或自定义非语义颜色。'],
    code: `<div class="m3e-badge-host">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
          aria-label="Notifications, 3 unread">
    <span class="m3e-icon">notifications</span>
  </button>
  <span class="m3e-badge">3</span>
</div>

<div class="m3e-badge-host">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
          aria-label="Messages, new">
    <span class="m3e-icon">chat</span>
  </button>
  <span class="m3e-badge m3e-badge--dot"></span>
</div>`,
  },

  cards: {
    lead:
      '卡片把相关的内容与操作收拢在一个表面内。所有卡片统一使用 12px 圆角（CornerMedium），分为 Filled、Elevated 与 Outlined 三种样式；可交互卡片在悬停/按压时提升或降低高度。',
    usage: [
      'Filled：默认卡片，surfaceContainerHighest，适合大多数信息分组。',
      'Elevated：需要从背景中抬升（悬停高度 Level2）的列表或内容集合。',
      'Outlined：希望在浅色背景上保持轻盈、清晰边界时使用（1px outlineVariant）。',
      '需要点击/选择时加 --interactive（可配合 button 标签），并提供状态层与焦点环。',
    ],
    examples: [
      {
        title: 'Filled / Elevated / Outlined',
        html: `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; width: 100%">
  <div class="m3e-card m3e-card--filled">
    <div class="m3e-card__header">${ic('palette').replace('m3e-icon', 'm3e-icon m3e-card__icon')}<span class="m3e-card__title">Filled</span></div>
    <p class="m3e-card__supporting" style="margin:0">surfaceContainerHighest · 圆角 12px · 无阴影</p>
  </div>
  <div class="m3e-card m3e-card--elevated">
    <div class="m3e-card__header">${ic('layers').replace('m3e-icon', 'm3e-icon m3e-card__icon')}<span class="m3e-card__title">Elevated</span></div>
    <p class="m3e-card__supporting" style="margin:0">surfaceContainerLow · Level1（悬停 Level2）</p>
  </div>
  <div class="m3e-card m3e-card--outlined">
    <div class="m3e-card__header">${ic('square_foot').replace('m3e-icon', 'm3e-icon m3e-card__icon')}<span class="m3e-card__title">Outlined</span></div>
    <p class="m3e-card__supporting" style="margin:0">surface · 1px outlineVariant 描边</p>
  </div>
</div>`,
      },
      {
        title: '带操作与副标题的卡片',
        html: `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; width: 100%">
  <div class="m3e-card m3e-card--filled">
    <div class="m3e-card__header">${ic('article').replace('m3e-icon', 'm3e-icon m3e-card__icon')}</div>
    <span class="m3e-card__title">设计系统周报</span>
    <span class="m3e-card__subhead">第 48 周 · 5 分钟阅读</span>
    <p class="m3e-card__supporting" style="margin:0">令牌同步、组件对齐与可访问性修复汇总。</p>
    <div class="m3e-card__actions">
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">收藏</button>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">阅读</button>
    </div>
  </div>
  <button type="button" class="m3e-card m3e-card--outlined m3e-card--interactive" style="text-align:start; font: inherit; color: inherit">
    <span class="m3e-card__title">可交互 Outlined 卡片</span>
    <span class="m3e-card__supporting">悬停时出现状态层与 Level1 阴影，按压时回落。</span>
  </button>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-card（--filled 默认 / --elevated / --outlined；可交互加 --interactive；横向布局加 --horizontal）。',
      '内部可使用 __media、__header、__icon、__title（titleMedium）、__subhead、__supporting（bodyMedium）与 __actions。',
      '可交互卡片使用原生 button 或带 role/tabindex；静态卡片使用 div/article，不要随意加点击事件。',
    ],
    tokens: [
      { label: 'Filled 容器', token: 'FilledCardTokens.ContainerColor', value: 'surfaceContainerHighest / Level0' },
      { label: 'Elevated 容器', token: 'ElevatedCardTokens.ContainerColor', value: 'surfaceContainerLow / Level1（悬停 Level2）' },
      { label: 'Outlined 容器', token: 'OutlinedCardTokens.ContainerColor', value: 'surface / 1px outlineVariant / Level0' },
      { label: '圆角', token: 'FilledCardTokens.ContainerShape', value: '12px（CornerMedium）' },
      { label: '内边距 / 标题', token: 'FilledCardTokens', value: '16px；标题 titleMedium，正文 bodyMedium' },
    ],
    a11y: [
      '可交互卡片必须是原生按钮或链接（或 role="button" 并提供键盘支持），不要仅用 div + onclick。',
      '卡片内按钮与整卡可点击互斥：若卡片可点击，不要在内部再放独立按钮（除非用嵌套可交互元素且阻止冒泡）。',
      '标题使用语义化标题或 aria-labelledby 关联整卡。',
      '可交互卡片的焦点环为 3px secondary。',
    ],
    dos: [
      '一张卡片只表达一个主题；标题简洁，正文控制行数。',
      '同一网格内使用统一卡片样式。',
      'Elevated 卡片悬停时提升到 Level2，为交互提供反馈。',
    ],
    donts: ['不要给卡片自定义更大圆角或加彩色底。', '不要在卡片里嵌套另一张卡片。', '不要把长表单或可滚动列表塞进卡片。'],
    code: `<div class="m3e-card m3e-card--filled">
  <div class="m3e-card__header">
    <span class="m3e-icon m3e-card__icon" aria-hidden="true">article</span>
  </div>
  <span class="m3e-card__title">Weekly digest</span>
  <span class="m3e-card__subhead">Week 48 · 5 min read</span>
  <p class="m3e-card__supporting">Token sync, component alignment and a11y fixes.</p>
  <div class="m3e-card__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">Save</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">Read</button>
  </div>
</div>`,
  },

  carousel: {
    lead:
      '轮播用于横向浏览一组图片或内容卡片。Compose material3 1.5.0 未提供 Carousel API，本实现依据 m3.material.io carousel 规范：28px 圆角项、scroll-snap、视差与 Multi-browse / Hero / Fullscreen / Uncontained 四种布局。',
    usage: [
      'Multi-browse：一主多辅，适合首页推荐与内容发现。',
      'Hero：突出中间大项，适合大图展示。',
      'Fullscreen：一次展示一张，适合沉浸式媒体。',
      'Uncontained：小项无背景容器，适合轻量筛选或相关推荐。',
      '内容必须包含可交互元素或可跳转信息时，项内放按钮/链接，避免整卡仅作装饰。',
    ],
    examples: [
      {
        title: 'Multi-browse（带翻页按钮与视差）',
        note: '点击左右箭头或使用触摸/滚轮横向滚动；中间项相对轨道中心产生 ±28px 视差偏移。',
        column: true,
        html: `<div class="m3e-carousel m3e-carousel--multi-browse" data-m3e="carousel" aria-label="精选内容">
  <div class="m3e-carousel__track" tabindex="0">
    <div class="m3e-carousel__item" style="background: var(--m3e-color-primary-container); color: var(--m3e-color-on-primary-container)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">动态配色</span><span class="m3e-carousel__item-supporting" style="color:inherit; opacity:.8">Material You</span></div>
    </div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-secondary-container); color: var(--m3e-color-on-secondary-container)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">形状形变</span><span class="m3e-carousel__item-supporting" style="color:inherit; opacity:.8">Expressive shapes</span></div>
    </div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-tertiary-container); color: var(--m3e-color-on-tertiary-container)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">弹性动效</span><span class="m3e-carousel__item-supporting" style="color:inherit; opacity:.8">Spring physics</span></div>
    </div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-highest)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">组件令牌</span><span class="m3e-carousel__item-supporting">从 1.5.0 源码提取</span></div>
    </div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-high)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">无障碍</span><span class="m3e-carousel__item-supporting">对比度与键盘</span></div>
    </div>
  </div>
  <div class="m3e-carousel__buttons">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__prev" aria-label="上一项">${ic('arrow_back')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__next" aria-label="下一项">${ic('arrow_forward')}</button>
  </div>
</div>`,
      },
      {
        title: 'Hero 与 Uncontained',
        column: true,
        html: `<div class="m3e-carousel m3e-carousel--hero" data-m3e="carousel" aria-label="主推内容">
  <div class="m3e-carousel__track" tabindex="0">
    <div class="m3e-carousel__item" style="background: var(--m3e-color-primary); color: var(--m3e-color-on-primary)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">Hero 卡片一</span><span class="m3e-carousel__item-supporting" style="color:inherit; opacity:.85">86% 宽度 · 240px 高</span></div>
    </div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-tertiary); color: var(--m3e-color-on-tertiary)">
      <div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">Hero 卡片二</span><span class="m3e-carousel__item-supporting" style="color:inherit; opacity:.85">手动滑动或按钮翻页</span></div>
    </div>
  </div>
  <div class="m3e-carousel__buttons">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__prev" aria-label="上一项">${ic('arrow_back')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__next" aria-label="下一项">${ic('arrow_forward')}</button>
  </div>
</div>
<div class="m3e-carousel m3e-carousel--uncontained" data-m3e="carousel" aria-label="相关推荐">
  <div class="m3e-carousel__track" tabindex="0">
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-high)"><div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">相关 1</span></div></div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-high)"><div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">相关 2</span></div></div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-high)"><div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">相关 3</span></div></div>
    <div class="m3e-carousel__item" style="background: var(--m3e-color-surface-container-high)"><div class="m3e-carousel__item-content"><span class="m3e-carousel__item-title">相关 4</span></div></div>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-carousel（--multi-browse / --hero / --fullscreen / --uncontained）并设置 data-m3e="carousel"。',
      '轨道 .m3e-carousel__track 内是 .m3e-carousel__item，每项可含 .m3e-carousel__item-content（用于视差位移）。',
      '翻页按钮 .m3e-carousel__prev / __next（或 data-m3e-carousel-prev / -next）；可选分页点 .m3e-carousel__dots > .m3e-carousel__dot。',
      '事件：m3e:carousel-change（detail.index / detail.item），滚动停止后同步当前项。',
    ],
    tokens: [
      { label: '项圆角 / 容器', token: '共享令牌（设计规范）', value: '28px（CornerExtraLarge）/ SurfaceContainerHigh' },
      { label: 'Multi-browse 尺寸', token: '共享令牌', value: '首项 52%，其余 42%，高 200px；窄屏 74% / 64%' },
      { label: 'Hero 尺寸', token: '共享令牌', value: '项宽 86%，高 240px' },
      { label: 'Fullscreen 尺寸', token: '共享令牌', value: '项宽 100%，高 320px（窄屏 240px）' },
      { label: '视差', token: '共享令牌', value: '相对轨道中心 ±28px 横向位移' },
    ],
    a11y: [
      '根容器提供 aria-label 描述内容主题；轨道设置 aria-roledescription="carousel" 与 tabindex="0"。',
      '键盘：轨道聚焦后 ArrowLeft / ArrowRight 翻页，Home / End 跳到首尾；RTL 下方向自动反转。',
      '翻页按钮提供 aria-label，到达边界时自动禁用；分页点提供可点击跳转与 aria-current。',
      '减少动效偏好下滚动行为切换为 auto（无平滑滚动）。',
    ],
    dos: [
      '根据内容重要性选择布局：多张浏览用 Multi-browse，单张强调用 Hero。',
      '为每张卡片提供清晰标题，必要时在卡片内部放按钮。',
      '保持卡片高度一致，文字控制在 1–2 行。',
    ],
    donts: ['不要把关键任务只放在轮播中不可见的位置。', '不要在项内叠加过多文字导致视差位移后溢出。', '不要自动无限滚动轮播。'],
    code: `<div class="m3e-carousel m3e-carousel--multi-browse" data-m3e="carousel" aria-label="Featured">
  <div class="m3e-carousel__track" tabindex="0">
    <div class="m3e-carousel__item">
      <div class="m3e-carousel__item-content">
        <span class="m3e-carousel__item-title">Dynamic color</span>
        <span class="m3e-carousel__item-supporting">Material You</span>
      </div>
    </div>
    <div class="m3e-carousel__item">...</div>
    <div class="m3e-carousel__item">...</div>
  </div>
  <div class="m3e-carousel__buttons">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__prev" aria-label="Previous">
      <span class="m3e-icon">arrow_back</span>
    </button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-carousel__next" aria-label="Next">
      <span class="m3e-icon">arrow_forward</span>
    </button>
  </div>
</div>`,
  },

  checkbox: {
    lead:
      '复选框用于在一组选项中独立选择零个或多个，也可表达“全选 / 部分选中（indeterminate）”的父子联动。容器 18px、图标 18px、描边 2px，状态层 40px。',
    usage: [
      '多选列表、筛选条件、同意条款。',
      '父级复选框使用 checkbox-parent 行为，根据子项自动计算 checked / indeterminate 状态。',
      '只有一个选项时改用 Switch（即时生效）或 Radio（互斥），避免单独的复选框。',
      '错误状态添加 --error，用于表单校验失败。',
    ],
    examples: [
      {
        title: '基础与多选组',
        column: true,
        html: `<label class="m3e-checkbox">
  <input class="m3e-checkbox__input" type="checkbox" checked />
  <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
  <span class="m3e-checkbox__label">已选中</span>
</label>
<label class="m3e-checkbox">
  <input class="m3e-checkbox__input" type="checkbox" />
  <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
  <span class="m3e-checkbox__label">未选中</span>
</label>
<div data-m3e-checkbox-group style="display:flex; flex-direction:column; gap:12px; margin-top:8px">
  <label class="m3e-checkbox">
    <input class="m3e-checkbox__input" type="checkbox" data-m3e="checkbox checkbox-parent" data-m3e-children=".demo-notif" checked />
    <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
    <span class="m3e-checkbox__label">所有通知（父级）</span>
  </label>
  <div style="padding-inline-start: 32px; display:flex; flex-direction:column; gap:12px">
    <label class="m3e-checkbox">
      <input class="m3e-checkbox__input demo-notif" type="checkbox" data-m3e="checkbox" checked />
      <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
      <span class="m3e-checkbox__label">邮件</span>
    </label>
    <label class="m3e-checkbox">
      <input class="m3e-checkbox__input demo-notif" type="checkbox" data-m3e="checkbox" checked />
      <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
      <span class="m3e-checkbox__label">短信</span>
    </label>
    <label class="m3e-checkbox">
      <input class="m3e-checkbox__input demo-notif" type="checkbox" data-m3e="checkbox" />
      <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
      <span class="m3e-checkbox__label">推送</span>
    </label>
  </div>
</div>`,
      },
      {
        title: '半选（Indeterminate）与错误态',
        column: true,
        html: `<label class="m3e-checkbox">
  <input class="m3e-checkbox__input" type="checkbox" data-m3e="checkbox" data-m3e-indeterminate="true" />
  <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
  <span class="m3e-checkbox__label">部分选中（indeterminate）</span>
</label>
<label class="m3e-checkbox m3e-checkbox--error">
  <input class="m3e-checkbox__input" type="checkbox" />
  <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
  <span class="m3e-checkbox__label">错误态（必须同意）</span>
</label>
<label class="m3e-checkbox">
  <input class="m3e-checkbox__input" type="checkbox" checked disabled />
  <span class="m3e-checkbox__box">${ic('check').replace('m3e-icon', 'm3e-icon m3e-checkbox__icon')}</span>
  <span class="m3e-checkbox__label">禁用（已选中）</span>
</label>`,
      },
    ],
    anatomy: [
      '结构固定为 label.m3e-checkbox > input.m3e-checkbox__input + span.m3e-checkbox__box（内含 .m3e-icon.m3e-checkbox__icon）+ span.m3e-checkbox__label。',
      '原生 input 使用绝对定位隐藏但保留可聚焦与可点击（由 label 触发），名称来自 label 文本或 aria-label。',
      '半选状态设置 input.indeterminate = true 或 data-m3e="checkbox" data-m3e-indeterminate="true"；行为同步图标并派发 m3e:change。',
      '父子联动：组容器加 data-m3e-checkbox-group，父 input 加 data-m3e="checkbox checkbox-parent" 与 data-m3e-children 选择器。',
    ],
    tokens: [
      { label: '容器 / 图标', token: 'CheckboxTokens.ContainerSize / IconSize', value: '18×18px / 18px' },
      { label: '描边', token: 'CheckboxTokens.OutlineWidth', value: '2px（未选中 onSurfaceVariant）' },
      { label: '状态层', token: 'CheckboxTokens.StateLayerSize', value: '40×40px（全圆）' },
      { label: '选中颜色', token: 'CheckboxTokens.SelectedContainerColor / SelectedIconColor', value: 'primary / onPrimary' },
      { label: '错误态', token: 'CheckboxTokens.ErrorContainerColor', value: 'error' },
    ],
    a11y: [
      '原生 <input type="checkbox"> 自带 checkbox 角色与 Space 切换语义；label 包裹保证点击文本也可切换。',
      '半选状态由原生 indeterminate 暴露给辅助技术（读作 mixed）。',
      '禁用项通过原生 disabled 属性，视觉透明度 38%。',
      '焦点环围绕 40px 状态层绘制，不依赖颜色单独表达选中。',
    ],
    dos: [
      '选项文字使用肯定陈述（“发送邮件通知”），避免否定句。',
      '多选列表保持纵向排列，标签左对齐。',
      '用父子联动减少用户重复操作。',
    ],
    donts: [
      '不要把复选框当作开关或单选按钮使用。',
      '不要在没有选项文本时只留一个复选框。',
      '不要用自定义 div 模拟复选框而破坏原生语义。',
    ],
    code: `<label class="m3e-checkbox">
  <input class="m3e-checkbox__input" type="checkbox" data-m3e="checkbox" checked />
  <span class="m3e-checkbox__box">
    <span class="m3e-icon m3e-checkbox__icon" aria-hidden="true">check</span>
  </span>
  <span class="m3e-checkbox__label">Email notifications</span>
</label>

<script type="module">
  import { onCustom } from '@gles/m3e';
  onCustom(document.querySelector('.m3e-checkbox__input'), 'change', (detail) => {
    console.log('checked →', detail.checked);
  });
</script>`,
  },

  chips: {
    lead:
      'Chip 以紧凑的 32px 高度承载轻量操作、筛选条件、输入项或建议。M3E 提供 Assist、Filter、Input、Suggestion 四种以及 Elevated 变体；选中后形状变为全圆，按压时内角收缩为 8px。',
    usage: [
      'Assist：辅助当前内容的快捷动作（添加到日历、复制链接）。',
      'Filter：多选筛选条件，使用 aria-pressed 表达选中，选中态 secondaryContainer + 全圆。',
      'Input：用户输入生成的信息片段，带 trailing 删除按钮并触发 m3e:remove。',
      'Suggestion：动态建议（常见搜索、快捷回复）；Elevated 用于背景对比不足的场景。',
    ],
    examples: [
      {
        title: 'Assist 与 Suggestion',
        html: `<button type="button" class="m3e-chip m3e-chip--assist">${ic('event').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Add to calendar</button>
<button type="button" class="m3e-chip m3e-chip--assist">${ic('directions').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Directions</button>
<button type="button" class="m3e-chip m3e-chip--suggestion">Thanks for the update</button>
<button type="button" class="m3e-chip m3e-chip--suggestion">Sounds good</button>
<button type="button" class="m3e-chip m3e-chip--assist m3e-chip--elevated">${ic('call').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Call now</button>`,
      },
      {
        title: 'Filter（可多选）',
        html: `<button type="button" class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="true">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Washer</button>
<button type="button" class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="false">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Dryer</button>
<button type="button" class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="true">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Pet friendly</button>
<button type="button" class="m3e-chip m3e-chip--filter m3e-chip--elevated" data-m3e="toggle" aria-pressed="false">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Elevated</button>`,
      },
      {
        title: 'Input（可删除）',
        note: '点击 trailing 关闭按钮触发可取消的 m3e:remove 并移除该项。',
        html: `<div style="display:flex; flex-wrap:wrap; gap:8px" data-m3e="chip">
  <span class="m3e-chip m3e-chip--input" aria-pressed="true">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Design<span class="m3e-chip__trailing" role="button" tabindex="0" data-m3e-remove aria-label="移除 Design">${ic('close')}</span></span>
  <span class="m3e-chip m3e-chip--input" aria-pressed="true">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Systems<span class="m3e-chip__trailing" role="button" tabindex="0" data-m3e-remove aria-label="移除 Systems">${ic('close')}</span></span>
  <span class="m3e-chip m3e-chip--input">${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Tokens<span class="m3e-chip__trailing" role="button" tabindex="0" data-m3e-remove aria-label="移除 Tokens">${ic('close')}</span></span>
</div>`,
      },
      {
        title: '禁用态',
        html: `<button type="button" class="m3e-chip m3e-chip--assist" disabled>${ic('event').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Disabled</button>
<button type="button" class="m3e-chip m3e-chip--filter" disabled>${ic('check').replace('m3e-icon', 'm3e-icon m3e-chip__leading')}Disabled filter</button>`,
      },
    ],
    tokens: [
      { label: '高度 / 圆角', token: 'ChipsTokens.ContainerHeight', value: '32px；未选中 12px / 按压 8px / 选中全圆' },
      { label: '图标 / 头像', token: 'ChipsTokens.LeadingIconSize / AvatarSize', value: '18px / 24px' },
      { label: 'Filter 选中', token: 'FilterChipTokens.SelectedContainerColor', value: 'secondaryContainer / onSecondaryContainer' },
      { label: 'Assist / Suggestion', token: 'AssistChipTokens', value: 'OnSurface 文本 + Primary 前导图标（Suggestion 为 OnSurfaceVariant）' },
      { label: 'Input 选中', token: 'InputChipTokens.SelectedContainerColor', value: '同 Filter：secondaryContainer / onSecondaryContainer' },
      { label: 'Elevated', token: 'AssistChipTokens.ElevatedContainerColor', value: 'SurfaceContainerLow / Level1（悬停 Level2）' },
    ],
    a11y: [
      '动作型 chip 使用原生 <button>；Filter 使用 aria-pressed 并通过 data-m3e="toggle" 切换。',
      'Input chip 的删除控件使用 role="button"、tabindex="0" 与 aria-label（或在容器上用原生 button），支持 Enter/Space 删除。',
      '删除事件 m3e:remove 可取消（preventDefault），需要保留时也可加 data-m3e-keep。',
      'Chip 高度 32px 但可点区域通过样式扩展；触控目标建议 ≥ 40px 间距 8px。',
    ],
    dos: [
      '一组 chip 使用同一种类型，横向排列并自动换行。',
      '标签文字保持 1–2 个词；Filter 选中时同时改变容器色与形状。',
      'Input chip 删除后给出反馈（Snackbar 撤销）。',
    ],
    donts: ['不要在一个 chip 里放两行文字。', '不要把 Assist chip 当主要提交按钮。', '不要在 Filter 中混用 aria-pressed 与其他选中属性。'],
    code: `<button type="button" class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="false">
  <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>
  Washer
</button>

<span class="m3e-chip m3e-chip--input" aria-pressed="true">
  <span class="m3e-icon m3e-chip__leading" aria-hidden="true">check</span>
  Design
  <span class="m3e-chip__trailing" role="button" tabindex="0" data-m3e-remove aria-label="Remove Design">
    <span class="m3e-icon">close</span>
  </span>
</span>`,
  },

  dialogs: {
    lead:
      '对话框要求用户确认或输入少量信息，并在用户操作前中断当前流程。基于原生 <dialog>.showModal() 实现：28px 圆角、surfaceContainerHigh、Level3、headlineSmall 标题与 32% 遮罩，支持基本、警告与全屏对话框。',
    usage: [
      '警告/确认：中断流程询问是否继续（例如“放弃未保存的更改？”）。',
      '基本对话框：简短信息或单一输入，不含图标；带图标时标题与正文居中（--with-icon）。',
      '全屏对话框：小屏上的复杂任务或沉浸式内容，内部包含 header 与可滚动 body。',
      '操作顺序：否定在左（dismiss）、确认在右（confirm）；RTL 自动镜像。',
    ],
    examples: [
      {
        title: '基本对话框',
        note: '点击遮罩、按 Esc 或按钮关闭；按钮通过 data-m3e-dialog-close="dismiss|confirm" 派发对应事件。',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-dialog-open="#demo-dialog-basic">${ic('restart_alt')}重置设置</button>
<dialog class="m3e-dialog" id="demo-dialog-basic" data-m3e="dialog" aria-labelledby="demo-dialog-basic-title">
  <div class="m3e-dialog__content">
    <h2 class="m3e-dialog__headline" id="demo-dialog-basic-title">要重置所有设置吗？</h2>
    <p class="m3e-dialog__supporting" style="margin:0">此操作会将主题、对比度与动效偏好恢复为默认值。</p>
    <div class="m3e-dialog__actions">
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="dismiss">取消</button>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="confirm">重置</button>
    </div>
  </div>
</dialog>`,
      },
      {
        title: '警告对话框（带图标）',
        html: `<button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e-dialog-open="#demo-dialog-alert">${ic('delete')}删除项目</button>
<dialog class="m3e-dialog m3e-dialog--with-icon" id="demo-dialog-alert" data-m3e="dialog" aria-labelledby="demo-dialog-alert-title">
  <div class="m3e-dialog__content">
    <div class="m3e-dialog__icon">${ic('warning')}</div>
    <h2 class="m3e-dialog__headline" id="demo-dialog-alert-title">永久删除该项目？</h2>
    <p class="m3e-dialog__supporting" style="margin:0">删除后无法恢复，相关协作者也将失去访问权限。</p>
    <div class="m3e-dialog__actions">
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="dismiss">取消</button>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="confirm">删除</button>
    </div>
  </div>
</dialog>`,
      },
      {
        title: '全屏对话框',
        html: `<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-dialog-open="#demo-dialog-full">${ic('fullscreen')}全屏对话框</button>
<dialog class="m3e-dialog m3e-dialog--fullscreen" id="demo-dialog-full" data-m3e="dialog" aria-labelledby="demo-dialog-full-title">
  <div class="m3e-dialog__content">
    <div class="m3e-dialog__header">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e-dialog-close="dismiss" aria-label="关闭">${ic('close')}</button>
      <h2 class="m3e-dialog__headline" id="demo-dialog-full-title" style="flex:1">新建文档</h2>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-dialog-close="confirm">创建</button>
    </div>
    <div class="m3e-dialog__body">
      <label class="m3e-text-field m3e-text-field--outlined">
        <span class="m3e-text-field__container">
          <span class="m3e-text-field__content">
            <input class="m3e-text-field__input" type="text" placeholder=" " />
            <span class="m3e-text-field__label">文档标题</span>
          </span>
        </span>
      </label>
      <p class="or-note">全屏对话框占满视口，适合小屏上的复杂任务；桌面端优先使用对话框或侧边面板。</p>
    </div>
  </div>
</dialog>`,
      },
    ],
    anatomy: [
      '<dialog class="m3e-dialog" id="..." data-m3e="dialog" aria-labelledby="...">，内部为 .m3e-dialog__content。',
      '内容结构：可选 __icon → __headline → __supporting → __actions（按钮加 data-m3e-dialog-close="confirm|dismiss"）。',
      '全屏形态加 --fullscreen，内部使用 __header（含关闭按钮与标题）与 __body。',
      '事件：m3e:dialog-open、m3e:dialog-action（detail.action）、m3e:dialog-confirm / m3e:dialog-dismiss、m3e:dialog-close（detail.action / detail.reason）。',
    ],
    tokens: [
      { label: '容器', token: 'DialogTokens.ContainerColor', value: 'SurfaceContainerHigh / Level3 / 圆角 28px' },
      { label: '标题 / 正文', token: 'DialogTokens.HeadlineFont / SupportingTextFont', value: 'headlineSmall / bodyMedium（OnSurfaceVariant）' },
      { label: '动作按钮', token: 'DialogTokens.ActionLabelTextColor', value: 'primary / labelLarge（sm 尺寸）' },
      { label: '图标', token: 'DialogTokens.IconColor / IconSize', value: 'secondary / 24px' },
      { label: '内边距 / 宽度', token: 'DialogTokens', value: '24px；宽 min(360px, 100vw - 48px)' },
    ],
    a11y: [
      '原生 <dialog>.showModal() 提供顶层渲染、焦点陷阱与 Esc 取消（行为接管为带动画的关闭并派发事件）。',
      '通过 aria-labelledby 指向标题、aria-describedby 指向说明文字。',
      '关闭动画结束后自动把焦点归还给打开触发器。',
      '动作按钮保持文本可读（不依赖颜色）；确认按钮文案使用动词而非“确定”。',
    ],
    dos: [
      '标题使用清晰的疑问或行动语句，正文说明后果。',
      '最多两个动作（否定 + 确认），把破坏性动作放右侧并明确措辞。',
      '内容简短；复杂表单使用全屏对话框或独立页面。',
    ],
    donts: ['不要在对话框里放滚动长内容。', '不要叠套多个对话框。', '不要只用一个“确定”按钮而不给取消路径（除非纯信息提示）。'],
    code: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm"
        data-m3e-dialog-open="#reset-dialog">
  Reset settings
</button>

<dialog class="m3e-dialog" id="reset-dialog" data-m3e="dialog"
        aria-labelledby="reset-title">
  <div class="m3e-dialog__content">
    <h2 class="m3e-dialog__headline" id="reset-title">Reset all settings?</h2>
    <p class="m3e-dialog__supporting">
      Theme, contrast and motion preferences will return to defaults.
    </p>
    <div class="m3e-dialog__actions">
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm"
              data-m3e-dialog-close="dismiss">Cancel</button>
      <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm"
              data-m3e-dialog-close="confirm">Reset</button>
    </div>
  </div>
</dialog>`,
  },

  divider: {
    lead:
      '分割线以 1px outlineVariant 区分内容组或列表项。支持水平、垂直以及缩进（inset / inset-start / inset-end）变体，颜色与厚度可通过 --m3e-divider-color / --m3e-divider-thickness 微调。',
    usage: [
      '在列表或菜单中分隔不同语义分组；不要用于相邻的每个项（会产生噪音）。',
      '垂直分割线用于工具栏或按钮组之间，需父容器有确定高度（align-self: stretch）。',
      '缩进变体用于对齐列表文本（例如列表项内图标 + 文字，分割线从文字起始位置开始）。',
    ],
    examples: [
      {
        title: '水平、缩进与垂直',
        column: true,
        html: `<div style="width:100%; max-width: 420px; display:flex; flex-direction:column; gap:12px">
  <div class="m3e-divider"></div>
  <div class="m3e-divider m3e-divider--inset"></div>
  <div style="display:flex; align-items:center; gap:16px; height: 40px">
    <span class="m3e-chip m3e-chip--assist">${ic('undo')}Undo</span>
    <div class="m3e-divider m3e-divider--vertical"></div>
    <span class="m3e-chip m3e-chip--assist">${ic('redo')}Redo</span>
    <div class="m3e-divider m3e-divider--vertical"></div>
    <span class="m3e-chip m3e-chip--assist">${ic('content_copy')}Copy</span>
  </div>
</div>`,
      },
      {
        title: '列表内分组',
        html: `<div class="m3e-list" style="max-width: 420px; border-radius: var(--m3e-shape-md); background: var(--m3e-color-surface-container-low)">
  <div class="m3e-list-item" tabindex="0"><span class="m3e-list-item__content"><span class="m3e-list-item__headline">个人资料</span></span></div>
  <div class="m3e-list-item" tabindex="0"><span class="m3e-list-item__content"><span class="m3e-list-item__headline">通知</span></span></div>
  <div class="m3e-divider m3e-divider--inset"></div>
  <div class="m3e-list-item" tabindex="0"><span class="m3e-list-item__content"><span class="m3e-list-item__headline">隐私与安全</span></span></div>
</div>`,
      },
    ],
    tokens: [
      { label: '厚度 / 颜色', token: 'DividerTokens.Thickness / Color', value: '1px / outlineVariant' },
      { label: '缩进', token: '列表内缩进', value: '16px（--inset）' },
    ],
    a11y: ['分割线为纯装饰元素，建议使用 <hr> 或 aria-hidden="true" 的空元素。', '分割线不作为唯一的分组表达，配合标题或间距一起使用。'],
    dos: ['仅在语义分组边界使用。', '列表项内分割线缩进与文字起始对齐。'],
    donts: ['不要在每个列表项之间都加分割线。', '不要用分割线代替留白或标题。'],
    code: `<hr class="m3e-divider" />
<hr class="m3e-divider m3e-divider--inset" />
<div class="m3e-divider m3e-divider--vertical"></div>`,
  },

  lists: {
    lead:
      '列表以单行 56 / 双行 72 / 三行 88 的高度组织同类条目，支持前导图标、头像、图片、尾部操作与支持文本。M3E 中交互项的形状随状态变化：静止直角 → 悬停 12px → 按压/选中 16px；分段列表项使用表面容器与 2px 间距。',
    usage: [
      '普通列表：设置、菜单式列表、消息列表；单行最紧凑，双行/三行提供辅助说明。',
      '分段列表（.m3e-list--segmented）：项带表面圆角容器与 2px 间距，强调可选项（如设置开关组）。',
      '选中项使用 aria-selected="true"，容器变为 secondaryContainer 并保持 16px 圆角。',
      '可选 Expanded 列表：项内折叠区域（.m3e-list-item__expand-region）用于展开详情。',
    ],
    examples: [
      {
        title: '单行、双行、三行与尾部信息',
        html: `<div class="m3e-list" style="max-width: 460px; border-radius: var(--m3e-shape-md); background: var(--m3e-color-surface-container-low)">
  <button type="button" class="m3e-list-item">
    <span class="m3e-list-item__leading">${ic('inbox')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">单行列表项</span></span>
    <span class="m3e-list-item__trailing">${ic('chevron_right')}</span>
  </button>
  <button type="button" class="m3e-list-item m3e-list-item--two-line">
    <span class="m3e-list-item__leading"><span class="m3e-list-item__avatar">A</span></span>
    <span class="m3e-list-item__content">
      <span class="m3e-list-item__headline">双行列表项</span>
      <span class="m3e-list-item__supporting">支持文本 · 头像 40px</span>
    </span>
    <span class="m3e-list-item__trailing"><span class="m3e-list-item__trailing-supporting">10:30</span></span>
  </button>
  <button type="button" class="m3e-list-item m3e-list-item--three-line">
    <span class="m3e-list-item__leading">${ic('description')}</span>
    <span class="m3e-list-item__content">
      <span class="m3e-list-item__overline">OVERLINE</span>
      <span class="m3e-list-item__headline">三行列表项</span>
      <span class="m3e-list-item__supporting">支持文本可换行，总高 88px，适合说明较长的条目。</span>
    </span>
  </button>
  <div class="m3e-divider m3e-divider--inset"></div>
  <button type="button" class="m3e-list-item" aria-selected="true">
    <span class="m3e-list-item__leading">${ic('check_circle')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">选中项（16px 圆角 + secondaryContainer）</span></span>
  </button>
  <button type="button" class="m3e-list-item" disabled>
    <span class="m3e-list-item__leading">${ic('block')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">禁用项</span></span>
  </button>
</div>`,
      },
      {
        title: '分段列表（Segmented）',
        note: '分段列表项自带圆角容器与 2px 间距；选中项背景变为 secondaryContainer。',
        html: `<div class="m3e-list m3e-list--segmented" role="listbox" aria-label="通知设置" style="max-width: 420px; border-radius: var(--m3e-shape-lg); background: var(--m3e-color-surface-container-low)">
  <button type="button" class="m3e-list-item m3e-list-item--two-line" role="option" aria-selected="true">
    <span class="m3e-list-item__leading">${ic('notifications_active')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">全部通知</span><span class="m3e-list-item__supporting">所有新消息都会提醒</span></span>
  </button>
  <button type="button" class="m3e-list-item m3e-list-item--two-line" role="option" aria-selected="false">
    <span class="m3e-list-item__leading">${ic('notifications')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">仅重要提醒</span><span class="m3e-list-item__supporting">提及与私信</span></span>
  </button>
  <button type="button" class="m3e-list-item m3e-list-item--two-line" role="option" aria-selected="false">
    <span class="m3e-list-item__leading">${ic('notifications_off')}</span>
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">静音</span><span class="m3e-list-item__supporting">不显示任何提醒</span></span>
  </button>
</div>`,
      },
    ],
    anatomy: [
      '容器 .m3e-list（可加 --segmented）；项 .m3e-list-item（--two-line / --three-line / --wrap / --expressive），使用原生 button 或 a 提供交互语义。',
      '项内部：__leading（图标 24px / __avatar 40px / __image 56px）→ __content（__overline / __headline / __supporting）→ __trailing（图标或 __trailing-supporting）。',
      '选中/当前项设置 aria-selected="true" 或 --selected 类；列表内分隔线 .m3e-divider--inset 自动缩进 16px。',
      '展开项：__expand-region > __expand-inner，通过 data-m3e-expanded 展开；切换按钮加 aria-expanded 与 __expand 图标。',
    ],
    tokens: [
      { label: '项高', token: 'ListTokens.OneLine / TwoLine / ThreeLine', value: '56 / 72 / 88px' },
      { label: '左右内边距', token: 'ListTokens.ListItemLeadingSpace / TrailingSpace', value: '16px / 16px' },
      { label: '前导图标 / 头像 / 图片', token: 'ListTokens', value: '24px（expressive 20px）/ 40px / 56px' },
      { label: '标题 / 支持文本', token: 'ListTokens', value: 'bodyLarge / bodyMedium（OnSurfaceVariant）；overline labelSmall' },
      { label: '选中容器', token: 'ListTokens.SelectedContainerColor', value: 'secondaryContainer / onSecondaryContainer' },
      { label: '形状（Express 交互）', token: 'ListTokens', value: '静止直角 → 悬停 12px → 按压/选中/拖拽 16px' },
    ],
    a11y: [
      '可点击项使用原生 button 或 a；列表容器设置 role="list" 或 listbox（配合 role="option" + aria-selected）。',
      '文本与图标同时表达状态（选中项颜色与圆角同时变化）；图标加 aria-hidden。',
      '三行列表项可能包含较多文本，保证支持文本不会被截断。',
      '禁用项使用原生 disabled 属性。',
    ],
    dos: [
      '同类信息使用相同行类型，保持视觉节奏。',
      '尾部图标表示“可进入”（chevron_right）或“更多”（more_vert），含义保持一致。',
      '在分段列表中清晰区分选中项（aria-selected + 容器色）。',
    ],
    donts: ['不要在一个列表里混用不同行高的同类条目。', '不要给列表项再加自定义 border-radius 覆盖状态形变。', '不要把大段表单放进列表项内。'],
    code: `<div class="m3e-list">
  <button type="button" class="m3e-list-item m3e-list-item--two-line">
    <span class="m3e-list-item__leading"><span class="m3e-list-item__avatar">A</span></span>
    <span class="m3e-list-item__content">
      <span class="m3e-list-item__headline">Two-line item</span>
      <span class="m3e-list-item__supporting">Supporting text</span>
    </span>
    <span class="m3e-list-item__trailing">
      <span class="m3e-list-item__trailing-supporting">10:30</span>
    </span>
  </button>
  <hr class="m3e-divider m3e-divider--inset" />
  <button type="button" class="m3e-list-item" aria-selected="true">
    <span class="m3e-list-item__leading">
      <span class="m3e-icon" aria-hidden="true">check_circle</span>
    </span>
    <span class="m3e-list-item__content">
      <span class="m3e-list-item__headline">Selected item</span>
    </span>
  </button>
</div>`,
  },

  menus: {
    lead:
      '菜单在临时表面上呈现一组动作或选项。M3E 提供 Standard（4px 圆角 / surfaceContainer / Level2）、Segmented（16px 容器 + 8px 分组 + 44px 项）与 Vibrant（tertiaryContainer）三种；选中项使用 tertiaryContainer 全圆，并支持可勾选项与禁用/错误项。',
    usage: [
      '对单个触发器展开动作列表（更多选项、排序、复制等）使用 Standard。',
      'Segmented 菜单用于常在面板中展示的分组选项（类似分段按钮的菜单化形态）。',
      'Vibrant 菜单用于渲染在混合背景/媒体上的菜单，提供更强对比。',
      '菜单项可带图标、支持文本、快捷键提示；可勾选项使用 role="menuitemcheckbox"（aria-checked）或 menuitemradio。',
      '超过 10 个选项或需要多选输入时改用对话框或底部面板。',
    ],
    examples: [
      {
        title: 'Standard 菜单（弹出）',
        note: '点击打开；上下键 / Home / End 导航，Enter 选择，Esc 或外部点击关闭；可勾选项点击后保持打开（data-m3e-keep-open="true"）。',
        html: `<div class="m3e-menu-anchor" data-m3e="menu">
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-menu-trigger aria-haspopup="menu" aria-expanded="false">${ic('sort')}排序方式</button>
  <div class="m3e-menu" role="menu" aria-label="排序方式" hidden>
    <div class="m3e-menu__heading">按名称</div>
    <button type="button" class="m3e-menu__item" role="menuitemradio" aria-checked="true" data-m3e-keep-open="true"><span class="m3e-menu__check">${ic('check')}</span><span class="m3e-menu__label">名称（A–Z）</span></button>
    <button type="button" class="m3e-menu__item" role="menuitemradio" aria-checked="false" data-m3e-keep-open="true"><span class="m3e-menu__check">${ic('check')}</span><span class="m3e-menu__label">名称（Z–A）</span></button>
    <div class="m3e-menu__divider" role="separator"></div>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-icon m3e-menu__icon">${ic('schedule')}</span><span class="m3e-menu__label">最近修改</span><span class="m3e-menu__trailing">⌘R</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-icon m3e-menu__icon">${ic('star')}</span><span class="m3e-menu__label">收藏优先</span></button>
    <button type="button" class="m3e-menu__item m3e-menu__item--error" role="menuitem"><span class="m3e-icon m3e-menu__icon">${ic('delete')}</span><span class="m3e-menu__label">移到回收站</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem" disabled><span class="m3e-icon m3e-menu__icon">${ic('block')}</span><span class="m3e-menu__label">不可用项</span></button>
  </div>
</div>`,
      },
      {
        title: '带图标与支持文本的菜单',
        html: `<div class="m3e-menu-anchor" data-m3e="menu" data-m3e-placement="bottom-start">
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e-menu-trigger aria-haspopup="menu" aria-expanded="false">${ic('more_vert')}更多操作</button>
  <div class="m3e-menu" role="menu" aria-label="更多操作" hidden>
    <button type="button" class="m3e-menu__item" role="menuitem">
      <span class="m3e-icon m3e-menu__icon">${ic('share')}</span>
      <span class="m3e-menu__text"><span class="m3e-menu__label">分享链接</span><span class="m3e-menu__supporting">获取可访问的只读链接</span></span>
    </button>
    <button type="button" class="m3e-menu__item" role="menuitem">
      <span class="m3e-icon m3e-menu__icon">${ic('download')}</span>
      <span class="m3e-menu__text"><span class="m3e-menu__label">导出</span><span class="m3e-menu__supporting">导出为 JSON 或 CSS 变量</span></span>
    </button>
    <div class="m3e-menu__divider" role="separator"></div>
    <button type="button" class="m3e-menu__item" role="menuitem">
      <span class="m3e-icon m3e-menu__icon">${ic('content_copy')}</span>
      <span class="m3e-menu__label">复制组件代码</span>
    </button>
  </div>
</div>`,
      },
      {
        title: 'Segmented 菜单（内联展示）',
        note: '容器 16px 圆角、surfaceContainerLow；分组 8px 圆角；项 44px 高，悬停 12px、按压 12px、选中 24px。',
        html: `<div class="m3e-menu m3e-menu--segmented" role="menu" aria-label="画布设置" style="width: 240px">
  <div class="m3e-menu__group">
    <button type="button" class="m3e-menu__item" role="menuitemcheckbox" aria-checked="true"><span class="m3e-menu__check">${ic('check')}</span><span class="m3e-menu__label">保留圆角</span></button>
    <button type="button" class="m3e-menu__item" role="menuitemcheckbox" aria-checked="false"><span class="m3e-menu__check">${ic('check')}</span><span class="m3e-menu__label">显示网格</span></button>
  </div>
  <div class="m3e-menu__separator-gap"></div>
  <div class="m3e-menu__group">
    <button type="button" class="m3e-menu__item m3e-menu__item--selected" role="menuitem"><span class="m3e-menu__label">适应画布</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">缩放 100%</span></button>
    <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-menu__label">放大</span></button>
  </div>
</div>`,
      },
      {
        title: 'Vibrant 菜单',
        html: `<div class="m3e-menu m3e-menu--vibrant" role="menu" aria-label="Vibrant 菜单" style="width: 220px">
  <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-icon m3e-menu__icon">${ic('play_arrow')}</span><span class="m3e-menu__label">播放</span></button>
  <button type="button" class="m3e-menu__item" role="menuitem"><span class="m3e-icon m3e-menu__icon">${ic('queue_music')}</span><span class="m3e-menu__label">加入播放队列</span></button>
  <button type="button" class="m3e-menu__item m3e-menu__item--selected" role="menuitem"><span class="m3e-menu__label">已选中项</span></button>
</div>`,
      },
    ],
    anatomy: [
      '弹出菜单：.m3e-menu-anchor[data-m3e="menu"] 内含触发按钮（data-m3e-menu-trigger 或 aria-haspopup="menu"）与 .m3e-menu[role="menu"]（初始 hidden）。',
      '菜单项：.m3e-menu__item[role="menuitem|menuitemcheckbox|menuitemradio"]，内部可含 __icon / __check / __label / __supporting / __trailing；禁用用 disabled，错误动作用 --error。',
      '可选 .m3e-menu__heading、__divider、__group（Segmented）、__separator-gap、--vibrant / --segmented 样式。',
      '事件：m3e:menu-open、m3e:menu-close、m3e:menu-select（detail.value / item / checked）、m3e:menu-toggle。',
    ],
    tokens: [
      { label: 'Standard 容器', token: 'MenuTokens.ContainerColor / Shape', value: 'SurfaceContainer / Level2 / 圆角 4px' },
      { label: '项高 / 内边距', token: 'StandardMenuTokens', value: '48px；左右 12px，图标 24px，间距 12px' },
      { label: '选中项', token: 'StandardMenuTokens.SelectedContainerColor', value: 'tertiaryContainer / onTertiaryContainer / 全圆' },
      { label: 'Segmented 容器', token: 'SegmentedMenuTokens.ContainerShape', value: '圆角 16px / SurfaceContainerLow / Level2；分组 8px；项高 44px' },
      { label: 'Segmented 形状', token: 'SegmentedMenuTokens', value: '静止 4px → 悬停/按压 12px → 选中 24px' },
      { label: 'Vibrant 容器', token: 'VibrantMenuTokens.ContainerColor', value: 'TertiaryContainer / OnTertiaryContainer' },
    ],
    a11y: [
      '触发器设置 aria-haspopup="menu" 与 aria-expanded（行为自动维护），菜单设置 role="menu" 与 aria-label。',
      '键盘：触发按钮 ArrowDown / ArrowUp 打开并聚焦首/末项；菜单内上下键移动（循环）、Home / End 可选、Esc 关闭并归还焦点。',
      '可勾选项使用 role="menuitemcheckbox" / "menuitemradio" 与 aria-checked；选中项同时有对勾图标与底色。',
      '禁用项带 disabled 属性并跳过键盘导航；Tab 关闭菜单。',
    ],
    dos: [
      '菜单项使用动词短语，危险动作加 --error 并放在底部。',
      '按使用频率排列，快捷键提示放在 __trailing。',
      '点击外部关闭菜单，并将焦点归还触发按钮。',
    ],
    donts: [
      '不要在菜单内放复杂表单或嵌套弹出层。',
      '不要把菜单项当导航链接并跳转到整页（用导航组件）。',
      '不要用自定义颜色替换选中项的 tertiaryContainer 语义。',
    ],
    code: `<div class="m3e-menu-anchor" data-m3e="menu">
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm"
          data-m3e-menu-trigger aria-haspopup="menu" aria-expanded="false">
    <span class="m3e-icon">sort</span>
    Sort
  </button>
  <div class="m3e-menu" role="menu" aria-label="Sort" hidden>
    <button type="button" class="m3e-menu__item" role="menuitemradio"
            aria-checked="true" data-m3e-keep-open="true">
      <span class="m3e-menu__check"><span class="m3e-icon">check</span></span>
      <span class="m3e-menu__label">Name (A–Z)</span>
    </button>
    <div class="m3e-menu__divider" role="separator"></div>
    <button type="button" class="m3e-menu__item m3e-menu__item--error" role="menuitem">
      <span class="m3e-icon m3e-menu__icon">delete</span>
      <span class="m3e-menu__label">Move to trash</span>
    </button>
  </div>
</div>`,
  },
};
