/**
 * TikZ Renderer UI - Web Toán V2
 * ================================
 * Quản lý toàn bộ wizard render TikZ → SVG tích hợp trong trang web.
 * Giao tiếp với tikz_server.py qua fetch() API tại localhost:7080.
 *
 * Luồng: Upload → Parse → Render → Download
 */
class TikZRendererUI {
    constructor() {
        this.SERVER_URL = 'http://localhost:7080';
        this.POLL_INTERVAL = 800; // ms
        this.currentJobId = null;
        this.pollTimer = null;
        this.currentContent = '';
        this.currentFilename = '';
        this.tikzBlocks = [];
        this.serverOnline = false;
        this._init();
    }

    _init() {
        this._bindEvents();
        this._checkServer();
        // Tự động kiểm tra server mỗi 5 giây
        setInterval(() => this._checkServer(), 5000);
    }

    // ─── SERVER PING ─────────────────────────────────────────────────────────
    async _checkServer() {
        try {
            const res = await fetch(`${this.SERVER_URL}/api/ping`, { signal: AbortSignal.timeout(2000) });
            const data = await res.json();
            this._setServerStatus(data.ok === true);
        } catch {
            this._setServerStatus(false);
        }
    }

    _setServerStatus(online) {
        this.serverOnline = online;
        const dot = document.getElementById('tikz-server-dot');
        const txt = document.getElementById('tikz-server-status-text');
        const btnRender = document.getElementById('tikz-btn-render');
        if (dot) {
            dot.className = online ? 'tikz-status-dot online' : 'tikz-status-dot offline';
        }
        if (txt) {
            txt.textContent = online ? 'Server đang chạy' : 'Server chưa hoạt động';
        }
        if (btnRender) {
            btnRender.disabled = !online || this.tikzBlocks.length === 0;
        }
    }

    // ─── EVENTS ──────────────────────────────────────────────────────────────
    _bindEvents() {
        // File input change
        document.addEventListener('change', (e) => {
            if (e.target.id === 'tikz-file-input') {
                this._handleFileSelect(e.target.files);
            }
        });

        // Drag & Drop zone
        document.addEventListener('dragover', (e) => {
            const zone = e.target.closest('#tikz-dropzone');
            if (zone) { e.preventDefault(); zone.classList.add('drag-over'); }
        });
        document.addEventListener('dragleave', (e) => {
            const zone = e.target.closest('#tikz-dropzone');
            if (zone) zone.classList.remove('drag-over');
        });
        document.addEventListener('drop', (e) => {
            const zone = e.target.closest('#tikz-dropzone');
            if (zone) {
                e.preventDefault();
                zone.classList.remove('drag-over');
                this._handleFileSelect(e.dataTransfer.files);
            }
        });

        // Click on dropzone → trigger file input
        document.addEventListener('click', (e) => {
            if (e.target.closest('#tikz-dropzone') && !e.target.closest('button')) {
                document.getElementById('tikz-file-input')?.click();
            }
            if (e.target.id === 'tikz-btn-render' || e.target.closest('#tikz-btn-render')) {
                this._startRender();
            }
            if (e.target.id === 'tikz-btn-reset' || e.target.closest('#tikz-btn-reset')) {
                this._reset();
            }
            if (e.target.id === 'tikz-btn-download' || e.target.closest('#tikz-btn-download')) {
                this._downloadResult();
            }
            if (e.target.id === 'tikz-btn-send-to-bank' || e.target.closest('#tikz-btn-send-to-bank')) {
                if (this.currentCompiledContent && window.questionBank) {
                    const filename = this.currentFilename ? this.currentFilename.replace(/\.(tex|txt)$/i, '_compiled.tex') : 'compiled.tex';
                    const added = window.questionBank.importContentToBank(this.currentCompiledContent, filename);
                    this._showToast(`✅ Đã chuyển thành công ${added} câu hỏi sang Ngân Hàng Câu!`, 'success');
                } else {
                    this._showToast(`❌ Không thể chuyển, vui lòng thử lại.`, 'error');
                }
            }
            if (e.target.closest('.tikz-item-card')) {
                const card = e.target.closest('.tikz-item-card');
                const idx = parseInt(card.dataset.idx);
                this._selectBlock(idx);
            }
        });
    }

