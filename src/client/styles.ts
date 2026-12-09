/**
 * 样式注入:应用 CSS + xterm.css(build 时生成到 xterm-css.generated.ts),
 * 幂等——重复挂载只插一次 <style>。
 * 语义令牌全面映射到 DSH 0.2.x --dsw-alias-* 并具备浅/深色双安全回退。
 */

import { XTERM_CSS } from './xterm-css.generated.ts';

const STYLE_ID = 'server-deck-styles';

const APP_CSS = `
/* ---- 浅/深色自适应语义令牌 ---- */
.sd-app{
  --sd-bg-base:var(--dsw-alias-bg-base,transparent);
  --sd-surface:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-layer-1,rgba(128,128,128,.07)));
  --sd-surface-subtle:var(--dsw-alias-bg-layer-1,rgba(128,128,128,.05));
  --sd-surface-elevated:var(--dsw-alias-tooltip-bg,var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#f6f8fa)));
  --sd-surface-hover:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.13));
  --sd-surface-active:var(--dsw-alias-interactive-bg-active,rgba(128,128,128,.2));
  --sd-border:var(--dsw-alias-border-l1,rgba(128,128,128,.22));
  --sd-border-strong:var(--dsw-alias-border-l2,rgba(128,128,128,.35));
  --sd-text:var(--dsw-alias-label-primary,inherit);
  --sd-text-muted:var(--dsw-alias-label-secondary,color-mix(in srgb,currentColor 70%,transparent));
  --sd-text-dim:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary,color-mix(in srgb,currentColor 55%,transparent)));
  --sd-accent:var(--dsw-alias-brand-primary,var(--dsw-alias-button-primary-fill,#2563eb));
  --sd-accent-hover:var(--dsw-alias-button-primary-hover,#1d4ed8);
  --sd-accent-text:var(--dsw-alias-brand-text,var(--dsw-alias-link,var(--dsw-alias-brand-primary,#2563eb)));
  --sd-accent-ink:var(--dsw-alias-label-primary-inverted,#ffffff);
  --sd-accent-soft:color-mix(in srgb,var(--sd-accent) 13%,transparent);
  --sd-ok:var(--dsw-alias-state-success-primary,#1f883d);
  --sd-ok-soft:var(--dsw-alias-state-success-tertiary,color-mix(in srgb,var(--sd-ok) 14%,transparent));
  --sd-warn:var(--dsw-alias-state-warn-primary,#b26a00);
  --sd-warn-soft:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb,var(--sd-warn) 15%,transparent));
  --sd-danger:var(--dsw-alias-state-danger-primary,var(--dsw-alias-state-error-primary,#cf222e));
  --sd-danger-text:var(--dsw-alias-label-error,var(--sd-danger));
  --sd-danger-soft:var(--dsw-alias-interactive-bg-hover-danger,color-mix(in srgb,var(--sd-danger) 13%,transparent));
  --sd-idle:var(--dsw-alias-state-idle-primary,#6e7781);
  --sd-crosshair:var(--dsw-alias-label-tertiary,color-mix(in srgb,currentColor 45%,transparent));
  --sd-net-rx:var(--dsw-alias-state-business-primary,#0969da);
  --sd-net-tx:var(--dsw-alias-state-warn-primary,#bf8700);
  --sd-shadow:0 4px 14px rgba(0,0,0,.16);
  display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;
  font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'PingFang SC','Microsoft YaHei',sans-serif;
  background:transparent;color:var(--sd-text);container-type:inline-size;box-sizing:border-box}
@media (prefers-color-scheme:dark){
  .sd-app{
    --sd-surface-elevated:var(--dsw-alias-tooltip-bg,var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#161b22)));
    --sd-ok:var(--dsw-alias-state-success-primary,#3fb950);
    --sd-warn:var(--dsw-alias-state-warn-primary,#d29922);
    --sd-danger:var(--dsw-alias-state-danger-primary,var(--dsw-alias-state-error-primary,#f85149));
    --sd-net-rx:var(--dsw-alias-state-business-primary,#58a6ff);
    --sd-net-tx:var(--dsw-alias-state-warn-primary,#e3b341);
    --sd-shadow:0 4px 16px rgba(0,0,0,.42)}
}
.sd-app *,.sd-app *::before,.sd-app *::after{box-sizing:border-box}
.sd-ico{flex:none;display:inline-block;vertical-align:middle}

/* ---- 顶部主工具栏 ---- */
.sd-toolbar{display:flex;align-items:center;gap:6px;row-gap:6px;flex-wrap:wrap;padding:8px 10px;
  border-bottom:1px solid var(--sd-border);flex:none;min-width:0}
.sd-toolbar h2{margin:0;font-size:13px;font-weight:600;
  flex:0 1 auto;min-width:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  color:var(--sd-text)}
.sd-toolbar-spacer{flex:1 1 auto;min-width:4px}
.sd-toolbar-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-left:auto}

/* ---- 通用按钮 / 控件 ---- */
.sd-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;
  border:1px solid var(--sd-border);border-radius:6px;
  background:var(--sd-surface);color:var(--sd-text);
  font-size:11px;line-height:1.35;padding:4px 8px;
  cursor:pointer;white-space:nowrap;flex:none;
  transition:background-color .14s,border-color .14s,color .14s}
.sd-btn:hover:not(:disabled){background:var(--sd-surface-hover);border-color:var(--sd-border-strong)}
.sd-btn:active:not(:disabled){background:var(--sd-surface-active)}
.sd-btn:focus-visible{outline:2px solid var(--sd-accent);outline-offset:1px}
.sd-btn.primary{background:var(--sd-accent);border-color:var(--sd-accent);color:var(--sd-accent-ink)}
.sd-btn.primary:hover:not(:disabled){background:var(--sd-accent-hover);border-color:var(--sd-accent-hover)}
.sd-btn.danger{color:var(--sd-danger-text)}
.sd-btn.danger:hover:not(:disabled){background:var(--sd-danger);border-color:var(--sd-danger);color:#fff}
.sd-btn.danger-solid{background:var(--sd-danger);border-color:var(--sd-danger);color:#fff}
.sd-btn.danger-solid:hover:not(:disabled){opacity:.9}
.sd-btn.ghost{background:transparent;border-color:transparent;color:var(--sd-text-muted)}
.sd-btn.ghost:hover:not(:disabled){background:var(--sd-surface-hover);color:var(--sd-text);border-color:transparent}
.sd-btn.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text)}
.sd-btn.icon-only{padding:4px 6px}
.sd-btn.sm{padding:2px 6px;font-size:10.5px}
.sd-btn:disabled{opacity:.48;cursor:default}

/* ---- 多终端保活标签栏 ---- */
.sd-term-strip{display:flex;align-items:center;gap:5px;padding:5px 10px;flex:none;
  overflow-x:auto;border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle)}
.sd-term-strip::-webkit-scrollbar{height:4px}
.sd-term-pill{display:inline-flex;align-items:center;gap:5px;max-width:190px;flex:none;
  border:1px solid var(--sd-border);border-radius:14px;padding:2px 6px 2px 8px;
  background:var(--sd-surface);color:var(--sd-text-muted);font-size:11px;cursor:pointer;
  transition:background-color .14s,border-color .14s,color .14s}
.sd-term-pill:hover{background:var(--sd-surface-hover);color:var(--sd-text)}
.sd-term-pill.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text);font-weight:500}
.sd-term-pill-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.sd-term-pill-x{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;
  border:none;border-radius:50%;background:transparent;color:inherit;padding:0;cursor:pointer;opacity:.7;flex:none}
.sd-term-pill-x:hover{opacity:1;background:var(--sd-surface-active)}
.sd-term-dock{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.sd-term-dock.hidden{display:none}
.sd-term-slot{display:flex;flex:1;min-height:0;min-width:0;flex-direction:column}
.sd-term-slot.hidden{display:none}

/* ---- 摘要条与筛选栏 ---- */
.sd-summary-bar{display:flex;align-items:center;gap:6px;row-gap:5px;flex-wrap:wrap;
  padding:6px 10px;border-bottom:1px solid var(--sd-border);flex:none;font-size:11px;color:var(--sd-text-muted)}
.sd-summary-stat{display:inline-flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.sd-summary-stat strong{color:var(--sd-text);font-weight:600}
.sd-summary-stat .sd-stat-off{color:var(--sd-danger-text);font-weight:600}
.sd-nav-pills{display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-left:auto}
.sd-alert-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--sd-danger);
  border-radius:12px;padding:1px 7px;font-size:10.5px;background:var(--sd-danger-soft);
  color:var(--sd-danger-text);cursor:pointer;font-weight:500}
.sd-alert-pill:hover{background:var(--sd-danger);color:#fff}

.sd-filter-bar{display:flex;flex-direction:column;gap:6px;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-filter-row{display:flex;align-items:center;gap:6px;min-width:0}
.sd-search-box{position:relative;display:flex;align-items:center;flex:1;min-width:0}
.sd-search-box .sd-ico{position:absolute;left:8px;color:var(--sd-text-dim);pointer-events:none}
.sd-search-input{width:100%;min-width:0;border:1px solid var(--sd-border);border-radius:6px;
  background:var(--sd-surface-subtle);color:var(--sd-text);font-size:11.5px;
  padding:4px 24px 4px 26px;outline:none}
.sd-search-input:focus{border-color:var(--sd-accent);background:var(--sd-bg-base)}
.sd-search-clear{position:absolute;right:4px;border:none;background:transparent;color:var(--sd-text-dim);
  padding:2px;cursor:pointer;display:inline-flex;border-radius:4px}
.sd-search-clear:hover{color:var(--sd-text);background:var(--sd-surface-hover)}
.sd-select{border:1px solid var(--sd-border);border-radius:6px;background:var(--sd-surface);
  color:var(--sd-text);font-size:11px;padding:4px 6px;outline:none;cursor:pointer;flex:none}
.sd-select:focus{border-color:var(--sd-accent)}
.sd-tag-filters{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
.sd-tag-pill{border:1px solid var(--sd-border);border-radius:10px;padding:1px 8px;
  background:transparent;color:var(--sd-text-muted);font-size:10.5px;cursor:pointer;transition:all .12s}
.sd-tag-pill:hover{background:var(--sd-surface-hover);color:var(--sd-text)}
.sd-tag-pill.active{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text);font-weight:500}

/* ---- 告警条与抽屉 ---- */
.sd-alert-strip{display:flex;align-items:center;gap:8px;padding:6px 10px;flex:none;
  background:var(--sd-danger-soft);border-bottom:1px solid color-mix(in srgb,var(--sd-danger) 35%,transparent);
  color:var(--sd-danger-text);font-size:11.5px}
.sd-alert-strip-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-alert-panel{display:flex;flex-direction:column;gap:6px;padding:8px 10px;flex:none;
  border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle);max-height:210px;overflow:auto;font-size:11.5px}
.sd-alert-panel-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.sd-alert-item{display:flex;align-items:baseline;gap:8px;padding:5px 8px;border-radius:6px;
  border:1px solid var(--sd-border);background:var(--sd-surface)}
.sd-alert-item.recovered{border-color:color-mix(in srgb,var(--sd-ok) 40%,transparent)}
.sd-alert-item.warn{border-color:color-mix(in srgb,var(--sd-warn) 40%,transparent)}
.sd-alert-item.crit{border-color:color-mix(in srgb,var(--sd-danger) 40%,transparent)}
.sd-alert-time{font-size:10px;color:var(--sd-text-dim);font-variant-numeric:tabular-nums;flex:none}
.sd-alert-msg{flex:1;min-width:0;color:var(--sd-text);overflow-wrap:anywhere}

/* ---- 消息横幅(可关闭) ---- */
.sd-banner-wrap{padding:8px 10px 0;flex:none}
.sd-msg{display:flex;align-items:center;gap:8px;font-size:12px;border-radius:7px;padding:6px 9px;
  border:1px solid transparent}
.sd-msg-text{flex:1;min-width:0;overflow-wrap:anywhere}
.sd-msg-close{border:none;background:transparent;color:inherit;cursor:pointer;padding:2px;
  display:inline-flex;border-radius:4px;opacity:.75;flex:none}
.sd-msg-close:hover{opacity:1;background:var(--sd-surface-hover)}
.sd-msg.err{background:var(--sd-danger-soft);border-color:color-mix(in srgb,var(--sd-danger) 30%,transparent);color:var(--sd-danger-text)}
.sd-msg.ok{background:var(--sd-ok-soft);border-color:color-mix(in srgb,var(--sd-ok) 30%,transparent);color:var(--sd-ok)}
.sd-msg.warn{background:var(--sd-warn-soft);border-color:color-mix(in srgb,var(--sd-warn) 30%,transparent);color:var(--sd-warn)}

/* ---- 主体滚动区 & 卡片网格 ---- */
.sd-body{flex:1;min-height:0;min-width:0;overflow:auto;padding:10px}
.sd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.sd-card{border:1px solid var(--sd-border);border-radius:10px;
  padding:10px 12px;display:flex;flex-direction:column;gap:6px;min-width:0;
  background:var(--sd-surface);transition:border-color .15s,box-shadow .15s}
.sd-card:hover{border-color:color-mix(in srgb,var(--sd-accent) 55%,var(--sd-border))}
.sd-card.pinned{border-color:color-mix(in srgb,var(--sd-warn) 45%,var(--sd-border))}
.sd-card-head{display:flex;align-items:center;gap:6px;min-width:0}
.sd-dot{width:8px;height:8px;border-radius:50%;flex:none;display:inline-block}
.sd-dot.online{background:var(--sd-ok);box-shadow:0 0 6px color-mix(in srgb,var(--sd-ok) 65%,transparent)}
.sd-dot.offline{background:var(--sd-danger)}
.sd-dot.probing{background:var(--sd-warn);animation:sd-pulse 1s infinite alternate}
.sd-dot.unknown{background:var(--sd-idle)}
@keyframes sd-pulse{from{opacity:.38}to{opacity:1}}
.sd-name{font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;color:var(--sd-text)}
.sd-pin-btn{border:none;background:transparent;color:var(--sd-text-dim);padding:2px;cursor:pointer;
  display:inline-flex;border-radius:4px;flex:none;transition:color .12s,background-color .12s}
.sd-pin-btn:hover{background:var(--sd-surface-hover);color:var(--sd-warn)}
.sd-pin-btn.pinned{color:var(--sd-warn)}
.sd-tags{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
.sd-tag{font-size:10px;padding:1px 6px;border-radius:8px;
  background:var(--sd-accent-soft);color:var(--sd-accent-text);white-space:nowrap}
.sd-tag.jump{background:var(--sd-warn-soft);color:var(--sd-warn)}
.sd-tag.ok{background:var(--sd-ok-soft);color:var(--sd-ok)}
.sd-tag.err{background:var(--sd-danger-soft);color:var(--sd-danger-text)}
.sd-tag.neutral{background:var(--sd-surface-hover);color:var(--sd-text-muted)}
.sd-line{font-size:11px;color:var(--sd-text-muted);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-line.err{color:var(--sd-danger-text)}
.sd-notes{font-size:11px;color:var(--sd-text-dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-meters{display:flex;flex-direction:column;gap:5px;margin-top:2px}
.sd-meter{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--sd-text-muted);min-width:0}
.sd-meter b{width:28px;text-align:right;font-weight:500;flex:none}
.sd-bar{flex:1;min-width:36px;height:5px;border-radius:3px;background:color-mix(in srgb,var(--sd-text) 12%,transparent);overflow:hidden}
.sd-bar i{display:block;height:100%;border-radius:3px;background:var(--sd-ok);transition:width .25s ease}
.sd-bar i.warn{background:var(--sd-warn)}.sd-bar i.bad{background:var(--sd-danger)}
.sd-meter-val{min-width:38px;max-width:118px;text-align:right;font-variant-numeric:tabular-nums;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none;color:var(--sd-text)}
.sd-net{gap:6px}
.sd-net-val{flex:1;min-width:0;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-card-foot{display:flex;align-items:center;gap:5px;margin-top:4px;flex-wrap:wrap}
.sd-card-foot-right{display:inline-flex;align-items:center;gap:4px;margin-left:auto}
.sd-confirm-inline{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:6px;
  background:var(--sd-danger-soft);border:1px solid color-mix(in srgb,var(--sd-danger) 35%,transparent);
  font-size:10.5px;color:var(--sd-danger-text)}

/* ---- 趋势视图 ---- */
.sd-trend-bar{display:flex;align-items:center;gap:8px;row-gap:6px;flex-wrap:wrap;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none;
  font-size:11px;color:var(--sd-text-muted)}
.sd-tb-item{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;font-size:11px;color:var(--sd-text-muted)}
.sd-tb-item select,.sd-tb-item input{border:1px solid var(--sd-border);
  border-radius:6px;background:var(--sd-surface);
  color:var(--sd-text);font-size:11px;padding:3px 6px;outline:none}
.sd-tb-item select{cursor:pointer}
.sd-tb-meta{font-size:10.5px;color:var(--sd-text-dim);
  font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.sd-tgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
.sd-tcard .sd-tmetrics{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.sd-taxis{display:flex;justify-content:space-between;font-size:9.5px;
  color:var(--sd-text-dim);font-variant-numeric:tabular-nums;padding:0 2px}
.sd-tmetric{display:flex;flex-direction:column;gap:3px}
.sd-tmetric-head{display:flex;align-items:baseline;gap:7px;font-size:10.5px;
  color:var(--sd-text-muted);flex-wrap:wrap}
.sd-tmetric-head b{width:30px;text-align:right;font-weight:500;flex:none}
.sd-tval{font-variant-numeric:tabular-nums;color:var(--sd-text)}
.sd-tval.dim{color:var(--sd-text-dim)}
.sd-tval.rx{color:var(--sd-net-rx)}
.sd-tval.tx{color:var(--sd-net-tx)}
.sd-spark-wrap{position:relative;overflow:visible}
.sd-spark{width:100%;display:block;border-radius:4px;background:color-mix(in srgb,var(--sd-text) 5%,transparent);cursor:crosshair}
.sd-spark-tip{position:absolute;top:3px;z-index:4;display:inline-flex;gap:6px;align-items:baseline;
  padding:2px 7px;border-radius:5px;pointer-events:none;white-space:nowrap;
  background:var(--sd-surface-elevated);border:1px solid var(--sd-border-strong);
  box-shadow:var(--sd-shadow);font-size:10px;font-variant-numeric:tabular-nums;line-height:1.35}
.sd-spark-tip b{font-weight:600;color:var(--sd-text-muted)}
.sd-spark-tip span{color:var(--sd-text)}

/* ---- 空状态 / 表单 ---- */
.sd-empty{padding:36px 16px;text-align:center;color:var(--sd-text-muted);font-size:12.5px;line-height:1.8}
.sd-hint{font-size:11px;color:var(--sd-text-dim);padding:2px 2px 6px}
.sd-form{display:flex;flex-direction:column;gap:9px;max-width:460px}
.sd-form label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--sd-text-muted)}
.sd-form input,.sd-form select,.sd-form textarea{border:1px solid var(--sd-border);
  border-radius:6px;background:var(--sd-surface-subtle);color:var(--sd-text);
  padding:6px 8px;font-size:12px;outline:none;font-family:inherit}
.sd-form textarea{resize:vertical;min-height:64px;line-height:1.45}
.sd-form input:focus,.sd-form select:focus,.sd-form textarea:focus{border-color:var(--sd-accent);background:var(--sd-bg-base)}
.sd-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.sd-row>label{flex:1;min-width:120px}

/* ---- 交互终端 ---- */
.sd-term-wrap{display:flex;flex:1;min-height:0;min-width:0;flex-direction:column;
  overflow:hidden;container-type:inline-size;background:var(--dsw-alias-bg-base,transparent)}
.sd-term-head{display:flex;align-items:center;gap:6px;padding:6px 10px;flex:none;
  min-width:0;overflow:hidden;background:transparent;
  border-bottom:1px solid var(--sd-border)}
.sd-term-head .sd-title{font-size:12px;font-weight:600;flex:1;min-width:0;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sd-text)}
.sd-term-head .sd-line{flex:0 1 auto;min-width:0;max-width:34%;text-align:right}
.sd-term-controls{display:inline-flex;align-items:center;gap:3px;flex:none}
.sd-term-search{display:flex;align-items:center;gap:6px;padding:5px 10px;flex:none;
  border-bottom:1px solid var(--sd-border);background:var(--sd-surface-subtle);font-size:11px}
.sd-term-search input{flex:1;min-width:80px;border:1px solid var(--sd-border);border-radius:5px;
  background:var(--sd-surface);color:var(--sd-text);padding:3px 7px;font-size:11.5px;outline:none}
.sd-term-search input:focus{border-color:var(--sd-accent)}
.sd-term-snippets{position:relative;display:inline-flex}
@container (max-width:540px){.sd-term-head .sd-line{display:none}}
@container (max-width:360px){.sd-term-head .sd-term-hide-narrow{display:none}}
.sd-term-snippets-menu{position:absolute;top:calc(100% + 4px);right:0;z-index:20;
  width:260px;max-width:85vw;max-height:260px;overflow:auto;
  border:1px solid var(--sd-border-strong);border-radius:8px;padding:4px;
  background:var(--sd-surface-elevated);box-shadow:var(--sd-shadow);display:flex;flex-direction:column;gap:2px}
.sd-term-snippet-item{display:flex;flex-direction:column;gap:2px;text-align:left;width:100%;
  border:none;border-radius:6px;background:transparent;color:var(--sd-text);
  padding:6px 8px;cursor:pointer;font-size:11.5px}
.sd-term-snippet-item:hover{background:var(--sd-surface-hover)}
.sd-term-snippet-cmd{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:10.5px;color:var(--sd-text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-term-body{flex:1;min-height:0;min-width:0;position:relative;overflow:hidden;background:#0d1117}
.sd-term-body[data-term-theme="light"]{background:#f8fafc}
.sd-term-body .xterm,.sd-term-body .xterm .xterm-viewport,
.sd-term-body .xterm .xterm-screen{background:transparent!important}
.sd-term-body .xterm{padding:6px 8px;height:100%}

/* ---- SSH 导入预览 ---- */
.sd-import{display:flex;flex-direction:column;gap:10px;font-size:12px}
.sd-import-intro{margin:0;color:var(--sd-text-muted);line-height:1.6}
.sd-import-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.sd-import-list{display:flex;flex-direction:column;border-top:1px solid var(--sd-border)}
.sd-import-item{display:flex;align-items:flex-start;gap:8px;padding:10px 0;
  border-bottom:1px solid var(--sd-border)}
.sd-import-item input{margin:3px 0;flex:none;accent-color:var(--sd-accent)}
.sd-import-detail{display:flex;flex-direction:column;gap:4px;min-width:0;
  color:var(--sd-text-muted);overflow-wrap:anywhere;line-height:1.5}
.sd-import-name{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-weight:600;color:var(--sd-text)}
.sd-import-item.invalid .sd-import-detail{color:var(--sd-danger-text)}
.sd-import-summary{line-height:1.6}

/* ---- Batch 3: SFTP 文件管理器 ---- */
.sd-sftp{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0}
.sd-sftp-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:7px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-crumbs{display:flex;align-items:center;gap:2px;flex-wrap:wrap;flex:1;min-width:120px;font-size:11.5px}
.sd-crumb{border:none;background:transparent;color:var(--sd-accent-text);padding:2px 5px;
  border-radius:4px;cursor:pointer;font-size:11.5px;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-crumb:hover{background:var(--sd-surface-hover)}
.sd-crumb.current{color:var(--sd-text);font-weight:600}
.sd-crumb-sep{color:var(--sd-text-dim);font-size:10px}
.sd-dropzone{position:relative;flex:1;min-height:0;overflow:auto;padding:8px 10px}
.sd-dropzone.dragging{outline:2px dashed var(--sd-accent);outline-offset:-4px;background:var(--sd-accent-soft)}
.sd-table{width:100%;border-collapse:collapse;font-size:11.5px}
.sd-table th{text-align:left;font-weight:500;font-size:10.5px;color:var(--sd-text-dim);
  padding:5px 6px;border-bottom:1px solid var(--sd-border);white-space:nowrap}
.sd-table td{padding:6px;border-bottom:1px solid var(--sd-border);vertical-align:middle;color:var(--sd-text)}
.sd-table tr:hover td{background:var(--sd-surface-subtle)}
.sd-file-btn{display:inline-flex;align-items:center;gap:6px;border:none;background:transparent;
  color:var(--sd-text);padding:0;cursor:pointer;font-size:11.5px;text-align:left;max-width:220px}
.sd-file-btn:hover{color:var(--sd-accent-text);text-decoration:underline}
.sd-file-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sd-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;font-variant-numeric:tabular-nums}
.sd-editor-wrap{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;padding:10px}
.sd-editor-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.sd-editor-area{flex:1;min-height:240px;width:100%;border:1px solid var(--sd-border);border-radius:6px;
  padding:8px 10px;background:var(--sd-surface-subtle);color:var(--sd-text);
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.5;resize:none;outline:none}
.sd-editor-area:focus{border-color:var(--sd-accent)}

/* ---- Batch 3: Inspect 主机诊断面板 ---- */
.sd-section{border:1px solid var(--sd-border);border-radius:9px;padding:10px 12px;
  background:var(--sd-surface);display:flex;flex-direction:column;gap:8px}
.sd-section-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.sd-section-title{margin:0;font-size:12px;font-weight:600;color:var(--sd-text);display:inline-flex;align-items:center;gap:6px}
.sd-stack{display:flex;flex-direction:column;gap:10px}
.sd-kv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.sd-kv{padding:6px 8px;border-radius:6px;background:var(--sd-surface-subtle);border:1px solid var(--sd-border)}
.sd-kv-label{font-size:10px;color:var(--sd-text-dim)}
.sd-kv-val{font-size:12px;font-weight:600;color:var(--sd-text);font-variant-numeric:tabular-nums;margin-top:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

/* ---- Batch 3: Tunnels & Snippets ---- */
.sd-subtabs{display:flex;align-items:center;gap:4px;padding:6px 10px;
  border-bottom:1px solid var(--sd-border);flex:none}
.sd-check-grid{display:flex;flex-wrap:wrap;gap:6px}
.sd-check-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;
  border:1px solid var(--sd-border);background:var(--sd-surface);font-size:11px;cursor:pointer;color:var(--sd-text)}
.sd-check-chip.selected{background:var(--sd-accent-soft);border-color:var(--sd-accent);color:var(--sd-accent-text)}
.sd-check-chip input{margin:0;accent-color:var(--sd-accent)}
.sd-pre{margin:0;padding:8px 10px;border-radius:6px;background:var(--sd-surface-subtle);
  border:1px solid var(--sd-border);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size:11px;line-height:1.45;overflow:auto;max-height:220px;white-space:pre-wrap;word-break:break-word;color:var(--sd-text)}
.sd-pre.err{border-color:color-mix(in srgb,var(--sd-danger) 35%,transparent);color:var(--sd-danger-text)}

/* ---- 侧栏标题原生徽标 ---- */
.sd-nav-title{display:inline-flex;align-items:center;gap:5px}
.sd-nav-badge{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:15px;
  padding:0 4px;border-radius:8px;font-size:10px;font-weight:600;line-height:1;
  background:var(--dsw-alias-state-danger-primary,#cf222e);color:#fff;font-variant-numeric:tabular-nums}
.sd-nav-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary,#1f883d);flex:none}

/* ---- 窄侧栏适配(340px-420px) ---- */
@container (max-width:420px){
  .sd-toolbar{padding:7px 8px;gap:5px}
  .sd-summary-bar{padding:5px 8px}
  .sd-filter-bar{padding:6px 8px}
  .sd-body{padding:8px}
  .sd-grid,.sd-tgrid{grid-template-columns:1fr}
  .sd-hide-xs{display:none}
}

.sd-spin{display:inline-block;width:11px;height:11px;border:2px solid var(--sd-border-strong);
  border-top-color:var(--sd-accent);border-radius:50%;animation:sd-rot .8s linear infinite;vertical-align:-2px}
@keyframes sd-rot{to{transform:rotate(360deg)}}
`;

/** 注入全局样式(幂等),以 DOM 为准以便 HMR 删除后重建。 */
export function ensureStyles(): void {
  const existing = document.getElementById(STYLE_ID);
  if (existing !== null) {
    existing.setAttribute('data-plugin', 'dsh-server-deck');
    existing.setAttribute('data-plugin-css', 'dsh-server-deck/styles');
    return;
  }
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.setAttribute('data-plugin', 'dsh-server-deck');
  style.setAttribute('data-plugin-css', 'dsh-server-deck/styles');
  style.textContent = `${APP_CSS}\n${XTERM_CSS}`;
  document.head.appendChild(style);
}
