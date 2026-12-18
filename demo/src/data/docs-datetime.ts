import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

export const docsDatetime: Record<string, ComponentDocData> = {
  'date-pickers': {
    lead:
      '日期选择器包含模态日历、停靠日历与日期输入模态三种形态，支持单日与日期范围选择、最小/最大日期限制、周起始日与键盘网格导航。日历 DOM 由行为脚本生成。',
    usage: [
      '模态日历（360×568）：需要专注选择单个日期或日期范围的对话框场景。',
      '停靠式日历（--docked）：嵌入页面或侧栏，作为筛选器或预约面板的一部分。',
      '日期范围（--range 或 data-m3e-mode="range"）：预订、报表周期等起止日期选择。',
      '日期输入模态（--input-modal）：键盘优先的场景；输入框与日历可配合使用。',
    ],
    examples: [
      {
        title: '模态日期选择器（单选）',
        note: '点击日期选中；方向键移动焦点，PageUp/PageDown 切换月份，Home/End 跳至周首/周末；也可切换月份与确认/取消。',
        html: `<div class="m3e-date-picker m3e-date-picker--modal" data-m3e="date-picker" data-m3e-value="2026-12-18" data-m3e-locale="zh-CN">
  <div class="m3e-date-picker__header">
    <span class="m3e-date-picker__supporting">选择日期</span>
    <span class="m3e-date-picker__headline">–</span>
  </div>
  <div class="m3e-date-picker__body">
    <div class="m3e-date-picker__nav">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__prev" aria-label="上个月">${ic('chevron_left')}</button>
      <span class="m3e-date-picker__month-label"></span>
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__next" aria-label="下个月">${ic('chevron_right')}</button>
    </div>
    <div class="m3e-date-picker__weekdays" aria-hidden="true"></div>
    <div class="m3e-date-picker__grid" role="grid" aria-label="日历"></div>
  </div>
  <div class="m3e-date-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__cancel">取消</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__confirm">确定</button>
  </div>
</div>`,
      },
      {
        title: '模态日期范围选择器',
        note: '连续点击两次确定起止日期；范围带以 secondaryContainer 绘制，起止端点用 primary 强调。',
        html: `<div class="m3e-date-picker m3e-date-picker--modal m3e-date-picker--range" data-m3e="date-picker" data-m3e-start="2026-12-08" data-m3e-end="2026-12-16" data-m3e-locale="zh-CN">
  <div class="m3e-date-picker__header">
    <span class="m3e-date-picker__supporting">选择入住与退房日期</span>
    <span class="m3e-date-picker__headline">–</span>
  </div>
  <div class="m3e-date-picker__body">
    <div class="m3e-date-picker__nav">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__prev" aria-label="上个月">${ic('chevron_left')}</button>
      <span class="m3e-date-picker__month-label"></span>
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__next" aria-label="下个月">${ic('chevron_right')}</button>
    </div>
    <div class="m3e-date-picker__weekdays" aria-hidden="true"></div>
    <div class="m3e-date-picker__grid" role="grid" aria-label="日期范围"></div>
  </div>
  <div class="m3e-date-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__cancel">取消</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__confirm">确定</button>
  </div>
</div>`,
      },
      {
        title: '停靠式日历（Docked）',
        note: '带最小/最大日期限制（仅可选 12 月 5 日至 12 月 24 日）与周一为每周起始。',
        html: `<div class="m3e-date-picker m3e-date-picker--docked" data-m3e="date-picker" data-m3e-value="2026-12-18" data-m3e-min="2026-12-05" data-m3e-max="2026-12-24" data-m3e-week-start="1" data-m3e-locale="zh-CN">
  <div class="m3e-date-picker__header">
    <span class="m3e-date-picker__headline">2026年12月</span>
  </div>
  <div class="m3e-date-picker__body">
    <div class="m3e-date-picker__nav">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__prev" aria-label="上个月">${ic('chevron_left')}</button>
      <span class="m3e-date-picker__month-label"></span>
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__next" aria-label="下个月">${ic('chevron_right')}</button>
    </div>
    <div class="m3e-date-picker__weekdays" aria-hidden="true"></div>
    <div class="m3e-date-picker__grid" role="grid" aria-label="日历"></div>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-date-picker（--modal 360×568 / --input-modal 328×512 / --docked）并设置 data-m3e="date-picker"。',
      '可配置属性：data-m3e-value、data-m3e-start / data-m3e-end、data-m3e-min / data-m3e-max、data-m3e-week-start（0=周日…6=周六）、data-m3e-locale、data-m3e-headline。',
      '必须包含 .m3e-date-picker__grid（生成 6×7 天按钮）；可选 __nav 内的 __prev / __next / __month-label、__weekdays、__actions 内的 __cancel / __confirm。',
      '事件：m3e:change、m3e:month-change、m3e:confirm（detail.value 或 detail.start/end）、m3e:cancel。',
    ],
    tokens: [
      { label: '模态容器', token: 'DatePickerModalTokens.ContainerSize', value: '360×568px / 圆角 28px / SurfaceContainerHigh / Level3' },
      { label: '头部', token: 'DatePickerModalTokens.HeadlineHeight', value: '120px；标题 headlineLarge，说明 bodyLarge' },
      { label: '日期格', token: 'DatePickerModalTokens.CellSize', value: '40px / 全圆；今天 1px primary 描边' },
      { label: '选中 / 范围', token: 'DatePickerModalTokens.SelectedDateContainerColor', value: '选中 primary / onPrimary；范围 secondaryContainer / onSecondaryContainer' },
      { label: '输入模态', token: 'DateInputModalTokens.ContainerSize', value: '328×512px / Surface / 无阴影' },
    ],
    a11y: [
      '日历网格使用 role="grid"，日期为可聚焦按钮并同步 aria-selected；焦点跟随方向键移动（roving tabindex）。',
      '今天用视觉描边标识，选中态同时使用填充色与 aria-selected，不依赖单一颜色。',
      '禁用日期带 disabled 属性且不可点击；月份切换按钮提供 aria-label。',
      '确认/取消按钮触发对应事件，并可通过 m3e:change 捕获值变化。',
    ],
    dos: [
      '为日期范围选择提供清晰的说明文字（supporting）与起始/结束摘要。',
      '用 min/max 限制可选范围，而不是让用户选完再报错。',
      '优先让当前选中日期所在月份作为初始视图。',
    ],
    donts: [
      '不要在同一个视图中同时提供多个模态日期选择器。',
      '不要用纯色块区分禁用日期而不保留日期数字。',
      '不要移除确认/取消操作（模态形态）导致用户无法明确提交。',
    ],
    code: `<div class="m3e-date-picker m3e-date-picker--modal" data-m3e="date-picker"
     data-m3e-value="2026-12-18" data-m3e-locale="zh-CN">
  <div class="m3e-date-picker__header">
    <span class="m3e-date-picker__supporting">Select date</span>
    <span class="m3e-date-picker__headline">–</span>
  </div>
  <div class="m3e-date-picker__body">
    <div class="m3e-date-picker__nav">
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__prev" aria-label="Previous month">
        <span class="m3e-icon">chevron_left</span>
      </button>
      <span class="m3e-date-picker__month-label"></span>
      <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm m3e-date-picker__next" aria-label="Next month">
        <span class="m3e-icon">chevron_right</span>
      </button>
    </div>
    <div class="m3e-date-picker__weekdays" aria-hidden="true"></div>
    <div class="m3e-date-picker__grid" role="grid" aria-label="Calendar"></div>
  </div>
  <div class="m3e-date-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__cancel">Cancel</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-date-picker__confirm">OK</button>
  </div>
</div>`,
  },

  'time-pickers': {
    lead:
      '时间选择器提供表盘（默认）与输入框（--input）两种形态，支持 12/24 小时制、小时与分钟模式自动切换、指针拖拽、方向键微调与 AM/PM 周期按钮。',
    usage: [
      '表盘形态适合触控与快速选择；输入形态（--input 或 --24h）适合键盘输入与精确时间。',
      '12 小时制显示周期按钮；加 .m3e-time-picker--24h 或 data-m3e-24h="true" 切换 24 小时制。',
      '在对话框中打开时建议 360px 宽度，并与确认/取消动作配对。',
    ],
    examples: [
      {
        title: '表盘时间选择器（12 小时制）',
        note: '点击小时/分钟字段切换表盘模式；拖动或点击表盘选择数值，选择小时后自动切到分钟。',
        html: `<div class="m3e-time-picker" data-m3e="time-picker" data-m3e-hour="10" data-m3e-minute="30">
  <div class="m3e-time-picker__headline">选择时间</div>
  <div class="m3e-time-picker__display">
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--hour" aria-pressed="true">10</button>
    <span class="m3e-time-picker__separator">:</span>
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--minute" aria-pressed="false">30</button>
    <div class="m3e-time-picker__period" role="group" aria-label="上午或下午">
      <button type="button" class="m3e-time-picker__period-btn" data-period="AM" aria-pressed="true">AM</button>
      <button type="button" class="m3e-time-picker__period-btn" data-period="PM" aria-pressed="false">PM</button>
    </div>
  </div>
  <div class="m3e-time-picker__dial"></div>
  <div class="m3e-time-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__cancel">取消</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__confirm">确定</button>
  </div>
</div>`,
      },
      {
        title: '24 小时制表盘',
        html: `<div class="m3e-time-picker m3e-time-picker--24h" data-m3e="time-picker" data-m3e-hour="18" data-m3e-minute="45" data-m3e-24h="true">
  <div class="m3e-time-picker__headline">选择时间（24 小时）</div>
  <div class="m3e-time-picker__display">
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--hour" aria-pressed="true">18</button>
    <span class="m3e-time-picker__separator">:</span>
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--minute" aria-pressed="false">45</button>
    <div class="m3e-time-picker__period"></div>
  </div>
  <div class="m3e-time-picker__dial"></div>
  <div class="m3e-time-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__cancel">取消</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__confirm">确定</button>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '根容器 .m3e-time-picker 设置 data-m3e="time-picker"、data-m3e-hour、data-m3e-minute；24 小时制加 --24h 类与 data-m3e-24h="true"。',
      '显示区 .m3e-time-picker__display 包含 __field--hour / __field--minute 与 __period（内含 __period-btn[data-period="AM|PM"]）。',
      '.m3e-time-picker__dial 由行为脚本填充刻度数字、轨迹与手柄；可选 __actions 内的 __cancel / __confirm。',
      '事件：m3e:change（detail.hour / detail.minute）、m3e:confirm、m3e:cancel。',
    ],
    tokens: [
      { label: '容器', token: 'TimePickerTokens.ContainerSize', value: '360px 宽 / SurfaceContainerHigh / 圆角 28px / Level3' },
      { label: '时间字段', token: 'TimePickerTokens.TimeSelectorSize', value: '96×80px / CornerSmall 8px；选中 PrimaryContainer / OnPrimaryContainer' },
      { label: '24 小时字段', token: 'TimePickerTokens.TimeSelector24hSize', value: '114×80px' },
      { label: '周期按钮', token: 'TimePickerTokens.PeriodSelectorSize', value: '52×80px / 描边 1px / 选中 TertiaryContainer' },
      { label: '表盘', token: 'TimePickerTokens.ClockDialSize', value: '256×256px / SurfaceContainerHighest；中心 8px；轨迹 2px；手柄 48px primary' },
      { label: '头部标签', token: 'TimePickerTokens.TimePickerHeadline', value: 'labelMedium / OnSurfaceVariant' },
    ],
    a11y: [
      '小时/分钟字段为按钮，使用 aria-pressed 表达当前激活的表盘模式；表盘支持方向键调整数值。',
      '周期按钮同样使用 aria-pressed；24 小时制下隐藏周期区。',
      '每个表盘数字都是可聚焦按钮，Tab 可进入表盘并使用方向键调整。',
      '事件 m3e:change 在每次调整后触发，便于外部同步显示。',
    ],
    dos: [
      '遵循用户系统的 12/24 小时偏好初始化。',
      '使用 __actions 提供取消/确认，保持与日期选择器一致的对话框布局。',
      '在窄屏容器中允许容器宽度自适应（max-width: 100%）。',
    ],
    donts: [
      '不要同时展示两个表盘（小时与分钟）造成视觉拥挤。',
      '不要把 24 小时制与 AM/PM 周期按钮同时展示。',
      '不要移除表盘数字的可读性（选中数字需变为 onPrimary）。',
    ],
    code: `<div class="m3e-time-picker" data-m3e="time-picker" data-m3e-hour="10" data-m3e-minute="30">
  <div class="m3e-time-picker__headline">Select time</div>
  <div class="m3e-time-picker__display">
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--hour" aria-pressed="true">10</button>
    <span class="m3e-time-picker__separator">:</span>
    <button type="button" class="m3e-time-picker__field m3e-time-picker__field--minute" aria-pressed="false">30</button>
    <div class="m3e-time-picker__period" role="group" aria-label="AM or PM">
      <button type="button" class="m3e-time-picker__period-btn" data-period="AM" aria-pressed="true">AM</button>
      <button type="button" class="m3e-time-picker__period-btn" data-period="PM" aria-pressed="false">PM</button>
    </div>
  </div>
  <div class="m3e-time-picker__dial"></div>
  <div class="m3e-time-picker__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__cancel">Cancel</button>
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm m3e-time-picker__confirm">OK</button>
  </div>
</div>`,
  },

  'loading-indicator': {
    lead:
      'M3E 加载指示器由 7 个 MaterialShapes 之间的连续形状形变 + 旋转表达“进行中”，而不是静态进度环：48px 全圆容器内，活动形状在 SoftBurst、Cookie9Sided、Pentagon、Pill、Sunny、Cookie4Sided、Oval 之间循环形变。提供不定进度（默认）与确定进度（--determinate）两种形式，以及常规 / contained（主色容器）变体。',
    usage: [
      '用于不确定等待时间、但需要占据独立空间表明“内容加载中”的场景（卡片、面板、全页加载态）。',
      '已知确切完成比例时使用 --determinate 变体（0–100，data-m3e-value 或 aria-valuenow），或在完整进度场景改用 Progress indicators。',
      'contained 变体用于需要更强容器对比的背景（如列表加载占位）。',
      '减少动效偏好下停留在静态形状（初始 SoftBurst 旋转 90°），避免持续运动。',
    ],
    examples: [
      {
        title: '基础与 Contained',
        html: `<div class="m3e-loading-indicator" data-m3e="loading-indicator" role="progressbar" aria-label="Loading"><div class="m3e-loading-indicator__shape"></div></div>
<div class="m3e-loading-indicator m3e-loading-indicator--contained" data-m3e="loading-indicator" role="progressbar" aria-label="Loading contained"><div class="m3e-loading-indicator__shape"></div></div>
<div class="m3e-loading-indicator m3e-loading-indicator--sm" data-m3e="loading-indicator" role="progressbar" aria-label="Loading small"><div class="m3e-loading-indicator__shape"></div></div>`,
      },
      {
        title: '确定进度（0 → 100）',
        note: '与官方 Determinate LoadingIndicator 一致：在 18° 旋转的圆形与 SoftBurst 之间形变，并随进度反向旋转 180°。',
        html: `<div class="m3e-loading-indicator m3e-loading-indicator--determinate" data-m3e="loading-indicator" data-m3e-value="0" role="progressbar" aria-label="Loading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="m3e-loading-indicator__shape"></div></div>
<div class="m3e-loading-indicator m3e-loading-indicator--determinate" data-m3e="loading-indicator" data-m3e-value="35" role="progressbar" aria-label="Loading progress 35%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="35"><div class="m3e-loading-indicator__shape"></div></div>
<div class="m3e-loading-indicator m3e-loading-indicator--determinate" data-m3e="loading-indicator" data-m3e-value="70" role="progressbar" aria-label="Loading progress 70%" aria-valuemin="0" aria-valuemax="100" aria-valuenow="70"><div class="m3e-loading-indicator__shape"></div></div>
<div class="m3e-loading-indicator m3e-loading-indicator--determinate" data-m3e="loading-indicator" data-m3e-value="100" role="progressbar" aria-label="Loading complete" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><div class="m3e-loading-indicator__shape"></div></div>`,
      },
      {
        title: '尺寸对照与文字组合',
        html: `<div style="display:inline-flex; align-items:center; gap:12px;">
  <div class="m3e-loading-indicator m3e-loading-indicator--sm" data-m3e="loading-indicator" role="progressbar" aria-label="Loading"><div class="m3e-loading-indicator__shape"></div></div>
  <span style="color: var(--m3e-color-on-surface-variant); font-size: 0.875rem;">正在加载组件数据…</span>
</div>`,
      },
    ],
    tokens: [
      { label: '容器', token: 'LoadingIndicatorTokens.ContainerWidth/Height', value: '48×48px / ContainerShape = CornerFull' },
      { label: '活动形状', token: 'LoadingIndicatorTokens.ActiveSize', value: '38px（ActiveIndicatorScale = 38 / 48）' },
      { label: '颜色', token: 'LoadingIndicatorTokens.ActiveIndicatorColor / Contained*', value: 'primary；contained 容器 primaryContainer、形状 onPrimaryContainer' },
      { label: '形变序', token: 'LoadingIndicatorDefaults.IndeterminateIndicatorPolygons', value: 'SoftBurst → Cookie9Sided → Pentagon → Pill → Sunny → Cookie4Sided → Oval → SoftBurst（共 7 段）' },
      { label: '动效', token: 'LoadingIndicator.kt 常量', value: '每 650ms 启动一段；spring(dampingRatio 0.6, stiffness 200, visibilityThreshold 0.1)；每段旋转 90°；全局 4666ms 线性旋转 360°' },
      { label: '确定进度', token: 'LoadingIndicatorDefaults.DeterminateIndicatorPolygons', value: 'Circle(旋转 360°/20) → SoftBurst；旋转 -progress×180°' },
    ],
    a11y: [
      '容器设置 role="progressbar" 与 aria-label（或 aria-labelledby）；确定进度额外提供 aria-valuenow（0–100）。',
      '内部 SVG 标记 aria-hidden="true"，不向屏幕阅读器暴露绘制细节。',
      'prefers-reduced-motion 或 data-m3e-reduced-motion 下停止无限动画，显示静态初始形状。',
    ],
    dos: [
      '与占位内容或说明文字配合，告知用户正在加载的对象。',
      '在 contained 变体中使用 48px 容器保持圆形边界清晰。',
      '加载完成后立即替换为真实内容，避免闪烁。',
    ],
    donts: [
      '不要在需要精确进度反馈的短流程中滥用不定加载指示器，应使用确定进度或 Progress indicators。',
      '不要把多个加载指示器并排放在同一列表行中。',
      '不要在减弱动效模式下仍强制循环动画。',
    ],
    code: `<div class="m3e-loading-indicator" data-m3e="loading-indicator" role="progressbar" aria-label="Loading">
  <div class="m3e-loading-indicator__shape"></div>
</div>

<div class="m3e-loading-indicator m3e-loading-indicator--contained"
     data-m3e="loading-indicator" role="progressbar" aria-label="Loading">
  <div class="m3e-loading-indicator__shape"></div>
</div>`,
  },

  'progress-indicators': {
    lead:
      '进度指示器包含线性与圆形、平直（flat）与波浪（wavy）、确定与不确定四种维度的组合。SVG 路径由行为脚本生成，通过 data-m3e-value / aria-valuenow（或编程 API）更新。',
    usage: [
      '线性：页面或区块的进度（上传、下载、步骤完成度）；可带 4px 停靠点标识轨道终点。',
      '圆形：紧凑空间或按钮内的进度；默认 48px，内含 40px 轨迹。',
      '波浪变体（--wavy）表达更活跃的进行中状态，适合 M3E 强调感场景；不确定进度（--indeterminate 或 data-m3e-indeterminate）用于未知总时长。',
      '进度值改变时只需更新属性 data-m3e-value（0–100），行为脚本自动重绘并同步 aria。',
    ],
    examples: [
      {
        title: '线性 — 确定进度（平直 / 波浪）',
        note: '值：35% 与 68%。波浪振幅 3px、波长 40px，需容器具备明确宽度。',
        column: true,
        html: `<div style="width:100%; max-width: 420px">
  <div class="m3e-linear-progress" data-m3e="progress" data-m3e-value="35" role="progressbar" aria-label="Upload progress">
    <div class="m3e-linear-progress__stop"></div>
  </div>
</div>
<div style="width:100%; max-width: 420px">
  <div class="m3e-linear-progress m3e-linear-progress--wavy" data-m3e="progress" data-m3e-value="68" role="progressbar" aria-label="Upload progress wavy">
    <div class="m3e-linear-progress__stop"></div>
  </div>
</div>`,
      },
      {
        title: '线性 — 不确定进度',
        note: '活动段循环滑动，用于总时长未知的任务。',
        column: true,
        html: `<div style="width:100%; max-width: 420px">
  <div class="m3e-linear-progress m3e-linear-progress--indeterminate" data-m3e="progress" role="progressbar" aria-label="Loading">
    <div class="m3e-linear-progress__stop"></div>
  </div>
</div>
<div style="width:100%; max-width: 420px">
  <div class="m3e-linear-progress m3e-linear-progress--wavy m3e-linear-progress--indeterminate" data-m3e="progress" role="progressbar" aria-label="Loading wavy">
    <div class="m3e-linear-progress__stop"></div>
  </div>
</div>`,
      },
      {
        title: '圆形 — 确定（平直 / 波浪）与不确定',
        html: `<div class="m3e-circular-progress" data-m3e="progress" data-m3e-value="65" role="progressbar" aria-label="Progress 65%"></div>
<div class="m3e-circular-progress m3e-circular-progress--wavy" data-m3e="progress" data-m3e-value="40" role="progressbar" aria-label="Progress wavy 40%"></div>
<div class="m3e-circular-progress m3e-circular-progress--indeterminate" data-m3e="progress" role="progressbar" aria-label="Loading"></div>
<div class="m3e-circular-progress m3e-circular-progress--wavy m3e-circular-progress--indeterminate" data-m3e="progress" role="progressbar" aria-label="Loading wavy"></div>`,
      },
      {
        title: '动态更新（滑块驱动 data-m3e-value）',
        note: '拖动滑块更新下方进度条的 data-m3e-value，行为脚本通过 MutationObserver 响应。',
        column: true,
        run: (root) => {
          const slider = root.querySelector<HTMLInputElement>('.m3e-slider__input');
          const bar = root.querySelector<HTMLElement>('.m3e-linear-progress');
          const circle = root.querySelector<HTMLElement>('.m3e-circular-progress');
          slider?.addEventListener('input', () => {
            if (bar) bar.dataset.m3eValue = slider.value;
            if (circle) circle.dataset.m3eValue = slider.value;
          });
        },
        html: `<div style="width:100%; max-width: 420px; display:flex; flex-direction:column; gap:16px">
  <div class="m3e-slider" data-m3e="slider">
    <div class="m3e-slider__track"></div>
    <div class="m3e-slider__stop" aria-hidden="true"></div>
    <div class="m3e-slider__value-indicator" aria-hidden="true"></div>
    <input class="m3e-slider__input" type="range" min="0" max="100" value="45" aria-label="进度值" />
  </div>
  <div class="m3e-linear-progress m3e-linear-progress--wavy" data-m3e="progress" data-m3e-value="45" role="progressbar" aria-label="Synced progress">
    <div class="m3e-linear-progress__stop"></div>
  </div>
  <div style="display:flex; align-items:center; gap:16px">
    <div class="m3e-circular-progress" data-m3e="progress" data-m3e-value="45" role="progressbar" aria-label="Synced circular"></div>
  </div>
</div>`,
      },
    ],
    tokens: [
      { label: '线性轨道 / 活动', token: 'ProgressIndicatorTokens.LinearTrackThickness', value: '轨道 4px / 活动 4px / 停靠点 4px' },
      { label: '线性波浪', token: 'LinearProgressIndicatorTokens.WaveAmplitude / WaveWavelength', value: '振幅 3px / 波长 40px（不确定 20px）/ 总高 10px' },
      { label: '圆形尺寸', token: 'CircularProgressIndicatorTokens.Size', value: '默认 48px（轨迹 40px / 厚度 4px）' },
      { label: '圆形波浪', token: 'CircularProgressIndicatorTokens.WaveAmplitude / WaveWavelength / WaveSize', value: '振幅 1.6px / 波长 15px / 48px' },
      { label: '颜色', token: 'ProgressIndicatorTokens.ActiveIndicatorColor', value: 'primary；轨道 secondaryContainer；停靠点 primary' },
    ],
    a11y: [
      '确定进度容器设置 role="progressbar"、aria-valuemin=0、aria-valuemax=100、aria-valuenow；脚本自动维护 aria-valuenow。',
      '不确定进度不设置 aria-valuenow，使用 aria-label 说明正在进行的任务。',
      '通过 aria-label 或 aria-labelledby 说明进度对应的对象（如“上传进度”）。',
      '减少动效偏好下不确定动画停用，确定进度仍可平滑更新。',
    ],
    dos: [
      '线性进度用于横向区块或页面顶部；圆形进度用于小空间或与头像/按钮组合。',
      '用波浪变体强化 M3E 的活跃感，并在数值变化时平滑过渡。',
      '为每个进度条提供清晰的标签，不确定进度配文字说明。',
    ],
    donts: [
      '不要在一条轨道上同时用不同颜色表达多个无关指标。',
      '不要用不确定进度表达已经可计算的任务。',
      '不要在减少动效模式下继续循环滑动动画。',
    ],
    code: `<!-- 线性确定进度 -->
<div class="m3e-linear-progress" data-m3e="progress" data-m3e-value="35"
     role="progressbar" aria-label="Upload progress">
  <div class="m3e-linear-progress__stop"></div>
</div>

<!-- 线性波浪不确定进度 -->
<div class="m3e-linear-progress m3e-linear-progress--wavy m3e-linear-progress--indeterminate"
     data-m3e="progress" role="progressbar" aria-label="Loading">
  <div class="m3e-linear-progress__stop"></div>
</div>

<!-- 圆形确定进度 -->
<div class="m3e-circular-progress" data-m3e="progress" data-m3e-value="65"
     role="progressbar" aria-label="Progress 65%"></div>

<script type="module">
  const bar = document.querySelector('.m3e-linear-progress');
  bar.dataset.m3eValue = '80'; // 自动更新 SVG 与 aria-valuenow
</script>`,
  },
};
