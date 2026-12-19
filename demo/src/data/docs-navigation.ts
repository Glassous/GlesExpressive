import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

const filler = Array.from({ length: 4 })
  .map((_, i) => `<p style="margin:0">第 ${i + 1} 段内容：向上滚动让应用栏从透明变为 surfaceContainer 并浮现 Level2 阴影。</p>`)
  .join('');

export const docsNavigation: Record<string, ComponentDocData> = {
  'navigation-bar': {
    lead:
      'Short Navigation Bar 是 M3E 的顶部层级导航栏，高 64px（tall 变体 80px），用于 2–5 个目的地。surfaceContainer 容器配 Level2 阴影，激活项使用 64×32 全圆 secondaryContainer 指示器并填充图标。',
    usage: [
      '3–5 个顶层目的地（首页、搜索、收藏、设置等）常驻底部。',
      '目的地超过 5 个时改用 Wide Navigation Rail（展开态）或模态宽轨。',
      '重复点击当前已激活的目的地会触发 m3e:navigate-reselect，可用于回到顶部或刷新。',
      'M3 基线的 NavigationBar 已淘汰，保留在 legacy.css。',
    ],
    examples: [
      {
        title: '基础（3 个目的地）',
        html: `<nav class="m3e-nav-bar" data-m3e="navigation" aria-label="Primary" style="max-width: 420px; border-radius: 16px; overflow: hidden; box-shadow: var(--m3e-elevation-shadow-1)">
  <button type="button" class="m3e-nav-bar__item" aria-current="page" data-m3e-value="home">
    <span class="m3e-nav-bar__indicator">${ic('home')}</span>
    <span class="m3e-nav-bar__label">Home</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="explore">
    <span class="m3e-nav-bar__indicator">${ic('explore')}</span>
    <span class="m3e-nav-bar__label">Explore</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="library">
    <span class="m3e-nav-bar__indicator">${ic('library_music')}</span>
    <span class="m3e-nav-bar__label">Library</span>
  </button>
</nav>`,
      },
      {
        title: '浮动导航坞（Expressive Dock）',
        html: `<nav class="m3e-nav-dock" data-m3e="navigation" aria-label="Floating dock">
  <a class="m3e-nav-dock__item" href="#" aria-current="page" data-m3e-value="chat">
    <span class="m3e-icon" aria-hidden="true">chat_bubble</span>
    <span class="m3e-nav-dock__label">聊天</span>
  </a>
  <a class="m3e-nav-dock__item" href="#" data-m3e-value="contacts">
    <span class="m3e-icon" aria-hidden="true">contacts</span>
    <span class="m3e-nav-dock__label">联系人</span>
  </a>
  <a class="m3e-nav-dock__item" href="#" data-m3e-value="disk">
    <span class="m3e-icon" aria-hidden="true">cloud</span>
    <span class="m3e-nav-dock__label">云盘</span>
  </a>
  <a class="m3e-nav-dock__item" href="#" data-m3e-value="me">
    <span class="m3e-icon" aria-hidden="true">person</span>
    <span class="m3e-nav-dock__label">我的</span>
    <span class="m3e-badge m3e-nav-dock__badge">2</span>
  </a>
</nav>`,
      },
      {
        title: '5 个目的地 + 徽标（Tall 80px）',
        html: `<nav class="m3e-nav-bar m3e-nav-bar--tall" data-m3e="navigation" aria-label="Primary" style="max-width: 520px; border-radius: 16px; overflow: hidden; box-shadow: var(--m3e-elevation-shadow-1)">
  <button type="button" class="m3e-nav-bar__item" aria-current="page" data-m3e-value="home">
    <span class="m3e-nav-bar__indicator">${ic('home')}</span>
    <span class="m3e-nav-bar__label">Home</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="inbox">
    <span class="m3e-nav-bar__indicator">${ic('mail')}</span>
    <span class="m3e-nav-bar__badge m3e-badge m3e-badge--static">3</span>
    <span class="m3e-nav-bar__label">Inbox</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="search">
    <span class="m3e-nav-bar__indicator">${ic('search')}</span>
    <span class="m3e-nav-bar__label">Search</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="favorites">
    <span class="m3e-nav-bar__indicator">${ic('favorite')}</span>
    <span class="m3e-nav-bar__label">Favorites</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="profile">
    <span class="m3e-nav-bar__indicator">${ic('person')}</span>
    <span class="m3e-nav-bar__label">Profile</span>
  </button>
</nav>`,
      },
    ],
    anatomy: [
      '根容器 nav.m3e-nav-bar[data-m3e="navigation"][aria-label]，子项 .m3e-nav-bar__item（button 或 a）。',
      '每个子项包含 __indicator（指示器 + 24px 图标）与 __label；激活项设置 aria-current="page"，行为会自动切换。',
      '可选 --tall（80px）与 __badge 徽标；重复点击当前项触发 m3e:navigate-reselect。',
      '浮动变体 nav.m3e-nav-dock[data-m3e="navigation"]：54px 悬浮胶囊、3px 内边距、项最大 64px，使用 .m3e-nav-dock__item / __label / __badge。',
      '事件：m3e:navigate（detail.item / detail.value / detail.index）与 m3e:navigate-reselect。',
    ],
    tokens: [
      { label: '高度', token: 'NavigationBarTokens.ContainerHeight', value: '64px（Tall 80px）/ SurfaceContainer / Level2' },
      { label: '指示器', token: 'NavigationBarTokens.ActiveIndicatorShape', value: '64×32px 全圆 secondaryContainer / onSecondaryContainer' },
      { label: '图标', token: 'NavigationBarHorizontalItemTokens.IconSize', value: '24px；激活时 FILL=1' },
      { label: '标签', token: 'NavigationBarHorizontalItemTokens.LabelTextFont', value: 'labelMedium；激活色 secondary，未激活 onSurfaceVariant' },
      { label: '激活指示器颜色', token: 'NavigationBarTokens.ActiveIndicatorColor', value: 'secondaryContainer' },
      { label: '容器形状', token: 'NavigationBarTokens.ContainerShape', value: '直角（CornerNone）' },
    ],
    a11y: [
      '使用 <nav aria-label="...">；项为原生按钮或链接（当前页建议 aria-current="page"）。',
      '激活图标为 filled 变体，标签颜色随状态变化，双重表达避免只靠颜色。',
      '触控区域覆盖整项（≥48px 高 × 64px 宽）。',
      '键盘：Tab 依次访问各项；点击/Enter 触发 m3e:navigate。',
    ],
    dos: [
      '将目的地限制在 3–5 个，标签使用简短名词。',
      '固定每个目的地的顺序与位置，不随页面变化重排。',
      '在顶层页面显示导航栏，在详情页可通过滚动隐藏或切换为工具栏。',
    ],
    donts: [
      '不要把导航栏用于页面内的二级切换（改用 Tabs）。',
      '不要在导航栏里放置超过 5 个项或仅一个项。',
      '不要把普通操作按钮混入导航目的地。',
    ],
    code: `<nav class="m3e-nav-bar" data-m3e="navigation" aria-label="Primary">
  <button type="button" class="m3e-nav-bar__item" aria-current="page" data-m3e-value="home">
    <span class="m3e-nav-bar__indicator"><span class="m3e-icon">home</span></span>
    <span class="m3e-nav-bar__label">Home</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="explore">
    <span class="m3e-nav-bar__indicator"><span class="m3e-icon">explore</span></span>
    <span class="m3e-nav-bar__label">Explore</span>
  </button>
  <button type="button" class="m3e-nav-bar__item" data-m3e-value="library">
    <span class="m3e-nav-bar__indicator"><span class="m3e-icon">library_music</span></span>
    <span class="m3e-nav-bar__label">Library</span>
  </button>
</nav>

<script type="module">
  import { onCustom } from '@gles/m3e';
  onCustom(document.querySelector('.m3e-nav-bar'), 'navigate', (detail) => {
    console.log('navigate →', detail.value);
  });
</script>`,
    legacyExample: {
      title: 'Legacy — NavigationBar（仅 legacy.css）',
      html: `<nav class="m3e-legacy-nav-bar" aria-label="Legacy navigation" style="max-width: 420px; border-radius: 16px; overflow: hidden; box-shadow: var(--m3e-elevation-shadow-1)">
  <button type="button" class="m3e-legacy-nav-bar__item" aria-current="page">
    <span class="m3e-legacy-nav-bar__indicator"><span class="m3e-icon">home</span></span>
    <span class="m3e-legacy-nav-bar__label">Home</span>
  </button>
  <button type="button" class="m3e-legacy-nav-bar__item">
    <span class="m3e-legacy-nav-bar__indicator"><span class="m3e-icon">explore</span></span>
    <span class="m3e-legacy-nav-bar__label">Explore</span>
  </button>
</nav>`,
    },
  },

  'navigation-drawer': {
    lead:
      'Navigation Drawer 是 M3 基线的侧边抽屉。M3E 已将其淘汰：目的地较少的导航使用 Short Navigation Bar，5 个以上目的地使用 Wide Navigation Rail（展开态）或模态宽轨。本页仅展示 legacy.css 兼容实现。',
    usage: [
      '仅用于维护既有 M3 界面，不建议在新项目中使用。',
      '需要在桌面端展开显示 5+ 目的地 → 使用 .m3e-nav-rail[data-m3e-expanded]。',
      '需要遮罩覆盖内容 → 使用 <dialog class="m3e-sheet m3e-sheet--rail">（Modal Wide Navigation Rail）。',
      '如需保留抽屉样式，请引入 @gles/m3e/legacy.css 并使用 m3e-legacy-drawer* 类名。',
    ],
    examples: [
      {
        title: 'Legacy 预览',
        html: `<div class="m3e-legacy-drawer" style="max-height: 320px" aria-label="Legacy drawer">
  <div class="m3e-legacy-drawer__header">Mail</div>
  <button type="button" class="m3e-legacy-drawer__item" aria-current="page">${ic('inbox')}Inbox</button>
  <button type="button" class="m3e-legacy-drawer__item">${ic('send')}Sent</button>
  <button type="button" class="m3e-legacy-drawer__item">${ic('drafts')}Drafts</button>
  <div class="m3e-legacy-drawer__divider"></div>
  <button type="button" class="m3e-legacy-drawer__item">${ic('delete')}Trash</button>
</div>`,
      },
    ],
    tokens: [
      { label: '容器宽度', token: 'NavigationDrawerTokens.ContainerWidth', value: '360px / SurfaceContainerLow / 圆角 0 16 16 0' },
      { label: '项高 / 形状', token: 'NavigationDrawerTokens', value: '56px / 全圆；选中 secondaryContainer' },
    ],
    a11y: [
      '容器应提供 aria-label；当前项使用 aria-current="page"。',
      '项为按钮或链接，整项可点；图标 24px 与标签间距 12px。',
    ],
    dos: ['迁移到 Wide Navigation Rail 或 Modal Wide Navigation Rail。', '若暂留抽屉，保证目的地层级清晰并用分割线分组。'],
    donts: ['不要在新设计中继续使用 Navigation Drawer。', '不要与底部导航栏同时出现两套主导航。'],
    code: `<!-- legacy.css 中提供 -->
<link rel="stylesheet" href="@gles/m3e/legacy.css" />

<div class="m3e-legacy-drawer">
  <div class="m3e-legacy-drawer__header">Mail</div>
  <button type="button" class="m3e-legacy-drawer__item" aria-current="page">
    <span class="m3e-icon">inbox</span>Inbox
  </button>
  <button type="button" class="m3e-legacy-drawer__item">
    <span class="m3e-icon">send</span>Sent
  </button>
</div>`,
  },

  'navigation-rail': {
    lead:
      'Wide Navigation Rail 是 M3E 的侧边导航：Collapsed 宽 96px（窄版 80px），Expanded 宽 220–360px，支持与 Modal 宽轨（<dialog> 顶层 + 16px 圆角 + Level2）。Expanded 状态使用行式全圆胶囊项。',
    usage: [
      '平板、折叠屏展开态与桌面端的顶层导航，可配合内容区双栏布局。',
      'Collapsed（96px）：中等宽度窗口；Expanded（280px）：宽窗口需要显示完整标签；窄版（80px）用于空间非常有限的场景。',
      'Modal 宽轨在小屏或需要临时覆盖内容时打开，带 32% 遮罩。',
      '顶部通常放置导航轨展开/收起按钮（data-m3e-rail-toggle），底部可放 FAB。',
    ],
    examples: [
      {
        title: 'Collapsed（96px）与 Narrow（80px）',
        html: `<div style="display:flex; gap: 16px; align-items:flex-start; flex-wrap: wrap; width:100%">
  <nav class="m3e-nav-rail" data-m3e="navigation" aria-label="Primary rail" style="border-radius: 16px; border: 1px solid var(--m3e-color-outline-variant)">
    <button type="button" class="m3e-nav-rail__item" aria-current="page" data-m3e-value="home">
      <span class="m3e-nav-rail__indicator">${ic('home')}</span>
      <span class="m3e-nav-rail__label">Home</span>
    </button>
    <button type="button" class="m3e-nav-rail__item" data-m3e-value="search">
      <span class="m3e-nav-rail__indicator">${ic('search')}</span>
      <span class="m3e-nav-rail__label">Search</span>
    </button>
    <button type="button" class="m3e-nav-rail__item" data-m3e-value="library">
      <span class="m3e-nav-rail__indicator">${ic('library_music')}</span>
      <span class="m3e-nav-rail__label">Library</span>
    </button>
    <div class="m3e-nav-rail__spacer"></div>
    <button type="button" class="m3e-fab m3e-fab--sm m3e-nav-rail__fab" data-m3e="fab" aria-label="Create">${ic('add')}</button>
  </nav>
  <nav class="m3e-nav-rail m3e-nav-rail--narrow" data-m3e="navigation" aria-label="Narrow rail" style="border-radius: 16px; border: 1px solid var(--m3e-color-outline-variant)">
    <button type="button" class="m3e-nav-rail__item" aria-current="page">
      <span class="m3e-nav-rail__indicator">${ic('home')}</span>
      <span class="m3e-nav-rail__label">Home</span>
    </button>
    <button type="button" class="m3e-nav-rail__item">
      <span class="m3e-nav-rail__indicator">${ic('search')}</span>
      <span class="m3e-nav-rail__label">Search</span>
    </button>
  </nav>
</div>`,
      },
      {
        title: 'Expanded（可切换展开/收起）',
        note: '点击右上角图标在展开（280px 行式胶囊）与收起（96px 列式）之间切换；窄屏下可配合模态宽轨使用。',
        html: `<nav class="m3e-nav-rail" data-m3e="navigation" data-m3e-expanded="true" aria-label="Expanded rail" style="border-radius: 16px; border: 1px solid var(--m3e-color-outline-variant); min-height: 320px">
  <div class="m3e-nav-rail__header">
    <span class="m3e-nav-rail__title">Mail</span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e-rail-toggle aria-expanded="true" aria-label="收起或展开导航轨">${ic('menu_open')}</button>
  </div>
  <button type="button" class="m3e-nav-rail__item" aria-current="page" data-m3e-value="inbox">
    <span class="m3e-nav-rail__indicator">${ic('inbox')}</span>
    <span class="m3e-nav-rail__label">Inbox</span>
  </button>
  <button type="button" class="m3e-nav-rail__item" data-m3e-value="starred">
    <span class="m3e-nav-rail__indicator">${ic('star')}</span>
    <span class="m3e-nav-rail__label">Starred</span>
  </button>
  <button type="button" class="m3e-nav-rail__item" data-m3e-value="sent">
    <span class="m3e-nav-rail__indicator">${ic('send')}</span>
    <span class="m3e-nav-rail__label">Sent</span>
  </button>
  <button type="button" class="m3e-nav-rail__item" data-m3e-value="drafts">
    <span class="m3e-nav-rail__indicator">${ic('drafts')}</span>
    <span class="m3e-nav-rail__label">Drafts</span>
  </button>
</nav>`,
      },
      {
        title: 'Modal Wide Navigation Rail（dialog）',
        note: '通过 data-m3e-open-sheet 打开原生 <dialog>；Esc、点击遮罩或关闭按钮均可关闭。',
        html: `<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-open-sheet="#demo-rail-dialog">${ic('menu')}打开模态导航轨</button>
<dialog class="m3e-sheet m3e-sheet--rail" id="demo-rail-dialog" data-m3e="sheet" aria-label="导航">
  <nav class="m3e-nav-rail" data-m3e="navigation" data-m3e-expanded="true" aria-label="Modal rail">
    <div class="m3e-nav-rail__header">
      <span class="m3e-nav-rail__title">Mail</span>
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e-sheet-close aria-label="关闭导航">${ic('close')}</button>
    </div>
    <button type="button" class="m3e-nav-rail__item" aria-current="page">
      <span class="m3e-nav-rail__indicator">${ic('inbox')}</span>
      <span class="m3e-nav-rail__label">Inbox</span>
    </button>
    <button type="button" class="m3e-nav-rail__item">
      <span class="m3e-nav-rail__indicator">${ic('send')}</span>
      <span class="m3e-nav-rail__label">Sent</span>
    </button>
    <button type="button" class="m3e-nav-rail__item">
      <span class="m3e-nav-rail__indicator">${ic('drafts')}</span>
      <span class="m3e-nav-rail__label">Drafts</span>
    </button>
  </nav>
</dialog>`,
      },
    ],
    anatomy: [
      '根容器 nav.m3e-nav-rail[data-m3e="navigation"]，展开态加 data-m3e-expanded；窄版加 --narrow。',
      '项 .m3e-nav-rail__item 内含 __indicator 与 __label；激活项设置 aria-current="page"。',
      '展开切换按钮加 data-m3e-rail-toggle，行为自动维护 aria-expanded 并更新图标（menu / menu_open）。',
      '模态宽轨：<dialog class="m3e-sheet m3e-sheet--rail" id="..." data-m3e="sheet">，由任意 [data-m3e-open-sheet="#id"] 按钮打开。',
    ],
    tokens: [
      { label: 'Collapsed 宽度', token: 'NavigationRailCollapsedTokens.ContainerWidth', value: '96px（Narrow 80px）' },
      { label: 'Expanded 宽度', token: 'NavigationRailExpandedTokens.ContainerWidth', value: 'Min 220px / Max 360px（默认 280px）' },
      { label: '模态容器', token: 'NavigationRailExpandedTokens', value: 'SurfaceContainer / Level2 / 末端圆角 16px / 遮罩 32%' },
      { label: '项高 / 指示器', token: 'NavigationRailBaselineItemTokens', value: '高 64px；指示器 56×32px 全圆 secondaryContainer' },
      { label: '顶部留白 / 竖向间距', token: 'NavigationRailCollapsedTokens', value: '顶部 44px；项间距 4px' },
      { label: '展开项形状', token: 'NavigationRailExpandedTokens', value: '高 56px 行式全圆胶囊；选中 secondaryContainer' },
    ],
    a11y: [
      '根容器为 <nav aria-label="...">；当前项 aria-current="page"。',
      '展开/收起按钮带 aria-expanded 与 aria-label，键盘可操作（原生 button）。',
      '模态宽轨使用原生 <dialog>：自动焦点陷阱、Esc 关闭、关闭后焦点归还触发按钮。',
      '图标在激活时填充（FILL=1），同时颜色与指示器变化，保证非色彩可辨。',
    ],
    dos: [
      '在中等以上窗口默认使用 Collapsed（96px），宽窗口可展开以显示标签。',
      '把 FAB 放在导航轨底部（__fab），与内容区 FAB 不重复。',
      '在模态宽轨中保留关闭按钮并提供紧凑的目的地列表。',
    ],
    donts: [
      '不要在 Expanded 轨道中隐藏文字标签（已为行式布局预留空间）。',
      '不要把窄轨与 Bottom Navigation Bar 同时用于同一层级导航。',
      '不要移除导航轨的 44px 顶部留白（为窗口控件预留）。',
    ],
    code: `<nav class="m3e-nav-rail" data-m3e="navigation" data-m3e-expanded="true" aria-label="Primary">
  <div class="m3e-nav-rail__header">
    <span class="m3e-nav-rail__title">Mail</span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
            data-m3e-rail-toggle aria-expanded="true" aria-label="Collapse navigation rail">
      <span class="m3e-icon">menu_open</span>
    </button>
  </div>
  <button type="button" class="m3e-nav-rail__item" aria-current="page" data-m3e-value="inbox">
    <span class="m3e-nav-rail__indicator"><span class="m3e-icon">inbox</span></span>
    <span class="m3e-nav-rail__label">Inbox</span>
  </button>
  <button type="button" class="m3e-nav-rail__item" data-m3e-value="sent">
    <span class="m3e-nav-rail__indicator"><span class="m3e-icon">send</span></span>
    <span class="m3e-nav-rail__label">Sent</span>
  </button>
</nav>

<!-- 模态宽轨 -->
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-open-sheet="#nav-dialog">
  Open navigation
</button>
<dialog class="m3e-sheet m3e-sheet--rail" id="nav-dialog" data-m3e="sheet" aria-label="Navigation">
  <nav class="m3e-nav-rail" data-m3e="navigation" data-m3e-expanded="true" aria-label="Modal">
    ...
  </nav>
</dialog>`,
    legacyExample: {
      title: 'Legacy — NavigationRail（仅 legacy.css）',
      html: `<nav class="m3e-legacy-nav-rail" aria-label="Legacy rail" style="border-radius:16px; border: 1px solid var(--m3e-color-outline-variant)">
  <button type="button" class="m3e-legacy-nav-rail__item" aria-current="page">
    <span class="m3e-legacy-nav-rail__indicator"><span class="m3e-icon">home</span></span>
    <span class="m3e-legacy-nav-rail__label">Home</span>
  </button>
  <button type="button" class="m3e-legacy-nav-rail__item">
    <span class="m3e-legacy-nav-rail__indicator"><span class="m3e-icon">search</span></span>
    <span class="m3e-legacy-nav-rail__label">Search</span>
  </button>
</nav>`,
    },
  },

  'app-bars': {
    lead:
      '应用栏固定在内容顶部，承载页面标题、导航返回与关键操作。M3E 提供 Small（64px）、MediumFlexible（136↔112）、LargeFlexible（152↔120）、TwoRows 及含搜索的变体；容器直角，滚动后从透明切换为 surfaceContainer + Level2 阴影。',
    usage: [
      'Small：绝大多数页面的默认顶栏，可切换居中标题（--center）。',
      'MediumFlexible / LargeFlexible：需要更表现力的标题时使用，向下滚动时在 136↔112 / 152↔120 之间折叠并缩小标题层级。',
      'TwoRows：主标题 + 副标题的组合；与搜索栏组合时使用 --search 变体搭配 .m3e-search-bar。',
      'Bottom app bar 已淘汰，请使用 Toolbar（Docked / Floating）。',
    ],
    examples: [
      {
        title: 'Small — 滚动前透明，滚动后填充并浮现阴影',
        note: '在下方滚动区向下滚动查看容器填充（surfaceContainer）与 Level2 阴影切换。',
        html: `<div class="m3e-scroll-area" style="width:100%; max-width: 480px; height: 220px">
  <header class="m3e-app-bar m3e-app-bar--small" data-m3e="app-bar">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Back">${ic('arrow_back')}</button>
      <div class="m3e-app-bar__title">Inbox</div>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Search">${ic('search')}</button>
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="More options">${ic('more_vert')}</button>
      </div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}${filler}</div>
</div>`,
      },
      {
        title: 'Small — 居中标题',
        html: `<div class="m3e-scroll-area" style="width:100%; max-width: 480px; height: 180px">
  <header class="m3e-app-bar m3e-app-bar--small m3e-app-bar--center" data-m3e="app-bar">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Back">${ic('arrow_back')}</button>
      <div class="m3e-app-bar__title">Album</div>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Favorite">${ic('favorite')}</button>
      </div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}</div>
</div>`,
      },
      {
        title: 'MediumFlexible（136 ↔ 112）',
        note: '在滚动区内向下滚动，标题从 headlineMedium 折叠为 titleLarge，副标题隐藏。',
        html: `<div class="m3e-scroll-area" style="width:100%; max-width: 520px; height: 300px">
  <header class="m3e-app-bar m3e-app-bar--medium-flexible" data-m3e="app-bar">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Back">${ic('arrow_back')}</button>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Search">${ic('search')}</button>
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="More">${ic('more_vert')}</button>
      </div>
    </div>
    <div class="m3e-app-bar__titles">
      <div class="m3e-app-bar__title">Today</div>
      <div class="m3e-app-bar__subtitle">12 tasks · 3 events</div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}${filler}</div>
</div>`,
      },
      {
        title: 'LargeFlexible（152 ↔ 120）',
        html: `<div class="m3e-scroll-area" style="width:100%; max-width: 520px; height: 320px">
  <header class="m3e-app-bar m3e-app-bar--large-flexible" data-m3e="app-bar">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Back">${ic('arrow_back')}</button>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Search">${ic('search')}</button>
      </div>
    </div>
    <div class="m3e-app-bar__titles">
      <div class="m3e-app-bar__title">Welcome back</div>
      <div class="m3e-app-bar__subtitle">Explore what's new this week</div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}${filler}</div>
</div>`,
      },
      {
        title: 'TwoRows 与含搜索的应用栏',
        html: `<div class="m3e-scroll-area" style="width:100%; max-width: 520px; height: 260px">
  <header class="m3e-app-bar m3e-app-bar--two-rows" data-m3e="app-bar" data-m3e-scroll-behavior="always">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Open navigation">${ic('menu')}</button>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Account">${ic('account_circle')}</button>
      </div>
    </div>
    <div class="m3e-app-bar__titles">
      <div class="m3e-app-bar__title">Design Systems</div>
      <div class="m3e-app-bar__subtitle">42 members · Updated today</div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}</div>
</div>
<div class="m3e-scroll-area" style="width:100%; max-width: 520px; height: 220px">
  <header class="m3e-app-bar m3e-app-bar--search" data-m3e="app-bar" data-m3e-scroll-behavior="always">
    <div class="m3e-app-bar__row" style="padding-inline: 4px 8px">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading" aria-label="Back">${ic('arrow_back')}</button>
      <div class="m3e-search-bar m3e-search-bar--docked" data-m3e="search" style="flex:1 1 auto; min-width: 0">
        <div class="m3e-search-bar__bar">
          <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__leading" aria-label="Search">${ic('search')}</button>
          <input class="m3e-search-bar__input" type="search" placeholder="搜索邮件" aria-label="搜索邮件" />
          <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__trailing" aria-label="清除">${ic('close')}</button>
        </div>
        <div class="m3e-search-bar__view">
          <div class="m3e-search-view">
            <p class="m3e-search-view__heading">建议</p>
            <button type="button" class="m3e-search-view__item"><span class="m3e-icon">history</span>本周设计评审</button>
            <button type="button" class="m3e-search-view__item"><span class="m3e-icon">history</span>组件令牌更新</button>
          </div>
        </div>
      </div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">${filler}</div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 header.m3e-app-bar（--small / --center / --two-rows / --medium-flexible / --large-flexible / --search），设置 data-m3e="app-bar"。',
      '首行 .m3e-app-bar__row 放 __leading 图标按钮、__title（或居中）与 __actions；flexible / two-rows 变体在其后追加 __titles（__title + __subtitle）。',
      '在滚动容器（.m3e-scroll-area 或 [data-m3e-scroll-container]）内使用时自动随滚动切换 data-m3e-scrolled 与 data-m3e-collapsed；data-m3e-scroll-behavior="always" 可强制始终填充。',
      '含搜索变体由 .m3e-app-bar--search 与 .m3e-search-bar--docked 组合。',
    ],
    tokens: [
      { label: 'Small 高度 / 标题', token: 'AppBarSmallTokens.ContainerHeight', value: '64px / titleLarge；副标题 labelMedium' },
      { label: 'MediumFlexible', token: 'AppBarMediumFlexibleTokens.ContainerHeight', value: '展开 136px / 折叠 112px；标题 headlineMedium，副标题 labelLarge' },
      { label: 'LargeFlexible', token: 'AppBarLargeFlexibleTokens.ContainerHeight', value: '展开 152px / 折叠 120px；标题 displaySmall，副标题 titleMedium' },
      { label: '滚动后容器', token: 'AppBarTokens.ContainerColor', value: 'surfaceContainer / Level2；静止 transparent / Level0' },
      { label: '形状', token: 'AppBarTokens.ContainerShape', value: '直角（CornerNone）' },
      { label: 'Legacy BottomAppBar', token: 'BottomAppBarTokens.ContainerHeight', value: '80px（已淘汰，改用 Docked Toolbar 64px）' },
    ],
    a11y: [
      '使用 <header> 语义；标题建议使用 h1 等标题元素或 aria-label 标注。',
      '所有图标按钮提供 aria-label；leading 返回按钮在 RTL 下图标方向需相应翻转（auto-mirroring 图标如 arrow_back 自动镜像）。',
      '滚动折叠时保持标题可聚焦与可读，不隐藏操作按钮。',
      'flexible 标题字号过渡使用 spatial 动效曲线；减少动效偏好下瞬时切换。',
    ],
    dos: [
      '同一应用内保持应用栏高度与行为一致（全部 Small 或全部 Flexible）。',
      '把最高频的 1–3 个操作放在 actions 右侧，其余收入菜单。',
      '在滚动容器内使用应用栏，让透明→填充的过渡自然可见。',
    ],
    donts: [
      '不要在 Small 应用栏里塞入多行标题（改用 TwoRows 或 Flexible）。',
      '不要让操作按钮在滚动时移动或消失。',
      '不要给应用栏加圆角或悬浮阴影一直开启。',
    ],
    code: `<div class="m3e-scroll-area">
  <header class="m3e-app-bar m3e-app-bar--medium-flexible" data-m3e="app-bar">
    <div class="m3e-app-bar__row">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-app-bar__leading"
              aria-label="Back">
        <span class="m3e-icon">arrow_back</span>
      </button>
      <div class="m3e-app-bar__actions">
        <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Search">
          <span class="m3e-icon">search</span>
        </button>
      </div>
    </div>
    <div class="m3e-app-bar__titles">
      <div class="m3e-app-bar__title">Today</div>
      <div class="m3e-app-bar__subtitle">12 tasks · 3 events</div>
    </div>
  </header>
  <div class="m3e-scroll-area__body">...</div>
</div>`,
    legacyExample: {
      title: 'Legacy — TopAppBar 与 BottomAppBar（仅 legacy.css）',
      html: `<div class="m3e-legacy-top-app-bar" style="border-radius:16px; overflow:hidden; box-shadow: var(--m3e-elevation-shadow-1)">
  <div class="m3e-legacy-top-app-bar__row">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Menu">${ic('menu')}</button>
    <div class="m3e-legacy-top-app-bar__title">Legacy TopAppBar</div>
  </div>
</div>
<div class="m3e-legacy-bottom-app-bar" style="border-radius:16px; overflow:hidden">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Edit">${ic('edit')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Favorite">${ic('favorite')}</button>
</div>`,
    },
  },
};
