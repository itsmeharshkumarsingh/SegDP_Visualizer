// === Type Definitions ===
interface Point {
    x: number;
    y: number;
}

// === Core Utility Methods ===
const $ = <T extends Element = HTMLElement>(q: string): T => {
    const el = document.querySelector<T>(q);
    if (!el) throw new Error(`Missing DOM element: ${q}`);
    return el;
};

const svgNS = 'http://www.w3.org/2000/svg';
const sleep = (ms: number): Promise<void> => new Promise(res => setTimeout(res, ms));
const DELAY = 450;

// === UI / DOM Elements ===
const arrEl = $<HTMLInputElement>('#arr');
const kEl = $<HTMLInputElement>('#k');
const startBtn = $<HTMLButtonElement>('#start');
const resetBtn = $<HTMLButtonElement>('#reset');
const inputBox = $<HTMLElement>('#input');
const mapBox = $<HTMLElement>('#map');
const svg = $<SVGSVGElement>('#svg');
const statusEl = $<HTMLElement>('#status');
const ansEl = $<HTMLElement>('#ans');

// === Global State Invariants ===
let A: number[] = [];
let K = 0;
let uniq: number[] = [];
let idOf: Map<number, number> = new Map();
let size = 0;
let seg: number[] = [];
let pos: Point[] = [];
let groups: SVGGElement[] = [];

function nextPow2(x: number): number {
    let p = 1;
    while (p < x) p <<= 1;
    return p;
}

function parse(): void {
    A = arrEl.value.trim().split(/\s+/).map(Number).filter(v => !Number.isNaN(v));
    if (!A.length) {
        A = [1, 5, 4, 3, 8, 6, 9, 7, 2, 4];
        arrEl.value = A.join(' ');
    }
    K = parseInt(kEl.value, 10) || 0;
}

function compress(): void {
    const s = Array.from(new Set(A)).sort((a, b) => a - b);
    uniq = s;
    idOf = new Map<number, number>();
    s.forEach((v, i) => idOf.set(v, i));
}

function renderArray(): void {
    inputBox.innerHTML = '';
    A.forEach((v, i) => {
        const b = document.createElement('div');
        b.className = 'array-block pop';
        b.id = `arr-${i}`;
        b.textContent = String(v);
        inputBox.appendChild(b);
    });
}

function renderMap(): void {
    mapBox.innerHTML = '';
    mapBox.style.gridTemplateColumns = `repeat(${Math.min(uniq.length, 14)}, 1fr)`;
    uniq.forEach((v, i) => {
        const cell = document.createElement('div');
        cell.className = 'map-cell';
        cell.id = `map-${i}`;
        cell.innerHTML = `<div class="num">val ${v}</div><div class="idx">idx ${i}</div>`;
        mapBox.appendChild(cell);
    });
}

function clearSVG(): void {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
}

function layout(): void {
    const levels = (Math.log2(size) + 1) | 0;
    const W = 2000;
    const H = 1100;
    const mx = 40;
    const my = 60;
    const dy = (H - 2 * my) / levels;
    pos = new Array<Point>(2 * size);

    for (let i = 1; i < 2 * size; i++) {
        const d = Math.floor(Math.log2(i));
        const start = 1 << d;
        const off = i - start;
        const cols = 1 << d;
        const x = mx + ((W - 2 * mx) * (off + 0.5)) / cols;
        const y = my + dy * d + 10;
        pos[i] = { x, y };
    }
}

function make<K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number>
): SVGElementTagNameMap[K] {
    const el = document.createElementNS(svgNS, tag);
    for (const k in attrs) el.setAttribute(k, String(attrs[k]));
    return el;
}

function drawEdge(x1: number, y1: number, x2: number, y2: number): SVGLineElement {
    const l = make('line', { x1, y1, x2, y2, class: 'edge' });
    svg.appendChild(l);
    return l;
}

