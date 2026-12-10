/**
 * iPad (10th Gen Portrait) Custom Virtual Numpad & Physical Keyboard Fix
 * 1. 提供底部內嵌式虛擬數字鍵盤，動態推高頁面底部留白，完全避免遮擋內容。
 * 2. 使用 inputmode="none" 停用系統原生鍵盤，同時完整保留實體鍵盤輸入功能。
 */
(function () {
  // 1. 確保 viewport 設定正確（支援 safe-area 並禁止雙擊縮放）
  let meta = document.querySelector('meta[name="viewport"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'viewport';
    document.head.appendChild(meta);
  }
  if (!meta.content.includes('viewport-fit=cover')) {
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover';
  }

  // 2. 注入虛擬數字鍵盤與防遮擋樣式（針對 iPad 第10代豎向 820x1180 優化）
  const style = document.createElement('style');
  style.textContent = `
    html, body {
      min-height: 100dvh;
      transition: padding-bottom 0.22s ease;
    }

    #ipad-vnumpad {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 9999;
      background: #e2e8f0;
      border-top: 1px solid #cbd5e1;
      box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.12);
      padding: 8px 12px calc(10px + env(safe-area-inset-bottom));
      transform: translateY(105%);
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
    }

    #ipad-vnumpad.visible {
      transform: translateY(0);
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
      padding: 0 4px;
    }

    .vnumpad-hint {
      font-size: 0.85rem;
      color: #475569;
      font-weight: 500;
    }

    .vnumpad-hide-btn {
      background: #cbd5e1;
      color: #1e293b;
      border: none;
      border-radius: 8px;
      padding: 4px 12px;
      font-size: 0.9rem;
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
      font-size: 1.45rem;
      font-weight: 600;
      box-shadow: 0 2px 0 #cbd5e1;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.1s, transform 0.08s;
      -webkit-tap-highlight-color: transparent;
    }

    .vnumpad-key:active {
      background: #f1f5f9;
      transform: translateY(1px);
      box-shadow: 0 1px 0 #cbd5e1;
    }

    .vnumpad-key.key-fn {
      background: #f1f5f9;
      color: #334155;
      font-size: 1.25rem;
    }

    .vnumpad-key.key-fn:active {
      background: #e2e8f0;
    }

    .vnumpad-key.key-danger {
      background: #fee2e2;
      color: #b91c1c;
      font-size: 1.25rem;
    }

    .vnumpad-key.key-danger:active {
      background: #fecaca;
    }

    .vnumpad-key.key-enter {
      background: #3182ce;
      color: #ffffff;
      font-size: 1.2rem;
      box-shadow: 0 2px 0 #2b6cb0;
    }

    .vnumpad-key.key-enter:active {
      background: #2b6cb0;
      box-shadow: 0 1px 0 #1e4e8c;
    }

    /* 懸浮喚出按鈕（當鍵盤被手動收起但輸入框仍在焦點時） */
    #ipad-vnumpad-fab {
      position: fixed;
      right: 18px;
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

  // 3. 判斷是否為需要數字鍵盤的數學輸入框（避免影響姓名等一般文字輸入框）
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
      cls.includes('answer-input')
    );
  }

  // 將目標輸入框的 inputmode 改為 none，防止 iPadOS 彈出系統鍵盤，同時保留實體鍵盤輸入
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

  // 4. 建立虛擬數字鍵盤 DOM
  const pad = document.createElement('div');
  pad.id = 'ipad-vnumpad';
  pad.setAttribute('data-html2canvas-ignore', 'true');
  pad.innerHTML = `
    <div class="vnumpad-inner">
      <div class="vnumpad-topbar">
        <span class="vnumpad-hint">數字鍵盤（亦支援實體鍵盤）</span>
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

  // 5. 顯示 / 隱藏鍵盤並動態調整頁面底部留白，確保零遮擋
  function showPad(inputEl) {
    if (!inputEl || inputEl.disabled) return;
    activeInput = inputEl;
    pad.classList.add('visible');
    fab.classList.remove('visible');

    requestAnimationFrame(() => {
      const padHeight = pad.offsetHeight || 290;
      document.body.style.paddingBottom = `${padHeight + 16}px`;
      // 確保輸入框與提交按鈕都在可視範圍內
      setTimeout(() => {
        if (activeInput) {
          activeInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    });
  }

  function hidePad(showFabButton = false) {
    pad.classList.remove('visible');
    document.body.style.paddingBottom = '';
    if (showFabButton && activeInput && !activeInput.disabled) {
      fab.classList.add('visible');
    } else {
      fab.classList.remove('visible');
    }
  }

  // 6. 處理虛擬按鍵輸入（支援游標位置插入/刪除並觸發標準事件）
  function insertText(input, text) {
    if (!input || input.disabled) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const val = input.value;

    // 防止重複輸入多個小數點
    if (text === '.' && val.includes('.')) return;

    input.value = val.slice(0, start) + text + val.slice(end);
    const newPos = start + text.length;
    if (input.setSelectionRange) {
      input.setSelectionRange(newPos, newPos);
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function backspaceText(input) {
    if (!input || input.disabled) return;
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? input.value.length;
    const val = input.value;

    if (start !== end) {
      input.value = val.slice(0, start) + val.slice(end);
      if (input.setSelectionRange) input.setSelectionRange(start, start);
    } else if (start > 0) {
      input.value = val.slice(0, start - 1) + val.slice(end);
      if (input.setSelectionRange) input.setSelectionRange(start - 1, start - 1);
    }
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function clearText(input) {
    if (!input || input.disabled) return;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function triggerEnter(input) {
    if (!input) return;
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

  // 防止點擊虛擬鍵盤時讓 input 失去焦點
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

    if (!activeInput || activeInput.disabled) return;

    if (val !== undefined) {
      insertText(activeInput, val);
    } else if (action === 'backspace') {
      backspaceText(activeInput);
    } else if (action === 'clear') {
      clearText(activeInput);
    } else if (action === 'enter') {
      triggerEnter(activeInput);
    }
  });

  fab.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    manuallyHidden = false;
    if (activeInput && !activeInput.disabled) {
      activeInput.focus();
      showPad(activeInput);
    }
  });

  // 7. 監聽焦點變化與 DOM 狀態（答題後 input 被 disabled 時自動收起鍵盤）
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (isNumericMathInput(target)) {
      patchInputElement(target);
      activeInput = target;
      if (!manuallyHidden) {
        showPad(target);
      } else {
        fab.classList.add('visible');
      }
    } else if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      // 若焦點移至一般文字輸入框（如姓名欄），自動隱藏數字鍵盤
      activeInput = null;
      hidePad(false);
    }
  });

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (isNumericMathInput(target) && !target.disabled) {
      patchInputElement(target);
      if (manuallyHidden) {
        // 點擊輸入框時保持顯示喚出鈕，或可直接喚出鍵盤
        manuallyHidden = false;
      }
      showPad(target);
    }
  });

  // 監聽輸入框 disabled 屬性變化或頁面切換
  const observer = new MutationObserver(() => {
    scanAndPatchInputs();
    if (activeInput && (activeInput.disabled || !activeInput.offsetParent)) {
      hidePad(false);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['disabled', 'class', 'style']
  });

  // 初始化掃描現有輸入框
  scanAndPatchInputs();
})();