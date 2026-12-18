import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

export const docsOther2: Record<string, ComponentDocData> = {
  'radio-button': {
    lead:
      '单选按钮用于在互斥选项中选择恰好一个。容器 20px、选中内点 10px，未选中描边 2px（onSurfaceVariant），选中为 primary 环 + primary 圆点。',
    usage: [
      '2–5 个互斥选项的表单或设置；选项超过 5 个且需要折叠时改用下拉菜单。',
      '始终预选一个默认值，避免用户必须猜测。',
      '选项文字放在单选按钮右侧（RTL 镜像），整行可点击。',
      '不可同时选多个时不要使用复选框；只有一个布尔开关时改用 Switch。',
    ],
    examples: [
      {
        title: '基础单选组',
        column: true,
        html: `<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-plan" value="free" checked />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">免费版</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-plan" value="pro" />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">专业版</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-plan" value="team" />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">团队版</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-plan" value="enterprise" disabled />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">企业版（不可用）</span>
</label>`,
      },
      {
        title: '带说明与禁用选中态',
        column: true,
        html: `<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-ship" value="standard" checked />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">标准配送（3–5 天）</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-ship" value="express" />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">加急配送（次日达）</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="demo-radio-ship" value="locked" checked disabled />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">禁用且选中</span>
</label>`,
      },
    ],
    anatomy: [
      '结构：label.m3e-radio > input.m3e-radio__input[type="radio"] + span.m3e-radio__box + span.m3e-radio__label。',
      '同一组使用相同 name 属性；原生 input 绝对定位隐藏但保留键盘方向键切换语义。',
      '状态层为 40px 圆形（悬停 8% / 按压 10% / 聚焦 10%）。',
    ],
    tokens: [
      { label: '容器 / 内点', token: 'RadioButtonTokens.RadioButtonSize', value: '20×20px / 内点 10px' },
      { label: '描边', token: 'RadioButtonTokens.UnselectedOutlineWidth', value: '2px onSurfaceVariant' },
      { label: '选中颜色', token: 'RadioButtonTokens.SelectedContainerColor', value: 'primary' },
      { label: '状态层', token: 'RadioButtonTokens.StateLayerSize', value: '40×40px' },
      { label: '禁用态', token: 'RadioButtonTokens.Disabled*', value: '38% 透明度' },
    ],
    a11y: [
      '原生 <input type="radio"> 自带 radio 角色与同组方向键切换；Tab 进入同组已选项。',
      'label 包裹提供可点击文本；错误提示通过表单字段的 supporting/error 文本关联（aria-describedby）。',
      '禁用项用原生 disabled 属性，视觉透明度 38%。',
    ],
    dos: [
      '保持 2–5 个选项并预选一个合理默认值。',
      '选项文字简洁，必要时提供额外说明文本而非塞进标签。',
      '按逻辑顺序排列（如价格由低到高）。',
    ],
    donts: ['不要不给默认选中值。', '不要用单选按钮表达可多选的筛选（改用复选框或 Filter chip）。', '不要用自定义 div 模拟单选而失去方向键支持。'],
    code: `<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="plan" value="free" checked />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">Free</span>
</label>
<label class="m3e-radio">
  <input class="m3e-radio__input" type="radio" name="plan" value="pro" />
  <span class="m3e-radio__box"></span>
  <span class="m3e-radio__label">Pro</span>
</label>`,
  },

  search: {
    lead:
      'SearchBar 以 56px 胶囊呈现搜索入口，容器 surfaceContainerHigh + Level3。点击前导搜索图标展开为固定搜索视图（带 32% 遮罩），支持输入、清除、建议/历史项与键盘上下选择；--docked 变体用于内嵌在应用栏中。',
    usage: [
      '顶部或页面内的搜索入口；展开后展示最近搜索、建议与结果列表。',
      '应用栏内搜索使用 --docked 变体（阴影降低，与搜索栏同一行）。',
      '把自动补全（autocomplete）放在搜索栏或搜索视图内，不要另开对话框。',
      '收起方式：Esc、点击遮罩、清空后再次点击前导图标或自定义收起逻辑（通过 m3e:close 事件联动）。',
    ],
    examples: [
      {
        title: '展开式搜索（Leading 点击展开）',
        note: '点击左侧搜索图标展开并聚焦输入框；输入内容后右侧清除按钮出现；Esc 或点击遮罩收起；建议项支持上下键与 Enter。',
        column: true,
        html: `<div style="width: 100%; max-width: 420px; min-height: 260px">
  <div class="m3e-search-bar" data-m3e="search">
    <div class="m3e-search-bar__scrim"></div>
    <div class="m3e-search-bar__bar">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__leading" aria-label="搜索">${ic('search')}</button>
      <input class="m3e-search-bar__input" type="search" placeholder="搜索组件、令牌与规范…" aria-label="搜索" />
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__trailing" aria-label="清除">${ic('close')}</button>
      <span class="m3e-search-bar__avatar" aria-hidden="true">G</span>
    </div>
    <div class="m3e-search-bar__view">
      <div class="m3e-search-view">
        <p class="m3e-search-view__heading">最近搜索</p>
        <button type="button" class="m3e-search-view__item m3e-search-view__item--history">${ic('history')}动态配色</button>
        <button type="button" class="m3e-search-view__item m3e-search-view__item--history">${ic('history')}形状形变</button>
        <p class="m3e-search-view__heading">建议</p>
        <button type="button" class="m3e-search-view__item">${ic('search')}波浪进度指示器</button>
        <button type="button" class="m3e-search-view__item">${ic('search')}按钮尺寸令牌</button>
        <button type="button" class="m3e-search-view__item">${ic('search')}Tabs 指示条动效</button>
      </div>
    </div>
  </div>
</div>`,
      },
      {
        title: 'Docked 搜索栏（内嵌）',
        column: true,
        html: `<div style="width: 100%; max-width: 420px">
  <div class="m3e-search-bar m3e-search-bar--docked" data-m3e="search">
    <div class="m3e-search-bar__scrim"></div>
    <div class="m3e-search-bar__bar">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__leading" aria-label="搜索">${ic('search')}</button>
      <input class="m3e-search-bar__input" type="search" placeholder="搜索" aria-label="搜索" />
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__trailing" aria-label="清除">${ic('close')}</button>
    </div>
    <div class="m3e-search-bar__view">
      <div class="m3e-search-view">
        <p class="m3e-search-view__heading">建议</p>
        <button type="button" class="m3e-search-view__item">${ic('search')}Docked search</button>
        <button type="button" class="m3e-search-view__item">${ic('search')}App bar with search</button>
      </div>
    </div>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-search-bar[data-m3e="search"]（停靠变体 --docked），内含 __scrim、__bar（__leading 按钮、__input、__trailing 清除按钮、可选 __avatar）与 __view。',
      '__view 中包含 .m3e-search-view，可用 __heading 与 .m3e-search-view__item（可带图标；历史项加 --history）。',
      '事件：m3e:open、m3e:close、m3e:input、m3e:clear、m3e:select（detail.value / item）。',
    ],
    tokens: [
      { label: '搜索栏容器', token: 'SearchBarTokens.ContainerHeight / Shape', value: '56px / 全圆 / SurfaceContainerHigh / Level3' },
      { label: '前导图标 / 头像', token: 'SearchBarTokens', value: 'OnSurface 24px / 头像 30px 全圆' },
      { label: '输入与占位', token: 'SearchBarTokens.InputTextFont', value: 'bodyLarge；占位 onSurfaceVariant' },
      { label: '搜索视图', token: 'SearchViewTokens', value: '展开固定层 + 32% 遮罩；建议项列表项式排布' },
      { label: 'Docked 变体', token: 'SearchBarTokens', value: '降低阴影、适配应用栏内嵌；内边距收紧' },
    ],
    a11y: [
      '输入框提供 aria-label 或关联 label；前导/清除按钮提供 aria-label。',
      '展开时输入框自动聚焦，遮罩隔离页面其他区域，Esc 收起并归还焦点到前导按钮。',
      '建议项为原生按钮：方向键在列表中移动焦点/高亮，Enter 选择，Tab 正常顺序。',
      '语音搜索等辅助入口可作为额外 trailing 图标按钮（不在此实现）。',
    ],
    dos: [
      '占位文字说明可搜索范围（“搜索组件、令牌…”）而非仅写“搜索”。',
      '展开后立即展示最近搜索或建议，减少空白等待。',
      '在应用栏内使用 --docked 保持与标题/操作同一行。',
    ],
    donts: ['不要在搜索栏里嵌套多个输入框。', '不要让搜索栏展开时页面背景仍可交互（遮罩必须遮挡）。', '不要把搜索做成只有图标无法输入的按钮。'],
    code: `<div class="m3e-search-bar" data-m3e="search">
  <div class="m3e-search-bar__scrim"></div>
  <div class="m3e-search-bar__bar">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__leading"
            aria-label="Search">
      <span class="m3e-icon">search</span>
    </button>
    <input class="m3e-search-bar__input" type="search" placeholder="Search components" aria-label="Search" />
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-search-bar__trailing"
            aria-label="Clear">
      <span class="m3e-icon">close</span>
    </button>
  </div>
  <div class="m3e-search-bar__view">
    <div class="m3e-search-view">
      <p class="m3e-search-view__heading">Recent</p>
      <button type="button" class="m3e-search-view__item m3e-search-view__item--history">
        <span class="m3e-icon">history</span>Dynamic color
      </button>
      <button type="button" class="m3e-search-view__item"><span class="m3e-icon">search</span>Wavy progress</button>
    </div>
  </div>
</div>`,
  },

  sliders: {
    lead:
      '滑块在连续或离散区间内选择数值。M3E 手柄为 4×44 竖条（按压/聚焦时宽 2×44）、轨道 16px、停止点 4px，并在拖动/聚焦时显示值气泡。支持单值、区间（双滑块）与垂直变体，底层使用原生 range input 保证键盘与触控语义。',
    usage: [
      '连续调节（音量、亮度）或离散档位（设置中带停止点）；如需精确输入数值，配合文本输入框使用。',
      '区间选择（价格范围、时间范围）使用 --range 双滑块，两滑块自动防止交叉。',
      '垂直滑块（--vertical）用于音量/亮度等纵向控件空间。',
      '需要即时反馈时可与进度指示器、数值标签联动（监听 m3e:input / m3e:change）。',
    ],
    examples: [
      {
        title: '单值滑块（带停止点与值气泡）',
        html: `<div style="width: 100%; max-width: 320px">
  <div class="m3e-slider" data-m3e="slider">
    <div class="m3e-slider__track"></div>
    <div class="m3e-slider__stop" aria-hidden="true"></div>
    <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
    <input class="m3e-slider__input" type="range" min="0" max="100" value="40" aria-label="音量" />
  </div>
</div>`,
      },
      {
        title: '区间滑块',
        note: '两个滑块共享轨道，拖动时自动保持 start ≤ end；值气泡同时显示当前手柄的值。',
        html: `<div style="width: 100%; max-width: 320px">
  <div class="m3e-slider m3e-slider--range" data-m3e="slider">
    <div class="m3e-slider__track"></div>
    <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
    <input class="m3e-slider__input m3e-slider__input--start" type="range" min="0" max="100" value="20" aria-label="最低价格" />
    <input class="m3e-slider__input m3e-slider__input--end" type="range" min="0" max="100" value="70" aria-label="最高价格" />
  </div>
</div>`,
      },
      {
        title: '垂直滑块与禁用态',
        html: `<div class="m3e-slider m3e-slider--vertical" data-m3e="slider" style="height: 160px">
  <div class="m3e-slider__track"></div>
  <div class="m3e-slider__stop" aria-hidden="true"></div>
  <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
  <input class="m3e-slider__input" type="range" min="0" max="100" value="65" aria-label="亮度" style="writing-mode: vertical-lr; direction: rtl" />
</div>
<div style="width: 100%; max-width: 260px">
  <div class="m3e-slider" data-m3e="slider">
    <div class="m3e-slider__track"></div>
    <div class="m3e-slider__stop" aria-hidden="true"></div>
    <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
    <input class="m3e-slider__input" type="range" min="0" max="100" value="30" disabled aria-label="禁用滑块" />
  </div>
</div>`,
      },
      {
        title: '事件联动（实时读取值）',
        note: '拖动滑块查看下方当前数值（监听 m3e:input）。',
        column: true,
        run: (root) => {
          const slider = root.querySelector<HTMLElement>('.m3e-slider');
          const output = root.querySelector<HTMLElement>('[data-demo-output]');
          slider?.addEventListener('m3e:input', (ev) => {
            const detail = (ev as CustomEvent<{ value: number }>).detail;
            if (output) output.textContent = String(detail?.value ?? '');
          });
        },
        html: `<div style="width: 100%; max-width: 320px">
  <div class="m3e-slider" data-m3e="slider">
    <div class="m3e-slider__track"></div>
    <div class="m3e-slider__stop" aria-hidden="true"></div>
    <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
    <input class="m3e-slider__input" type="range" min="0" max="100" value="50" aria-label="音量" />
  </div>
  <p class="or-note" style="margin-top: 8px">当前值：<strong data-demo-output>50</strong></p>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-slider[data-m3e="slider"]（--range / --vertical），内含 __track、可选 __stop（隐藏 stop 可省略或加 hidden）、__value-indicator 与一个（或两个）原生 .m3e-slider__input[type="range"]。',
      '区间滑块：__input--start + __input--end，共享 min/max；根容器添加 --range。',
      '行为自动设置 CSS 变量 --m3e-slider-start / --m3e-slider-end / --m3e-slider-pos，驱动轨道渐变与值气泡位置；轨道点击可跳到对应值。',
      '事件：m3e:input（拖动中）、m3e:change（提交），detail.value / detail.start / detail.end。',
    ],
    tokens: [
      { label: '手柄尺寸', token: 'SliderTokens.HandleSize', value: '4×44px；按压/聚焦 2×44px' },
      { label: '轨道', token: 'SliderTokens.TrackHeight', value: '16px 全圆；活动段 primary，非活动 secondaryContainer' },
      { label: '停止点', token: 'SliderTokens.StopIndicatorSize', value: '4px 圆点（轨道末端）' },
      { label: '值气泡', token: 'SliderTokens.ValueIndicatorContainerColor', value: 'InverseSurface / InverseOnSurface / labelLarge，尺寸约 48×44，圆角 8' },
      { label: '禁用态', token: 'SliderTokens', value: '手柄/活动 38%，轨道 12%' },
    ],
    a11y: [
      '原生 input[type=range] 提供滑块角色、方向键/Home/End/PageUp/PageDown 支持；为每个 input 提供 aria-label 或关联 label。',
      '区间滑块为两个独立 input，各自带描述标签（“最低价格”“最高价格”）。',
      '聚焦时手柄加宽到 2px 并显示值气泡；禁用使用原生 disabled。',
      '垂直滑块需正确设置 writing-mode/direction，使上下方向键与视觉一致。',
    ],
    dos: [
      '为每个滑块提供标签或在附近显示当前值。',
      '离散档位时显示停止点，避免无级滑动难以对齐。',
      '区间滑块保证两端最小间距（行为自动防交叉）。',
    ],
    donts: ['不要把滑块用于需要精确数值输入且无输入框配合的金融等场景。', '不要给滑块加自定义非语义颜色。', '不要在拖动时频繁触发布局重排导致卡顿（仅更新变量与文本）。'],
    code: `<div class="m3e-slider" data-m3e="slider">
  <div class="m3e-slider__track"></div>
  <div class="m3e-slider__stop" aria-hidden="true"></div>
  <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
  <input class="m3e-slider__input" type="range" min="0" max="100" value="40" aria-label="Volume" />
</div>

<script type="module">
  import { onCustom } from '@gles/m3e';
  const slider = document.querySelector('.m3e-slider');
  onCustom(slider, 'input', (detail) => console.log('value →', detail.value));
</script>`,
  },

  snackbar: {
    lead:
      'Snackbar 在屏幕底部短暂显示轻量反馈，不打断用户操作。单行高 48px、双行 68px，4px 圆角，inverseSurface 容器 + Level3，动作文字使用 inversePrimary。支持超时自动消失、动作按钮与关闭按钮。',
    usage: [
      '操作结果反馈（“已保存”“已复制”）并提供撤销等轻量动作。',
      '不要用它承载错误恢复的关键决策（改用对话框）；同一时间只显示一条。',
      '通过触发器属性（data-m3e-show-snackbar / data-m3e-message、data-m3e-action、data-m3e-duration）或编程 API showSnackbar() 调用。',
      'duration 设为 0 时持续显示并自动带关闭按钮，需要用户主动关闭。',
    ],
    examples: [
      {
        title: '基础、动作与关闭按钮',
        note: '点击按钮在屏幕底部弹出 Snackbar；同一时间只会保留最新一条，旧消息被替换。',
        html: `<div data-m3e="snackbar" style="display:flex; flex-wrap:wrap; gap:12px">
  <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-show-snackbar="已保存到本地草稿" data-m3e-duration="3000">${ic('save')}显示消息</button>
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-show-snackbar="已删除 1 个项目" data-m3e-action="撤销" data-m3e-duration="5000">${ic('delete')}带动作</button>
  <button type="button" class="m3e-btn m3e-btn--outlined m3e-btn--sm" data-m3e-show-snackbar="网络已断开，正在重试…" data-m3e-icon="wifi_off" data-m3e-duration="0" data-m3e-close>${ic('wifi_off')}常驻（带关闭）</button>
</div>`,
      },
      {
        title: '双行消息',
        note: '长消息使用 data-m3e-two-line 使容器升高到 68px。',
        html: `<div data-m3e="snackbar" style="display:flex; flex-wrap:wrap; gap:12px">
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-show-snackbar="此文档的协作者较多，已切换为只读模式以防止冲突。" data-m3e-action="查看详情" data-m3e-two-line data-m3e-duration="6000">${ic('info')}双行消息</button>
</div>`,
      },
    ],
    anatomy: [
      '全局宿主由脚本自动创建（#m3e-snackbar-host.m3e-snackbar-host），也可自行放置 .m3e-snackbar-host[data-m3e="snackbar"]；宿主负责 role="status" 与 aria-live="polite"。',
      '触发器：[data-m3e-show-snackbar="消息文本"]，可选 data-m3e-action="撤销"、data-m3e-duration="4000"、data-m3e-icon、data-m3e-close、data-m3e-two-line；放在 [data-m3e="snackbar"] 作用域内或全局均可，优先取最近的 .m3e-snackbar-host。',
      '编程 API：import { showSnackbar } from "@gles/m3e"; showSnackbar({ message, actionLabel, duration, closeButton, onAction }) 返回 { el, dismiss }。',
      '事件（在宿主上冒泡）：m3e:snackbar-show、m3e:snackbar-action、m3e:snackbar-close、m3e:snackbar-hide。',
    ],
    tokens: [
      { label: '高度', token: 'SnackbarTokens.ContainerMinHeight', value: '单行 48px / 双行 68px' },
      { label: '容器颜色 / 阴影', token: 'SnackbarTokens.ContainerColor / ContainerElevation', value: 'InverseSurface / Level3' },
      { label: '圆角', token: 'SnackbarTokens.ContainerShape', value: '4px（CornerExtraSmall）' },
      { label: '文字 / 动作', token: 'SnackbarTokens.SupportingTextColor / ActionLabelTextColor', value: 'InverseOnSurface / InversePrimary（labelLarge）' },
      { label: '宽度', token: 'SnackbarTokens', value: 'min(560px, 100vw - 32px)' },
    ],
    a11y: [
      '宿主设置 role="status" 与 aria-live="polite"，新消息自动被屏幕阅读器播报（不抢焦点）。',
      '动作按钮为原生 button；关闭按钮提供 aria-label="Dismiss"。',
      '自动消失时间至少 4 秒（本库默认 4000ms），duration=0 时提供关闭按钮。',
      'Snackbar 不遮挡焦点元素；出现时不移动页面布局（fixed 定位）。',
    ],
    dos: [
      '消息简洁并说明结果；需要撤销时动作标签写“撤销”。',
      '同一时间只显示一条消息，新消息替换旧消息。',
      '在底部导航栏上方留出安全间距（宿主默认 bottom 16px，可按需调整）。',
    ],
    donts: ['不要用 Snackbar 显示需要用户决策的错误确认。', '不要放多个动作按钮。', '不要显示超过两行的长文本（改用其他反馈方式）。'],
    code: `<div data-m3e="snackbar">
  <button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm"
          data-m3e-show-snackbar="Item deleted" data-m3e-action="Undo" data-m3e-duration="5000">
    Delete
  </button>
</div>

<script type="module">
  import { showSnackbar, onCustom } from '@gles/m3e';
  onCustom(document.body, 'snackbar-action', (detail) => console.log('action →', detail.action));
  showSnackbar({ message: 'Saved', actionLabel: 'Undo', duration: 4000 });
</script>`,
  },

  switch: {
    lead:
      '开关用于即时生效的二元状态（开/关）。轨道 52×32 全圆，手柄 16px（关）、24px（开）、28px（按压）；可带图标手柄并支持禁用态。',
    usage: [
      '设置项的即时开关（通知、深色模式、Wi-Fi）。',
      '需要用户点击“保存”才生效的表单多选请使用 Checkbox。',
      '在开关左侧或右侧提供标签；开关变化立即生效并给出反馈（必要时 Snackbar 撤销）。',
    ],
    examples: [
      {
        title: '基础开关与带图标手柄',
        column: true,
        html: `<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" />
  <span class="m3e-switch__track">
    <span class="m3e-switch__handle">
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--off" aria-hidden="true">close</span>
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--on" aria-hidden="true">check</span>
    </span>
  </span>
  <span class="m3e-switch__label">关闭状态（带图标）</span>
</label>
<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" checked />
  <span class="m3e-switch__track">
    <span class="m3e-switch__handle">
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--off" aria-hidden="true">close</span>
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--on" aria-hidden="true">check</span>
    </span>
  </span>
  <span class="m3e-switch__label">开启状态（带图标）</span>
</label>
<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" checked />
  <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
  <span class="m3e-switch__label">不带图标的开关</span>
</label>
<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" disabled />
  <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
  <span class="m3e-switch__label">禁用（关）</span>
</label>
<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" checked disabled />
  <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
  <span class="m3e-switch__label">禁用（开）</span>
</label>`,
      },
      {
        title: '在设置列表中的用法',
        html: `<div class="m3e-list" style="max-width: 420px; border-radius: var(--m3e-shape-md); background: var(--m3e-color-surface-container-low)">
  <div class="m3e-list-item" style="cursor: default">
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">Wi-Fi</span></span>
    <label class="m3e-switch">
      <input class="m3e-switch__input" type="checkbox" checked aria-label="Wi-Fi" />
      <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
    </label>
  </div>
  <div class="m3e-list-item" style="cursor: default">
    <span class="m3e-list-item__content"><span class="m3e-list-item__headline">蓝牙</span></span>
    <label class="m3e-switch">
      <input class="m3e-switch__input" type="checkbox" aria-label="蓝牙" />
      <span class="m3e-switch__track"><span class="m3e-switch__handle"></span></span>
    </label>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '结构：label.m3e-switch > input.m3e-switch__input[type="checkbox"] + span.m3e-switch__track（内含 span.m3e-switch__handle，可选两个 .m3e-switch__icon--off/--on）+ span.m3e-switch__label（或 aria-label）。',
      '原生 checkbox 隐藏但保留角色与切换语义；图标大小 16px。',
      '状态层围绕手柄绘制，悬停/按压放大手柄到 28px。',
    ],
    tokens: [
      { label: '轨道尺寸', token: 'SwitchTokens.TrackWidth / TrackHeight', value: '52×32px 全圆；描边 2px outline，选中 primary' },
      { label: '手柄尺寸', token: 'SwitchTokens.HandleSize', value: '未选中 16px（outline）/ 选中 24px（onPrimary）/ 按压 28px' },
      { label: '图标', token: 'SwitchTokens', value: '16px；选中图标 onPrimaryContainer，未选中 SurfaceContainerHighest' },
      { label: '禁用态', token: 'SwitchTokens', value: '轨道 12%，内容 38%' },
    ],
    a11y: [
      '原生 <input type="checkbox"> 提供开关语义与 Space 切换；推荐用 <label> 包裹或提供 aria-label。',
      '不要用 aria-pressed 的按钮替代开关，它不会提供 mixed/checkbox 语义。',
      '状态变化立即生效；禁用项保留可读标签并降低透明度。',
    ],
    dos: ['标签使用肯定描述（“自动更新”），打开即启用。', '在列表中把开关对齐到行尾。', '图标手柄与标签共同说明开/关含义。'],
    donts: ['不要用开关表达多选组中的多个独立选项。', '不要在切换后还需要“保存”按钮（即时生效）。', '不要用红色/绿色替换官方配色表达状态。'],
    code: `<label class="m3e-switch">
  <input class="m3e-switch__input" type="checkbox" checked />
  <span class="m3e-switch__track">
    <span class="m3e-switch__handle">
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--off" aria-hidden="true">close</span>
      <span class="m3e-icon m3e-switch__icon m3e-switch__icon--on" aria-hidden="true">check</span>
    </span>
  </span>
  <span class="m3e-switch__label">Wi-Fi</span>
</label>`,
  },

  tabs: {
    lead:
      '选项卡在同一上下文中切换并列的内容视图。M3E 提供 Primary（底部 3px primary 活动指示条，由脚本平滑移动）与 Secondary（无指示条、仅颜色区分）两类，容器高 48px（纯文字）或 64px（图标 + 文字），支持可滚动变体。',
    usage: [
      '同一页面内切换 2–6 个并列视图（概览/详情/活动）。',
      'Primary tabs 用于主内容切换；Secondary tabs 嵌入在内容区顶部作为次级切换。',
      '选项卡超过 4 个或空间不足时加 --scrollable，保持标签可横向滚动。',
      '需要带图标时加 --with-icon（高度自动升至 64px）。',
    ],
    examples: [
      {
        title: 'Primary Tabs（图标 + 文字 + 面板联动）',
        note: '点击或使用左右方向键/Home/End 切换；指示条随选中项平滑定位；面板通过 aria-controls 关联并自动显隐。',
        column: true,
        html: `<div style="width:100%; max-width: 520px">
  <div class="m3e-tabs m3e-tabs--primary m3e-tabs--with-icon" role="tablist" aria-label="项目详情" data-m3e="tabs">
    <button type="button" class="m3e-tabs__tab" id="demo-tab-overview" role="tab" aria-selected="true" aria-controls="demo-panel-overview">${ic('info')}<span class="m3e-tabs__label">概览</span></button>
    <button type="button" class="m3e-tabs__tab" id="demo-tab-specs" role="tab" aria-selected="false" aria-controls="demo-panel-specs">${ic('tune')}<span class="m3e-tabs__label">规格</span></button>
    <button type="button" class="m3e-tabs__tab" id="demo-tab-review" role="tab" aria-selected="false" aria-controls="demo-panel-review">${ic('reviews')}<span class="m3e-tabs__label">评价</span></button>
  </div>
  <div class="m3e-tabs__panels">
    <div class="m3e-tabs__panel" id="demo-panel-overview" role="tabpanel" aria-labelledby="demo-tab-overview" tabindex="0">
      <p class="or-note">概览面板：展示摘要信息与关键指标。</p>
    </div>
    <div class="m3e-tabs__panel" id="demo-panel-specs" role="tabpanel" aria-labelledby="demo-tab-specs" tabindex="0" hidden>
      <p class="or-note">规格面板：展示尺寸、令牌与兼容性。</p>
    </div>
    <div class="m3e-tabs__panel" id="demo-panel-review" role="tabpanel" aria-labelledby="demo-tab-review" tabindex="0" hidden>
      <p class="or-note">评价面板：展示用户反馈。</p>
    </div>
  </div>
</div>`,
      },
      {
        title: 'Secondary Tabs 与可滚动 Tabs',
        column: true,
        html: `<div style="width:100%; max-width: 520px">
  <div class="m3e-tabs m3e-tabs--secondary" role="tablist" aria-label="筛选" data-m3e="tabs">
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="true">全部</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">操作</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">容器</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">导航</button>
  </div>
</div>
<div style="width:100%; max-width: 360px">
  <div class="m3e-tabs m3e-tabs--primary m3e-tabs--scrollable" role="tablist" aria-label="可滚动" data-m3e="tabs">
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="true">按钮</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">日期选择器</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">时间选择器</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">进度指示器</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">导航轨</button>
    <button type="button" class="m3e-tabs__tab" role="tab" aria-selected="false">工具栏</button>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-tabs（--primary 默认 / --secondary / --scrollable / --with-icon）+ role="tablist" + data-m3e="tabs"；每个选项为 .m3e-tabs__tab[role="tab"]，内容用 .m3e-tabs__label 包裹。',
      '面板放在 .m3e-tabs__panels 内，.m3e-tabs__panel[role="tabpanel"] 通过 aria-controls / aria-labelledby 与选项关联；未选中面板加 hidden。',
      'Primary 指示条（.m3e-tabs__indicator）由脚本创建并测量定位，无需手写。',
      '事件：m3e:tab-change（detail.index / detail.tab / detail.panel）。',
    ],
    tokens: [
      { label: '容 H / 指示条', token: 'PrimaryNavigationTabTokens', value: '纯文字 48px / 图标+文字 64px；指示条高 3px primary（圆角上端）' },
      { label: '激活 / 未激活颜色', token: 'PrimaryNavigationTabTokens.ActiveLabelTextColor', value: 'Primary / OnSurfaceVariant' },
      { label: 'Secondary Tabs', token: 'SecondaryNavigationTabTokens', value: '激活 OnSurface，未激活 OnSurfaceVariant，无指示条；底部 1px SurfaceVariant 分隔' },
      { label: '标签字体', token: 'PrimaryNavigationTabTokens.LabelTextFont', value: 'titleSmall（纯文字）/ labelMedium（带图标）' },
      { label: '图标', token: 'PrimaryNavigationTabTokens', value: '24px；激活时 FILL=1' },
    ],
    a11y: [
      '完整 WAI-ARIA Tabs 模式：tablist → tab（aria-selected / aria-controls）→ tabpanel（aria-labelledby / tabindex="0"）。',
      '键盘：左右方向键（RTL 反转）、Home / End 移动并自动激活（automatic activation），Tab 进入面板。',
      '选中态同时通过颜色、指示条与图标填充表达。',
      '禁用 tab 使用 disabled 或 aria-disabled，跳过键盘漫游。',
    ],
    dos: [
      '保持 2–6 个标签，文字简短（1–2 个词）。',
      '按固定逻辑顺序排列标签，不动态重排。',
      '面板内容高度变化时避免页面跳动（保持最小高度或合理占位）。',
    ],
    donts: ['不要把选项卡用于页面级主导航（使用导航栏/导航轨）。', '不要在 Secondary tabs 上再叠加自定义指示条。', '不要在面板中放入与标签无关的内容。'],
    code: `<div class="m3e-tabs m3e-tabs--primary m3e-tabs--with-icon" role="tablist"
     aria-label="Project details" data-m3e="tabs">
  <button type="button" class="m3e-tabs__tab" id="tab-overview" role="tab"
          aria-selected="true" aria-controls="panel-overview">
    <span class="m3e-icon" aria-hidden="true">info</span>
    <span class="m3e-tabs__label">Overview</span>
  </button>
  <button type="button" class="m3e-tabs__tab" id="tab-specs" role="tab"
          aria-selected="false" aria-controls="panel-specs">
    <span class="m3e-icon" aria-hidden="true">tune</span>
    <span class="m3e-tabs__label">Specs</span>
  </button>
</div>
<div class="m3e-tabs__panels">
  <div class="m3e-tabs__panel" id="panel-overview" role="tabpanel"
       aria-labelledby="tab-overview" tabindex="0">...</div>
  <div class="m3e-tabs__panel" id="panel-specs" role="tabpanel"
       aria-labelledby="tab-specs" tabindex="0" hidden>...</div>
</div>`,
  },

  'text-fields': {
    lead:
      '文本输入包含 Filled 与 Outlined 两种 56px 高度样式，支持前导/尾部图标、密码可见性切换、清除、字符计数、错误/禁用态与多行。M3E 另提供 ScrollField（滚轮选择输入）用于日期、时长等离散数值。',
    usage: [
      'Filled：表单默认样式，surfaceContainerHighest 容器 + 底部指示线（聚焦 2px primary）。',
      'Outlined：希望在白色表面上保持轻量边框时使用；聚焦描边 2px primary，圆角 4px。',
      '密码框添加 data-m3e-password-toggle 的尾部图标按钮；可清空输入框添加 data-m3e-clear；计数配合 maxlength 与 .m3e-text-field__counter。',
      '标签上浮依赖 input 的 placeholder=" "（单个空格），不要移除。',
      'ScrollField 用于“日/月/年/小时/分钟”等滚轮选择，提供键盘上下键与点击选项。',
    ],
    examples: [
      {
        title: 'Filled 与 Outlined 基础态',
        column: true,
        html: `<label class="m3e-text-field m3e-text-field--filled" style="max-width: 320px">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="text" placeholder=" " value="Ada Lovelace" />
      <span class="m3e-text-field__label">姓名</span>
    </span>
  </span>
  <span class="m3e-text-field__supporting">Filled：container 色 + 底部指示线</span>
</label>
<label class="m3e-text-field m3e-text-field--outlined" style="max-width: 320px">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__leading">${ic('mail')}</span>
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="email" placeholder=" " value="ada@example.com" />
      <span class="m3e-text-field__label">邮箱地址</span>
    </span>
  </span>
  <span class="m3e-text-field__supporting">Outlined：1px 描边，聚焦 2px primary</span>
</label>`,
      },
      {
        title: '密码切换、清除与字符计数',
        note: '点击密码框尾部眼睛图标切换明文；带计数器的输入最多 20 个字符并实时更新计数。',
        column: true,
        html: `<label class="m3e-text-field m3e-text-field--outlined" style="max-width: 320px" data-m3e="text-field">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__leading">${ic('lock')}</span>
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="password" placeholder=" " value="m3e-secret" />
      <span class="m3e-text-field__label">密码</span>
    </span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-text-field__trailing" data-m3e-password-toggle aria-label="显示或隐藏密码">${ic('visibility')}</button>
  </span>
  <span class="m3e-text-field__supporting">点击右侧图标切换可见性</span>
</label>
<label class="m3e-text-field m3e-text-field--filled" style="max-width: 320px" data-m3e="text-field">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="text" placeholder=" " value="Material 3 Expressive" maxlength="20" />
      <span class="m3e-text-field__label">项目名称</span>
    </span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-text-field__trailing" data-m3e-clear aria-label="清除内容">${ic('close')}</button>
  </span>
  <span class="m3e-text-field__supporting"><span>最多 20 个字符</span><span class="m3e-text-field__counter">0/20</span></span>
</label>`,
      },
      {
        title: '错误态、禁用态与多行输入',
        column: true,
        html: `<label class="m3e-text-field m3e-text-field--outlined m3e-text-field--error" style="max-width: 320px">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="email" placeholder=" " value="not-an-email" aria-invalid="true" />
      <span class="m3e-text-field__label">邮箱地址</span>
    </span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-text-field__trailing" data-m3e-clear aria-label="清除内容">${ic('close')}</button>
  </span>
  <span class="m3e-text-field__supporting">请输入有效的邮箱地址，例如 name@example.com</span>
</label>
<label class="m3e-text-field m3e-text-field--filled" style="max-width: 320px">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="text" placeholder=" " value="不可编辑" disabled />
      <span class="m3e-text-field__label">禁用状态</span>
    </span>
  </span>
  <span class="m3e-text-field__supporting">禁用时内容与容器透明度降低</span>
</label>
<label class="m3e-text-field m3e-text-field--filled m3e-text-field--multiline" style="max-width: 320px">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__content">
      <textarea class="m3e-text-field__input" rows="3" placeholder=" ">多行输入：可输入较长的说明文字，标签在聚焦或已有内容时保持上浮。</textarea>
      <span class="m3e-text-field__label">备注</span>
    </span>
  </span>
  <span class="m3e-text-field__supporting">支持多行，自动增长高度</span>
</label>`,
      },
      {
        title: 'ScrollField — 滚轮选择输入',
        note: '滚动列表或使用上下方向键 / 点击选项切换；选中值通过 m3e:change / m3e:select 事件派发。',
        html: `<div style="display:flex; gap: 12px; align-items:center">
  <div class="m3e-scroll-field" data-m3e="scroll-field" data-m3e-value="14" role="listbox" aria-label="日" tabindex="0">
    <div class="m3e-scroll-field__highlight"></div>
    <div class="m3e-scroll-field__list">
      <div class="m3e-scroll-field__item" role="option" data-value="12">12</div>
      <div class="m3e-scroll-field__item" role="option" data-value="13">13</div>
      <div class="m3e-scroll-field__item" role="option" data-value="14" aria-selected="true">14</div>
      <div class="m3e-scroll-field__item" role="option" data-value="15">15</div>
      <div class="m3e-scroll-field__item" role="option" data-value="16">16</div>
      <div class="m3e-scroll-field__item" role="option" data-value="17">17</div>
      <div class="m3e-scroll-field__item" role="option" data-value="18">18</div>
    </div>
  </div>
  <div class="m3e-scroll-field" data-m3e="scroll-field" data-m3e-value="30" role="listbox" aria-label="分钟" tabindex="0">
    <div class="m3e-scroll-field__highlight"></div>
    <div class="m3e-scroll-field__list">
      <div class="m3e-scroll-field__item" role="option" data-value="00">00</div>
      <div class="m3e-scroll-field__item" role="option" data-value="15">15</div>
      <div class="m3e-scroll-field__item" role="option" data-value="30" aria-selected="true">30</div>
      <div class="m3e-scroll-field__item" role="option" data-value="45">45</div>
    </div>
  </div>
  <span class="or-note">滚轮选择日期与时间（ScrollField）</span>
</div>`,
      },
    ],
    anatomy: [
      '根容器 label.m3e-text-field（--filled 默认 / --outlined / --multiline / --error），表单增强加 data-m3e="text-field"。',
      '内部：.m3e-text-field__container > 可选 __leading + .m3e-text-field__content（input/textarea[placeholder=" "] + .m3e-text-field__label）+ 可选 __trailing 图标按钮。',
      '容器下方：.m3e-text-field__supporting（可包含 __counter）；错误态加 --error 与 aria-invalid="true"。',
      '密码切换按钮加 data-m3e-password-toggle；清除按钮加 data-m3e-clear；ScrollField 结构见示例（.m3e-scroll-field[data-m3e="scroll-field"] > __highlight + __list > __item[role="option"]）。',
    ],
    tokens: [
      { label: 'Filled 容器', token: 'FilledTextFieldTokens.ContainerColor', value: 'SurfaceContainerHighest / 仅顶部 4px 圆角（CornerExtraSmallTop）' },
      { label: '指示线', token: 'FilledTextFieldTokens.ActiveIndicatorHeight / FocusIndicatorColor', value: '1px → 聚焦 2px primary（OnSurfaceVariant → primary）' },
      { label: 'Outlined 容器', token: 'OutlinedTextFieldTokens', value: '透明 / 圆角 4px / 描边 1px outline → 聚焦 2px primary' },
      { label: '标签与输入', token: 'TextFieldTokens', value: '标签 OnSurfaceVariant（聚焦 primary）；输入 bodyLarge；支持文本 bodySmall' },
      { label: '高度', token: 'FilledTextFieldTokens.ContainerHeight', value: '56px' },
      { label: 'ScrollField', token: 'Expressive 规范（无独立令牌文件）', value: '项高 40px；高亮带 40px（shape full/12px）；显示 3 项' },
    ],
    a11y: [
      'input 必须提供 label：<label> 包裹或 aria-label / aria-labelledby；错误信息通过 supporting 文本并用 aria-describedby 关联。',
      '错误态同时使用 aria-invalid="true" 与 --error 视觉样式。',
      '密码切换按钮使用 aria-label 描述用途，图标在 visibility / visibility_off 间切换。',
      '字符计数通过 supporting 文本实时播报（可加 aria-live="polite"）；不要只显示数字变化。',
      'ScrollField 使用 role="listbox" / role="option" + aria-selected，并支持方向键与 Home/End。',
    ],
    dos: [
      '支持文本给出格式提示（如邮箱示例），而不是在出错后才说明。',
      '保持输入框宽度与栅格对齐；标签使用简短名词。',
      '多行输入设置合理的 rows 并允许高度自适应。',
    ],
    donts: [
      '不要移除 placeholder=" "（会导致标签无法上浮）。',
      '不要在单个输入框内同时放清除与密码切换多个冲突图标。',
      '不要把标签放在输入框外部导致布局跳动或重复信息。',
    ],
    code: `<label class="m3e-text-field m3e-text-field--outlined" data-m3e="text-field">
  <span class="m3e-text-field__container">
    <span class="m3e-text-field__leading">
      <span class="m3e-icon" aria-hidden="true">mail</span>
    </span>
    <span class="m3e-text-field__content">
      <input class="m3e-text-field__input" type="email" placeholder=" " />
      <span class="m3e-text-field__label">Email</span>
    </span>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-text-field__trailing"
            data-m3e-clear aria-label="Clear">
      <span class="m3e-icon">close</span>
    </button>
  </span>
  <span class="m3e-text-field__supporting">Name@example.com</span>
</label>`,
  },

  toolbars: {
    lead:
      '工具栏把一组相关操作收拢到一起。M3E 提供 Docked（贴边、64px、直角、surfaceContainer）与 Floating（浮动胶囊、64px、全圆、8px 内边距、4px 间距）两种，各有水平与垂直形态；Floating 支持 Vibrant（primaryContainer）与溢出菜单。',
    usage: [
      'Docked Toolbar：替代 M3 基线 BottomAppBar，贴在内容底部承载全局动作/编辑工具。',
      'Floating Toolbar：悬浮在内容之上的轻量工具条（文本格式、画布操作）；可随滚动收起/恢复。',
      'Vibrant 变体用于需要更强对比的媒体/混合背景；选中项使用 surfaceContainer 胶囊。',
      '水平空间不足时，动作自动收入 more_horiz 溢出菜单（需提供 .m3e-toolbar__overflow 按钮）。',
    ],
    examples: [
      {
        title: 'Docked Toolbar',
        html: `<div style="width: 100%; max-width: 520px">
  <div class="m3e-toolbar--docked" role="toolbar" aria-label="编辑工具栏">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="撤销">${ic('undo')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="重做">${ic('redo')}</button>
    <div class="m3e-divider m3e-divider--vertical"></div>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="true" aria-label="加粗">${ic('format_bold')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="false" aria-label="斜体">${ic('format_italic')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="false" aria-label="下划线">${ic('format_underlined')}</button>
  </div>
</div>`,
      },
      {
        title: 'Floating Toolbar（水平 + 溢出）',
        note: '容器较窄时右侧放不下的按钮自动收入 more_horiz 菜单；调整窗口宽度或缩小示例容器查看。',
        html: `<div style="width: 100%; max-width: 300px; display: flex; justify-content: center">
  <div class="m3e-toolbar--floating" role="toolbar" aria-label="格式工具栏" data-m3e="toolbar" style="max-width: 100%">
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Bold" data-m3e-label="加粗">${ic('format_bold')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Italic" data-m3e-label="斜体">${ic('format_italic')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Underline" data-m3e-label="下划线">${ic('format_underlined')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Align left" data-m3e-label="左对齐">${ic('format_align_left')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Align center" data-m3e-label="居中对齐">${ic('format_align_center')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Link" data-m3e-label="插入链接">${ic('link')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="Image" data-m3e-label="插入图片">${ic('image')}</button>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-toolbar__overflow" aria-label="More" aria-haspopup="menu" aria-expanded="false">${ic('more_horiz')}</button>
  </div>
</div>`,
      },
      {
        title: 'Vibrant 与垂直 Floating Toolbar',
        html: `<div class="m3e-toolbar--floating m3e-toolbar--vibrant" role="toolbar" aria-label="Vibrant 工具栏">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="撤销">${ic('undo')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="重做">${ic('redo')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="toggle" aria-pressed="true" aria-label="收藏">${ic('favorite')}</button>
</div>
<div class="m3e-toolbar--vertical" role="toolbar" aria-label="垂直工具栏">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="添加">${ic('add')}</button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="编辑">${ic('edit')}</button>
  <div class="m3e-divider m3e-divider--vertical"></div>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="删除">${ic('delete')}</button>
</div>`,
      },
    ],
    anatomy: [
      'Docked：.m3e-toolbar--docked[role="toolbar"]，直接包含 .m3e-icon-btn / .m3e-btn / .m3e-divider--vertical。',
      'Floating 水平：.m3e-toolbar--floating（可加 --vibrant，data-m3e="toolbar"），动作按钮为 .m3e-icon-btn；溢出按钮追加 .m3e-toolbar__overflow（或 data-m3e-toolbar-overflow）。',
      'Floating 垂直：.m3e-toolbar--vertical；Vibrant 选中项通过 aria-pressed 切换为 surfaceContainer 胶囊。',
      '栏内分隔线使用 .m3e-divider--vertical（水平工具栏）或 .m3e-divider--vertical 在垂直工具栏中作为横向分隔样式。',
    ],
    tokens: [
      { label: 'Docked', token: 'DockedToolbarTokens', value: '高 64px / 直角 / SurfaceContainer / Level2 / 内边距 16px' },
      { label: 'Floating 容器', token: 'FloatingToolbarTokens.ContainerShape', value: '高 64px / 全圆 / 内边距 8px / SurfaceContainer / Level2' },
      { label: 'Floating 项间距', token: 'FloatingToolbarTokens', value: '4px（Docked 间距 8px，最大 32px 分组间隔）' },
      { label: 'Vibrant', token: 'FloatingToolbarTokens.VibrantContainerColor', value: 'PrimaryContainer / OnPrimaryContainer；选中 surfaceContainer / onSurface' },
    ],
    a11y: [
      '容器设置 role="toolbar" 与 aria-label，并可使用方向键在组内移动（建议配合 roving tabindex；本实现保留自然 Tab 顺序）。',
      '图标按钮必须提供 aria-label；溢出按钮带 aria-haspopup="menu" / aria-expanded，菜单打开后聚焦首项，Esc 关闭。',
      '分隔线为装饰元素，不进入无障碍树。',
      'Toggle 按钮使用 aria-pressed 表达选中，Vibrant 下同时切换容器色。',
    ],
    dos: ['把同类的格式/编辑动作放入工具栏，并通过分隔线分组。', 'Floating 工具栏靠近其作用的内容出现，并在滚动时保持可见或收起。', '窄容器中保留溢出按钮，菜单项使用完整名称。'],
    donts: ['不要在工具栏里放置超过 7 个主要动作。', '不要把工具栏用作主导航。', '不要在垂直工具栏中混用水平分隔样式。'],
    code: `<div class="m3e-toolbar--floating" role="toolbar" aria-label="Formatting" data-m3e="toolbar">
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
          aria-label="Bold" data-m3e-label="Bold">
    <span class="m3e-icon">format_bold</span>
  </button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
          aria-label="Italic" data-m3e-label="Italic">
    <span class="m3e-icon">format_italic</span>
  </button>
  <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-toolbar__overflow"
          aria-label="More" aria-haspopup="menu" aria-expanded="false">
    <span class="m3e-icon">more_horiz</span>
  </button>
</div>`,
  },

  tooltips: {
    lead:
      '工具提示在悬停或聚焦时解释图标按钮或简短截断内容。Plain Tooltip 为 4px 圆角 inverseSurface 气泡（8px 12px 内边距、bodySmall）；Rich Tooltip 为 12px 圆角 surfaceContainer 卡片，可包含标题、正文与操作按钮并支持交互。',
    usage: [
      'Plain：为纯图标按钮提供名称说明（300ms 悬停延迟显示、聚焦立即显示）。',
      'Rich：需要补充说明、链接或快捷操作时使用；支持点击外部或 Esc 关闭，并在悬停气泡时保持显示。',
      '不要用 Tooltip 承载关键信息或表单错误（使用 supporting 文本或对话框）。',
      '触发方式可配置：data-m3e-tooltip-trigger="hover focus click"。',
    ],
    examples: [
      {
        title: 'Plain Tooltip（悬停 / 聚焦）',
        note: '悬停 300ms 或键盘聚焦立即显示；离开或 Esc 隐藏；位置自动适应并夹取在视口内。',
        html: `<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="tooltip" data-m3e-tooltip="创建新文档" aria-label="创建新文档">${ic('add')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="tooltip" data-m3e-tooltip="复制链接" data-m3e-placement="bottom" aria-label="复制链接">${ic('link')}</button>
<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e="tooltip" data-m3e-tooltip="删除此项目（不可恢复）" data-m3e-placement="right" aria-label="删除">${ic('delete')}</button>
<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e="tooltip" data-m3e-tooltip="保存并同步到所有设备">${ic('save')}保存</button>`,
      },
      {
        title: 'Rich Tooltip（可交互）',
        note: '指向已有元素：悬停按钮显示，移入气泡保持显示，可点击“了解详情”；点击外部或 Esc 关闭。',
        html: `<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e="tooltip" data-m3e-tooltip-target="#demo-rich-tip" data-m3e-placement="top" aria-describedby="">${ic('info')}富文本提示</button>
<div class="m3e-tooltip m3e-tooltip--rich" id="demo-rich-tip" role="tooltip" hidden>
  <div class="m3e-tooltip__title">动态配色</div>
  <div class="m3e-tooltip__text">从主色种子生成 48 个语义颜色角色，并自动检查 6 套方案的对比度。</div>
  <div class="m3e-tooltip__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">忽略</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">了解详情</button>
  </div>
</div>`,
      },
    ],
    anatomy: [
      'Plain：在触发器上写 data-m3e="tooltip" data-m3e-tooltip="文本"；脚本创建 .m3e-tooltip 元素并挂到 body，自动设置 aria-describedby 与定位。',
      'Rich：触发器写 data-m3e-tooltip-target="#id" 指向已有的 .m3e-tooltip.m3e-tooltip--rich[role="tooltip"]（初始 hidden），气泡内可使用 __title / __text / __actions。',
      '位置配置 data-m3e-placement="top|bottom|left|right|..."；偏移 data-m3e-tooltip-offset（默认 8px）；触发方式 data-m3e-tooltip-trigger。',
      '事件：m3e:tooltip-show、m3e:tooltip-hide（detail.reason）。',
    ],
    tokens: [
      { label: 'Plain 容器', token: 'PlainTooltipTokens.ContainerColor', value: 'InverseSurface / InverseOnSurface；圆角 4px；内边距 8×12px；Level2' },
      { label: 'Plain 字体', token: 'PlainTooltipTokens.SupportingTextFont', value: 'bodySmall；最大宽 320px' },
      { label: 'Rich 容器', token: 'RichTooltipTokens.ContainerColor', value: 'SurfaceContainer / 圆角 12px；宽 320px；内边距 12×16px；Level2' },
      { label: 'Rich 标题 / 正文', token: 'RichTooltipTokens.SubheadFont / SupportingTextFont', value: 'titleSmall / bodyMedium（OnSurfaceVariant）' },
      { label: 'Rich 动作', token: 'RichTooltipTokens.ActionLabelTextColor', value: 'primary / labelLarge' },
    ],
    a11y: [
      '触发元素获得 aria-describedby 指向提示内容（行为自动维护）；Plain 气泡本身为 role="tooltip"。',
      '悬停与键盘聚焦均可触发；Esc 关闭提示，焦点离开自动隐藏。',
      'Rich Tooltip 可包含可聚焦按钮，指针移入气泡时保持显示，点击外部关闭。',
      '触发的图标按钮仍需自己的 aria-label（Tooltip 不替代无障碍名称，而是补充说明）。',
    ],
    dos: [
      '为所有纯图标按钮提供 Tooltip，文字简短描述动作结果。',
      'Rich Tooltip 只放一条标题、少量说明与最多两个动作。',
      '位置优先使用 top，必要时自动翻转避免被视口裁切。',
    ],
    donts: ['不要把长段落或表单放进 Tooltip。', '不要依赖 Tooltip 展示错误信息或必填说明。', '不要在移动端关键路径上只靠悬停触发（同时支持 focus/click）。'],
    code: `<button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
        data-m3e="tooltip" data-m3e-tooltip="Create new" aria-label="Create new">
  <span class="m3e-icon">add</span>
</button>

<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm"
        data-m3e="tooltip" data-m3e-tooltip-target="#rich-tip">
  More info
</button>
<div class="m3e-tooltip m3e-tooltip--rich" id="rich-tip" role="tooltip" hidden>
  <div class="m3e-tooltip__title">Dynamic color</div>
  <div class="m3e-tooltip__text">Generates 48 roles from a seed color.</div>
  <div class="m3e-tooltip__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">Dismiss</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">Learn more</button>
  </div>
</div>`,
  },
};