function nodeGroup(i: number, label: string, val: number): SVGGElement {
    const g = make('g', { class: 'node', 'data-i': i });
    const { x, y } = pos[i];
    const r = 38;
    g.appendChild(make('circle', { cx: x, cy: y, r }));

    const t1 = make('text', { x, y: y - 8, 'text-anchor': 'middle', fill: '#cbd5e1' });
    t1.textContent = label;
    g.appendChild(t1);

    const t2 = make('text', {
        x,
        y: y + 12,
        'text-anchor': 'middle',
        fill: '#fff',
        style: 'font-weight:800'
    });
    t2.textContent = String(val);
    g.appendChild(t2);

    svg.appendChild(g);
    return g;
}

function setNodeVal(i: number, v: number): void {
    const g = groups[i];
    if (!g) return;
    const texts = g.querySelectorAll('text');
    if (texts[1]) texts[1].textContent = String(v);
}

function mark(i: number, cls: string, on = true): void {
    const g = groups[i];
    if (!g) return;
    g.setAttribute('class', `node ${cls ? (on ? cls : '') : ''}`.trim());
}

function showMergePrompt(i: number, leftV: number, rightV: number, merged: number): void {
    const { x, y } = pos[i];
    const w = 280;
    const h = 64;
    const prompt = make('g', { class: 'prompt', opacity: 0 });

    prompt.appendChild(make('rect', { x: x - w / 2, y: y - 88, width: w, height: h }));

    const t1 = make('text', { x, y: y - 68, 'text-anchor': 'middle', class: 'hl' });
    t1.textContent = 'merge = max';
    prompt.appendChild(t1);

    const t2 = make('text', { x, y: y - 48, 'text-anchor': 'middle' });
    t2.textContent = `max(${leftV}, ${rightV}) = ${merged}`;
    prompt.appendChild(t2);

    svg.appendChild(prompt);
    requestAnimationFrame(() => prompt.setAttribute('opacity', '1'));

    setTimeout(() => {
        prompt.setAttribute('opacity', '0');
        setTimeout(() => {
            try {
                svg.removeChild(prompt);
            } catch {
                // Element already cleared on reset
            }
        }, 220);
    }, 1200);
}

async function buildTree(): Promise<void> {
    size = nextPow2(Math.max(2, uniq.length));
    seg = new Array<number>(2 * size).fill(0);
    groups = new Array<SVGGElement>(2 * size);
    clearSVG();
    layout();

    for (let i = 1; i < size; i++) {
        const p = pos[i];
        const L = pos[2 * i];
        const R = pos[2 * i + 1];
        drawEdge(p.x, p.y, L.x, L.y);
        drawEdge(p.x, p.y, R.x, R.y);
    }

    for (let i = 0; i < size; i++) {
        const idx = size + i;
        const label = i < uniq.length ? `v ${uniq[i]}` : '—';
        groups[idx] = nodeGroup(idx, label, 0);
        mark(idx, 'build', true);
        await sleep(DELAY);
        mark(idx, '', false);
    }

    for (let i = size - 1; i >= 1; i--) {
        groups[i] = nodeGroup(i, `n ${i}`, 0);
        mark(i, 'build', true);
        await sleep(DELAY);
        mark(i, '', false);
    }
    statusEl.textContent = 'Tree built. DP ready.';
}

function lowerBound(arr: number[], x: number): number {
    let l = 0;
    let r = arr.length;
    while (l < r) {
        const m = l + Math.floor((r - l) / 2);
        if (arr[m] < x) l = m + 1;
        else r = m;
    }
    return l;
}

function upperBound(arr: number[], x: number): number {
    let l = 0;
    let r = arr.length;
    while (l < r) {
        const m = l + Math.floor((r - l) / 2);
        if (arr[m] <= x) l = m + 1;
        else r = m;
    }
    return l;
}

function valueToIndexRange(L: number, R: number): [number, number] | null {
    const li = lowerBound(uniq, L);
    const ri = upperBound(uniq, R) - 1;
    if (li > ri) return null;
    return [li, ri];
}

