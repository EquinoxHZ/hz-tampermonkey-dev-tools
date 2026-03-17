// ==UserScript==
// @name         HZ 开发工具集
// @namespace    http://hzyume.com/
// @version      0.2
// @description  一些开发用小工具
// @author       EquinoxHZ
// @include      *://*
// @icon         https://www.google.com/s2/favicons?domain=tampermonkey.net
// @require      https://cdn.bootcdn.net/ajax/libs/jquery/3.6.0/jquery.min.js
// @require      https://cdn.bootcdn.net/ajax/libs/vue/2.6.14/vue.min.js
// @grant        unsafeWindow
// @grant        GM_log
// ==/UserScript==

(function () {
  "use strict";

  const ITEM_HEIGHT = 40;
  const STYLE_ID = "hzapp-style-block";
  const TEXT_SELECT_STYLE_ID = "hzapp-text-select-style";
  const OVERLAY_CLOSE_EVENT = "hzapp:overlay-closed";

  const style = `
       <style id="${STYLE_ID}">
        #hzApp.hzapp{
          --item-height:${ITEM_HEIGHT}px;
          position:fixed;
          top:16px;
          right:16px;
          z-index:999999;
          cursor:default;
          text-align:left;
          font-size:14px;
          font-family:"Segoe UI","PingFang SC","Hiragino Sans",Arial,sans-serif;
        }

        .hz-toggle-btn{
          position:absolute;
          right:0;
          top:0;
          width:48px;
          height:48px;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          background:linear-gradient(135deg,#3b82f6,#6366f1);
          border-radius:50%;
          box-shadow:0 4px 16px rgba(59,130,246,0.5);
          transition:transform .2s ease,box-shadow .2s ease;
          z-index:2;
        }

        .hz-toggle-btn:hover{
          transform:scale(1.08);
          box-shadow:0 6px 20px rgba(59,130,246,0.6);
        }

        .hz-toggle-btn:active{
          transform:scale(0.95);
        }

        .hzapp--hidden .hz-toggle-btn{
          transform:translateX(68px);
          box-shadow:none;
        }

        .hzapp--hidden .hz-toggle-btn::before{
          content:'';
          position:absolute;
          left:-24px;
          top:50%;
          transform:translateY(-50%);
          width:24px;
          height:64px;
          background:linear-gradient(90deg, transparent, rgba(99,102,241,0.6));
          border-radius:100% 0 0 100%;
          filter:blur(8px);
          pointer-events:auto;
          opacity:0.3;
          transition:opacity .2s ease;
        }

        .hzapp--hidden .hz-toggle-btn:hover::before{
          opacity:1;
        }

        .hz-toggle-btn svg{
          width:22px;
          height:22px;
          color:#fff;
          transition:transform .3s ease;
        }

        .hzapp--open .hz-toggle-btn svg{
          transform:rotate(90deg);
        }

        .hzapp-panel{
          position:absolute;
          right:0;
          top:0;
          min-width:200px;
          padding-right:54px;
          opacity:0;
          transform:translateX(20px) scale(0.95);
          transform-origin:right top;
          pointer-events:none;
          transition:opacity .25s ease,transform .25s ease;
        }

        .hzapp--open .hzapp-panel{
          opacity:1;
          transform:translateX(0) scale(1);
          pointer-events:auto;
        }

        .hzapp--hidden .hzapp-panel{
          opacity:0;
          pointer-events:none;
        }

        .hzapp-panel__inner{
          background:rgba(255,255,255,0.98);
          border-radius:12px;
          border:1px solid rgba(0,0,0,0.08);
          box-shadow:0 8px 30px rgba(15,23,42,0.15),0 2px 8px rgba(15,23,42,0.08);
          backdrop-filter:blur(12px);
          overflow:hidden;
        }

        .hzapp-list{
          margin:0;
          padding:8px 0;
          list-style:none;
        }

        .hzapp li{
          width:100%;
          height:var(--item-height);
          box-sizing:border-box;
          user-select:none !important;
          margin:0;
          padding:0 16px;
          display:flex;
          align-items:center;
          justify-content:space-between;
          gap:12px;
          color:#374151;
          letter-spacing:0.2px;
          transition:background-color .15s ease,color .15s ease;
          cursor:pointer;
          white-space:nowrap;
        }

        .hzapp li:hover{
          background:rgba(59,130,246,0.08);
          color:#1e40af;
        }

        .hzapp li:active{
          background:rgba(59,130,246,0.15);
        }

        .hzapp__header{
          font-weight:600;
          font-size:11px;
          text-transform:uppercase;
          color:#6b7280;
          cursor:default !important;
          letter-spacing:1.2px;
          height:32px !important;
          padding-top:4px !important;
          border-bottom:1px solid rgba(0,0,0,0.06);
          margin-bottom:4px;
        }

        .hzapp__header:hover{
          background:transparent !important;
          color:#6b7280 !important;
        }

        .hzapp__item-icon{
          width:18px;
          height:18px;
          flex-shrink:0;
          opacity:0.7;
        }

        .hzapp__item-content{
          display:flex;
          align-items:center;
          gap:10px;
          flex:1;
          min-width:0;
        }

        .hzapp__badge{
          background:rgba(34,197,94,0.15);
          color:#16a34a;
          font-size:10px;
          font-weight:600;
          padding:3px 8px;
          border-radius:999px;
          text-transform:uppercase;
          letter-spacing:0.5px;
          flex-shrink:0;
        }

        .hzapp__badge--off{
          background:rgba(107,114,128,0.12);
          color:#6b7280;
        }

        .hz-highlight-tooltip{
          color:#0f172a;
        }

        .hz-highlight-tooltip strong{
          font-weight:600;
        }

        .hz-user-select--none{
          user-select:none !important;
        }

        .hz-copy-btn{
          position:fixed;
          z-index:999998;
          display:flex;
          align-items:center;
          gap:6px;
          padding:8px 14px;
          background:linear-gradient(135deg,#3b82f6,#6366f1);
          color:#fff;
          font-size:13px;
          font-weight:500;
          font-family:"Segoe UI","PingFang SC",sans-serif;
          border:none;
          border-radius:8px;
          cursor:pointer;
          box-shadow:0 4px 14px rgba(59,130,246,0.4);
          transition:transform .15s ease,box-shadow .15s ease,opacity .15s ease;
          opacity:0;
          transform:scale(0.9) translateY(4px);
          pointer-events:none;
        }

        .hz-copy-btn--visible{
          opacity:1;
          transform:scale(1) translateY(0);
          pointer-events:auto;
        }

        .hz-copy-btn:hover{
          transform:scale(1.05) translateY(0);
          box-shadow:0 6px 20px rgba(59,130,246,0.5);
        }

        .hz-copy-btn:active{
          transform:scale(0.98) translateY(0);
        }

        .hz-copy-btn--success{
          background:linear-gradient(135deg,#22c55e,#16a34a);
          box-shadow:0 4px 14px rgba(34,197,94,0.4);
        }

        .hz-copy-btn svg{
          width:14px;
          height:14px;
        }

        @media (max-width:640px){
          #hzApp.hzapp{
            top:auto;
            bottom:16px;
            right:12px;
            font-size:15px;
          }
          .hz-toggle-btn{
            width:52px;
            height:52px;
          }
          .hzapp-panel{
            padding-right:58px;
          }
        }
       </style>
    `;

  const textSelectStyle = `
    <style id="${TEXT_SELECT_STYLE_ID}">
      *{
        user-select:text !important;
        -webkit-user-select:text !important;
        -moz-user-select:text !important;
        -ms-user-select:text !important;
        pointer-events:auto !important;
      }
      *::before,*::after{
        pointer-events:none !important;
      }
    </style>
  `;

  const appBox = `
    <div id="hzApp" class="hzapp" :class="{'hzapp--open':isOpen,'hzapp--hidden':isHidden}" @mouseenter="handleMouseEnter" @mouseleave="handleMouseLeave">
        <div class="hzapp-panel">
          <div class="hzapp-panel__inner">
            <ul class="hzapp-list">
                <li class="hzapp__header">开发助手</li>
                <li v-for="(item,index) in menuItems" :key="index" @click="handleItemClick(item)">
                  <span class="hzapp__item-content">
                    <svg v-if="item.icon==='highlight'" class="hzapp__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>
                    </svg>
                    <svg v-if="item.icon==='copy'" class="hzapp__item-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                    </svg>
                    <span>{{item.name}}</span>
                  </span>
                  <span v-if="item.badge" class="hzapp__badge" :class="{'hzapp__badge--off':item.badge==='OFF'}">{{item.badge}}</span>
                </li>
            </ul>
          </div>
        </div>
        <div class="hz-toggle-btn" @click="toggleMenu" title="展开/收起菜单">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
        </div>
    </div>
    `;

  const createAutoPropertyOverlay = () => {
    const signBox = $(document.createElement("div"))
      .addClass("hz-user-select--none")
      .css({
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 99998,
        pointerEvents: "none",
        fontSize: "12px",
        color: "#ef4444",
        whiteSpace: "pre-wrap",
        transform: "translate3d(0,0,0)",
        transition: "transform .18s ease",
        userSelect: "none !important",
      });

    const msgBox = $(document.createElement("div"))
      .addClass("hz-user-select--none hz-highlight-tooltip")
      .css({
        minWidth: "220px",
        maxWidth: "300px",
        padding: "14px 16px",
        backgroundColor: "rgba(15,23,42,0.95)",
        color: "#e2e8f0",
        position: "absolute",
        top: "-12px",
        left: "calc(100% + 14px)",
        borderRadius: "10px",
        boxShadow: "0 12px 30px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)",
        border: "1px solid rgba(148,163,184,0.2)",
        backdropFilter: "blur(8px)",
        fontFamily: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace",
        zIndex: 10,
      });

    const marginBox = $(document.createElement("div")).addClass(
      "hz-user-select--none"
    );
    const borderBox = $(document.createElement("div")).addClass(
      "hz-user-select--none"
    );
    const paddingBox = $(document.createElement("div")).addClass(
      "hz-user-select--none"
    );
    const domBox = $(document.createElement("div")).addClass(
      "hz-user-select--none"
    );

    marginBox.css({
      background: "rgba(251, 191, 36, 0.35)",
      borderRadius: "6px",
      boxShadow: "inset 0 0 0 1px rgba(251, 146, 60, 0.55)",
      position: "absolute",
    });

    borderBox.css({
      background: "rgba(125, 211, 252, 0.3)",
      boxShadow: "inset 0 0 0 1px rgba(14, 165, 233, 0.55)",
      position: "absolute",
    });

    paddingBox.css({
      background: "rgba(129, 199, 132, 0.35)",
      boxShadow: "inset 0 0 0 1px rgba(34, 197, 94, 0.6)",
      position: "absolute",
    });

    domBox.css({
      background: "rgba(59, 130, 246, 0.45)",
      boxShadow: "inset 0 0 0 1px rgba(37, 99, 235, 0.85)",
      borderRadius: "4px",
      position: "absolute",
    });

    signBox.append(msgBox);
    signBox.append(marginBox);
    signBox.append(borderBox);
    signBox.append(paddingBox);
    signBox.append(domBox);

    $("body").append(signBox);

    let afId = null;
    let lastTarget = null;
    let isFullInfoVisible = false;

    const formatBox = (values) =>
      `${values.top} ${values.right} ${values.bottom} ${values.left}`;

    const safeNumber = (value) => {
      const parsed = parseFloat(value);
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    const updateOverlay = (element) => {
      if (
        !element ||
        element === document.body ||
        element === document.documentElement
      ) {
        return;
      }

      const computed = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();

      const paddingInfo = {
        top: safeNumber(computed.paddingTop),
        right: safeNumber(computed.paddingRight),
        bottom: safeNumber(computed.paddingBottom),
        left: safeNumber(computed.paddingLeft),
      };

      const marginInfo = {
        top: safeNumber(computed.marginTop),
        right: safeNumber(computed.marginRight),
        bottom: safeNumber(computed.marginBottom),
        left: safeNumber(computed.marginLeft),
      };

      const borderInfo = {
        top: safeNumber(computed.borderTopWidth),
        right: safeNumber(computed.borderRightWidth),
        bottom: safeNumber(computed.borderBottomWidth),
        left: safeNumber(computed.borderLeftWidth),
      };

      // 计算各层的位置和尺寸（相对于 signBox，即元素的 border-box 左上角）
      // margin 区域：向外扩展
      marginBox.css({
        top: -marginInfo.top + 'px',
        left: -marginInfo.left + 'px',
        width: rect.width + marginInfo.left + marginInfo.right + 'px',
        height: rect.height + marginInfo.top + marginInfo.bottom + 'px',
      });

      // border 区域：即元素的 border-box
      borderBox.css({
        top: '0px',
        left: '0px',
        width: rect.width + 'px',
        height: rect.height + 'px',
      });

      // padding 区域：border-box 内部减去 border
      paddingBox.css({
        top: borderInfo.top + 'px',
        left: borderInfo.left + 'px',
        width: Math.max(rect.width - borderInfo.left - borderInfo.right, 0) + 'px',
        height: Math.max(rect.height - borderInfo.top - borderInfo.bottom, 0) + 'px',
      });

      // content 区域：padding-box 内部减去 padding
      domBox.css({
        top: borderInfo.top + paddingInfo.top + 'px',
        left: borderInfo.left + paddingInfo.left + 'px',
        width: Math.max(rect.width - borderInfo.left - borderInfo.right - paddingInfo.left - paddingInfo.right, 0) + 'px',
        height: Math.max(rect.height - borderInfo.top - borderInfo.bottom - paddingInfo.top - paddingInfo.bottom, 0) + 'px',
      });

      // signBox 定位在元素的 border-box 左上角，并设置宽高以便 msgBox 能正确定位
      const translateX = rect.left;
      const translateY = rect.top;

      signBox.css({
        transform: `translate3d(${translateX}px, ${translateY}px, 0)`,
        width: rect.width + 'px',
        height: rect.height + 'px',
      });

      const tag = element.tagName.toLowerCase();
      const id = element.id ? `#${element.id}` : "";
      const className = element.classList.length
        ? `.${Array.from(element.classList).join('.')}`
        : "";

      const tooltipShouldFlipLeft =
        rect.right + 280 > window.innerWidth && rect.left > 320;
      const tooltipShouldFlipBelow = rect.top < 120;

      msgBox.css({
        left: tooltipShouldFlipLeft ? "auto" : "calc(100% + 14px)",
        right: tooltipShouldFlipLeft ? "calc(100% + 14px)" : "auto",
        top: tooltipShouldFlipBelow ? "calc(100% + 14px)" : "-12px",
      });

      msgBox.css({ transform: "translate(0,0)" });

      const fontName = computed.fontFamily.split(',')[0].replace(/['"]/g, '');
      const idStr = id ? `<span style="color:#f472b6">${id}</span>` : "";
      const classStr = className ? `<span style="color:#a78bfa">${className}</span>` : "";
      
      const rowHTML = (label, val, fullVal = null) => {
        const valStyle = isFullInfoVisible 
          ? `color:#e2e8f0;text-align:right;word-break:break-all;`
          : `color:#e2e8f0;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;`;
        return `<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px;font-size:12px;line-height:1.4;">
          <span style="color:#94a3b8;flex-shrink:0;margin-right:8px;">${label}</span>
          <span style="${valStyle}" title="${fullVal || val}">${val}</span>
        </div>`;
      };
        
      const boxHTML = (label, val, color) =>
        `<div style="display:flex;justify-content:space-between;margin-bottom:4px;font-size:12px;color:${color}">
          <span style="opacity:0.9">${label}</span>
          <span>${val}</span>
        </div>`;

      let detailHtml = '';
      if (isFullInfoVisible) {
        const topB = `${computed.borderTopWidth} ${computed.borderTopStyle} ${computed.borderTopColor}`;
        const rightB = `${computed.borderRightWidth} ${computed.borderRightStyle} ${computed.borderRightColor}`;
        const bottomB = `${computed.borderBottomWidth} ${computed.borderBottomStyle} ${computed.borderBottomColor}`;
        const leftB = `${computed.borderLeftWidth} ${computed.borderLeftStyle} ${computed.borderLeftColor}`;
        
        let borderStr = 'none';
        if (topB === rightB && rightB === bottomB && bottomB === leftB) {
          borderStr = (topB.startsWith('0px') || topB.includes('none')) ? 'none' : topB;
        } else {
          borderStr = '混合边框';
        }

        const bgStr = computed.backgroundImage !== 'none' ? computed.backgroundImage : computed.backgroundColor;

        detailHtml = 
          `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.1);">` +
          rowHTML("字号", computed.fontSize) +
          rowHTML("字重", computed.fontWeight) +
          rowHTML("字体", fontName, computed.fontFamily) +
          rowHTML("行高", computed.lineHeight) +
          rowHTML("颜色", computed.color) +
          rowHTML("背景", bgStr) +
          rowHTML("边框", borderStr, `上:${topB} | 右:${rightB} | 下:${bottomB} | 左:${leftB}`) +
          rowHTML("圆角", computed.borderRadius) +
          rowHTML("阴影", computed.boxShadow) +
          rowHTML("透明度", computed.opacity) +
          rowHTML("光标", computed.cursor) +
          rowHTML("定位", computed.position) +
          rowHTML("显示", computed.display) +
          rowHTML("层级", computed.zIndex) +
          `</div>`;
      } else {
        detailHtml = rowHTML("字体", `${fontName} ${computed.fontSize}`, computed.fontFamily);
      }

      msgBox.html(
        `<div style="color:#60a5fa;font-weight:700;word-break:break-all;margin-bottom:6px;font-size:13px;line-height:1.4;">${tag}${idStr}${classStr}</div>` +
        `<div style="font-size:18px;font-weight:600;color:#f8fafc;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:10px;">${Math.round(rect.width)}<span style="color:#64748b;font-weight:400;margin:0 6px;font-size:14px;">×</span>${Math.round(rect.height)}</div>` +
        rowHTML("位置", `X: ${Math.round(rect.left)} | Y: ${Math.round(rect.top)}`) +
        detailHtml +
        `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed rgba(255,255,255,0.1);">` +
        boxHTML("margin", formatBox(marginInfo), "#fbbf24") +
        boxHTML("border", formatBox(borderInfo), "#38bdf8") +
        boxHTML("padding", formatBox(paddingInfo), "#4ade80") +
        `</div>` +
        `<div style="margin-top:12px;font-size:11px;color:#64748b;display:flex;justify-content:space-between;">` +
        `<span>按 <kbd style="background:rgba(255,255,255,0.1);padding:1px 4px;border-radius:3px;">Shift</kbd> 切换详情</span>` +
        `<span>按 Esc 退出</span></div>`
      );

      const viewportPadding = 12;
      const tooltipEl = msgBox[0];
      if (tooltipEl) {
        const tooltipRect = tooltipEl.getBoundingClientRect();
        let shiftX = 0;
        let shiftY = 0;

        if (tooltipRect.right > window.innerWidth - viewportPadding) {
          shiftX += window.innerWidth - viewportPadding - tooltipRect.right;
        }

        if (tooltipRect.left < viewportPadding) {
          shiftX += viewportPadding - tooltipRect.left;
        }

        if (tooltipRect.bottom > window.innerHeight - viewportPadding) {
          shiftY += window.innerHeight - viewportPadding - tooltipRect.bottom;
        }

        if (tooltipRect.top < viewportPadding) {
          shiftY += viewportPadding - tooltipRect.top;
        }

        if (shiftX !== 0 || shiftY !== 0) {
          msgBox.css({ transform: `translate(${shiftX}px, ${shiftY}px)` });
        }
      }
    };

    const scheduleUpdate = (element) => {
      lastTarget = element;
      if (afId) return;
      afId = window.requestAnimationFrame(() => {
        afId = null;
        if (!lastTarget || !lastTarget.isConnected) return;
        updateOverlay(lastTarget);
      });
    };

    const mouseMoveHandler = (event) => {
      const { target } = event;
      if (!(target instanceof Element)) return;
      if (target.closest(".hz-user-select--none") || target.closest("#hzApp")) {
        return;
      }
      scheduleUpdate(target);
    };

    const recalcHandler = () => {
      if (lastTarget && lastTarget.isConnected) {
        updateOverlay(lastTarget);
      }
    };

    const keydownHandler = (event) => {
      if (event.key === "Escape") {
        cleanup();
        window.dispatchEvent(new CustomEvent(OVERLAY_CLOSE_EVENT));
      } else if (event.key === "Shift") {
        isFullInfoVisible = !isFullInfoVisible;
        if (lastTarget && lastTarget.isConnected) {
          updateOverlay(lastTarget);
        }
      }
    };

    function cleanup() {
      document.removeEventListener("mousemove", mouseMoveHandler, true);
      window.removeEventListener("scroll", recalcHandler, true);
      window.removeEventListener("resize", recalcHandler, true);
      document.removeEventListener("keydown", keydownHandler, true);
      if (afId) {
        window.cancelAnimationFrame(afId);
      }
      signBox.remove();
      lastTarget = null;
    }

    document.addEventListener("mousemove", mouseMoveHandler, true);
    window.addEventListener("scroll", recalcHandler, true);
    window.addEventListener("resize", recalcHandler, true);
    document.addEventListener("keydown", keydownHandler, true);

    return () => cleanup();
  };

  const appDomIsExist = () => $("#hzApp").length > 0;

  const ensureStyleInjected = () => {
    if (!document.getElementById(STYLE_ID)) {
      (document.head || document.documentElement).insertAdjacentHTML(
        "beforeend",
        style
      );
    }
  };

  const init = () => {
    ensureStyleInjected();
    if (appDomIsExist()) {
      return;
    }

    $("body").append(appBox);

    if (!appDomIsExist()) return;

    new Vue({
      el: "#hzApp",
      data() {
        return {
          isOpen: false,
          isHidden: false,
          hideTimeout: null,
          idleTimeout: null,

          isAutoPropertyActive: false,
          autoPropertyCleanup: null,
          overlayCloseHandler: null,

          isTextSelectEnabled: false,
          copyBtn: null,
          selectionHandler: null,
          copyBtnClickHandler: null,
          mouseupHandler: null,
          lastSelectedText: '',
        };
      },
      computed: {
        menuItems() {
          return [
            {
              name: this.isAutoPropertyActive ? "关闭元素高亮" : "开启元素高亮",
              fnc: this.toggleAutoProperty,
              badge: this.isAutoPropertyActive ? "ON" : "OFF",
              icon: "highlight",
            },
            {
              name: this.isTextSelectEnabled ? "关闭文本选择" : "开启文本选择",
              fnc: this.toggleTextSelect,
              badge: this.isTextSelectEnabled ? "ON" : "OFF",
              icon: "copy",
            },
          ];
        },
      },
      mounted() {
        // 启动空闲检测
        this.startIdleTimer();
      },
      beforeDestroy() {
        this.clearAllTimers();
      },
      methods: {
        toggleMenu() {
          this.isOpen = !this.isOpen;
          if (this.isOpen) {
            this.startAutoCloseTimer();
          } else {
            this.clearAutoCloseTimer();
          }
          this.resetIdleTimer();
        },

        handleMouseEnter() {
          this.isHidden = false;
          this.clearIdleTimer();
          if (this.isOpen) {
            this.clearAutoCloseTimer();
          }
        },

        handleMouseLeave() {
          this.startIdleTimer();
          if (this.isOpen) {
            this.startAutoCloseTimer();
          }
        },

        startIdleTimer() {
          this.clearIdleTimer();
          this.idleTimeout = setTimeout(() => {
            if (!this.isOpen) {
              this.isHidden = true;
            }
          }, 3000);
        },

        clearIdleTimer() {
          if (this.idleTimeout) {
            clearTimeout(this.idleTimeout);
            this.idleTimeout = null;
          }
        },

        resetIdleTimer() {
          this.isHidden = false;
          this.startIdleTimer();
        },

        startAutoCloseTimer() {
          this.clearAutoCloseTimer();
          this.hideTimeout = setTimeout(() => {
            this.isOpen = false;
            this.startIdleTimer();
          }, 5000);
        },

        clearAutoCloseTimer() {
          if (this.hideTimeout) {
            clearTimeout(this.hideTimeout);
            this.hideTimeout = null;
          }
        },

        clearAllTimers() {
          this.clearIdleTimer();
          this.clearAutoCloseTimer();
        },

        handleItemClick(item) {
          if (typeof item.fnc === "function") {
            item.fnc();
          }
          this.resetIdleTimer();
          this.startAutoCloseTimer();
        },

        toggleAutoProperty() {
          if (this.isAutoPropertyActive) {
            this.stopAutoProperty();
          } else {
            this.startAutoProperty();
          }
        },

        toggleTextSelect() {
          if (this.isTextSelectEnabled) {
            this.disableTextSelect();
          } else {
            this.enableTextSelect();
          }
        },

        enableTextSelect() {
          if (!document.getElementById(TEXT_SELECT_STYLE_ID)) {
            (document.head || document.documentElement).insertAdjacentHTML(
              "beforeend",
              textSelectStyle
            );
          }
          this.createCopyButton();
          this.isTextSelectEnabled = true;
        },

        disableTextSelect() {
          const styleEl = document.getElementById(TEXT_SELECT_STYLE_ID);
          if (styleEl) {
            styleEl.remove();
          }
          this.removeCopyButton();
          this.isTextSelectEnabled = false;
        },

        createCopyButton() {
          if (this.copyBtn) return;
          
          const btn = document.createElement('button');
          btn.className = 'hz-copy-btn hz-user-select--none';
          btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>复制</span>`;
          document.body.appendChild(btn);
          this.copyBtn = btn;
          
          this.lastSelectedText = '';
          
          this.selectionHandler = () => {
            const selection = window.getSelection();
            const text = selection?.toString().trim();
            
            if (!text || text.length === 0) {
              return;
            }
            
            this.lastSelectedText = text;
            
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            
            let left = rect.left + rect.width / 2 - 45;
            let top = rect.bottom + 8;
            
            if (left < 8) left = 8;
            if (left + 90 > window.innerWidth) left = window.innerWidth - 98;
            if (top + 40 > window.innerHeight) top = rect.top - 44;
            
            btn.style.left = left + 'px';
            btn.style.top = top + 'px';
            btn.classList.add('hz-copy-btn--visible');
            btn.classList.remove('hz-copy-btn--success');
            btn.querySelector('span').textContent = '复制';
          };
          
          this.copyBtnClickHandler = async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            const text = this.lastSelectedText;
            if (!text) return;
            
            try {
              await navigator.clipboard.writeText(text);
              btn.classList.add('hz-copy-btn--success');
              btn.querySelector('span').textContent = '已复制';
              setTimeout(() => {
                btn.classList.remove('hz-copy-btn--visible');
              }, 800);
            } catch (e) {
              const textarea = document.createElement('textarea');
              textarea.value = text;
              textarea.style.cssText = 'position:fixed;left:-9999px';
              document.body.appendChild(textarea);
              textarea.select();
              document.execCommand('copy');
              document.body.removeChild(textarea);
              btn.classList.add('hz-copy-btn--success');
              btn.querySelector('span').textContent = '已复制';
              setTimeout(() => {
                btn.classList.remove('hz-copy-btn--visible');
              }, 800);
            }
          };
          
          this.mouseupHandler = (e) => {
            setTimeout(() => {
              const selection = window.getSelection();
              const text = selection?.toString().trim();
              if (!text || text.length === 0) {
                if (!btn.contains(e.target)) {
                  btn.classList.remove('hz-copy-btn--visible');
                }
              }
            }, 10);
          };
          
          document.addEventListener('selectionchange', this.selectionHandler);
          btn.addEventListener('mousedown', (e) => e.preventDefault());
          btn.addEventListener('click', this.copyBtnClickHandler);
          document.addEventListener('mouseup', this.mouseupHandler);
        },

        removeCopyButton() {
          if (this.copyBtn) {
            this.copyBtn.remove();
            this.copyBtn = null;
          }
          if (this.selectionHandler) {
            document.removeEventListener('selectionchange', this.selectionHandler);
            this.selectionHandler = null;
          }
          if (this.mouseupHandler) {
            document.removeEventListener('mouseup', this.mouseupHandler);
            this.mouseupHandler = null;
          }
          this.copyBtnClickHandler = null;
          this.lastSelectedText = '';
        },

        startAutoProperty() {
          if (this.autoPropertyCleanup) {
            this.autoPropertyCleanup();
          }
          this.autoPropertyCleanup = createAutoPropertyOverlay();
          if (!this.overlayCloseHandler) {
            this.overlayCloseHandler = () => {
              this.stopAutoProperty();
            };
            window.addEventListener(
              OVERLAY_CLOSE_EVENT,
              this.overlayCloseHandler
            );
          }
          this.isAutoPropertyActive = true;
        },

        stopAutoProperty() {
          if (this.autoPropertyCleanup) {
            this.autoPropertyCleanup();
            this.autoPropertyCleanup = null;
          }
          if (this.overlayCloseHandler) {
            window.removeEventListener(
              OVERLAY_CLOSE_EVENT,
              this.overlayCloseHandler
            );
            this.overlayCloseHandler = null;
          }
          this.isAutoPropertyActive = false;
        },
      },
      beforeDestroy() {
        if (this.autoPropertyCleanup) {
          this.autoPropertyCleanup();
          this.autoPropertyCleanup = null;
        }
        if (this.overlayCloseHandler) {
          window.removeEventListener(
            OVERLAY_CLOSE_EVENT,
            this.overlayCloseHandler
          );
          this.overlayCloseHandler = null;
        }
        this.disableTextSelect();
        this.removeCopyButton();
      },
    });
  };

  init();

  setInterval(() => {
    if (!appDomIsExist()) {
      init();
    }
  }, 2000);
})();
