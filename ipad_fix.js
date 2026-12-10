/**
 * iPad (10th Gen Portrait & Landscape) Custom Virtual Numpad & Physical Keyboard Fix
 * 1. 豎向模式：鍵盤停靠底部並動態增加 padding-bottom，避免遮擋。
 * 2. 橫向模式：鍵盤停靠右側空白區域並動態增加 padding-right，方便右手操作且不遮擋題目。
 * 3. 支援多欄位分數輸入與可靠提交，並完整保留實體鍵盤輸入功能。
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

  // 2. 注入虛擬數字鍵盤樣式（支援豎向底部 + 橫向右側）
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      min-height: 100dvh;
      transition: padding-bottom 0.22s ease, padding-right 0.22s ease;
    }

    #ipad-vnumpad {
      position: fixed;
      z-index: 9999;
      background: #e2e8f0;
      box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.14);
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
    }

    /* 豎向模式：停靠底部 */
    #ipad-vnumpad.portrait-mode {
      left: 0;
      right: 0;
      bottom: 0;
      border-top: 1px solid #cbd5e1;
      border-radius: 0;
      padding: 8px 12px calc(10px + env(safe-area-inset-bottom));
      transform: translateY(110%);
    }

    #ipad-vnumpad.portrait-mode.visible {
      transform: translateY(0);
    }

    /* 橫向模式：停靠右側空白處 */
    #ipad-vnumpad.landscape-mode {
      top: 50%;
      right: calc(16px + env(safe-area-inset-right));
      bottom: auto;
      left: auto;
      width: 286px;
      border: 1px solid #cbd5e1;
      border-radius: 16px;
      padding: 12px;
      box-shadow: 0 8px 28px rgba(0, 0, 0, 0.16);
      transform: translate(120%, -50%);
    }

    #ipad-vnumpad.landscape-mode.visible {
      transform: translate(0, -50%);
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
      font-size: 0.82rem;
      color: #475569;
      font-weight: 600;
    }

    .vnumpad-hide-btn {
      background: #cbd5e1;
      color: #1e293b;
      border: none;
      border-radius: 8px;
      padding: 4px 10px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      min-height: 30px;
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

    #ipad-vnumpad.landscape-mode .vnumpad-key {
      height: 50px;
      font-size: 1.3rem;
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

    /* 懸浮喚出按鈕 */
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

  // 3. 工具函式：判斷方向、可見性與數學輸入框
  function isLandscape() {
    return window.innerWidth > window.innerHeight && window.innerWidth >= 768;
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

  function getVisibleMathInputs() {
    return Array.from(document.querySelectorAll('input')).filter(
      (el) => isNumericMathInput(el) && !el.disabled && isElementVisible(el)
    );
  }

  function ensureValidActiveInput() {
    if (activeInput && !activeInput.disabled && isElementVisible(activeInput)) {
      return activeInput;
    }
    const visibleInputs = getVisibleMathInputs();
    if (visibleInputs.length > 0) {
      // 優先選擇已聚焦的，否則選第一個可見的輸入框
      activeInput = visibleInputs.includes(document.activeElement)
        ? document.activeElement
        : visibleInputs[0];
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

  let activeInput = null;
  let manuallyHidden = false;

  // 5. 同步橫/豎向排版與留白
  function applyLayoutMode() {
    const landscape = isLandscape();
    pad.classList.toggle('landscape-mode', landscape);
    pad.classList.toggle('portrait-mode', !landscape);

    if (pad.classList.contains('visible')) {
      if (landscape) {
        const padWidth = pad.offsetWidth || 286;
        document.body.style.paddingBottom = '';
        document.body.style.paddingRight = `${padWidth + 24}px`;
      } else {
        const padHeight = pad.offsetHeight || 280;
        document.body.style.paddingRight = '';
        document.body.style.paddingBottom = `${padHeight + 16}px`;
      }
    } else {
      document.body.style.paddingBottom = '';
      document.body.style.paddingRight = '';
    }
  }

  function showPad(inputEl) {
    if (!inputEl || inputEl.disabled || !isElementVisible(inputEl)) return;
    activeInput = inputEl;
    pad.classList.add('visible');
    fab.classList.remove('visible');

    requestAnimationFrame(() => {
      applyLayoutMode();
      if (!isLandscape()) {
        setTimeout(() => {
          if (activeInput && isElementVisible(activeInput)) {
            activeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 120);
      }
    });
  }

  function hidePad(showFabButton = false) {
    pad.classList.remove('visible');
    document.body.style.paddingBottom = '';
    document.body.style.paddingRight = '';
    if (showFabButton && ensureValidActiveInput()) {
      fab.classList.add('visible');
    } else {
      fab.classList.remove('visible');
    }
  }

  // 6. 虛擬按鍵輸入與可靠提交邏輯
  function insertText(input, text) {
    if (!input || input.disabled) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const val = input.value;

    if (text === '.' && val.includes('.')) return;

    input.value = val.slice(0, start) + text + val.slice(end);
    const newPos = start + text.length;
    try {
      input.setSelectionRange(newPos, newPos);
    } catch (_) {}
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
    const btnNext = document.getElementById('btn-next');
    const btnSubmit = document.getElementById('btn-submit');

    // 若「下一題」按鈕已顯示，直接點擊下一題
    if (btnNext && !btnNext.classList.contains('hidden') && isElementVisible(btnNext)) {
      btnNext.click();
      return;
    }

    const input = ensureValidActiveInput();
    if (!input) {
      if (btnSubmit && !btnSubmit.classList.contains('hidden') && isElementVisible(btnSubmit)) {
        btnSubmit.click();
      }
      return;
    }

    // 處理多欄位輸入（例如分數的 整數 -> 分子 -> 分母）：若下一個欄位是空的，自動跳過去
    const visibleInputs = getVisibleMathInputs();
    const idx = visibleInputs.indexOf(input);
    if (visibleInputs.length > 1 && idx >= 0 && idx < visibleInputs.length - 1) {
      const nextInput = visibleInputs[idx + 1];
      if (nextInput.value.trim() === '') {
        activeInput = nextInput;
        nextInput.focus();
        return;
      }
    }

    // 若有標準提交按鈕且可見，直接點擊以確保 100% 觸發提交（避免 iPadOS 攔截合成的 keypress 事件）
    if (btnSubmit && !btnSubmit.classList.contains('hidden') && isElementVisible(btnSubmit)) {
      btnSubmit.click();
      return;
    }

    // 備援：對其他沒有 #btn-submit 的頁面派發標準 Enter 鍵盤事件
    const enterEventInit = {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      which: 13,
      bubbles: true,
      cancelable: true
    };
    input.dispatchEvent(new KeyboardEvent('keydown', enterEventInit));
    input.dispatchEvent(new KeyboardEvent('keypress', enterEventInit));
    input.dispatchEvent(new KeyboardEvent('keyup', enterEventInit));
  }

  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const btn = e.target.closest('button');
    if (!btn) return;

    const action = btn.dataset.action;
    const val = btn.dataset.val;

    if (action === 'hide') {
      manuallyHidden = true;
      hidePad(true);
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

  fab.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    manuallyHidden = false;
    const input = ensureValidActiveInput();
    if (input) {
      input.focus();
      showPad(input);
    }
  });

  // 7. 監聽焦點、點擊與螢幕旋轉
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (isNumericMathInput(target) && !target.disabled && isElementVisible(target)) {
      patchInputElement(target);
      activeInput = target;
      if (!manuallyHidden) {
        showPad(target);
      } else {
        fab.classList.add('visible');
      }
    } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      activeInput = null;
      hidePad(false);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (isNumericMathInput(target) && !target.disabled && isElementVisible(target)) {
      patchInputElement(target);
      manuallyHidden = false;
      activeInput = target;
      showPad(target);
    }
  });

  window.addEventListener('resize', applyLayoutMode);
  window.addEventListener('orientationchange', () => setTimeout(applyLayoutMode, 150));

  // 監聽題目切換或輸入框被停用（忽略鍵盤自身與 body 的樣式變更，避免迴圈）
  const observer = new MutationObserver((mutations) => {
    const hasRelevantChange = mutations.some((m) => {
      if (m.target === document.body && m.attributeName === 'style') return false;
      if (pad.contains(m.target) || m.target === pad || m.target === fab) return false;
      return true;
    });
    if (!hasRelevantChange) return;

    scanAndPatchInputs();

    const visibleInputs = getVisibleMathInputs();
    if (visibleInputs.length === 0) {
      activeInput = null;
      hidePad(false);
    } else if (activeInput && (activeInput.disabled || !isElementVisible(activeInput))) {
      activeInput = visibleInputs[0];
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'class']
  });

  // 初始化
  scanAndPatchInputs();
  applyLayoutMode();
})();