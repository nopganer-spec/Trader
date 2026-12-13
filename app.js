(function(){
function slug(s){
  try{return s.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu,'').replace(/\s+/g,'-');}
  catch(e){return s.trim().toLowerCase().replace(/[^a-z0-9\s_-]/g,'').replace(/\s+/g,'-');}
}
function findHashTarget(hash){
  if(!hash||hash==='#')return null;
  var raw=hash.charAt(0)==='#'?hash.slice(1):hash;
  var dec=raw;
  try{dec=decodeURIComponent(raw);}catch(e){}
  var el=document.getElementById(raw)||document.getElementById(dec);
  if(el)return el;
  try{
    if(typeof CSS!=='undefined'&&CSS.escape){
      el=document.querySelector('[name="'+CSS.escape(raw)+'"]')||
         document.querySelector('[name="'+CSS.escape(dec)+'"]');
    }else{
      var named=document.getElementsByName(raw);
      if(named&&named.length>0)return named[0];
    }
  }catch(e){}
  if(el)return el;
  var targetSlug=slug(dec);
  if(targetSlug){
    var headings=document.querySelectorAll('h1,h2,h3,h4,h5,h6');
    for(var i=0;i<headings.length;i++){
      if(slug(headings[i].textContent||'')===targetSlug)return headings[i];
    }
  }
  return null;
}
function getInPageHash(a,href){
  if(href.charAt(0)==='#')return href;
  try{
    var u=new URL(href,window.location.href);
    if(u.hash&&u.origin===window.location.origin&&u.pathname===window.location.pathname){
      return u.hash;
    }
  }catch(e){}
  return null;
}
function findAnchor(target){
  var el=target instanceof Element?target:(target&&target.parentElement?target.parentElement:null);
  return el&&typeof el.closest==='function'?el.closest('a'):null;
}
function configureAnchor(a){
  var href=a.getAttribute('href');
  if(!href||href.trim().toLowerCase().indexOf('javascript:')===0||a.hasAttribute('download'))return;
  if(getInPageHash(a,href)!==null)return;
  var t=a.getAttribute('target');
  if(!t||t.toLowerCase()!=='_blank'){a.setAttribute('target','_blank');}
  if(!a.getAttribute('rel')){a.setAttribute('rel','noopener noreferrer');}
}
function configureAllAnchors(){
  var anchors=document.querySelectorAll('a[href]');
  for(var i=0;i<anchors.length;i++){configureAnchor(anchors[i]);}
}
if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',configureAllAnchors,{once:true});
}else{
  configureAllAnchors();
}
document.addEventListener('click',function(event){
  var a=findAnchor(event.target);
  if(a)configureAnchor(a);
},{capture:true});
document.addEventListener('click',function(event){
  if(event.defaultPrevented)return;
  var a=findAnchor(event.target);
  if(!a)return;
  var href=a.getAttribute('href');
  if(!href||href.trim().toLowerCase().indexOf('javascript:')===0||a.hasAttribute('download'))return;
  var hash=getInPageHash(a,href);
  if(hash===null)return;
  event.preventDefault();
  if(hash==='#'){window.scrollTo({top:0,behavior:'smooth'});return;}
  var targetEl=findHashTarget(hash);
  if(targetEl){targetEl.scrollIntoView({behavior:'smooth',block:'start'});}
});
})();

tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        mono: ['JetBrains Mono', 'monospace'],
                    },
                    colors: {
                        tv: {
                            bg: '#131722',
                            panel: '#1e222d',
                            border: '#2a2e39',
                            hover: '#2a2e39',
                            text: '#d1d4dc',
                            muted: '#787b86',
                            blue: '#2962ff',
                            green: '#089981',
                            red: '#f23645',
                        }
                    }
                }
            }
        }

