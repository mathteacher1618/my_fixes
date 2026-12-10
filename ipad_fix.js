/**
 * iPad (10th Gen Portrait & Landscape) Custom Virtual Numpad & Physical Keyboard Fix (v3)
 * 1. 豎向模式：鍵盤停靠底部，頁面自動增加 padding-bottom，零遮擋。
 * 2. 橫向模式：透過純 CSS Media Query 自動停靠右側空白區域，頁面增加 padding-right。
 * 3. 修正 iPadOS Safari 連續作答後無法提交的問題，並完整保留實體鍵盤輸入功能。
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

  // 2. 注入純 CSS 響應式樣式（豎向底部 / 橫向右側）
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      min-height: 100dvh;
      transition: padding-bottom 0.2s ease, padding-right 0.2s ease;
    }

    /* 豎向模式開啟鍵盤時：底部留白 */
    body.vnumpad-open {
      padding-bottom: 300px !important;
      padding-right: 0 !important;
    }

    /* 橫向模式（iPad 橫置）開啟鍵盤時：右側留白 */
    @media (orientation: landscape) and (min-width: 768px) {
      body.vnumpad-open {
        padding-bottom: 0 !important;
        padding-right: 312px !important;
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

  // 3. 工具函式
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

  let activeInput = null;
  let manuallyHidden = false;

  function ensureValidActiveInput() {
    if (activeInput && !activeInput.disabled && isElementVisible(activeInput)) {
      return activeInput;
    }
    const visibleInputs = getVisibleMathInputs();
    if (visibleInputs.length > 0) {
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

  // 5. 顯示 / 隱藏鍵盤
  function showPad(inputEl) {
    if (!inputEl || inputEl.disabled || !isElementVisible(inputEl)) return;
    activeInput = inputEl;
    pad.classList.add('visible');
    document.body.classList.add('vnumpad-open');
    fab.classList.remove('visible');

    // 僅在豎向模式自動捲動至可視範圍中央
    if (!window.matchMedia('(orientation: landscape) and (min-width: 768px)').matches) {
      setTimeout(() => {
        if (activeInput && isElementVisible(activeInput)) {
          activeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 120);
    }
  }

  function hidePad(showFabButton = false) {
    pad.classList.remove('visible');
    document.body.classList.remove('vnumpad-open');
    if (showFabButton && ensureValidActiveInput()) {
      fab.classList.add('visible');
    } else {
      fab.classList.remove('visible');
    }
  }

  // 6. 虛擬按鍵處理（將提交動作與 pointerdown 解耦，避免 iPadOS Safari 攔截）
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

      // 1. 若「下一題」按鈕顯示中，直接進入下一題
      if (btnNext && !btnNext.classList.contains('hidden') && isElementVisible(btnNext)) {
        btnNext.click();
        return;
      }

      const input = ensureValidActiveInput();

      // 2. 若為多欄位分數輸入，且下一個欄位為空，自動跳至下一個欄位
      if (input) {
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
      }

      // 3. 觸發「提交答案」按鈕
      if (btnSubmit && !btnSubmit.classList.contains('hidden') && isElementVisible(btnSubmit)) {
        btnSubmit.click();
        return;
      }

      // 4. 備援：對沒有 #btn-submit 的頁面派發 Enter 鍵盤事件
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

  // 7. 監聽焦點與點擊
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

  // 監聽輸入框停用或題目切換（僅監聽 disabled 與 class，避免與 body 樣式衝突）
  const observer = new MutationObserver((mutations) => {
    const hasRelevantChange = mutations.some((m) => {
      if (m.target === document.body || m.target === pad || m.target === fab || pad.contains(m.target)) {
        return false;
      }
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
})();