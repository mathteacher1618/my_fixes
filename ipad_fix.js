/**
 * iPad (10th Gen Portrait & Landscape) Custom Virtual Numpad & Physical Keyboard Fix (v4)
 * 1. 橫向模式：鍵盤固定停靠右側空白處，答題與顯示解答期間保持不跳動；手動收起後保持收起並置中題目。
 * 2. 豎向模式：鍵盤停靠底部並自動推高留白，顯示解答時自動收起避免遮擋。
 * 3. 完整保留實體鍵盤輸入功能。
 */
(function () {
  // 1. 確保 viewport 設定正確
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  if (!meta.content.includes('viewport-fit=cover')) {
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  }

  // 標記頁面是否有 <main>，讓橫向留白優先套用在 <main> 上以保持頂部導覽列全寬
  if (document.querySelector('main')) {
    document.body.classList.add('vnumpad-has-main');
  }

  // 2. 注入純 CSS 響應式樣式（豎向底部 / 橫向右側）
  const style = document.createElement('style');
  style.textContent = `
    html, body, main {
      transition: padding-bottom 0.2s ease, padding-right 0.2s ease;
    }

    html, body {
      min-height: 100dvh;
    }

    /* 豎向模式開啟鍵盤時：底部留白 */
    body.vnumpad-open {
      padding-bottom: 300px !important;
    }

    /* 橫向模式（iPad 橫置）開啟鍵盤時：右側留白，未開啟或收起時自動置中 */
    @media (orientation: landscape) and (min-width: 768px) {
      body.vnumpad-open {
        padding-bottom: 0 !important;
      }
      body.vnumpad-open.vnumpad-has-main main {
        padding-right: 316px !important;
      }
      body.vnumpad-open:not(.vnumpad-has-main) {
        padding-right: 316px !important;
      }
    }

    /* 虛擬數字鍵盤本體（預設為豎向底部） */
    #ipad-vnumpad {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      top: auto;
      z-index: 9999;
      background: #e2e8f0;
      border-top: 1px solid #cbd5e1;
      box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.14);
      padding: 8px 12px calc(10px + env(safe-area-inset-bottom));
      transform: translateY(110%);
      visibility: hidden;
      pointer-events: none;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.22s;
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
    }

    #ipad-vnumpad.visible {
      transform: translateY(0);
      visibility: visible;
      pointer-events: auto;
    }

    /* 橫向模式（iPad 橫置）：固定於右側空白畫面 */
    @media (orientation: landscape) and (min-width: 768px) {
      #ipad-vnumpad {
        top: 50%;
        right: calc(16px + env(safe-area-inset-right));
        bottom: auto;
        left: auto;
        width: 284px;
        border: 1px solid #cbd5e1;
        border-radius: 16px;
        padding: 12px;
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16);
        transform: translate(120%, -50%);
      }

      #ipad-vnumpad.visible {
        transform: translate(0, -50%);
      }
    }

    .vnumpad-inner {
      max-width: 560px;
      margin: 0 auto;
    }

    .vnumpad-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
      padding: 0 2px;
    }

    .vnumpad-hint {
      font-size: 0.85rem;
      color: #475569;
      font-weight: 600;
    }

    .vnumpad-hide-btn {
      background: #cbd5e1;
      color: #1e293b;
      border: none;
      border-radius: 8px;
      padding: 4px 12px;
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      min-height: 32px;
    }

    .vnumpad-hide-btn:active {
      background: #94a3b8;
    }

    .vnumpad-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
    }

    .vnumpad-key {
      height: 54px;
      border: none;
      border-radius: 10px;
      background: #ffffff;
      color: #1e293b;
      font-size: 1.4rem;
      font-weight: 600;
      box-shadow: 0 2px 0 #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.1s, transform 0.08s;
      -webkit-tap-highlight-color: transparent;
    }

    @media (orientation: landscape) and (min-width: 768px) {
      .vnumpad-key {
        height: 50px;
        font-size: 1.3rem;
      }
    }

    .vnumpad-key:active {
      background: #f1f5f9;
      transform: translateY(1px);
      box-shadow: 0 1px 0 #cbd5e1;
    }

    .vnumpad-key.key-fn {
      background: #f1f5f9;
      color: #334155;
      font-size: 1.2rem;
    }

    .vnumpad-key.key-fn:active {
      background: #e2e8f0;
    }

    .vnumpad-key.key-danger {
      background: #fee2e2;
      color: #b91c1c;
      font-size: 1.2rem;
    }

    .vnumpad-key.key-danger:active {
      background: #fecaca;
    }

    .vnumpad-key.key-enter {
      background: #3182ce;
      color: #ffffff;
      font-size: 1.1rem;
      box-shadow: 0 2px 0 #2b6cb0;
    }

    .vnumpad-key.key-enter:active {
      background: #2b6cb0;
      box-shadow: 0 1px 0 #1e4e8c;
    }

    /* 懸浮喚出按鈕（收起鍵盤時顯示於右下角） */
    #ipad-vnumpad-fab {
      position: fixed;
      right: calc(18px + env(safe-area-inset-right));
      bottom: calc(18px + env(safe-area-inset-bottom));
      z-index: 9998;
      background: #2b5278;
      color: #ffffff;
      border: none;
      border-radius: 999px;
      padding: 10px 16px;
      font-size: 0.95rem;
      font-weight: 600;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
      cursor: pointer;
      display: none;
    }

    #ipad-vnumpad-fab.visible {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
  `;
  document.head.appendChild(style);

  // 3. 工具函式
  const landscapeMQ = window.matchMedia('(orientation: landscape) and (min-width: 768px)');

  function isLandscapeMode() {
    return landscapeMQ.matches;
  }

  function isElementVisible(el) {
    if (!el) return false;
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  function isNumericMathInput(el) {
    if (!el || el.tagName !== 'INPUT') return false;
    if (el.dataset.vnumpad === 'true') return true;
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    const inputmode = (el.getAttribute('inputmode') || '').toLowerCase();
    const id = (el.id || '').toLowerCase();
    const cls = (el.className || '').toLowerCase();

    return (
      type === 'number' ||
      inputmode === 'decimal' ||
      inputmode === 'numeric' ||
      id.includes('answer') ||
      id.startsWith('ans-') ||
      cls.includes('answer-input') ||
      cls.includes('frac-part-input') ||
      cls.includes('whole-input-box')
    );
  }

  function patchInputElement(el) {
    if (!isNumericMathInput(el)) return;
    el.dataset.vnumpad = 'true';
    if (el.getAttribute('inputmode') !== 'none') {
      el.setAttribute('inputmode', 'none');
    }
  }

  function scanAndPatchInputs() {
    document.querySelectorAll('input').forEach(patchInputElement);
  }

  // includeDisabled = true 時，可偵測「仍在答題畫面但剛提交完（input 暫時 disabled）」的狀態
  function getVisibleMathInputs(includeDisabled = false) {
    return Array.from(document.querySelectorAll('input')).filter(
      (el) => isNumericMathInput(el) && isElementVisible(el) && (includeDisabled || !el.disabled)
    );
  }

  let activeInput = null;
  let manuallyHidden = false;

  function ensureValidActiveInput() {
    if (activeInput && !activeInput.disabled && isElementVisible(activeInput)) {
      return activeInput;
    }
    const enabledInputs = getVisibleMathInputs(false);
    if (enabledInputs.length > 0) {
      activeInput = enabledInputs.includes(document.activeElement)
        ? document.activeElement
        : enabledInputs[0];
      return activeInput;
    }
    activeInput = null;
    return null;
  }

  // 4. 建立虛擬數字鍵盤 DOM
  const pad = document.createElement('div');
  pad.id = 'ipad-vnumpad';
  pad.setAttribute('data-html2canvas-ignore', 'true');
  pad.innerHTML = `
    <div class="vnumpad-inner">
      <div class="vnumpad-topbar">
        <span class="vnumpad-hint">數字鍵盤</span>
        <button type="button" class="vnumpad-hide-btn" data-action="hide">收起 ⌄</button>
      </div>
      <div class="vnumpad-grid">
        <button type="button" class="vnumpad-key" data-val="7">7</button>
        <button type="button" class="vnumpad-key" data-val="8">8</button>
        <button type="button" class="vnumpad-key" data-val="9">9</button>
        <button type="button" class="vnumpad-key key-fn" data-action="backspace" aria-label="退格">⌫</button>

        <button type="button" class="vnumpad-key" data-val="4">4</button>
        <button type="button" class="vnumpad-key" data-val="5">5</button>
        <button type="button" class="vnumpad-key" data-val="6">6</button>
        <button type="button" class="vnumpad-key key-danger" data-action="clear" aria-label="清空">C</button>

        <button type="button" class="vnumpad-key" data-val="1">1</button>
        <button type="button" class="vnumpad-key" data-val="2">2</button>
        <button type="button" class="vnumpad-key" data-val="3">3</button>
        <button type="button" class="vnumpad-key key-fn" data-val="-">-</button>

        <button type="button" class="vnumpad-key" data-val="0">0</button>
        <button type="button" class="vnumpad-key" data-val=".">.</button>
        <button type="button" class="vnumpad-key key-fn" data-val="/">/</button>
        <button type="button" class="vnumpad-key key-enter" data-action="enter">確定 ↵</button>
      </div>
    </div>
  `;
  document.body.appendChild(pad);

  const fab = document.createElement('button');
  fab.id = 'ipad-vnumpad-fab';
  fab.type = 'button';
  fab.setAttribute('data-html2canvas-ignore', 'true');
  fab.innerText = '⌨ 數字鍵盤';
  document.body.appendChild(fab);

  // 5. 統一狀態同步：決定鍵盤顯示、收起與畫面置中
  function openPadVisual(scrollIntoViewInPortrait = false) {
    pad.classList.add('visible');
    document.body.classList.add('vnumpad-open');
    fab.classList.remove('visible');

    if (scrollIntoViewInPortrait && !isLandscapeMode() && activeInput && isElementVisible(activeInput)) {
      setTimeout(() => {
        if (activeInput && isElementVisible(activeInput)) {
          activeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 120);
    }
  }

  function closePadVisual(showFabButton = false) {
    pad.classList.remove('visible');
    document.body.classList.remove('vnumpad-open');
    if (showFabButton) {
      fab.classList.add('visible');
    } else {
      fab.classList.remove('visible');
    }
  }

  function syncPadState(scrollIntoViewInPortrait = false) {
    const allQuizInputs = getVisibleMathInputs(true);

    // 1. 已離開答題頁面（如回到首頁或進入成績報告）：完全隱藏並重設手動收起狀態
    if (allQuizInputs.length === 0) {
      activeInput = null;
      manuallyHidden = false;
      closePadVisual(false);
      return;
    }

    ensureValidActiveInput();

    // 2. 若學生按了「收起」，保持收起並讓題目重新置中，僅顯示右下角喚出鈕
    if (manuallyHidden) {
      closePadVisual(true);
      return;
    }

    // 3. 橫向模式：只要在答題頁面（包含顯示正確答案時），一律保持鍵盤顯示，避免畫面跳動
    if (isLandscapeMode()) {
      openPadVisual(false);
      return;
    }

    // 4. 豎向模式：有可輸入的欄位時顯示鍵盤，顯示解答（disabled）時自動收起以免遮擋
    const enabledInputs = getVisibleMathInputs(false);
    if (enabledInputs.length > 0) {
      openPadVisual(scrollIntoViewInPortrait);
    } else {
      closePadVisual(false);
    }
  }

  // 6. 虛擬按鍵處理
  function insertText(input, text) {
    if (!input || input.disabled) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const val = input.value;

    if (text === '.' && val.includes('.')) return;

    input.value = val.slice(0, start) + text + val.slice(end);
    const newPos = start + text.length;
    try { input.setSelectionRange(newPos, newPos); } catch (_) {}
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function backspaceText(input) {
    if (!input || input.disabled) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const val = input.value;

    if (start !== end) {
      input.value = val.slice(0, start) + val.slice(end);
      try { input.setSelectionRange(start, start); } catch (_) {}
    } else if (start > 0) {
      input.value = val.slice(0, start - 1) + val.slice(end);
      try { input.setSelectionRange(start - 1, start - 1); } catch (_) {}
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function clearText(input) {
    if (!input || input.disabled) return;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function triggerEnter() {
    setTimeout(() => {
      const btnNext = document.getElementById('btn-next');
      const btnSubmit = document.getElementById('btn-submit');

      // 1. 若「下一題」按鈕顯示中（例如剛顯示完正確答案），直接進入下一題
      if (btnNext && !btnNext.classList.contains('hidden') && isElementVisible(btnNext)) {
        btnNext.click();
        return;
      }

      const input = ensureValidActiveInput();

      // 2. 多欄位分數輸入：若下一個欄位為空，自動跳至下一個欄位
      if (input) {
        const enabledInputs = getVisibleMathInputs(false);
        const idx = enabledInputs.indexOf(input);
        if (enabledInputs.length > 1 && idx >= 0 && idx < enabledInputs.length - 1) {
          const nextInput = enabledInputs[idx + 1];
          if (nextInput.value.trim() === '') {
            activeInput = nextInput;
            nextInput.focus();
            return;
          }
        }
      }

      // 3. 點擊「提交答案」按鈕
      if (btnSubmit && !btnSubmit.classList.contains('hidden') && isElementVisible(btnSubmit)) {
        btnSubmit.click();
        return;
      }

      // 4. 備援：派發標準 Enter 鍵盤事件
      if (input) {
        const evt = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };
        input.dispatchEvent(new KeyboardEvent('keydown', evt));
        input.dispatchEvent(new KeyboardEvent('keypress', evt));
        input.dispatchEvent(new KeyboardEvent('keyup', evt));
      }
    }, 10);
  }

  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const btn = e.target.closest('button');
    if (!btn) return;

    const action = btn.dataset.action;
    const val = btn.dataset.val;

    if (action === 'hide') {
      manuallyHidden = true;
      syncPadState(false);
      return;
    }

    if (action === 'enter') {
      triggerEnter();
      return;
    }

    const input = ensureValidActiveInput();
    if (!input) return;

    if (val !== undefined) {
      insertText(input, val);
    } else if (action === 'backspace') {
      backspaceText(input);
    } else if (action === 'clear') {
      clearText(input);
    }
  });

  // 只有主動點擊右下角懸浮按鈕時，才解除「手動收起」狀態
  fab.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    manuallyHidden = false;
    const input = ensureValidActiveInput();
    if (input) {
      input.focus();
    }
    syncPadState(true);
  });

  // 7. 監聽焦點、點擊、方向旋轉與 DOM 變化
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (isNumericMathInput(target) && isElementVisible(target)) {
      patchInputElement(target);
      if (!target.disabled) {
        activeInput = target;
      }
      syncPadState(true);
    } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      activeInput = null;
      closePadVisual(false);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (isNumericMathInput(target) && isElementVisible(target)) {
      patchInputElement(target);
      if (!target.disabled) {
        activeInput = target;
      }
      syncPadState(true);
    }
  });

  if (landscapeMQ.addEventListener) {
    landscapeMQ.addEventListener('change', () => syncPadState(false));
  }
  window.addEventListener('orientationchange', () => setTimeout(() => syncPadState(false), 150));

  const observer = new MutationObserver((mutations) => {
    const hasRelevantChange = mutations.some((m) => {
      if (m.target === document.body || m.target === pad || m.target === fab || pad.contains(m.target)) {
        return false;
      }
      return true;
    });
    if (!hasRelevantChange) return;

    scanAndPatchInputs();
    syncPadState(false);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'class']
  });

  // 初始化
  scanAndPatchInputs();
  syncPadState(false);
})();