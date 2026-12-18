import type { ComponentDocData } from './types';

const ic = (name: string) => `<span class="m3e-icon" aria-hidden="true">${name}</span>`;

export const docsContainers: Record<string, ComponentDocData> = {
  'bottom-sheets': {
    lead:
      '底部面板从屏幕底部浮出，承载补充内容与操作。模态面板基于原生 <dialog> 顶层渲染，仅顶部 28px 圆角、surfaceContainerLow 容器、Level1 阴影与 32% 遮罩，并支持拖拽手柄下滑关闭。',
    usage: [
      '模态底部面板（ModalBottomSheet）：在内容上方临时展开列表、选项或表单，不离开当前上下文。',
      '标准（停靠）底部面板（.m3e-sheet--standard）：嵌入页面底部持续展示内容（如音乐播放器、地图详情）。',
      '拖拽手柄（32×4）提示可下滑关闭；下滑超过 96px 或速度大于 0.6px/ms 即关闭。',
      '内容超过最大高度（85vh）时面板内部滚动，遮罩不变。',
    ],
    examples: [
      {
        title: '模态底部面板（含拖拽手柄）',
        note: '点击按钮打开；拖动顶部手柄下滑、点击遮罩、按 Esc、点击“取消”或右上角关闭按钮均可关闭。',
        html: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-open-sheet="#demo-bottom-sheet">${ic('share')}打开底部面板</button>
<dialog class="m3e-sheet m3e-sheet--bottom" id="demo-bottom-sheet" data-m3e="sheet" aria-labelledby="demo-sheet-title">
  <div class="m3e-sheet__handle-area"><div class="m3e-sheet__handle"></div></div>
  <div class="m3e-sheet__header">
    <h2 class="m3e-sheet__title" id="demo-sheet-title">分享到</h2>
    <p class="m3e-sheet__subtitle">选择目标或复制链接，面板支持拖拽手柄下滑关闭。</p>
  </div>
  <div class="m3e-sheet__content" style="display:flex; flex-wrap:wrap; gap:8px">
    <button type="button" class="m3e-chip m3e-chip--assist">${ic('link')}复制链接</button>
    <button type="button" class="m3e-chip m3e-chip--assist">${ic('mail')}邮件</button>
    <button type="button" class="m3e-chip m3e-chip--assist">${ic('chat')}消息</button>
    <button type="button" class="m3e-chip m3e-chip--assist">${ic('qr_code')}二维码</button>
  </div>
  <div class="m3e-sheet__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-sheet-close>取消</button>
    <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-sheet-close="confirm">分享</button>
  </div>
</dialog>`,
      },
      {
        title: '标准（停靠）底部面板',
        note: '嵌入页面内容流，不遮挡页面；仅顶部圆角，最小化后可去掉圆角。',
        html: `<div style="width:100%; max-width: 520px">
  <div class="m3e-sheet--standard">
    <div class="m3e-sheet__handle-area"><div class="m3e-sheet__handle"></div></div>
    <div class="m3e-sheet__header">
      <h3 class="m3e-sheet__title">标准底部面板</h3>
      <p class="m3e-sheet__subtitle">停靠在内容底部，用于持续显示的信息或操作。</p>
    </div>
    <div class="m3e-sheet__content" style="padding-block: 0 20px">
      <div class="m3e-list" style="background: transparent; padding: 0">
        <button type="button" class="m3e-list-item">
          <span class="m3e-list-item__leading">${ic('play_arrow')}</span>
          <span class="m3e-list-item__content"><span class="m3e-list-item__headline">继续播放</span></span>
        </button>
      </div>
    </div>
  </div>
</div>`,
      },
    ],
    anatomy: [
      '模态面板：<dialog class="m3e-sheet m3e-sheet--bottom" id="..." data-m3e="sheet">，由 [data-m3e-open-sheet="#id"] 的按钮打开。',
      '内部结构：__handle-area（拖拽区，内含 __handle 32×4）→ __header（__title / __subtitle）→ __content → __actions。',
      '关闭按钮加 data-m3e-sheet-close（可带值如 "confirm"）；行为会派发 m3e:sheet-close（detail.reason：drag / backdrop / escape / dismiss / confirm）。',
      '标准面板直接使用 .m3e-sheet--standard 嵌入页面，结构与模态一致（无 dialog 与 data-m3e="sheet"）。',
    ],
    tokens: [
      { label: '容器', token: 'SheetBottomTokens.ContainerColor', value: 'SurfaceContainerLow / Level1' },
      { label: '形状', token: 'SheetBottomTokens.ContainerShape', value: '仅顶部 28px 圆角（CornerExtraLargeTop）；最小化后直角' },
      { label: '拖拽手柄', token: 'SheetBottomTokens.DragHandle', value: '32×4px 全圆 / onSurfaceVariant 40%' },
      { label: '模态最大高度', token: 'SheetBottomTokens', value: '85vh；内部滚动区域自适应' },
      { label: '遮罩', token: 'ScrimTokens.ScrimColor', value: '32% 不透明度' },
    ],
    a11y: [
      '模态面板使用原生 <dialog>.showModal()，浏览器自动提供焦点约束与 Esc 取消；通过 aria-labelledby 关联标题。',
      '拖拽手柄仅作增强操作，必须同时提供可点击的关闭/取消按钮作为等价路径。',
      '关闭后焦点自动归还到打开按钮。',
      '内容区可滚动时设置 overscroll-behavior: contain，避免滚动穿透到背景页面。',
    ],
    dos: [
      '在面板标题区说明用途，保持内容简短并避免嵌套滚动。',
      '把主要动作用 filled 按钮放在 actions 右侧，取消在左侧。',
      '只把面板用作补充操作，不要用它承载复杂多步流程（改用全屏对话框）。',
    ],
    donts: [
      '不要给底部面板四面都加圆角（仅顶部两角）。',
      '不要在面板内再打开一个底部面板。',
      '不要移除遮罩或让面板高度超过屏幕，导致内容不可达。',
    ],
    code: `<button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-open-sheet="#share-sheet">
  Share
</button>

<dialog class="m3e-sheet m3e-sheet--bottom" id="share-sheet" data-m3e="sheet"
        aria-labelledby="share-title">
  <div class="m3e-sheet__handle-area"><div class="m3e-sheet__handle"></div></div>
  <div class="m3e-sheet__header">
    <h2 class="m3e-sheet__title" id="share-title">Share to</h2>
    <p class="m3e-sheet__subtitle">Choose a destination.</p>
  </div>
  <div class="m3e-sheet__content">...</div>
  <div class="m3e-sheet__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-sheet-close>Cancel</button>
    <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-sheet-close="confirm">Share</button>
  </div>
</dialog>`,
  },

  'side-sheets': {
    lead:
      '侧边面板从屏幕末端滑出，用于在不离开当前页面的情况下查看或编辑补充信息。Compose material3 1.5.0 未提供 SideSheet API，本实现依据 m3.material.io side sheets 设计规范：Standard（停靠内嵌）与 Modal（遮罩 + 16px 起点圆角 + Level2）。',
    usage: [
      'Standard（.m3e-side-sheet）：嵌入在页面右侧的常驻面板（例如详情预览、筛选器、辅助导航）。',
      'Modal（<dialog class="m3e-sheet m3e-sheet--side">）：临时覆盖内容，带 32% 遮罩，适合中等宽度屏幕或复杂的补充任务。',
      '宽度建议 360–400px；内容较多时面板内部独立滚动。',
      '不要在同一页面同时打开多个模态侧边面板。',
    ],
    examples: [
      {
        title: 'Standard 侧边面板（内嵌）',
        html: `<div class="m3e-side-sheet" style="max-width: 360px">
  <div class="m3e-side-sheet__header">
    <h3 class="m3e-side-sheet__title">筛选条件</h3>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" aria-label="关闭">${ic('close')}</button>
  </div>
  <div class="m3e-side-sheet__content" style="display:flex; flex-direction:column; gap:12px">
    <label class="m3e-checkbox">
      <input class="m3e-checkbox__input" type="checkbox" checked />
      <span class="m3e-checkbox__box"><span class="m3e-icon m3e-checkbox__icon" aria-hidden="true">check</span></span>
      <span class="m3e-checkbox__label">仅显示核心组件</span>
    </label>
    <label class="m3e-checkbox">
      <input class="m3e-checkbox__input" type="checkbox" />
      <span class="m3e-checkbox__box"><span class="m3e-icon m3e-checkbox__icon" aria-hidden="true">check</span></span>
      <span class="m3e-checkbox__label">包含 Legacy</span>
    </label>
  </div>
  <div class="m3e-side-sheet__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm">重置</button>
    <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm">应用</button>
  </div>
</div>`,
      },
      {
        title: 'Modal 侧边面板',
        note: '从末端滑入（RTL 自动镜像为左侧），点击遮罩、按 Esc 或关闭按钮关闭。',
        html: `<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-open-sheet="#demo-side-sheet">${ic('view_sidebar')}打开侧边面板</button>
<dialog class="m3e-sheet m3e-sheet--side" id="demo-side-sheet" data-m3e="sheet" aria-labelledby="demo-side-title">
  <div class="m3e-side-sheet__header">
    <h2 class="m3e-side-sheet__title" id="demo-side-title">任务详情</h2>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm" data-m3e-sheet-close aria-label="关闭">${ic('close')}</button>
  </div>
  <div class="m3e-side-sheet__content" style="display:flex; flex-direction:column; gap:12px">
    <p style="margin:0; color: var(--m3e-color-on-surface-variant); font-size: 0.9rem; line-height: 1.6">
      模态侧边面板承载补充信息与编辑操作。内容区可独立滚动，遮罩隔离背景交互。
    </p>
    <div class="m3e-divider"></div>
    <div class="m3e-chip m3e-chip--filter" data-m3e="toggle" aria-pressed="true">${ic('check')}高优先级</div>
    <div class="m3e-chip m3e-chip--assist">${ic('schedule')}今天 18:00</div>
  </div>
  <div class="m3e-side-sheet__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-sheet-close>关闭</button>
    <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-sheet-close="save">保存</button>
  </div>
</dialog>`,
      },
    ],
    anatomy: [
      'Standard：.m3e-side-sheet > __header（__title + 图标按钮）→ __content → __actions。',
      'Modal：<dialog class="m3e-sheet m3e-sheet--side" id="..." data-m3e="sheet">，内部复用 .m3e-side-sheet__* 结构。',
      '打开触发器写 data-m3e-open-sheet="#id"；关闭按钮写 data-m3e-sheet-close（可带值）。',
      '行为派发 m3e:sheet-open 与 m3e:sheet-close（detail.reason）。',
    ],
    tokens: [
      { label: 'Standard 容器', token: '共享令牌（设计规范）', value: '宽 360px / SurfaceContainerLow / 圆角 16px / Level0' },
      { label: 'Modal 容器', token: '共享令牌（设计规范）', value: '宽 400px / SurfaceContainerLow / Level2 / 起点侧圆角 16px' },
      { label: '遮罩', token: 'ScrimTokens.ScrimColor', value: '32% 不透明度' },
      { label: '标题 / 正文', token: '共享令牌', value: 'titleMedium / bodyMedium；内边距 16px' },
    ],
    a11y: [
      'Modal 使用原生 <dialog>.showModal() 保证焦点约束、Esc 取消与焦点归还；aria-labelledby 指向标题。',
      'Standard 面板作为页面区域使用语义化标题与关闭/应用按钮，不使用 modal 语义。',
      '面板内容可滚动时保证键盘可滚动到全部内容（内容区聚焦或包含可聚焦元素）。',
      'RTL 下从左侧滑入且圆角镜像到起点侧。',
    ],
    dos: [
      '仅在需要并排参考上下文时使用 Standard；临时任务使用 Modal。',
      '把主要操作放在底部 actions，标题栏保留关闭按钮。',
      '控制面板宽度在 360–400px，避免挤压主内容。',
    ],
    donts: [
      '不要用侧边面板承载阻塞性的确认流程（改用对话框）。',
      '不要在 Modal 面板内部再嵌套遮罩层。',
      '不要让 Standard 面板在窄屏上压缩主内容到不可读宽度（窄屏改用 Modal）。',
    ],
    code: `<button type="button" class="m3e-btn m3e-btn--tonal m3e-btn--sm" data-m3e-open-sheet="#task-sheet">
  Open details
</button>

<dialog class="m3e-sheet m3e-sheet--side" id="task-sheet" data-m3e="sheet" aria-labelledby="task-title">
  <div class="m3e-side-sheet__header">
    <h2 class="m3e-side-sheet__title" id="task-title">Task details</h2>
    <button type="button" class="m3e-icon-btn m3e-icon-btn--standard m3e-icon-btn--sm"
            data-m3e-sheet-close aria-label="Close">
      <span class="m3e-icon">close</span>
    </button>
  </div>
  <div class="m3e-side-sheet__content">...</div>
  <div class="m3e-side-sheet__actions">
    <button type="button" class="m3e-btn m3e-btn--text m3e-btn--sm" data-m3e-sheet-close>Close</button>
    <button type="button" class="m3e-btn m3e-btn--filled m3e-btn--sm" data-m3e-sheet-close="save">Save</button>
  </div>
</dialog>`,
  },
};