    // ─── FILE HANDLING ────────────────────────────────────────────────────────
    async _handleFileSelect(files) {
        if (!files || files.length === 0) return;
        const file = files[0];
        if (!file.name.endsWith('.tex') && !file.name.endsWith('.txt')) {
            this._showToast('⚠️ Chỉ hỗ trợ file .tex hoặc .txt', 'warning');
            return;
        }

        this.currentFilename = file.name;
        this.currentContent = await file.text();
        this._parseBlocks();
        this._goToStep(2);
    }

    _parseBlocks() {
        const tikzPattern = /\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/g;
        this.tikzBlocks = [...this.currentContent.matchAll(tikzPattern)].map((m, i) => ({
            index: i,
            code: m[0],
            status: 'pending', // pending | running | done | error | cached
            svg_path: ''
        }));
    }

    // ─── STEP NAVIGATION ──────────────────────────────────────────────────────
    _goToStep(step) {
        // Update step indicators
        for (let i = 1; i <= 4; i++) {
            const el = document.getElementById(`tikz-step-${i}`);
            if (!el) continue;
            el.classList.remove('active', 'done');
            if (i < step) el.classList.add('done');
            else if (i === step) el.classList.add('active');
        }

        // Show/hide panels
        document.querySelectorAll('.tikz-panel').forEach(p => p.style.display = 'none');
        const panel = document.getElementById(`tikz-panel-${step}`);
        if (panel) panel.style.display = '';

        if (step === 2) this._renderStep2();
        if (step === 4) this._renderStep4();
    }

    // ─── STEP 2: PARSE PREVIEW ───────────────────────────────────────────────
    _renderStep2() {
        const list = document.getElementById('tikz-blocks-list');
        const preview = document.getElementById('tikz-code-preview');
        const countEl = document.getElementById('tikz-count');
        const btnRender = document.getElementById('tikz-btn-render');

        if (countEl) countEl.textContent = `${this.tikzBlocks.length} hình TikZ`;

        if (!list) return;
        list.innerHTML = '';

        if (this.tikzBlocks.length === 0) {
            list.innerHTML = `<div class="tikz-empty-state">
                <div style="font-size: 3rem;">🔍</div>
                <div>Không tìm thấy khối TikZ nào trong file này.</div>
            </div>`;
            if (btnRender) btnRender.disabled = true;
            return;
        }

        this.tikzBlocks.forEach((block, i) => {
            const card = document.createElement('div');
            card.className = 'tikz-item-card';
            card.dataset.idx = i;
            const lines = block.code.split('\n').length;
            card.innerHTML = `
                <div class="tikz-item-header">
                    <span class="tikz-item-num">hình_${i + 1}</span>
                    <span class="tikz-item-badge tikz-badge-pending">⏳ Chờ</span>
                </div>
                <div class="tikz-item-meta">${lines} dòng mã</div>
            `;
            list.appendChild(card);
        });

        // Preview khối đầu tiên
        if (this.tikzBlocks.length > 0) this._selectBlock(0);
        if (btnRender) btnRender.disabled = !this.serverOnline;
    }

    _selectBlock(idx) {
        const block = this.tikzBlocks[idx];
        if (!block) return;

        // Highlight card
        document.querySelectorAll('.tikz-item-card').forEach(c => c.classList.remove('selected'));
        const card = document.querySelector(`.tikz-item-card[data-idx="${idx}"]`);
        if (card) card.classList.add('selected');

        // Show code
        const preview = document.getElementById('tikz-code-preview');
        if (preview) preview.textContent = block.code;

        // Show SVG preview if done
        const svgPreview = document.getElementById('tikz-svg-preview');
        if (svgPreview) {
            if (block.status === 'done' && block.svg_path) {
                svgPreview.innerHTML = `<img src="${block.svg_path}" style="max-width:100%; max-height:300px; border-radius:8px;" alt="SVG kết quả">`;
            } else if (block.status === 'error') {
                svgPreview.innerHTML = `<div class="tikz-error-state">❌ Lỗi biên dịch khối này</div>`;
            } else {
                svgPreview.innerHTML = `<div class="tikz-waiting-state">🎨 Kết quả SVG sẽ hiển thị ở đây sau khi render</div>`;
            }
        }
    }