// Initialize Lucide Icons
        lucide.createIcons();

        // ==========================================
        // 1. GLOBAL STATE & SYMBOL METADATA
        // ==========================================
        const SYMBOL_META = {
            BTCUSDT: {
                name: 'BTC/USD',
                short: 'BTCUSD',
                exchange: 'Crypto Spot • 24/7',
                decimals: 2,
                contractSize: 1,
                spread: 15.00
            },
            PAXGUSDT: {
                name: 'XAU/USD',
                short: 'XAUUSD',
                exchange: 'Gold Spot • Forex',
                decimals: 2,
                contractSize: 100,
                spread: 0.35
            }
        };

        const TF_PROFILES = {
            '1m':  { label: 'M1',  mode: 'Micro-Scalp',    rsiOS: 25, rsiOB: 75, lookback: 20, rr: 1.5, bodyMult: 1.15, wickMult: 2.1 },
            '5m':  { label: 'M5',  mode: 'Momentum Scalp', rsiOS: 28, rsiOB: 72, lookback: 25, rr: 1.8, bodyMult: 1.15, wickMult: 2.0 },
            '15m': { label: 'M15', mode: 'Intraday Flow',  rsiOS: 30, rsiOB: 70, lookback: 35, rr: 2.0, bodyMult: 1.10, wickMult: 2.0 },
            '30m': { label: 'M30', mode: 'Structure Swing',rsiOS: 30, rsiOB: 70, lookback: 45, rr: 2.2, bodyMult: 1.10, wickMult: 1.9 },
            '1h':  { label: 'H1',  mode: 'Trend Swing',    rsiOS: 30, rsiOB: 70, lookback: 50, rr: 2.3, bodyMult: 1.10, wickMult: 1.9 },
            '4h':  { label: 'H4',  mode: 'Macro Swing',    rsiOS: 30, rsiOB: 70, lookback: 60, rr: 2.5, bodyMult: 1.05, wickMult: 1.8 },
            '1d':  { label: 'D1',  mode: 'Position',       rsiOS: 30, rsiOB: 70, lookback: 60, rr: 2.5, bodyMult: 1.05, wickMult: 1.8 }
        };

        const state = {
            activeSymbol: 'BTCUSDT',
            timeframe: '1m',
            candles: [],
            prices: {
                BTCUSDT: { bid: 0, ask: 0, changePct: 0, spread: 15.00 },
                PAXGUSDT: { bid: 0, ask: 0, changePct: 0, spread: 0.35 }
            },
            indicators: {
                smc: true,
                ema: true,
                sr: true,
                rsi: true,
                bb: false,
                fib: false
            },
            activeTool: 'crosshair',
            trendlineStart: null,
            priceLines: [],
            trendSeries: [],
            srLines: [],
            fibLines: [],
            smcLines: [],
            patternLines: [],
            lastDetectedKey: '',
            positions: [],
            simulateGoldClosed: false,
            isFallbackMode: false,
            wsKline: null,
            wsTicker: null,
            simInterval: null,
            newsFeed: { BTCUSDT: [], PAXGUSDT: [] },
            activeNewsIndex: { BTCUSDT: 0, PAXGUSDT: 0 },
            newsAlert10mFired: { BTCUSDT: false, PAXGUSDT: false },
            newsAlertLiveFired: { BTCUSDT: false, PAXGUSDT: false }
        };

        // ==========================================
        // 2. ECONOMIC NEWS ENGINE (REAL-WORLD MARKET SCHEDULES)
        // ==========================================
        // Helper: Find next real-world release timestamp (in Asia/Bangkok ICT) on a trading weekday (Mon-Fri)
        function getNextRealScheduleTimestamp(bkkHour, bkkMinute) {
            const now = new Date();
            // Convert current time to Bangkok wall-clock components
            const bkkNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Bangkok' }));
            const target = new Date(bkkNow);
            target.setHours(bkkHour, bkkMinute, 0, 0);

            // If today's release time has already passed (beyond 3-minute live window), advance to tomorrow
            if (target.getTime() < bkkNow.getTime() - 180000) {
                target.setDate(target.getDate() + 1);
            }
            // Skip Saturday (6) and Sunday (0) when US/Global economic releases are closed
            while (target.getDay() === 0 || target.getDay() === 6) {
                target.setDate(target.getDate() + 1);
            }
            // Shift back by the difference between local Date interpretation and Bangkok wall-clock
            const offsetMs = now.getTime() - bkkNow.getTime();
            return target.getTime() + offsetMs;
        }

        function initEconomicNews() {
            // ข่าวจริงฝั่งบิตคอยน์ (BTC/USD) ตามเวลาเปิดตลาดสหรัฐฯ และรอบรายงาน ETF (เวลาไทย ICT)
            const btcRaw = [
                {
                    id: 'btc-1',
                    title: 'US Core CPI & Liquidity Data (ตัวเลขเงินเฟ้อสหรัฐฯ รอบ 20:30 น.)',
                    assets: 'BTC/USD',
                    bias: 'UP',
                    biasText: '▲ คาดการณ์: ขึ้น',
                    impactDesc: 'ตัวเลขเงินเฟ้อชะลอตัวตามคาด กระตุ้นเม็ดเงินไหลเข้าสินทรัพย์เสี่ยงและบิตคอยน์',
                    bkkHour: 20,
                    bkkMinute: 30,
                    impactDurationSec: 300
                },
                {
                    id: 'btc-2',
                    title: 'US Market Open & Spot Bitcoin ETF Flow (เปิดตลาดสหรัฐฯ 21:30 น.)',
                    assets: 'BTC/USD',
                    bias: 'UP',
                    biasText: '▲ คาดการณ์: ขึ้น',
                    impactDesc: 'ตลาดหุ้นสหรัฐฯ เปิดทำการ วอลุ่มกองทุน Spot BTC ETF สถาบันเริ่มเข้าซื้อขายหนาแน่น',
                    bkkHour: 21,
                    bkkMinute: 30,
                    impactDurationSec: 300
                },
                {
                    id: 'btc-3',
                    title: 'FOMC Rate & Fed Balance Sheet Update (รอบตี 2 เวลาไทย)',
                    assets: 'BTC/USD',
                    bias: 'DOWN',
                    biasText: '▼ คาดการณ์: ลง',
                    impactDesc: 'ความผันผวนสูงช่วงแถลงการณ์เฟดและสภาพคล่องดอลลาร์สหรัฐฯ',
                    bkkHour: 2,
                    bkkMinute: 0,
                    impactDurationSec: 300
                }
            ];

            // ข่าวจริงฝั่งทองคำ (XAU/USD) ตามปฏิทินเศรษฐกิจสหรัฐฯ มาตรฐาน (เวลาไทย ICT)
            const xauRaw = [
                {
                    id: 'xau-1',
                    title: 'US Core CPI / Non-Farm Payrolls (NFP) (ประกาศจริง 20:30 น.)',
                    assets: 'XAU/USD',
                    bias: 'UP',
                    biasText: '▲ คาดการณ์: ขึ้น',
                    impactDesc: 'ข้อมูลเศรษฐกิจสำคัญของสหรัฐฯ รอบ 20:30 น. ส่งผลโดยตรงต่อดอลลาร์และราคาทองคำโลก',
                    bkkHour: 20,
                    bkkMinute: 30,
                    impactDurationSec: 300
                },
                {
                    id: 'xau-2',
                    title: 'US ISM Services PMI & JOLTS Job Openings (ประกาศจริง 22:00 น.)',
                    assets: 'XAU/USD',
                    bias: 'DOWN',
                    biasText: '▼ คาดการณ์: ลง',
                    impactDesc: 'ดัชนีภาคบริการและตำแหน่งงานว่างสหรัฐฯ รอบ 22:00 น. สร้างแรงเหวี่ยงให้ XAU/USD',
                    bkkHour: 22,
                    bkkMinute: 0,
                    impactDurationSec: 300
                },
                {
                    id: 'xau-3',
                    title: 'FOMC Interest Rate Decision (มติดอกเบี้ยเฟด 02:00 น.)',
                    assets: 'XAU/USD',
                    bias: 'UP',
                    biasText: '▲ คาดการณ์: ขึ้น',
                    impactDesc: 'ประกาศอัตราดอกเบี้ยนโยบายสหรัฐฯ รอบ 02:00 น. (ICT) ตลาดทองคำผันผวนสูงสุด',
                    bkkHour: 2,
                    bkkMinute: 0,
                    impactDurationSec: 300
                }
            ];

            // Compute exact upcoming release timestamps and sort chronologically
            state.newsFeed.BTCUSDT = btcRaw
                .map(n => ({ ...n, releaseTime: getNextRealScheduleTimestamp(n.bkkHour, n.bkkMinute) }))
                .sort((a, b) => a.releaseTime - b.releaseTime);

            state.newsFeed.PAXGUSDT = xauRaw
                .map(n => ({ ...n, releaseTime: getNextRealScheduleTimestamp(n.bkkHour, n.bkkMinute) }))
                .sort((a, b) => a.releaseTime - b.releaseTime);

            state.activeNewsIndex.BTCUSDT = 0;
            state.activeNewsIndex.PAXGUSDT = 0;
            renderSidebarNewsList();
        }

        function triggerTestNews10Min() {
            const sym = state.activeSymbol;
            const list = state.newsFeed[sym];
            if (!list || !list.length) return;

            const now = Date.now();
            const currentNews = list[state.activeNewsIndex[sym]];
            const diffSec = Math.floor((currentNews.releaseTime - now) / 1000);

            if (diffSec > 15) {
                currentNews.releaseTime = now - 2000;
                state.newsAlertLiveFired[sym] = false;
                showToast(`จำลองข่าว ${SYMBOL_META[sym].name}: ${currentNews.title} กำลังมีผล!`, 'error');
            } else {
                state.activeNewsIndex[sym] = (state.activeNewsIndex[sym] + 1) % list.length;
                const nextNews = list[state.activeNewsIndex[sym]];
                nextNews.releaseTime = now + (9 * 60 + 59) * 1000;
                state.newsAlert10mFired[sym] = false;
                state.newsAlertLiveFired[sym] = false;
                showToast(`เริ่มนับถอยหลัง 10 นาที (${SYMBOL_META[sym].name}): ${nextNews.title}`, 'info');
            }
            renderSidebarNewsList();
            updateNewsTracker();
        }

        function formatMMSS(totalSec) {
            const s = Math.max(0, Math.floor(totalSec));
            const mins = Math.floor(s / 60);
            const secs = s % 60;
            return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }

        function formatNewsDateTime(timestampMs) {
            const d = new Date(timestampMs);
            const datePart = d.toLocaleDateString('th-TH', {
                timeZone: 'Asia/Bangkok',
                day: '2-digit',
                month: 'short'
            });
            const timePart = d.toLocaleTimeString('en-GB', {
                timeZone: 'Asia/Bangkok',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            return `${datePart} ${timePart} ICT`;
        }

        function updateNewsTracker() {
            const sym = state.activeSymbol;
            const list = state.newsFeed[sym];
            if (!list || !list.length) return;

            const now = Date.now();
            let news = list[state.activeNewsIndex[sym]];
            let diffSec = Math.floor((news.releaseTime - now) / 1000);

            if (diffSec < -news.impactDurationSec) {
                // Re-compute real schedule timestamp for the finished news item so it rolls to next session
                if (typeof news.bkkHour === 'number') {
                    news.releaseTime = getNextRealScheduleTimestamp(news.bkkHour, news.bkkMinute);
                }
                state.activeNewsIndex[sym] = (state.activeNewsIndex[sym] + 1) % list.length;
                news = list[state.activeNewsIndex[sym]];
                state.newsAlert10mFired[sym] = false;
                state.newsAlertLiveFired[sym] = false;
                diffSec = Math.floor((news.releaseTime - now) / 1000);
                renderSidebarNewsList();
            }

            const bar = document.getElementById('news-impact-bar');
            const statusPill = document.getElementById('news-status-pill');
            const statusLabel = document.getElementById('news-status-label');
            const assetTag = document.getElementById('news-asset-tag');
            const titleText = document.getElementById('news-title-text');
            const biasBadge = document.getElementById('news-bias-badge');
            const timerPrefix = document.getElementById('news-timer-prefix');
            const countdownClock = document.getElementById('news-countdown-clock');
            const releaseDateTimeEl = document.getElementById('news-release-datetime');
            const chartAlert = document.getElementById('live-news-chart-alert');

            if (releaseDateTimeEl) {
                releaseDateTimeEl.textContent = formatNewsDateTime(news.releaseTime);
            }

            assetTag.textContent = news.assets;
            assetTag.className = sym === 'BTCUSDT'
                ? 'px-1.5 py-0.2 rounded bg-tv-blue/15 border border-tv-blue/40 font-mono text-[10px] font-bold text-tv-blue'
                : 'px-1.5 py-0.2 rounded bg-amber-500/15 border border-amber-500/40 font-mono text-[10px] font-bold text-amber-300';
            titleText.textContent = news.title;

            if (news.bias === 'UP') {
                biasBadge.textContent = news.biasText;
                biasBadge.className = 'px-1.5 sm:px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0';
            } else {
                biasBadge.textContent = news.biasText;
                biasBadge.className = 'px-1.5 sm:px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0';
            }

            if (diffSec <= 0 && diffSec >= -news.impactDurationSec) {
                const remainImpactSec = news.impactDurationSec + diffSec;
                bar.className = 'w-full shrink-0 bg-rose-950/60 border-b border-rose-500/60 px-2 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 z-10 overflow-x-auto no-scrollbar';
                statusPill.className = 'px-1.5 sm:px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wide bg-rose-500 text-white animate-pulse flex items-center space-x-1 shrink-0';
                statusLabel.textContent = '🔴 กำลังมีผล (LIVE)';
                timerPrefix.textContent = 'มีผลอีก:';
                countdownClock.textContent = formatMMSS(remainImpactSec);
                countdownClock.className = 'font-bold text-rose-400 tabular-nums';

                chartAlert.classList.remove('hidden');
                document.getElementById('live-news-remaining').textContent = `กำลังมีผล (${formatMMSS(remainImpactSec)})`;
                document.getElementById('live-news-headline').textContent = `[${news.assets}] ${news.title}`;
                const dirEl = document.getElementById('live-news-direction');
                dirEl.textContent = news.impactDesc;
                dirEl.className = news.bias === 'UP' ? 'font-bold text-emerald-400' : 'font-bold text-rose-400';

                if (!state.newsAlertLiveFired[sym]) {
                    state.newsAlertLiveFired[sym] = true;
                    showToast(`🚨 ข่าว ${news.assets} ออกแล้ว! "${news.title}" กำลังมีผลต่อตลาด`, 'error');
                }
            } else if (diffSec > 0 && diffSec <= 600) {
                bar.className = 'w-full shrink-0 bg-amber-950/35 border-b border-amber-500/40 px-2 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 z-10 overflow-x-auto no-scrollbar';
                statusPill.className = 'px-1.5 sm:px-2 py-0.5 rounded text-[10px] font-bold tracking-wide bg-amber-500/25 text-amber-300 border border-amber-500/50 animate-pulse flex items-center space-x-1 shrink-0';
                statusLabel.textContent = '⏳ อีก 10 นาทีข่าวออก';
                timerPrefix.textContent = 'นับถอยหลัง:';
                countdownClock.textContent = formatMMSS(diffSec);
                countdownClock.className = 'font-bold text-amber-300 tabular-nums';
                chartAlert.classList.add('hidden');

                if (!state.newsAlert10mFired[sym]) {
                    state.newsAlert10mFired[sym] = true;
                    showToast(`⏳ แจ้งเตือนล่วงหน้า 10 นาที (${news.assets}): ${news.title}`, 'info');
                }
            } else {
                bar.className = 'w-full shrink-0 bg-tv-panel/95 border-b border-tv-border px-2 sm:px-3 py-1.5 flex items-center justify-between gap-1.5 z-10 overflow-x-auto no-scrollbar';
                statusPill.className = 'px-1.5 sm:px-2 py-0.5 rounded text-[10px] font-bold tracking-wide bg-tv-blue/20 text-tv-blue border border-tv-blue/30 flex items-center space-x-1 shrink-0';
                statusLabel.textContent = '📰 ข่าวถัดไป';
                timerPrefix.textContent = 'ข่าวออกใน:';
                countdownClock.textContent = formatMMSS(diffSec);
                countdownClock.className = 'font-bold text-white tabular-nums';
                chartAlert.classList.add('hidden');
            }
        }

        function renderSidebarNewsList() {
            const sym = state.activeSymbol;
            const list = state.newsFeed[sym] || [];
            const headerEl = document.getElementById('sidebar-news-header');
            if (headerEl) {
                headerEl.textContent = sym === 'BTCUSDT' ? '📰 ปฏิทินข่าว BTC/USD' : '📰 ปฏิทินข่าวทองคำ XAU/USD';
            }

            const container = document.getElementById('sidebar-news-list');
            if (!container) return;
            container.innerHTML = list.map((item, idx) => {
                const isUp = item.bias === 'UP';
                const isActive = idx === state.activeNewsIndex[sym];
                const fullDateTimeStr = formatNewsDateTime(item.releaseTime);
                return `
                    <div class="p-1.5 rounded bg-tv-bg border ${isActive ? 'border-amber-500/50' : 'border-tv-border'} text-[10px]">
                        <div class="flex items-center justify-between mb-0.5">
                            <span class="font-mono text-sky-300 font-semibold">${fullDateTimeStr} • ${item.assets}</span>
                            <span class="font-bold ${isUp ? 'text-tv-green' : 'text-tv-red'}">${isUp ? '▲ ขึ้น' : '▼ ลง'}</span>
                        </div>
                        <div class="text-white font-medium leading-snug">${item.title}</div>
                    </div>
                `;
            }).join('');
        }

        // ==========================================
        // 8. REAL-TIME DATE, CLOCK & NOTIFICATIONS
        // ==========================================
        function updateClocks() {
            const now = new Date();
            const bkkDate = now.toLocaleDateString('th-TH', {
                timeZone: 'Asia/Bangkok',
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric'
            });

            const bkkTime = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Bangkok', hour12: false });
            const utcTime = now.toLocaleTimeString('en-GB', { timeZone: 'UTC', hour12: false });

            document.getElementById('date-bkk').textContent = bkkDate;
            document.getElementById('clock-bkk').textContent = `${bkkTime} ICT`;
            document.getElementById('clock-utc').textContent = `${utcTime.slice(0, 5)} UTC`;

            updateMarketStatusUI();
            updateNewsTracker();
        }

        function isGoldMarketOpen() {
            if (state.simulateGoldClosed) return false;
            const now = new Date();
            const day = now.getUTCDay(); // 0 = Sun, 5 = Fri, 6 = Sat
            const hour = now.getUTCHours();

            // Global Spot Gold / Forex hours:
            // Closed Friday 21:00 UTC -> Sunday 22:00 UTC
            if (day === 6) return false; // Saturday closed all day
            if (day === 5 && hour >= 21) return false; // Friday night closed
            if (day === 0 && hour < 22) return false; // Sunday closed until 22:00 UTC (05:00 Mon ICT)
            return true;
        }

        function isSymbolOpen(sym) {
            if (sym === 'BTCUSDT') return true; // Crypto runs 24/7
            return isGoldMarketOpen();
        }

        function updateMarketStatusUI() {
            const goldOpen = isGoldMarketOpen();
            const activeOpen = isSymbolOpen(state.activeSymbol);

            const badge = document.getElementById('market-status-badge');
            const dot = document.getElementById('market-status-dot');
            const text = document.getElementById('market-status-text');
            const shortText = document.getElementById('market-status-short');
            const overlay = document.getElementById('market-closed-overlay');
            const goldClosedTag = document.getElementById('mw-gold-closed-tag');
            const btnSell = document.getElementById('btn-sell');
            const btnBuy = document.getElementById('btn-buy');

            if (goldClosedTag) {
                goldClosedTag.classList.toggle('hidden', goldOpen);
            }

            if (activeOpen) {
                badge.className = "flex items-center space-x-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                dot.className = "w-2 h-2 rounded-full bg-emerald-400 animate-ping";
                text.textContent = "MARKET OPEN";
                shortText.textContent = "OPEN";
                overlay.classList.add('hidden');
                btnSell.disabled = false;
                btnBuy.disabled = false;
                btnSell.classList.remove('opacity-40', 'cursor-not-allowed');
                btnBuy.classList.remove('opacity-40', 'cursor-not-allowed');
            } else {
                badge.className = "flex items-center space-x-1.5 px-2 sm:px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20";
                dot.className = "w-2 h-2 rounded-full bg-rose-500";
                text.textContent = "MARKET CLOSED";
                shortText.textContent = "CLOSED";
                overlay.classList.remove('hidden');
                btnSell.disabled = true;
                btnBuy.disabled = true;
                btnSell.classList.add('opacity-40', 'cursor-not-allowed');
                btnBuy.classList.add('opacity-40', 'cursor-not-allowed');
            }
        }

        // ==========================================
        // 3. CHART & RSI INITIALIZATION
        // ==========================================
        const chartContainer = document.getElementById('chart-container');
        const rsiContainer = document.getElementById('rsi-container');

        const chart = LightweightCharts.createChart(chartContainer, {
            layout: {
                background: { type: 'solid', color: '#131722' },
                textColor: '#d1d4dc',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11,
            },
            grid: {
                vertLines: { color: 'rgba(42, 46, 57, 0.5)' },
                horzLines: { color: 'rgba(42, 46, 57, 0.5)' },
            },
            crosshair: {
                mode: LightweightCharts.CrosshairMode.Normal,
                vertLine: { color: '#758696', width: 1, style: LightweightCharts.LineStyle.Dashed },
                horzLine: { color: '#758696', width: 1, style: LightweightCharts.LineStyle.Dashed },
            },
            rightPriceScale: {
                borderColor: '#2a2e39',
                scaleMargins: { top: 0.08, bottom: 0.18 },
            },
            timeScale: {
                borderColor: '#2a2e39',
                timeVisible: true,
                secondsVisible: false,
            },
            handleScroll: { vertTouchDrag: false },
        });

        const candleSeries = chart.addCandlestickSeries({
            upColor: '#089981',
            downColor: '#f23645',
            borderVisible: false,
            wickUpColor: '#089981',
            wickDownColor: '#f23645',
        });

        const volumeSeries = chart.addHistogramSeries({
            priceFormat: { type: 'volume' },
            priceScaleId: '',
        });
        volumeSeries.priceScale().applyOptions({
            scaleMargins: { top: 0.85, bottom: 0 },
        });

        // EMA Series
        const ema20Series = chart.addLineSeries({ color: '#fbbf24', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
        const ema50Series = chart.addLineSeries({ color: '#a855f7', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
        const ema200Series = chart.addLineSeries({ color: '#38bdf8', lineWidth: 2, priceLineVisible: false, lastValueVisible: false });

        // Bollinger Bands Series
        const bbUpperSeries = chart.addLineSeries({ color: 'rgba(34, 211, 238, 0.6)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });
        const bbLowerSeries = chart.addLineSeries({ color: 'rgba(34, 211, 238, 0.6)', lineWidth: 1, priceLineVisible: false, lastValueVisible: false });

        // RSI Sub-Chart
        const rsiChart = LightweightCharts.createChart(rsiContainer, {
            layout: {
                background: { type: 'solid', color: '#131722' },
                textColor: '#787b86',
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 10,
            },
            grid: {
                vertLines: { color: 'rgba(42, 46, 57, 0.4)' },
                horzLines: { color: 'rgba(42, 46, 57, 0.4)' },
            },
            rightPriceScale: {
                borderColor: '#2a2e39',
                scaleMargins: { top: 0.1, bottom: 0.1 },
            },
            timeScale: {
                visible: false,
                borderColor: '#2a2e39',
            },
            handleScroll: { vertTouchDrag: false },
        });

        const rsiSeries = rsiChart.addLineSeries({
            color: '#e879f9',
            lineWidth: 1.5,
            priceLineVisible: false,
        });

        rsiSeries.createPriceLine({ price: 70, color: 'rgba(242, 54, 69, 0.5)', lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: '' });
        rsiSeries.createPriceLine({ price: 30, color: 'rgba(8, 153, 129, 0.5)', lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: '' });

        // Sync TimeScales between Main Chart & RSI
        chart.timeScale().subscribeVisibleLogicalRangeChange(range => {
            if (range) rsiChart.timeScale().setVisibleLogicalRange(range);
        });
        rsiChart.timeScale().subscribeVisibleLogicalRangeChange(range => {
            if (range) chart.timeScale().setVisibleLogicalRange(range);
        });

        // Crosshair OHLC Update & Trendline Drawing Handler
        chart.subscribeCrosshairMove(param => {
            if (!param || !param.time || !param.seriesData) return;
            const bar = param.seriesData.get(candleSeries);
            if (bar) updateOHLCDisplay(bar);
        });

        chart.subscribeClick(param => {
            if (state.activeTool !== 'trendline' || !param.time || !param.point) return;
            const price = candleSeries.coordinateToPrice(param.point.y);
            if (price === null) return;

            const badge = document.getElementById('active-tool-badge');
            if (!state.trendlineStart) {
                state.trendlineStart = { time: param.time, value: price };
                badge.textContent = 'โหมดวาดเส้น: คลิกจุดที่ 2 บนกราฟ';
            } else {
                const line = chart.addLineSeries({
                    color: '#2962ff',
                    lineWidth: 2,
                    priceLineVisible: false,
                    lastValueVisible: false,
                });
                const pts = [state.trendlineStart, { time: param.time, value: price }].sort((a, b) => a.time - b.time);
                if (pts[0].time !== pts[1].time) {
                    line.setData(pts);
                    state.trendSeries.push(line);
                    showToast('วาดเส้น Trendline สำเร็จ', 'success');
                }
                setTool('crosshair');
            }
        });

        function updateOHLCDisplay(bar) {
            if (!bar) return;
            const dec = SYMBOL_META[state.activeSymbol].decimals;
            document.getElementById('ohlc-o').textContent = bar.open.toFixed(dec);
            document.getElementById('ohlc-h').textContent = bar.high.toFixed(dec);
            document.getElementById('ohlc-l').textContent = bar.low.toFixed(dec);
            document.getElementById('ohlc-c').textContent = bar.close.toFixed(dec);

            const diff = bar.close - bar.open;
            const pct = bar.open !== 0 ? (diff / bar.open) * 100 : 0;
            const sign = diff >= 0 ? '+' : '';
            const textStr = `${sign}${diff.toFixed(dec)} (${sign}${pct.toFixed(2)}%)`;
            const colorClass = diff >= 0 ? 'text-tv-green' : 'text-tv-red';

            const desktopChg = document.getElementById('ohlc-change');
            const mobileChg = document.getElementById('ohlc-change-mobile');
            if (desktopChg) {
                desktopChg.textContent = textStr;
                desktopChg.className = `hidden md:inline font-semibold ${colorClass}`;
            }
            if (mobileChg) {
                mobileChg.textContent = textStr;
                mobileChg.className = `md:hidden font-mono text-[10px] font-semibold tabular-nums ${colorClass}`;
            }
        }

        // ==========================================
        // 4. TECHNICAL INDICATORS & AUTO-SCANNER
        // ==========================================
        function calcEMA(data, period) {
            const k = 2 / (period + 1);
            let ema = data[0].close;
            return data.map((d, i) => {
                if (i === 0) return { time: d.time, value: ema };
                ema = d.close * k + ema * (1 - k);
                return { time: d.time, value: ema };
            });
        }

        function calcBollinger(data, period = 20, mult = 2) {
            const upper = [], lower = [];
            for (let i = 0; i < data.length; i++) {
                if (i < period - 1) continue;
                const slice = data.slice(i - period + 1, i + 1);
                const mean = slice.reduce((acc, b) => acc + b.close, 0) / period;
                const variance = slice.reduce((acc, b) => acc + Math.pow(b.close - mean, 2), 0) / period;
                const std = Math.sqrt(variance);
                upper.push({ time: data[i].time, value: mean + mult * std });
                lower.push({ time: data[i].time, value: mean - mult * std });
            }
            return { upper, lower };
        }

        function calcRSI(data, period = 14) {
            const rsi = [];
            let gains = 0, losses = 0;
            for (let i = 1; i < data.length; i++) {
                const diff = data[i].close - data[i - 1].close;
                if (i <= period) {
                    if (diff >= 0) gains += diff; else losses -= diff;
                    if (i === period) {
                        const rs = (gains / period) / ((losses / period) || 0.0001);
                        rsi.push({ time: data[i].time, value: 100 - 100 / (1 + rs) });
                    }
                } else {
                    const gain = diff >= 0 ? diff : 0;
                    const loss = diff < 0 ? -diff : 0;
                    gains = (gains * (period - 1) + gain) / period;
                    losses = (losses * (period - 1) + loss) / period;
                    const rs = gains / (losses || 0.0001);
                    rsi.push({ time: data[i].time, value: 100 - 100 / (1 + rs) });
                }
            }
            return rsi;
        }

        function clearPatternVisuals() {
            state.patternLines.forEach(line => {
                try { candleSeries.removePriceLine(line); } catch (e) {}
            });
            state.patternLines = [];
        }

        // Calculate Average True Range (ATR 14) for Dynamic Volatility-Adjusted SL/TP
        function calcATR(data, period = 14) {
            if (!data || data.length < period + 1) return 1;
            const trs = [];
            for (let i = 1; i < data.length; i++) {
                const high = data[i].high;
                const low = data[i].low;
                const prevClose = data[i - 1].close;
                const tr = Math.max(high - low, Math.abs(high - prevClose), Math.abs(low - prevClose));
                trs.push(tr);
            }
            const recentTrs = trs.slice(-period);
            return recentTrs.reduce((a, b) => a + b, 0) / recentTrs.length;
        }

        // Detect Current Market Regime (Uptrend / Downtrend / Sideways)
        function detectMarketRegime(candles, ema20, ema50, ema200, atr) {
            const curr = candles[candles.length - 1];
            const e20 = ema20[ema20.length - 1].value;
            const e50 = ema50[ema50.length - 1].value;
            const e200 = ema200[ema200.length - 1].value;
            const e20Prev = ema20[Math.max(0, ema20.length - 6)].value;

            const emaSpread = Math.abs(e20 - e50);
            const slope = e20 - e20Prev;

            if (curr.close > e200 && e20 > e50 && slope > 0 && emaSpread > atr * 0.25) {
                return { type: 'UPTREND', label: '📈 เทรนด์ขาขึ้น (Follow Buy)', color: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' };
            } else if (curr.close < e200 && e20 < e50 && slope < 0 && emaSpread > atr * 0.25) {
                return { type: 'DOWNTREND', label: '📉 เทรนด์ขาลง (Follow Sell)', color: 'text-rose-400 bg-rose-500/15 border-rose-500/30' };
            }
            return { type: 'SIDEWAYS', label: '↔️ ไซด์เวย์ (Bounce / Reversal)', color: 'text-amber-300 bg-amber-500/15 border-amber-500/30' };
        }

        // ==========================================
        // SMART MONEY CONCEPTS (ICT): FVG, iFVG, OB, LIQUIDITY SWEEP, BOS/CHoCH
        // ==========================================
        function analyzeSMCConcepts(candles, atr) {
            const result = {
                activeFVG: null,
                activeIFVG: null,
                activeOB: null,
                liquiditySweep: null,
                structureShift: null
            };
            if (!candles || candles.length < 25) return result;

            const n = candles.length;
            const curr = candles[n - 1];
            const prev = candles[n - 2];

            // 1. Scan FVG (Fair Value Gap) & iFVG (Inversion FVG) over last 35 candles
            const lookStart = Math.max(2, n - 35);
            for (let i = lookStart; i < n - 1; i++) {
                const c0 = candles[i - 2];
                const c1 = candles[i - 1];
                const c2 = candles[i];

                // Bullish FVG: c2.low > c0.high (Imbalance Gap Up)
                if (c2.low > c0.high && (c2.low - c0.high) >= atr * 0.2) {
                    const top = c2.low;
                    const bottom = c0.high;
                    // Check if inverted (closed below bottom -> becomes Bearish iFVG)
                    let invertedAt = -1;
                    for (let j = i + 1; j < n; j++) {
                        if (candles[j].close < bottom) {
                            invertedAt = j;
                            break;
                        }
                    }
                    if (invertedAt === -1) {
                        result.activeFVG = { type: 'BULL_FVG', top, bottom, mid: (top + bottom) / 2, time: c1.time };
                    } else if (invertedAt >= n - 6) {
                        result.activeIFVG = { type: 'BEAR_IFVG', top, bottom, mid: (top + bottom) / 2, time: candles[invertedAt].time };
                    }
                }

                // Bearish FVG: c2.high < c0.low (Imbalance Gap Down)
                if (c2.high < c0.low && (c0.low - c2.high) >= atr * 0.2) {
                    const top = c0.low;
                    const bottom = c2.high;
                    // Check if inverted (closed above top -> becomes Bullish iFVG)
                    let invertedAt = -1;
                    for (let j = i + 1; j < n; j++) {
                        if (candles[j].close > top) {
                            invertedAt = j;
                            break;
                        }
                    }
                    if (invertedAt === -1) {
                        result.activeFVG = { type: 'BEAR_FVG', top, bottom, mid: (top + bottom) / 2, time: c1.time };
                    } else if (invertedAt >= n - 6) {
                        result.activeIFVG = { type: 'BULL_IFVG', top, bottom, mid: (top + bottom) / 2, time: candles[invertedAt].time };
                    }
                }
            }

            // 2. Scan Order Block (OB) - Last opposing candle before strong displacement move
            for (let i = n - 3; i >= Math.max(3, n - 28); i--) {
                const obCandle = candles[i];
                const next1 = candles[i + 1];
                const next2 = candles[i + 2];
                const moveUp = next2.close - obCandle.open;
                const moveDown = obCandle.open - next2.close;

                // Bullish Order Block (Last bearish candle before strong rally)
                if (obCandle.close < obCandle.open && moveUp > atr * 1.4 && next1.close > next1.open) {
                    if (curr.low >= obCandle.low * 0.999) {
                        result.activeOB = {
                            type: 'BULL_OB',
                            top: Math.max(obCandle.open, obCandle.close),
                            bottom: obCandle.low,
                            time: obCandle.time
                        };
                        break;
                    }
                }
                // Bearish Order Block (Last bullish candle before strong drop)
                if (obCandle.close > obCandle.open && moveDown > atr * 1.4 && next1.close < next1.open) {
                    if (curr.high <= obCandle.high * 1.001) {
                        result.activeOB = {
                            type: 'BEAR_OB',
                            top: obCandle.high,
                            bottom: Math.min(obCandle.open, obCandle.close),
                            time: obCandle.time
                        };
                        break;
                    }
                }
            }

            // 3. Liquidity Sweep (Stop Hunt above previous swing high or below swing low)
            const priorSwingSlice = candles.slice(Math.max(0, n - 25), n - 2);
            if (priorSwingSlice.length > 5) {
                const prevHigh = Math.max(...priorSwingSlice.map(c => c.high));
                const prevLow = Math.min(...priorSwingSlice.map(c => c.low));

                // Bullish Liquidity Sweep (Wick swept below prevLow, closed back above prevLow)
                if ((curr.low < prevLow && curr.close > prevLow) || (prev.low < prevLow && curr.close > prevLow && curr.close > curr.open)) {
                    result.liquiditySweep = {
                        type: 'BULL_SWEEP',
                        level: prevLow,
                        stopLevel: Math.min(curr.low, prev.low)
                    };
                }
                // Bearish Liquidity Sweep (Wick swept above prevHigh, closed back below prevHigh)
                else if ((curr.high > prevHigh && curr.close < prevHigh) || (prev.high > prevHigh && curr.close < prevHigh && curr.close < curr.open)) {
                    result.liquiditySweep = {
                        type: 'BEAR_SWEEP',
                        level: prevHigh,
                        stopLevel: Math.max(curr.high, prev.high)
                    };
                }
            }

            // 4. Break of Structure (BOS) / Change of Character (CHoCH)
            const microSlice = candles.slice(Math.max(0, n - 12), n - 1);
            const microHigh = Math.max(...microSlice.map(c => c.high));
            const microLow = Math.min(...microSlice.map(c => c.low));
            if (curr.close > microHigh && prev.close <= microHigh) {
                result.structureShift = { type: 'BULL_BOS', level: microHigh };
            } else if (curr.close < microLow && prev.close >= microLow) {
                result.structureShift = { type: 'BEAR_BOS', level: microLow };
            }

            return result;
        }

        // Multi-Factor Confluence Scanner (Matches Best Strategy to Current Market Regime + SMC/ICT + ATR)
        function scanLivePatterns(candles, ema20, ema50, ema200, bb, rsiData) {
            if (!candles || candles.length < 30) return;

            const dec = SYMBOL_META[state.activeSymbol].decimals;
            const profile = TF_PROFILES[state.timeframe] || TF_PROFILES['1m'];
            const tfTag = profile.label;
            const n = candles.length;
            const curr = candles[n - 1];
            const prev = candles[n - 2];

            const atr = calcATR(candles, 14);
            const regime = detectMarketRegime(candles, ema20, ema50, ema200, atr);
            const smc = analyzeSMCConcepts(candles, atr);

            const regimeBadge = document.getElementById('regime-badge');
            if (regimeBadge) {
                regimeBadge.textContent = regime.label;
                regimeBadge.className = `px-1.5 py-0.2 rounded border font-semibold ${regime.color}`;
            }

            const currBody = Math.abs(curr.close - curr.open);
            const prevBody = Math.abs(prev.close - prev.open);
            const currRange = Math.max(curr.high - curr.low, 0.0001);
            const lowerWick = Math.min(curr.open, curr.close) - curr.low;
            const upperWick = curr.high - Math.max(curr.open, curr.close);

            // Filter out micro-noise candles smaller than 25% of ATR
            const isSignificantCandle = currRange >= atr * 0.25;

            const lastRsi = rsiData.length ? rsiData[rsiData.length - 1].value : 50;
            const lastEma20 = ema20.length ? ema20[ema20.length - 1].value : curr.close;
            const lastEma50 = ema50.length ? ema50[ema50.length - 1].value : curr.close;
            const prevEma20 = ema20.length > 1 ? ema20[ema20.length - 2].value : lastEma20;
            const prevEma50 = ema50.length > 1 ? ema50[ema50.length - 2].value : lastEma50;
            const lastBbUpper = bb.upper.length ? bb.upper[bb.upper.length - 1].value : null;
            const lastBbLower = bb.lower.length ? bb.lower[bb.lower.length - 1].value : null;

            const recentSlice = candles.slice(-profile.lookback, -1);
            const swingHigh = Math.max(...recentSlice.map(c => c.high));
            const swingLow = Math.min(...recentSlice.map(c => c.low));
            const zoneTol = Math.max(atr * 0.6, (swingHigh - swingLow) * 0.06);

            let detected = null;
            let confidence = 0;

            // Helper to compute multi-factor confidence score (72% - 98%)
            const calcConfidence = (side, baseScore, bonusConds) => {
                let score = baseScore;
                if ((side === 'BUY' && regime.type === 'UPTREND') || (side === 'SELL' && regime.type === 'DOWNTREND')) score += 9;
                if (regime.type === 'SIDEWAYS' && bonusConds.nearZone) score += 7;
                if ((side === 'BUY' && lastRsi < 55) || (side === 'SELL' && lastRsi > 45)) score += 4;
                if (currRange > atr * 0.85) score += 4;
                if (bonusConds.smcConfluence) score += 6;
                return Math.min(98, Math.max(74, score));
            };

            // PRIORITY 1: SMART MONEY CONCEPTS (ICT) - Liquidity Sweep, iFVG, Order Block, FVG Mitigation
            if (state.indicators.smc) {
                // 1. Liquidity Sweep (Stop Hunt Reversal)
                if (smc.liquiditySweep && smc.liquiditySweep.type === 'BULL_SWEEP' && curr.close > curr.open) {
                    const risk = Math.max(curr.close - smc.liquiditySweep.stopLevel + atr * 0.25, atr * 0.8);
                    confidence = calcConfidence('BUY', 84, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_SWEEP_BUY_${curr.time}`,
                        name: `[${tfTag}] ICT Liquidity Sweep (กวาดสภาพคล่องขาขึ้น)`,
                        short: `${tfTag} LIQ SWEEP`,
                        side: 'BUY',
                        color: '#6366f1',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (smc.liquiditySweep && smc.liquiditySweep.type === 'BEAR_SWEEP' && curr.close < curr.open) {
                    const risk = Math.max(smc.liquiditySweep.stopLevel - curr.close + atr * 0.25, atr * 0.8);
                    confidence = calcConfidence('SELL', 84, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_SWEEP_SELL_${curr.time}`,
                        name: `[${tfTag}] ICT Liquidity Sweep (กวาดสภาพคล่องขาลง)`,
                        short: `${tfTag} LIQ SWEEP`,
                        side: 'SELL',
                        color: '#6366f1',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
                // 2. Inversion Fair Value Gap (iFVG Retest)
                else if (smc.activeIFVG && smc.activeIFVG.type === 'BULL_IFVG' && curr.low <= smc.activeIFVG.top && curr.close > smc.activeIFVG.bottom && curr.close > curr.open) {
                    const risk = Math.max(curr.close - smc.activeIFVG.bottom + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('BUY', 83, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_IFVG_BUY_${curr.time}`,
                        name: `[${tfTag}] ICT Bullish iFVG (โซนกลับตัว Inversion FVG)`,
                        short: `${tfTag} BULL iFVG`,
                        side: 'BUY',
                        color: '#8b5cf6',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (smc.activeIFVG && smc.activeIFVG.type === 'BEAR_IFVG' && curr.high >= smc.activeIFVG.bottom && curr.close < smc.activeIFVG.top && curr.close < curr.open) {
                    const risk = Math.max(smc.activeIFVG.top - curr.close + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('SELL', 83, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_IFVG_SELL_${curr.time}`,
                        name: `[${tfTag}] ICT Bearish iFVG (โซนกลับตัว Inversion FVG)`,
                        short: `${tfTag} BEAR iFVG`,
                        side: 'SELL',
                        color: '#8b5cf6',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
                // 3. Order Block (OB) Tap & Rejection
                else if (smc.activeOB && smc.activeOB.type === 'BULL_OB' && curr.low <= smc.activeOB.top && curr.close > smc.activeOB.bottom && curr.close > curr.open && regime.type !== 'DOWNTREND') {
                    const risk = Math.max(curr.close - smc.activeOB.bottom + atr * 0.25, atr * 0.8);
                    confidence = calcConfidence('BUY', 82, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_OB_BUY_${curr.time}`,
                        name: `[${tfTag}] Bullish Order Block (โซนรายใหญ่เข้าซื้อ OB)`,
                        short: `${tfTag} BULL OB`,
                        side: 'BUY',
                        color: '#06b6d4',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (smc.activeOB && smc.activeOB.type === 'BEAR_OB' && curr.high >= smc.activeOB.bottom && curr.close < smc.activeOB.top && curr.close < curr.open && regime.type !== 'UPTREND') {
                    const risk = Math.max(smc.activeOB.top - curr.close + atr * 0.25, atr * 0.8);
                    confidence = calcConfidence('SELL', 82, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_OB_SELL_${curr.time}`,
                        name: `[${tfTag}] Bearish Order Block (โซนรายใหญ่เทขาย OB)`,
                        short: `${tfTag} BEAR OB`,
                        side: 'SELL',
                        color: '#06b6d4',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
                // 4. Fair Value Gap (FVG) Fill & Bounce
                else if (smc.activeFVG && smc.activeFVG.type === 'BULL_FVG' && curr.low <= smc.activeFVG.top && curr.close > smc.activeFVG.bottom && curr.close > curr.open && regime.type !== 'DOWNTREND') {
                    const risk = Math.max(curr.close - smc.activeFVG.bottom + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('BUY', 80, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_FVG_BUY_${curr.time}`,
                        name: `[${tfTag}] Bullish FVG Mitigation (ย่อเติมช่องว่าง FVG)`,
                        short: `${tfTag} BULL FVG`,
                        side: 'BUY',
                        color: '#3b82f6',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (smc.activeFVG && smc.activeFVG.type === 'BEAR_FVG' && curr.high >= smc.activeFVG.bottom && curr.close < smc.activeFVG.top && curr.close < curr.open && regime.type !== 'UPTREND') {
                    const risk = Math.max(smc.activeFVG.top - curr.close + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('SELL', 80, { nearZone: true, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_FVG_SELL_${curr.time}`,
                        name: `[${tfTag}] Bearish FVG Mitigation (เด้งเติมช่องว่าง FVG)`,
                        short: `${tfTag} BEAR FVG`,
                        side: 'SELL',
                        color: '#3b82f6',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
                // 5. Break of Structure (BOS) Momentum
                else if (smc.structureShift && smc.structureShift.type === 'BULL_BOS' && isSignificantCandle && regime.type === 'UPTREND') {
                    const risk = Math.max(curr.close - curr.low + atr * 0.4, atr * 0.9);
                    confidence = calcConfidence('BUY', 79, { nearZone: false, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_BOS_BUY_${curr.time}`,
                        name: `[${tfTag}] Bullish BOS (เบรกทำลายโครงสร้างขาขึ้น)`,
                        short: `${tfTag} BULL BOS`,
                        side: 'BUY',
                        color: '#10b981',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (smc.structureShift && smc.structureShift.type === 'BEAR_BOS' && isSignificantCandle && regime.type === 'DOWNTREND') {
                    const risk = Math.max(curr.high - curr.close + atr * 0.4, atr * 0.9);
                    confidence = calcConfidence('SELL', 79, { nearZone: false, smcConfluence: true });
                    detected = {
                        key: `${tfTag}_ICT_BOS_SELL_${curr.time}`,
                        name: `[${tfTag}] Bearish BOS (เบรกทำลายโครงสร้างขาลง)`,
                        short: `${tfTag} BEAR BOS`,
                        side: 'SELL',
                        color: '#f43f5e',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
            }

            // PRIORITY 2: Trend-Pullback & Breakout Setups (Best in UPTREND / DOWNTREND)
            if (!detected && regime.type === 'UPTREND' && isSignificantCandle) {
                // Pullback bounce off EMA20/EMA50 dynamic support in Uptrend
                if (curr.low <= lastEma20 * 1.001 && curr.close > lastEma20 && curr.close > curr.open && lastRsi < profile.rsiOB) {
                    const sl = Math.min(curr.low, lastEma50) - atr * 0.4;
                    const risk = Math.max(curr.close - sl, atr * 0.8);
                    confidence = calcConfidence('BUY', 80, { nearZone: true });
                    detected = {
                        key: `${tfTag}_TREND_PULLBACK_BUY_${curr.time}`,
                        name: `[${tfTag}] EMA Trend Pullback (ย่อซื้อตามเทรนด์ขาขึ้น)`,
                        short: `${tfTag} TREND PULLBACK`,
                        side: 'BUY',
                        color: '#089981',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                }
            } else if (!detected && regime.type === 'DOWNTREND' && isSignificantCandle) {
                // Pullback rejection off EMA20/EMA50 dynamic resistance in Downtrend
                if (curr.high >= lastEma20 * 0.999 && curr.close < lastEma20 && curr.close < curr.open && lastRsi > profile.rsiOS) {
                    const sl = Math.max(curr.high, lastEma50) + atr * 0.4;
                    const risk = Math.max(sl - curr.close, atr * 0.8);
                    confidence = calcConfidence('SELL', 80, { nearZone: true });
                    detected = {
                        key: `${tfTag}_TREND_PULLBACK_SELL_${curr.time}`,
                        name: `[${tfTag}] EMA Trend Pullback (เด้งขายตามเทรนด์ขาลง)`,
                        short: `${tfTag} TREND PULLBACK`,
                        side: 'SELL',
                        color: '#f23645',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
            }

            // B. High-Conviction Candlestick Reversal / Continuation (Filtered against fighting strong trends)
            if (!detected && isSignificantCandle) {
                // 1. Bullish Engulfing (Allowed in Uptrend or Sideways, or Oversold Down)
                if (prev.close < prev.open && curr.close > curr.open && curr.close >= prev.open && curr.open <= prev.close && currBody > prevBody * profile.bodyMult) {
                    if (regime.type !== 'DOWNTREND' || lastRsi <= profile.rsiOS) {
                        const risk = Math.max(curr.close - Math.min(curr.low, prev.low) + atr * 0.25, atr * 0.8);
                        confidence = calcConfidence('BUY', 78, { nearZone: Math.abs(curr.low - swingLow) <= zoneTol });
                        detected = {
                            key: `${tfTag}_BULL_ENGULF_${curr.time}`,
                            name: `[${tfTag}] Bullish Engulfing (แท่งเทียนกลืนกินขาขึ้น)`,
                            short: `${tfTag} BULL ENGULF`,
                            side: 'BUY',
                            color: '#089981',
                            entry: curr.close,
                            sl: curr.close - risk,
                            tp: curr.close + risk * profile.rr
                        };
                    }
                }
                // 2. Bearish Engulfing (Allowed in Downtrend or Sideways, or Overbought Up)
                else if (prev.close > prev.open && curr.close < curr.open && curr.open >= prev.close && curr.close <= prev.open && currBody > prevBody * profile.bodyMult) {
                    if (regime.type !== 'UPTREND' || lastRsi >= profile.rsiOB) {
                        const risk = Math.max(Math.max(curr.high, prev.high) - curr.close + atr * 0.25, atr * 0.8);
                        confidence = calcConfidence('SELL', 78, { nearZone: Math.abs(curr.high - swingHigh) <= zoneTol });
                        detected = {
                            key: `${tfTag}_BEAR_ENGULF_${curr.time}`,
                            name: `[${tfTag}] Bearish Engulfing (แท่งเทียนกลืนกินขาลง)`,
                            short: `${tfTag} BEAR ENGULF`,
                            side: 'SELL',
                            color: '#f23645',
                            entry: curr.close,
                            sl: curr.close + risk,
                            tp: curr.close - risk * profile.rr
                        };
                    }
                }
                // 3. Hammer Pin Bar (Strong lower wick rejection)
                else if (lowerWick > currBody * profile.wickMult && upperWick < currRange * 0.25 && (regime.type !== 'DOWNTREND' || lastRsi <= profile.rsiOS + 5)) {
                    const risk = Math.max(curr.close - curr.low + atr * 0.2, atr * 0.75);
                    confidence = calcConfidence('BUY', 76, { nearZone: Math.abs(curr.low - swingLow) <= zoneTol });
                    detected = {
                        key: `${tfTag}_BULL_PIN_${curr.time}`,
                        name: `[${tfTag}] Hammer Pin Bar (หางยาวปฏิเสธราคาลง)`,
                        short: `${tfTag} HAMMER`,
                        side: 'BUY',
                        color: '#089981',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                }
                // 4. Shooting Star Pin Bar (Strong upper wick rejection)
                else if (upperWick > currBody * profile.wickMult && lowerWick < currRange * 0.25 && (regime.type !== 'UPTREND' || lastRsi >= profile.rsiOB - 5)) {
                    const risk = Math.max(curr.high - curr.close + atr * 0.2, atr * 0.75);
                    confidence = calcConfidence('SELL', 76, { nearZone: Math.abs(curr.high - swingHigh) <= zoneTol });
                    detected = {
                        key: `${tfTag}_BEAR_PIN_${curr.time}`,
                        name: `[${tfTag}] Shooting Star (หางยาวปฏิเสธราคาขึ้น)`,
                        short: `${tfTag} SHOOTING STAR`,
                        side: 'SELL',
                        color: '#f23645',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
            }

            // C. EMA Golden / Death Cross & Mean Reversion (BB / RSI / S&R)
            if (!detected) {
                if (prevEma20 <= prevEma50 && lastEma20 > lastEma50) {
                    const risk = Math.max(curr.close - swingLow, atr * 1.1);
                    confidence = calcConfidence('BUY', 81, { nearZone: false });
                    detected = {
                        key: `${tfTag}_GOLDEN_CROSS_${curr.time}`,
                        name: `[${tfTag}] EMA Golden Cross (เส้นค่าเฉลี่ยตัดขึ้น)`,
                        short: `${tfTag} GOLDEN CROSS`,
                        side: 'BUY',
                        color: '#fbbf24',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * (profile.rr * 0.9)
                    };
                } else if (prevEma20 >= prevEma50 && lastEma20 < lastEma50) {
                    const risk = Math.max(swingHigh - curr.close, atr * 1.1);
                    confidence = calcConfidence('SELL', 81, { nearZone: false });
                    detected = {
                        key: `${tfTag}_DEATH_CROSS_${curr.time}`,
                        name: `[${tfTag}] EMA Death Cross (เส้นค่าเฉลี่ยตัดลง)`,
                        short: `${tfTag} DEATH CROSS`,
                        side: 'SELL',
                        color: '#a855f7',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * (profile.rr * 0.9)
                    };
                } else if (lastBbLower && curr.low <= lastBbLower && curr.close > curr.open && regime.type !== 'DOWNTREND') {
                    const risk = Math.max(curr.close - curr.low + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('BUY', 77, { nearZone: true });
                    detected = {
                        key: `${tfTag}_BB_BOUNCE_LOW_${curr.time}`,
                        name: `[${tfTag}] Bollinger Lower Bounce (เด้งขอบล่าง BB)`,
                        short: `${tfTag} BB BOUNCE`,
                        side: 'BUY',
                        color: '#22d3ee',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: Math.max(lastEma20, curr.close + risk * 1.2)
                    };
                } else if (lastBbUpper && curr.high >= lastBbUpper && curr.close < curr.open && regime.type !== 'UPTREND') {
                    const risk = Math.max(curr.high - curr.close + atr * 0.3, atr * 0.8);
                    confidence = calcConfidence('SELL', 77, { nearZone: true });
                    detected = {
                        key: `${tfTag}_BB_REJECT_HIGH_${curr.time}`,
                        name: `[${tfTag}] Bollinger Upper Reject (ชนขอบบน BB)`,
                        short: `${tfTag} BB REJECT`,
                        side: 'SELL',
                        color: '#22d3ee',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: Math.min(lastEma20, curr.close - risk * 1.2)
                    };
                } else if (lastRsi <= profile.rsiOS && curr.close > curr.open) {
                    const risk = Math.max(curr.close - curr.low + atr * 0.35, atr * 0.85);
                    confidence = calcConfidence('BUY', 75, { nearZone: Math.abs(curr.low - swingLow) <= zoneTol });
                    detected = {
                        key: `${tfTag}_RSI_OS_${curr.time}`,
                        name: `[${tfTag}] RSI Oversold Reversal (${lastRsi.toFixed(1)})`,
                        short: `${tfTag} RSI OVERSOLD`,
                        side: 'BUY',
                        color: '#089981',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: Math.max(lastEma20, curr.close + risk * 1.3)
                    };
                } else if (lastRsi >= profile.rsiOB && curr.close < curr.open) {
                    const risk = Math.max(curr.high - curr.close + atr * 0.35, atr * 0.85);
                    confidence = calcConfidence('SELL', 75, { nearZone: Math.abs(curr.high - swingHigh) <= zoneTol });
                    detected = {
                        key: `${tfTag}_RSI_OB_${curr.time}`,
                        name: `[${tfTag}] RSI Overbought Reversal (${lastRsi.toFixed(1)})`,
                        short: `${tfTag} RSI OVERBOUGHT`,
                        side: 'SELL',
                        color: '#f23645',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: Math.min(lastEma20, curr.close - risk * 1.3)
                    };
                } else if (Math.abs(curr.low - swingLow) <= zoneTol && curr.close > curr.open && regime.type !== 'DOWNTREND') {
                    const risk = Math.max(curr.close - swingLow + atr * 0.3, atr * 0.85);
                    confidence = calcConfidence('BUY', 79, { nearZone: true });
                    detected = {
                        key: `${tfTag}_SUP_BOUNCE_${curr.time}`,
                        name: `[${tfTag}] Key Support Bounce (เด้งแนวรับสำคัญ)`,
                        short: `${tfTag} SUPPORT`,
                        side: 'BUY',
                        color: '#10b981',
                        entry: curr.close,
                        sl: curr.close - risk,
                        tp: curr.close + risk * profile.rr
                    };
                } else if (Math.abs(curr.high - swingHigh) <= zoneTol && curr.close < curr.open && regime.type !== 'UPTREND') {
                    const risk = Math.max(swingHigh - curr.close + atr * 0.3, atr * 0.85);
                    confidence = calcConfidence('SELL', 79, { nearZone: true });
                    detected = {
                        key: `${tfTag}_RES_REJECT_${curr.time}`,
                        name: `[${tfTag}] Key Resistance Reject (ชนแนวต้านสำคัญ)`,
                        short: `${tfTag} RESISTANCE`,
                        side: 'SELL',
                        color: '#f43f5e',
                        entry: curr.close,
                        sl: curr.close + risk,
                        tp: curr.close - risk * profile.rr
                    };
                }
            }

            const badgeEl = document.getElementById('val-pattern');

            // If pattern is NO LONGER valid on current candle -> Auto-Vanish immediately!
            if (!detected) {
                if (state.patternLines.length > 0 || state.lastDetectedKey !== '') {
                    clearPatternVisuals();
                    candleSeries.setMarkers([]);
                    state.lastDetectedKey = '';
                }
                if (badgeEl) {
                    const smcHint = state.indicators.smc && smc.activeFVG ? ` • พบโซน ${smc.activeFVG.type === 'BULL_FVG' ? 'Bull FVG' : 'Bear FVG'}` : '';
                    badgeEl.textContent = `กรองสัญญาณหลอก (ATR: ${atr.toFixed(dec)})${smcHint} • รอจังหวะเข้าเงื่อนไข`;
                    badgeEl.className = 'px-1.5 py-0.2 rounded bg-tv-panel text-tv-muted font-medium';
                }
                return;
            }

            // Pattern matches! Draw Marker & Dynamic ATR-Adjusted Entry/TP/SL lines on chart
            clearPatternVisuals();

            candleSeries.setMarkers([{
                time: curr.time,
                position: detected.side === 'BUY' ? 'belowBar' : 'aboveBar',
                color: detected.color,
                shape: detected.side === 'BUY' ? 'arrowUp' : 'arrowDown',
                text: `${detected.short} (${confidence}%)`
            }]);

            const entryLine = candleSeries.createPriceLine({
                price: detected.entry,
                color: detected.color,
                lineWidth: 2,
                lineStyle: LightweightCharts.LineStyle.Solid,
                axisLabelVisible: true,
                title: `⚡ ${detected.short} [${confidence}%]`
            });

            const tpLine = candleSeries.createPriceLine({
                price: detected.tp,
                color: '#10b981',
                lineWidth: 1,
                lineStyle: LightweightCharts.LineStyle.Dotted,
                axisLabelVisible: true,
                title: `🎯 TP (ATR)`
            });

            const slLine = candleSeries.createPriceLine({
                price: detected.sl,
                color: '#f43f5e',
                lineWidth: 1,
                lineStyle: LightweightCharts.LineStyle.Dotted,
                axisLabelVisible: true,
                title: `🛡️ SL (ATR)`
            });

            state.patternLines.push(entryLine, tpLine, slLine);

            if (badgeEl) {
                badgeEl.textContent = `${detected.name} • แม่นยำ ${confidence}% (${detected.side} @ ${detected.entry.toFixed(dec)})`;
                badgeEl.className = detected.side === 'BUY'
                    ? 'px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold animate-pulse'
                    : 'px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold animate-pulse';
            }

            if (state.lastDetectedKey !== detected.key) {
                state.lastDetectedKey = detected.key;
                showToast(`🎯 สัญญาณแม่นยำ ${confidence}%: ${detected.name}`, detected.side === 'BUY' ? 'success' : 'error');
            }
        }

        function updateAllIndicators() {
            const candles = state.candles;
            if (!candles || candles.length === 0) return;
            const dec = SYMBOL_META[state.activeSymbol].decimals;

            // 1. EMA 20 / 50 / 200
            const ema20 = calcEMA(candles, 20);
            const ema50 = calcEMA(candles, 50);
            const ema200 = calcEMA(candles, 200);

            document.getElementById('ema-legend').style.display = state.indicators.ema ? 'flex' : 'none';
            if (state.indicators.ema) {
                ema20Series.setData(ema20);
                ema50Series.setData(ema50);
                ema200Series.setData(ema200);
                document.getElementById('val-ema20').textContent = ema20[ema20.length - 1].value.toFixed(dec);
                document.getElementById('val-ema50').textContent = ema50[ema50.length - 1].value.toFixed(dec);
                document.getElementById('val-ema200').textContent = ema200[ema200.length - 1].value.toFixed(dec);
            } else {
                ema20Series.setData([]);
                ema50Series.setData([]);
                ema200Series.setData([]);
            }

            // 2. Bollinger Bands
            const bb = calcBollinger(candles, 20, 2);
            document.getElementById('bb-legend').style.display = state.indicators.bb ? 'flex' : 'none';
            if (state.indicators.bb && bb.upper.length > 0) {
                bbUpperSeries.setData(bb.upper);
                bbLowerSeries.setData(bb.lower);
                const u = bb.upper[bb.upper.length - 1].value.toFixed(dec);
                const l = bb.lower[bb.lower.length - 1].value.toFixed(dec);
                document.getElementById('val-bb').textContent = `${u} / ${l}`;
            } else {
                bbUpperSeries.setData([]);
                bbLowerSeries.setData([]);
            }

            // 3. RSI (14)
            const rsiData = calcRSI(candles, 14);
            document.getElementById('rsi-pane').style.display = state.indicators.rsi ? 'block' : 'none';
            document.getElementById('rsi-legend').style.display = state.indicators.rsi ? 'flex' : 'none';
            if (state.indicators.rsi && rsiData.length > 0) {
                rsiSeries.setData(rsiData);
                const lastRsi = rsiData[rsiData.length - 1].value;
                document.getElementById('val-rsi').textContent = lastRsi.toFixed(1);
                document.getElementById('rsi-pane-val').textContent = lastRsi.toFixed(1);

                const zoneBadge = document.getElementById('rsi-zone-badge');
                if (lastRsi >= 70) {
                    zoneBadge.textContent = 'OVERBOUGHT';
                    zoneBadge.className = 'px-1 rounded text-[9px] bg-rose-500/20 text-rose-400 font-bold';
                } else if (lastRsi <= 30) {
                    zoneBadge.textContent = 'OVERSOLD';
                    zoneBadge.className = 'px-1 rounded text-[9px] bg-emerald-500/20 text-emerald-400 font-bold';
                } else {
                    zoneBadge.textContent = 'NEUTRAL';
                    zoneBadge.className = 'px-1 rounded text-[9px] bg-tv-panel text-tv-muted';
                }
            }

            // 4. Auto Support & Resistance (S/R)
            state.srLines.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) {} });
            state.srLines = [];
            if (state.indicators.sr && candles.length >= 20) {
                const recent = candles.slice(-50);
                const resPrice = Math.max(...recent.map(c => c.high));
                const supPrice = Math.min(...recent.map(c => c.low));
                state.srLines.push(
                    candleSeries.createPriceLine({ price: resPrice, color: 'rgba(242, 54, 69, 0.7)', lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: 'Resistance' }),
                    candleSeries.createPriceLine({ price: supPrice, color: 'rgba(8, 153, 129, 0.7)', lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: 'Support' })
                );
            }

            // 5. Auto Fibonacci Retracement
            state.fibLines.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) {} });
            state.fibLines = [];
            if (state.indicators.fib && candles.length >= 30) {
                const recent = candles.slice(-80);
                const high = Math.max(...recent.map(c => c.high));
                const low = Math.min(...recent.map(c => c.low));
                const diff = high - low;
                const levels = [
                    { ratio: 0.382, label: 'Fib 38.2%', color: 'rgba(236, 72, 153, 0.6)' },
                    { ratio: 0.5, label: 'Fib 50.0%', color: 'rgba(236, 72, 153, 0.7)' },
                    { ratio: 0.618, label: 'Fib 61.8% (Golden)', color: 'rgba(245, 158, 11, 0.85)' }
                ];
                levels.forEach(lv => {
                    state.fibLines.push(candleSeries.createPriceLine({
                        price: high - diff * lv.ratio,
                        color: lv.color,
                        lineWidth: 1,
                        lineStyle: LightweightCharts.LineStyle.Dotted,
                        axisLabelVisible: true,
                        title: lv.label
                    }));
                });
            }

            // 6. Smart Money Concepts (ICT): Active FVG, iFVG, Order Block (OB) Zone Lines
            state.smcLines.forEach(l => { try { candleSeries.removePriceLine(l); } catch (e) {} });
            state.smcLines = [];
            if (state.indicators.smc && candles.length >= 25) {
                const atr = calcATR(candles, 14);
                const smc = analyzeSMCConcepts(candles, atr);

                if (smc.activeFVG) {
                    const isBull = smc.activeFVG.type === 'BULL_FVG';
                    const fvgColor = isBull ? 'rgba(59, 130, 246, 0.75)' : 'rgba(249, 115, 22, 0.75)';
                    state.smcLines.push(
                        candleSeries.createPriceLine({ price: smc.activeFVG.top, color: fvgColor, lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: `${isBull ? 'Bull' : 'Bear'} FVG Top` }),
                        candleSeries.createPriceLine({ price: smc.activeFVG.bottom, color: fvgColor, lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dashed, axisLabelVisible: true, title: `${isBull ? 'Bull' : 'Bear'} FVG Low` })
                    );
                }

                if (smc.activeIFVG) {
                    const isBull = smc.activeIFVG.type === 'BULL_IFVG';
                    const ifvgColor = 'rgba(139, 92, 246, 0.85)';
                    state.smcLines.push(
                        candleSeries.createPriceLine({ price: smc.activeIFVG.mid, color: ifvgColor, lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Dotted, axisLabelVisible: true, title: `${isBull ? 'Bull' : 'Bear'} iFVG Zone` })
                    );
                }

                if (smc.activeOB) {
                    const isBull = smc.activeOB.type === 'BULL_OB';
                    const obColor = 'rgba(6, 182, 212, 0.85)';
                    state.smcLines.push(
                        candleSeries.createPriceLine({ price: isBull ? smc.activeOB.top : smc.activeOB.bottom, color: obColor, lineWidth: 1, lineStyle: LightweightCharts.LineStyle.Solid, axisLabelVisible: true, title: `${isBull ? 'Bullish OB' : 'Bearish OB'}` })
                    );
                }
            }

            // 7. Run Live Pattern Auto-Scanner (Shows when matched, vanishes when invalidated)
            scanLivePatterns(candles, ema20, ema50, ema200, bb, rsiData);
        }

        function generateFallbackCandles(symbol, tf) {
            const basePrice = symbol === 'BTCUSDT' ? 96450.00 : 2745.50;
            const volatility = symbol === 'BTCUSDT' ? 120 : 3.5;
            const tfSeconds = { '1m': 60, '5m': 300, '15m': 900, '30m': 1800, '1h': 3600, '4h': 14400, '1d': 86400 }[tf] || 60;
            const nowSec = Math.floor(Date.now() / 1000);
            const candles = [];
            const volumes = [];
            let price = basePrice - (volatility * 15);

            for (let i = 250; i >= 0; i--) {
                const time = nowSec - (i * tfSeconds);
                const change = (Math.random() - 0.48) * volatility;
                const open = price;
                const close = open + change;
                const high = Math.max(open, close) + Math.random() * (volatility * 0.6);
                const low = Math.min(open, close) - Math.random() * (volatility * 0.6);
                const vol = Math.random() * 100 + 20;

                candles.push({ time, open, high, low, close });
                volumes.push({
                    time,
                    value: vol,
                    color: close >= open ? 'rgba(8, 153, 129, 0.35)' : 'rgba(242, 54, 69, 0.35)'
                });
                price = close;
            }
            return { candles, volumes };
        }

        function startFallbackTicker() {
            if (state.simInterval) clearInterval(state.simInterval);
            // Initialize both prices if 0
            if (state.prices.BTCUSDT.bid === 0) updateMarketWatchPrice('BTCUSDT', 96450.00, 1.45);
            if (state.prices.PAXGUSDT.bid === 0) updateMarketWatchPrice('PAXGUSDT', 2745.50, 0.62);

            state.simInterval = setInterval(() => {
                // Update BTC 24/7
                const btcLast = state.prices.BTCUSDT.bid || 96450;
                const btcNew = btcLast + (Math.random() - 0.5) * 25;
                updateMarketWatchPrice('BTCUSDT', btcNew, 1.45);

                // Update XAU only if Gold Market is Open
                if (isGoldMarketOpen()) {
                    const xauLast = state.prices.PAXGUSDT.bid || 2745.50;
                    const xauNew = xauLast + (Math.random() - 0.5) * 0.8;
                    updateMarketWatchPrice('PAXGUSDT', xauNew, 0.62);
                }

                // Update active chart last candle if open
                if (isSymbolOpen(state.activeSymbol) && state.candles.length > 0) {
                    const lastBar = { ...state.candles[state.candles.length - 1] };
                    const newPrice = state.prices[state.activeSymbol].bid;
                    lastBar.close = newPrice;
                    lastBar.high = Math.max(lastBar.high, newPrice);
                    lastBar.low = Math.min(lastBar.low, newPrice);
                    state.candles[state.candles.length - 1] = lastBar;
                    candleSeries.update(lastBar);
                    updateOHLCDisplay(lastBar);
                    updateAllIndicators();
                }
            }, 1000);
        }

        async function loadHistoricalData(symbol, tf) {
            const loader = document.getElementById('chart-loader');
            loader.classList.remove('hidden');

            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 4500);
                const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${tf}&limit=250`, { signal: controller.signal });
                clearTimeout(timeoutId);

                if (!res.ok) throw new Error('API Error');
                const data = await res.json();

                state.isFallbackMode = false;
                const candles = [];
                const volumes = [];

                data.forEach(d => {
                    const time = Math.floor(d[0] / 1000);
                    const open = parseFloat(d[1]);
                    const high = parseFloat(d[2]);
                    const low = parseFloat(d[3]);
                    const close = parseFloat(d[4]);
                    const vol = parseFloat(d[5]);

                    candles.push({ time, open, high, low, close });
                    volumes.push({
                        time,
                        value: vol,
                        color: close >= open ? 'rgba(8, 153, 129, 0.35)' : 'rgba(242, 54, 69, 0.35)'
                    });
                });

                state.candles = candles;
                candleSeries.setData(candles);
                volumeSeries.setData(volumes);
                updateAllIndicators();

                const lastBar = candles[candles.length - 1];
                updateOHLCDisplay(lastBar);
                updateMarketWatchPrice(symbol, lastBar.close);

                chart.timeScale().fitContent();
                connectKlineWebSocket(symbol, tf);
            } catch (err) {
                // Fallback to realistic live simulation if external API is unreachable
                state.isFallbackMode = true;
                const { candles, volumes } = generateFallbackCandles(symbol, tf);
                state.candles = candles;
                candleSeries.setData(candles);
                volumeSeries.setData(volumes);
                updateAllIndicators();

                const lastBar = candles[candles.length - 1];
                updateOHLCDisplay(lastBar);
                updateMarketWatchPrice(symbol, lastBar.close);
                chart.timeScale().fitContent();
                startFallbackTicker();
            } finally {
                loader.classList.add('hidden');
                updateMarketStatusUI();
            }
        }

        function connectKlineWebSocket(symbol, tf) {
            if (state.wsKline) {
                state.wsKline.close();
                state.wsKline = null;
            }

            if (!isSymbolOpen(symbol)) return;

            try {
                const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@kline_${tf}`);
                ws.onmessage = (event) => {
                    if (!isSymbolOpen(symbol)) {
                        ws.close();
                        return;
                    }
                    const msg = JSON.parse(event.data);
                    const k = msg.k;
                    const bar = {
                        time: Math.floor(k.t / 1000),
                        open: parseFloat(k.o),
                        high: parseFloat(k.h),
                        low: parseFloat(k.l),
                        close: parseFloat(k.c),
                    };

                    candleSeries.update(bar);
                    volumeSeries.update({
                        time: bar.time,
                        value: parseFloat(k.v),
                        color: bar.close >= bar.open ? 'rgba(8, 153, 129, 0.35)' : 'rgba(242, 54, 69, 0.35)'
                    });

                    if (state.candles.length > 0 && state.candles[state.candles.length - 1].time === bar.time) {
                        state.candles[state.candles.length - 1] = bar;
                    } else {
                        state.candles.push(bar);
                    }
                    updateOHLCDisplay(bar);
                    updateAllIndicators();
                };
                ws.onerror = () => startFallbackTicker();
                state.wsKline = ws;
            } catch (e) {
                startFallbackTicker();
            }
        }

        function connectMarketWatchStreams() {
            try {
                const ws = new WebSocket('wss://stream.binance.com:9443/stream?streams=btcusdt@ticker/paxgusdt@ticker');
                ws.onmessage = (event) => {
                    const payload = JSON.parse(event.data);
                    const data = payload.data;
                    if (!data) return;
                    const sym = data.s;
                    const price = parseFloat(data.c);
                    const pct = parseFloat(data.P);

                    if (sym === 'PAXGUSDT' && !isGoldMarketOpen()) return;
                    updateMarketWatchPrice(sym, price, pct);
                };
                ws.onerror = () => startFallbackTicker();
                state.wsTicker = ws;
            } catch (e) {
                startFallbackTicker();
            }
        }

        function updateMarketWatchPrice(sym, price, pctChange = null) {
            const meta = SYMBOL_META[sym];
            const spread = state.prices[sym].spread;
            const prevBid = state.prices[sym].bid;

            const bid = price;
            const ask = price + spread;

            state.prices[sym].bid = bid;
            state.prices[sym].ask = ask;
            if (pctChange !== null) state.prices[sym].changePct = pctChange;

            const bidEl = document.getElementById(`mw-bid-${sym}`);
            const askEl = document.getElementById(`mw-ask-${sym}`);
            const chgEl = document.getElementById(`mw-chg-${sym}`);

            const colorClass = bid >= prevBid ? 'text-tv-green' : 'text-tv-red';
            if (bidEl) {
                bidEl.textContent = bid.toFixed(meta.decimals);
                bidEl.className = `col-span-4 text-right font-mono text-xs font-semibold tabular-nums ${colorClass}`;
            }
            if (askEl) {
                askEl.textContent = ask.toFixed(meta.decimals);
                askEl.className = `col-span-4 text-right font-mono text-xs font-semibold tabular-nums ${colorClass}`;
            }
            if (chgEl && pctChange !== null) {
                const sign = pctChange >= 0 ? '+' : '';
                chgEl.textContent = `${sign}${pctChange.toFixed(2)}%`;
                chgEl.className = `text-[10px] font-mono ${pctChange >= 0 ? 'text-tv-green' : 'text-tv-red'}`;
            }

            if (sym === state.activeSymbol) {
                document.getElementById('btn-sell-price').textContent = bid.toFixed(meta.decimals);
                document.getElementById('btn-buy-price').textContent = ask.toFixed(meta.decimals);
            }

            renderPositions();
        }

        // ==========================================
        // 5. MT5 ONE-CLICK TRADING & POSITIONS
        // ==========================================
        function adjustLot(delta) {
            const input = document.getElementById('lot-input');
            let val = parseFloat(input.value) || 0.01;
            val = Math.max(0.01, Math.round((val + delta) * 100) / 100);
            input.value = val.toFixed(2);
        }

        function placeOrder(side) {
            const sym = state.activeSymbol;
            if (!isSymbolOpen(sym)) {
                showToast('ไม่สามารถเปิดออเดอร์ได้ เนื่องจากตลาดปิดทำการ', 'error');
                return;
            }

            const lot = parseFloat(document.getElementById('lot-input').value) || 0.10;
            const entryPrice = side === 'BUY' ? state.prices[sym].ask : state.prices[sym].bid;

            if (!entryPrice || entryPrice <= 0) {
                showToast('กรุณารอสักครู่ กำลังโหลดราคาตลาด...', 'error');
                return;
            }

            const pos = {
                id: Date.now(),
                symbol: sym,
                side,
                lot,
                entryPrice,
                line: null
            };

            pos.line = candleSeries.createPriceLine({
                price: entryPrice,
                color: side === 'BUY' ? '#2962ff' : '#f23645',
                lineWidth: 1,
                lineStyle: LightweightCharts.LineStyle.Dashed,
                axisLabelVisible: true,
                title: `${side} ${lot} @ ${entryPrice.toFixed(2)}`,
            });

            state.positions.push(pos);
            renderPositions();
            showToast(`เปิดออเดอร์ ${side} ${SYMBOL_META[sym].short} (${lot} Lot) ที่ ${entryPrice.toFixed(2)}`, 'success');
        }

        function closePosition(id) {
            const idx = state.positions.findIndex(p => p.id === id);
            if (idx === -1) return;

            const pos = state.positions[idx];
            if (!isSymbolOpen(pos.symbol)) {
                showToast('ไม่สามารถปิดออเดอร์ได้ เนื่องจากตลาดปิดทำการ', 'error');
                return;
            }

            if (pos.line) candleSeries.removePriceLine(pos.line);
            const pnl = calculatePositionPnL(pos);
            state.positions.splice(idx, 1);
            renderPositions();
            showToast(`ปิดออเดอร์ ${pos.side} ${SYMBOL_META[pos.symbol].short} | กำไร/ขาดทุน: ${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)}`, pnl >= 0 ? 'success' : 'error');
        }

        function calculatePositionPnL(pos) {
            const currentPrice = pos.side === 'BUY' ? state.prices[pos.symbol].bid : state.prices[pos.symbol].ask;
            if (!currentPrice) return 0;
            const diff = pos.side === 'BUY' ? (currentPrice - pos.entryPrice) : (pos.entryPrice - currentPrice);
            const contract = SYMBOL_META[pos.symbol].contractSize;
            return diff * pos.lot * contract;
        }

        function renderPositions() {
            const container = document.getElementById('positions-list');
            const countEl = document.getElementById('pos-count');
            const totalPnlEl = document.getElementById('total-pnl');

            countEl.textContent = state.positions.length;

            if (state.positions.length === 0) {
                container.innerHTML = `
                    <div class="text-center text-xs text-tv-muted py-6 border border-dashed border-tv-border rounded-lg">
                        ยังไม่มีออเดอร์ที่เปิดอยู่<br>
                        <span class="text-[10px]">กดปุ่ม BUY หรือ SELL ด้านบนเพื่อจำลองการเทรด</span>
                    </div>`;
                totalPnlEl.textContent = 'P/L: $0.00';
                totalPnlEl.className = 'text-xs font-mono font-bold text-tv-muted';
                return;
            }

            let totalPnL = 0;
            container.innerHTML = state.positions.map(pos => {
                const pnl = calculatePositionPnL(pos);
                totalPnL += pnl;
                const meta = SYMBOL_META[pos.symbol];
                const isProfit = pnl >= 0;
                const sideBadge = pos.side === 'BUY'
                    ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                    : 'bg-rose-500/20 text-rose-400 border-rose-500/30';

                return `
                    <div class="p-2 rounded-lg bg-tv-bg border border-tv-border flex items-center justify-between">
                        <div>
                            <div class="flex items-center space-x-1.5">
                                <span class="font-bold text-xs text-white">${meta.short}</span>
                                <span class="text-[10px] px-1.5 py-0.2 rounded border font-semibold ${sideBadge}">${pos.side} ${pos.lot}</span>
                            </div>
                            <div class="text-[10px] text-tv-muted font-mono mt-0.5">Entry: ${pos.entryPrice.toFixed(meta.decimals)}</div>
                        </div>
                        <div class="flex items-center space-x-2">
                            <span class="font-mono text-xs font-bold tabular-nums ${isProfit ? 'text-tv-green' : 'text-tv-red'}">
                                ${isProfit ? '+' : ''}$${pnl.toFixed(2)}
                            </span>
                            <button onclick="closePosition(${pos.id})" class="p-1 rounded bg-tv-panel hover:bg-rose-500/20 text-tv-muted hover:text-rose-400 transition" title="ปิดออเดอร์">
                                <i data-lucide="x" class="w-3.5 h-3.5"></i>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            lucide.createIcons();
            totalPnlEl.textContent = `P/L: ${totalPnL >= 0 ? '+' : ''}$${totalPnL.toFixed(2)}`;
            totalPnlEl.className = `text-xs font-mono font-bold ${totalPnL >= 0 ? 'text-tv-green' : 'text-tv-red'}`;
        }

        // ==========================================
        // 6. UI CONTROLS & INTERACTIONS
        // ==========================================
        function switchSymbol(sym) {
            if (state.activeSymbol === sym) return;
            state.activeSymbol = sym;
            const meta = SYMBOL_META[sym];

            document.querySelectorAll('.sym-btn').forEach(btn => {
                btn.className = "sym-btn flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-tv-muted hover:text-white transition";
            });
            document.getElementById(`btn-sym-${sym}`).className = "sym-btn flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-tv-blue text-white transition";

            document.getElementById('mw-row-BTCUSDT').className = sym === 'BTCUSDT'
                ? "grid grid-cols-12 items-center py-2 px-1.5 my-1 rounded-lg bg-tv-bg/80 border border-tv-blue/40 cursor-pointer hover:bg-tv-hover transition"
                : "grid grid-cols-12 items-center py-2 px-1.5 my-1 rounded-lg bg-tv-bg/40 border border-transparent cursor-pointer hover:bg-tv-hover transition";
            document.getElementById('mw-row-PAXGUSDT').className = sym === 'PAXGUSDT'
                ? "grid grid-cols-12 items-center py-2 px-1.5 rounded-lg bg-tv-bg/80 border border-tv-blue/40 cursor-pointer hover:bg-tv-hover transition"
                : "grid grid-cols-12 items-center py-2 px-1.5 rounded-lg bg-tv-bg/40 border border-transparent cursor-pointer hover:bg-tv-hover transition";

            document.getElementById('chart-symbol-title').textContent = meta.name;
            document.getElementById('chart-exchange-title').textContent = meta.exchange;
            document.getElementById('order-symbol-label').textContent = meta.short;

            if (state.prices[sym].bid > 0) {
                document.getElementById('btn-sell-price').textContent = state.prices[sym].bid.toFixed(meta.decimals);
                document.getElementById('btn-buy-price').textContent = state.prices[sym].ask.toFixed(meta.decimals);
            }

            clearAllDrawings();
            updateMarketStatusUI();
            renderSidebarNewsList();
            updateNewsTracker();
            loadHistoricalData(sym, state.timeframe);
        }

        function switchTimeframe(tf) {
            state.timeframe = tf;
            const profile = TF_PROFILES[tf] || TF_PROFILES['1m'];
            document.getElementById('chart-tf-title').textContent = profile.label;
            const modeEl = document.getElementById('tf-strategy-mode');
            if (modeEl) modeEl.textContent = profile.mode;

            document.querySelectorAll('.tf-btn').forEach(btn => {
                if (btn.dataset.tf === tf) {
                    btn.className = "tf-btn px-2.5 py-1 rounded-md text-xs font-semibold bg-tv-blue/15 text-tv-blue border border-tv-blue/40";
                } else {
                    btn.className = "tf-btn px-2.5 py-1 rounded-md text-xs font-medium text-tv-muted hover:text-white hover:bg-tv-hover";
                }
            });

            clearPatternVisuals();
            candleSeries.setMarkers([]);
            state.lastDetectedKey = '';
            loadHistoricalData(state.activeSymbol, tf);
        }

        function toggleIndicator(key) {
            state.indicators[key] = !state.indicators[key];
            const btn = document.getElementById(`toggle-${key}`);
            if (btn) {
                const isOn = state.indicators[key];
                btn.className = isOn
                    ? "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium bg-tv-blue/15 text-white border border-tv-blue/40"
                    : "w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium bg-tv-bg text-tv-muted border border-transparent hover:text-white";
                const statusSpan = btn.querySelector('span:last-child');
                if (statusSpan) {
                    statusSpan.textContent = isOn ? 'ON' : 'OFF';
                    statusSpan.className = isOn ? 'text-[10px] text-tv-blue font-bold' : 'text-[10px]';
                }
            }
            updateAllIndicators();
        }

        function toggleIndicatorMenu() {
            const menu = document.getElementById('indicator-dropdown');
            if (menu) menu.classList.toggle('hidden');
        }

        function switchSidebarTab(tab) {
            const isPos = tab === 'pos';
            document.getElementById('tab-pane-pos').classList.toggle('hidden', !isPos);
            document.getElementById('tab-pane-news').classList.toggle('hidden', isPos);

            document.getElementById('tab-btn-pos').className = isPos
                ? 'pb-2 text-xs font-bold text-white border-b-2 border-tv-blue transition'
                : 'pb-2 text-xs font-medium text-tv-muted hover:text-white border-b-2 border-transparent transition';
            document.getElementById('tab-btn-news').className = !isPos
                ? 'pb-2 text-xs font-bold text-white border-b-2 border-tv-blue transition'
                : 'pb-2 text-xs font-medium text-tv-muted hover:text-white border-b-2 border-transparent transition';
        }

        function setTool(tool) {
            state.activeTool = tool;
            state.trendlineStart = null;
            document.getElementById('tool-crosshair').className = tool === 'crosshair'
                ? "tool-btn p-2 rounded text-tv-blue bg-tv-blue/10"
                : "tool-btn p-2 rounded text-tv-muted hover:text-white hover:bg-tv-hover";
            document.getElementById('tool-trendline').className = tool === 'trendline'
                ? "tool-btn p-2 rounded text-tv-blue bg-tv-blue/10"
                : "tool-btn p-2 rounded text-tv-muted hover:text-white hover:bg-tv-hover";

            const badge = document.getElementById('active-tool-badge');
            if (tool === 'trendline') {
                badge.textContent = 'โหมดวาดเส้น: คลิกจุดที่ 1 บนกราฟ';
                badge.classList.remove('hidden');
            } else {
                badge.classList.add('hidden');
            }
        }

        function addHorizontalLine() {
            if (state.candles.length === 0) return;
            const currentPrice = state.candles[state.candles.length - 1].close;
            const line = candleSeries.createPriceLine({
                price: currentPrice,
                color: '#2962ff',
                lineWidth: 1,
                lineStyle: LightweightCharts.LineStyle.Dashed,
                axisLabelVisible: true,
                title: 'Price Level',
            });
            state.priceLines.push(line);
            showToast(`วางเส้นราคาที่ ${currentPrice.toFixed(2)}`, 'info');
        }

        function clearAllDrawings() {
            state.priceLines.forEach(line => { try { candleSeries.removePriceLine(line); } catch(e){} });
            state.priceLines = [];
            state.trendSeries.forEach(series => { try { chart.removeSeries(series); } catch(e){} });
            state.trendSeries = [];
            clearPatternVisuals();
            candleSeries.setMarkers([]);
            state.lastDetectedKey = '';
            setTool('crosshair');
        }

        function resetChartZoom() {
            chart.timeScale().fitContent();
        }

        // Generate & Download a real .zip bundle containing index.html and README.txt
        async function downloadAppZip() {
            const btn = document.getElementById('btn-download-zip');
            try {
                if (typeof JSZip === 'undefined') {
                    showToast('กำลังโหลดไลบรารี ZIP กรุณาลองใหม่อีกครั้ง', 'error');
                    return;
                }
                if (btn) {
                    btn.disabled = true;
                    btn.classList.add('opacity-70');
                }

                const zip = new JSZip();
                const htmlContent = '<!DOCTYPE html>\n' + document.documentElement.outerHTML;

                // Extract inline CSS & JS to include multiple separate files inside the ZIP package
                const styleMatch = htmlContent.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
                const extractedCss = styleMatch ? styleMatch[1].trim() : '/* ProTrade Styles */';

                const scriptBlocks = Array.from(document.querySelectorAll('script:not([src])'))
                    .map(s => s.textContent.trim())
                    .filter(Boolean);
                const extractedJs = scriptBlocks.join('\n\n');

                zip.file('index.html', htmlContent);
                zip.file('styles.css', extractedCss);
                zip.file('app.js', extractedJs);
                zip.file(
                    'README.txt',
                    'ProTrade Terminal (BTC/USD & XAU/USD)\n' +
                    '======================================\n' +
                    'แพ็กเกจประกอบด้วยไฟล์: index.html, styles.css, app.js และ README.txt\n' +
                    '1. แตกไฟล์ zip แล้วดับเบิลคลิกเปิดไฟล์ index.html ด้วยเบราว์เซอร์ (Chrome, Safari, Edge)\n' +
                    '2. บน iOS / Android สามารถเปิดผ่าน Safari หรือ Chrome แล้วกด "เพิ่มไปยังหน้าจอโฮม" เพื่อใช้งานแบบเต็มจอ\n' +
                    '3. รองรับไทม์เฟรม M1, M5, M15, M30, H1, H4, D1 พร้อมระบบ SMC/ICT, RSI, ข่าวนับถอยหลัง และจำลองเทรด MT5\n'
                );

                const blob = await zip.generateAsync({ type: 'blob' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'ProTrade-Terminal-App.zip';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);

                showToast('ดาวน์โหลดไฟล์ ProTrade-Terminal-App.zip (4 ไฟล์) เรียบร้อยแล้ว', 'success');
            } catch (err) {
                showToast('ไม่สามารถสร้างไฟล์ ZIP ได้ กรุณาลองใหม่อีกครั้ง', 'error');
            } finally {
                if (btn) {
                    btn.disabled = false;
                    btn.classList.remove('opacity-70');
                }
            }
        }

        function toggleSimulateMarketClose() {
            state.simulateGoldClosed = !state.simulateGoldClosed;
            const btn = document.getElementById('btn-sim-close');
            if (state.simulateGoldClosed) {
                btn.textContent = 'ยกเลิกจำลองปิดตลาด';
                btn.className = "px-2 py-1 rounded bg-rose-500/20 border border-rose-500/40 text-xs font-medium text-rose-300 transition";
                showToast('เปิดโหมดจำลองตลาดทองคำ (XAU/USD) ปิดทำการ', 'info');
                if (state.activeSymbol === 'PAXGUSDT' && state.wsKline) {
                    state.wsKline.close();
                }
            } else {
                btn.textContent = 'จำลองปิดตลาดทอง';
                btn.className = "px-2 py-1 rounded bg-tv-panel hover:bg-tv-hover border border-tv-border text-xs font-medium text-amber-400 transition";
                showToast('กลับสู่เวลาทำการตลาดจริงแล้ว', 'success');
                if (state.activeSymbol === 'PAXGUSDT' && isGoldMarketOpen()) {
                    connectKlineWebSocket('PAXGUSDT', state.timeframe);
                }
            }
            updateMarketStatusUI();
        }

        function toggleSidebar() {
            const sb = document.getElementById('right-sidebar');
            const backdrop = document.getElementById('sidebar-backdrop');
            const isClosed = sb.classList.contains('translate-x-full');
            if (isClosed) {
                sb.classList.remove('translate-x-full');
                if (backdrop) backdrop.classList.remove('hidden');
            } else {
                sb.classList.add('translate-x-full');
                if (backdrop) backdrop.classList.add('hidden');
            }
        }

        // Handle Orientation Change & Viewport Resize across Android, iOS, Mac, PC
        function handleViewportResize() {
            const cRect = chartContainer.getBoundingClientRect();
            if (cRect.width > 0 && cRect.height > 0) {
                chart.applyOptions({ width: Math.floor(cRect.width), height: Math.floor(cRect.height) });
            }
            const rRect = rsiContainer.getBoundingClientRect();
            if (rRect.width > 0 && rRect.height > 0) {
                rsiChart.applyOptions({ width: Math.floor(rRect.width), height: Math.floor(rRect.height) });
            }
        }

        window.addEventListener('resize', handleViewportResize);
        window.addEventListener('orientationchange', () => {
            setTimeout(handleViewportResize, 150);
            setTimeout(handleViewportResize, 400);
        });

        function showToast(message, type = 'info') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            const colors = {
                success: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200',
                error: 'bg-rose-950/90 border-rose-500/50 text-rose-200',
                info: 'bg-tv-panel/95 border-tv-blue/50 text-white'
            };
            toast.className = `px-3.5 py-2.5 rounded-lg border backdrop-blur-md shadow-xl text-xs font-medium transition-all duration-300 ${colors[type]}`;
            toast.textContent = message;
            container.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        // ==========================================
        // 8. INITIALIZATION
        // ==========================================
        // 9. INITIALIZATION
        // ==========================================
        window.addEventListener('DOMContentLoaded', () => {
            // Close indicator dropdown when clicking outside
            document.addEventListener('click', (e) => {
                const menu = document.getElementById('indicator-dropdown');
                if (menu && !menu.classList.contains('hidden') && !e.target.closest('#indicator-dropdown') && !e.target.closest('button[onclick="toggleIndicatorMenu()"]')) {
                    menu.classList.add('hidden');
                }
            });

            // Prevent iOS Safari pinch-to-zoom & double-tap zoom outside the chart
            const isInsideChart = (target) => target && target.closest && (target.closest('#chart-container') || target.closest('#rsi-container'));

            document.addEventListener('gesturestart', (e) => {
                if (!isInsideChart(e.target)) e.preventDefault();
            }, { passive: false });

            document.addEventListener('gesturechange', (e) => {
                if (!isInsideChart(e.target)) e.preventDefault();
            }, { passive: false });

            document.addEventListener('touchmove', (e) => {
                if (e.touches && e.touches.length > 1 && !isInsideChart(e.target)) {
                    e.preventDefault();
                }
            }, { passive: false });

            // Prevent Desktop Ctrl/Cmd + Wheel or +/- keyboard zoom outside chart
            document.addEventListener('wheel', (e) => {
                if ((e.ctrlKey || e.metaKey) && !isInsideChart(e.target)) {
                    e.preventDefault();
                }
            }, { passive: false });

            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
                    e.preventDefault();
                }
            });

            handleViewportResize();
            initEconomicNews();
            updateClocks();
            setInterval(updateClocks, 1000);

            updateMarketStatusUI();
            loadHistoricalData('BTCUSDT', '1m');
            connectMarketWatchStreams();
            lucide.createIcons();
        });