async function rangeQuery(li: number, ri: number): Promise<number> {
    let best = 0;
    let l = li + size;
    let r = ri + size;

    while (l <= r) {
        if (l % 2 === 1) {
            mark(l, 'inside', true);
            best = Math.max(best, seg[l]);
            await sleep(DELAY / 2);
            l++;
        }
        if (r % 2 === 0) {
            mark(r, 'inside', true);
            best = Math.max(best, seg[r]);
            await sleep(DELAY / 2);
            r--;
        }
        l >>= 1;
        r >>= 1;

        if (l <= r) {
            if (l > 0) mark(l, 'query', true);
            if (r > 0) mark(r, 'query', true);
            await sleep(DELAY / 2);
        }
    }
    return best;
}

async function pointUpdate(idx: number, newVal: number): Promise<void> {
    let i = size + idx;

    if (seg[i] === newVal) return;

    seg[i] = newVal;
    setNodeVal(i, newVal);
    mark(i, 'update', true);
    await sleep(DELAY);
    mark(i, 'update2', true);
    await sleep(DELAY / 2);
    mark(i, '', false);

    while (i > 1) {
        i >>= 1;
        const L = 2 * i;
        const R = 2 * i + 1;
        const merged = Math.max(seg[L], seg[R]);

        seg[i] = merged;
        setNodeVal(i, merged);
        mark(i, 'update', true);
        mark(L, 'update', true);
        mark(R, 'update', true);

        showMergePrompt(i, seg[L], seg[R], merged);
        await sleep(DELAY);

        mark(i, '', false);
        mark(L, '', false);
        mark(R, '', false);
    }
}

async function runDP(): Promise<void> {
    let answer = 0;
    for (let t = 0; t < A.length; t++) {
        const a = A[t];
        const L = a - K;
        const R = a + K;

        statusEl.textContent = `Step ${t + 1}/${A.length}: a=${a}, find max on [${L}, ${R}]`;

        const blk = document.getElementById(`arr-${t}`);
        if (blk) {
            blk.classList.add('flash');
            await sleep(DELAY);
            blk.classList.remove('flash');
        }

        const range = valueToIndexRange(L, R);
        let r = 0;

        if (range) {
            const [li, ri] = range;
            for (let i = li; i <= ri; i++) {
                const cell = document.getElementById(`map-${i}`);
                if (cell) cell.style.borderColor = '#22c55e';
            }

            r = await rangeQuery(li, ri);

            for (let i = li; i <= ri; i++) {
                const cell = document.getElementById(`map-${i}`);
                if (cell) cell.style.borderColor = 'transparent';
            }
        }

        const idx = idOf.get(a)!;
        statusEl.textContent = `Update value ${a} (idx ${idx}) with r+1 = ${r + 1}`;

        await pointUpdate(idx, r + 1);

        answer = Math.max(answer, r + 1);
        ansEl.textContent = String(answer);
        await sleep(DELAY);
    }
    statusEl.textContent = 'Done!';
}

function disable(): void {
    startBtn.disabled = true;
    resetBtn.disabled = true;
    arrEl.disabled = true;
    kEl.disabled = true;
}

function enable(): void {
    startBtn.disabled = false;
    resetBtn.disabled = false;
    arrEl.disabled = false;
    kEl.disabled = false;
}

async function start(): Promise<void> {
    disable();
    parse();
    compress();
    renderArray();
    renderMap();
    await buildTree();
    await runDP();
    enable();
}

function reset(): void {
    enable();
    inputBox.innerHTML = '';
    mapBox.innerHTML = '';
    clearSVG();
    statusEl.textContent = 'Status: Ready.';
    ansEl.textContent = '—';
}

startBtn.addEventListener('click', start);
resetBtn.addEventListener('click', reset);

(function init(): void {
    parse();
    compress();
    renderArray();
    renderMap();
})();