    // ─── STEP 3: RENDER ──────────────────────────────────────────────────────
    async _startRender() {
        if (!this.serverOnline) {
            this._showToast('❌ Server chưa chạy! Hãy chạy tikz_server.py trước.', 'error');
            return;
        }
        if (this.tikzBlocks.length === 0) return;

        this._goToStep(3);

        try {
            const res = await fetch(`${this.SERVER_URL}/api/render-tikz`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: this.currentContent })
            });
            const data = await res.json();

            if (!data.ok) {
                this._showRenderError(data.error || 'Lỗi không xác định');
                return;
            }

            if (data.total === 0) {
                // Không có TikZ
                this._goToStep(4);
                return;
            }

            this.currentJobId = data.job_id;
            this._startPolling();

        } catch (err) {
            this._showRenderError('Không thể kết nối server: ' + err.message);
        }
    }

    _startPolling() {
        this.pollTimer = setInterval(() => this._pollStatus(), this.POLL_INTERVAL);
    }

    async _pollStatus() {
        if (!this.currentJobId) return;
        try {
            const res = await fetch(`${this.SERVER_URL}/api/job-status/${this.currentJobId}`);
            const data = await res.json();
            this._updateRenderUI(data);

            if (data.status === 'done' || data.status === 'error') {
                clearInterval(this.pollTimer);
                if (data.status === 'done') {
                    await this._fetchResult();
                }
            }
        } catch {
            // Bỏ qua lỗi polling tạm thời
        }
    }

    _updateRenderUI(jobData) {
        const total = jobData.total || this.tikzBlocks.length;
        const done = jobData.done || 0;
        const percent = total > 0 ? Math.round((done / total) * 100) : 0;

        const progressBar = document.getElementById('tikz-progress-bar');
        const progressText = document.getElementById('tikz-progress-text');
        const progressPercent = document.getElementById('tikz-progress-percent');

        if (progressBar) progressBar.style.width = `${percent}%`;
        if (progressText) progressText.textContent = `Đã xử lý ${done} / ${total} hình`;
        if (progressPercent) progressPercent.textContent = `${percent}%`;

        // Cập nhật từng item
        const items = jobData.items || [];
        items.forEach((item) => {
            const card = document.querySelector(`.tikz-render-progress-item[data-idx="${item.index}"]`);
            if (!card) return;

            card.className = `tikz-render-progress-item ${item.status}`;
            const badge = card.querySelector('.tikz-item-badge');
            if (badge) {
                badge.className = `tikz-item-badge tikz-badge-${item.status}`;
                badge.textContent = {
                    pending: '⏳ Chờ',
                    running: '⚙️ Đang xử lý...',
                    done: '✅ Xong',
                    error: '❌ Lỗi'
                }[item.status] || item.status;
            }
        });
    }

    async _fetchResult() {
        try {
            const res = await fetch(`${this.SERVER_URL}/api/job-result/${this.currentJobId}`);
            const data = await res.json();
            if (data.ok) {
                // Cập nhật tikzBlocks với kết quả
                (data.items || []).forEach(item => {
                    if (this.tikzBlocks[item.index]) {
                        this.tikzBlocks[item.index].status = item.status;
                        this.tikzBlocks[item.index].svg_path = item.svg_path || '';
                    }
                });
                this.currentCompiledContent = data.compiled_content || '';
                // Chờ 1 giây cho animation đẹp rồi chuyển bước 4
                setTimeout(() => this._goToStep(4), 1200);
            }
        } catch (err) {
            this._showRenderError('Không lấy được kết quả: ' + err.message);
        }
    }

    _showRenderError(msg) {
        clearInterval(this.pollTimer);
        const el = document.getElementById('tikz-render-error');
        if (el) { el.textContent = msg; el.style.display = ''; }
        this._showToast('❌ ' + msg, 'error');
    }

    // ─── STEP 4: RESULT ──────────────────────────────────────────────────────
    _renderStep4() {
        const doneCount = this.tikzBlocks.filter(b => b.status === 'done').length;
        const errCount = this.tikzBlocks.filter(b => b.status === 'error').length;
        const total = this.tikzBlocks.length;

        const summaryEl = document.getElementById('tikz-result-summary');
        if (summaryEl) {
            summaryEl.innerHTML = `
                <span class="tikz-stat ok">✅ ${doneCount} hình thành công</span>
                ${errCount > 0 ? `<span class="tikz-stat err">❌ ${errCount} hình lỗi</span>` : ''}
                <span class="tikz-stat total">📊 Tổng ${total} hình</span>
            `;
        }

        // Render gallery SVG
        const gallery = document.getElementById('tikz-result-gallery');
        if (gallery) {
            gallery.innerHTML = '';
            this.tikzBlocks.forEach((block, i) => {
                const card = document.createElement('div');
                card.className = `tikz-gallery-card ${block.status}`;
                card.innerHTML = block.status === 'done'
                    ? `<div class="tikz-gallery-label">hình_${i + 1}</div>
                       <img src="${block.svg_path}?t=${Date.now()}" alt="hình ${i+1}" style="max-width:100%;max-height:160px;object-fit:contain;">`
                    : `<div class="tikz-gallery-label">hình_${i + 1}</div>
                       <div class="tikz-gallery-error" style="margin-bottom:8px">❌ Lỗi biên dịch</div>
                       <button class="qb-btn-primary" style="padding: 5px 12px; font-size: 12px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 4px; margin: 0 auto; background: var(--accent-violet); color: white; border: none; font-family: inherit; font-weight: 500;" onclick="document.getElementById('tikz-btn-render').click()"><i class="fas fa-sync-alt"></i> Render lại</button>`;
                gallery.appendChild(card);
            });
        }

        // Hiển thị file compiled
        const compiledEl = document.getElementById('tikz-compiled-preview');
        if (compiledEl && this.currentCompiledContent) {
            compiledEl.textContent = this.currentCompiledContent;
        }
    }

    _downloadResult() {
        if (!this.currentCompiledContent) return;
        const base = this.currentFilename.replace(/\.(tex|txt)$/i, '');
        const filename = `${base}_compiled.tex`;
        const blob = new Blob([this.currentCompiledContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        this._showToast(`💾 Đã tải xuống: ${filename}`, 'success');
    }

    // ─── RESET ────────────────────────────────────────────────────────────────
    _reset() {
        clearInterval(this.pollTimer);
        this.currentJobId = null;
        this.currentContent = '';
        this.currentFilename = '';
        this.tikzBlocks = [];
        this.currentCompiledContent = '';

        const fileInput = document.getElementById('tikz-file-input');
        if (fileInput) fileInput.value = '';

        this._goToStep(1);
    }

    // ─── RENDER STEP 3 ITEMS ──────────────────────────────────────────────────
    renderProgressItems() {
        const list = document.getElementById('tikz-progress-items');
        if (!list) return;
        list.innerHTML = '';
        this.tikzBlocks.forEach((block, i) => {
            const item = document.createElement('div');
            item.className = 'tikz-render-progress-item pending';
            item.dataset.idx = i;
            item.innerHTML = `
                <div class="tikz-item-header">
                    <span class="tikz-item-num">hình_${i + 1}</span>
                    <span class="tikz-item-badge tikz-badge-pending">⏳ Chờ</span>
                </div>
            `;
            list.appendChild(item);
        });
    }

    // ─── TOAST ────────────────────────────────────────────────────────────────
    _showToast(msg, type = 'info') {
        if (window.showToast) { window.showToast(msg, type); return; }
        // Fallback toast
        const t = document.createElement('div');
        t.className = `tikz-toast tikz-toast-${type}`;
        t.textContent = msg;
        t.style.cssText = `position:fixed;bottom:24px;right:24px;z-index:99999;padding:12px 20px;border-radius:10px;font-size:14px;font-weight:500;box-shadow:0 4px 20px rgba(0,0,0,0.15);color:#fff;background:${type === 'error' ? '#e11d48' : type === 'warning' ? '#d97706' : '#16a34a'};animation:slideInToast 0.3s ease;`;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }
}

// Override _startRender để render progress items trước
const _origStartRender = TikZRendererUI.prototype._startRender;
TikZRendererUI.prototype._startRender = async function() {
    this.renderProgressItems();
    await _origStartRender.call(this);
};

// Khởi tạo global
window.tikzRendererUI = new TikZRendererUI();
