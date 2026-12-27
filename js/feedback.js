// js/feedback.js
// Quản lý Báo cáo lỗi (Feedback) và Dashboard Phản biện — Notion Style

class FeedbackManager {
    constructor() {
        this.allReports = [];
        this.reports = [];
        this.currentReport = null;
        this.currentFilter = 'pending';
        this.originalTex = ''; // Lưu trữ nguồn ban đầu để so sánh diff

        // Element references for Dashboard
        this.listEl = document.getElementById('feedback-list');
        this.countEl = document.getElementById('feedback-count');
        this.editorEl = document.getElementById('feedback-source-editor');
        this.previewEl = document.getElementById('feedback-preview-pane');
        this.statusEl = document.getElementById('feedback-status');
        this.statusDotEl = document.getElementById('feedback-status-dot');
        this.btnSave = document.getElementById('btn-feedback-save');
        this.btnReject = document.getElementById('btn-feedback-reject');
        this.btnDelete = document.getElementById('btn-feedback-delete');
        this.btnClearAll = document.getElementById('btn-feedback-clear-all');

        // Sử dụng Event Delegation để gắn sự kiện an toàn tuyệt đối
        document.addEventListener('click', (e) => {
            if (e.target.closest('#btn-feedback-save')) {
                this.saveCurrentReport();
            }
            if (e.target.closest('#btn-feedback-reject')) {
                this.rejectCurrentReport();
            }
            if (e.target.closest('#btn-feedback-delete')) {
                this.deleteReport(this.currentReport);
            }
            if (e.target.closest('#btn-feedback-clear-all')) {
                this.clearAllInCurrentFilter();
            }
            if (e.target.closest('.fb-topbar-back')) {
                if (window.app && typeof window.app.switchView === 'function') {
                    window.app.switchView('library');
                } else {
                    document.getElementById('view-feedback').style.display = 'none';
                    if (document.getElementById('view-library')) document.getElementById('view-library').style.display = 'flex';
                }
            }
        });

        // Reload button
        const btnReload = document.getElementById('btn-feedback-reload');
        if (btnReload) {
            btnReload.addEventListener('click', () => {
                const icon = btnReload.querySelector('i');
                if (icon) icon.style.animation = 'spin 0.6s linear';
                setTimeout(() => { if (icon) icon.style.animation = ''; }, 700);
                this.loadReports();
            });
        }

        // Cài đặt Filter Tabs
        const tabs = document.querySelectorAll('.feedback-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                const clickedTab = e.currentTarget;
                tabs.forEach(t => t.classList.remove('active'));
                clickedTab.classList.add('active');
                this.currentFilter = clickedTab.getAttribute('data-status');

                this.currentReport = null;
                if (this.editorEl) this.editorEl.value = '';
                this._showEmptyPreview();
                this._setStatus('Đang chờ', false);
                if (this.btnSave) this.btnSave.style.display = 'none';
                if (this.btnReject) this.btnReject.style.display = 'none';
                if (this.btnDelete) this.btnDelete.style.display = 'none';
                this.filterList();
            });
        });

        // Cài đặt nút "Xem khác biệt" và "Chuẩn hoá"
        const btnDiff = document.querySelector('#view-feedback .nt-btn:nth-child(1)');
        const btnFormat = document.querySelector('#view-feedback .nt-btn:nth-child(2)');
        if (btnDiff) btnDiff.addEventListener('click', () => this.showDiffViewer());
        if (btnFormat) btnFormat.addEventListener('click', () => this.formatSource());

        if (this.editorEl) {
            this.editorEl.addEventListener('input', () => this.renderPreviewFromEditor());
        }

        // Inject spinner keyframe
        if (!document.getElementById('fb-spin-style')) {
            const s = document.createElement('style');
            s.id = 'fb-spin-style';
            s.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
            document.head.appendChild(s);
        }
    }

    init() {
        this.loadReports();
    }

    _showEmptyPreview() {
        if (!this.previewEl) return;
        this.previewEl.innerHTML = `
            <div class="fb-empty-state">
                <div class="fb-empty-icon"><i class="fa-regular fa-file-lines"></i></div>
                <div class="fb-empty-label">Chọn một câu báo lỗi để xem nội dung và chỉnh sửa</div>
            </div>`;
    }

    _setStatus(text, active = false) {
        if (this.statusEl) this.statusEl.textContent = text;
        if (this.statusDotEl) {
            this.statusDotEl.classList.toggle('active', active);
        }
    }

    // ==========================================
    // 1. NGƯỜI DÙNG BÁO LỖI (CLIENT SIDE)
    // ==========================================

    openReportModal(questionId) {
        const oldModals = document.querySelectorAll('.library-modal-overlay');

        const overlay = document.createElement('div');
        overlay.className = 'library-modal-overlay report-modal-overlay';
        overlay.style.zIndex = '1000000';

        overlay.innerHTML = `
        <div style="background: rgba(20,24,30,0.72); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-radius: 16px; width: 90%; max-width: 520px; padding: 28px; box-shadow: 0 24px 60px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); position: relative; animation: slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1);">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom: 22px;">
                <div style="display:flex; align-items:center; gap:13px;">
                    <div style="width: 42px; height: 42px; border-radius: 11px; background: linear-gradient(135deg, #f97316 0%, #ef4444 100%); display: flex; align-items: center; justify-content: center; box-shadow: 0 5px 14px rgba(239,68,68,0.35); flex-shrink:0;">
                        <i class="fa-solid fa-triangle-exclamation" style="color:white; font-size: 1.05rem;"></i>
                    </div>
                    <div>
                        <h3 style="margin:0 0 3px; font-size:1.15rem; color:#f8fafc; font-weight:800; letter-spacing:0.2px;">Báo cáo lỗi câu hỏi</h3>
                        <div style="font-size:0.8rem; color:#94a3b8;">Phản hồi để nâng cao chất lượng ngân hàng câu</div>
                    </div>
                </div>
                <button class="close-report-btn" style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); width:30px; height:30px; border-radius:6px; font-size:1.1rem; color:#64748b; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:all 0.15s; flex-shrink:0;" onmouseover="this.style.background='rgba(255,255,255,0.1)'; this.style.color='#f1f5f9'" onmouseout="this.style.background='rgba(255,255,255,0.05)'; this.style.color='#64748b'">&times;</button>
            </div>

            <div style="margin-bottom:6px; font-size:0.82rem; color:#94a3b8; font-weight:600; letter-spacing:0.04em; text-transform:uppercase;">Mô tả chi tiết vấn đề</div>
            <textarea id="report-text-input" style="width:100%; height:120px; padding:12px 14px; border-radius:10px; border:1.5px solid rgba(255,255,255,0.1); font-family:inherit; font-size:0.92rem; line-height:1.65; resize:vertical; background:rgba(0,0,0,0.28); color:#f1f5f9; outline:none; box-sizing: border-box; transition:border 0.15s, box-shadow 0.15s; display:block;" placeholder="Ví dụ: Đáp án đúng phải là C, hoặc hình vẽ bị thiếu nhãn điểm..." onfocus="this.style.borderColor='rgba(249,115,22,0.6)'; this.style.boxShadow='0 0 0 3px rgba(249,115,22,0.12)'" onblur="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.boxShadow='none'"></textarea>

            <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
                <button class="close-report-btn" style="padding:9px 18px; border:1px solid rgba(255,255,255,0.12); background:rgba(255,255,255,0.05); color:#94a3b8; border-radius:8px; font-weight:600; font-size:0.85rem; cursor:pointer; transition:all 0.15s;" onmouseover="this.style.background='rgba(255,255,255,0.1)'; this.style.color='#e2e8f0'" onmouseout="this.style.background='rgba(255,255,255,0.05)'; this.style.color='#94a3b8'">Huỷ bỏ</button>
                <button id="btn-submit-report" style="padding:9px 22px; border:none; background:linear-gradient(135deg, #f97316 0%, #ef4444 100%); color:white; border-radius:8px; font-weight:700; font-size:0.85rem; cursor:pointer; box-shadow:0 4px 14px rgba(239,68,68,0.3); display:flex; align-items:center; gap:6px; transition:all 0.15s;" onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 6px 18px rgba(239,68,68,0.42)'" onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 14px rgba(239,68,68,0.3)'">
                    <i class="fa-solid fa-paper-plane" style="font-size:0.78rem;"></i>
                    Gửi Báo Cáo
                </button>
            </div>
        </div>
        <style>
            @keyframes slideUp { from { opacity: 0; transform: translateY(14px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        </style>
        `;

        document.body.appendChild(overlay);

        overlay.querySelectorAll('.close-report-btn').forEach(b => b.addEventListener('click', () => overlay.remove()));

        const btnSubmit = overlay.querySelector('#btn-submit-report');
        const textInput = overlay.querySelector('#report-text-input');

        btnSubmit.addEventListener('click', async () => {
            const text = textInput.value.trim();
            if (!text) { textInput.style.borderColor = 'rgba(239,68,68,0.6)'; textInput.focus(); return; }

            if (typeof firebase === 'undefined' || typeof db === 'undefined') { alert("Hệ thống Database chưa sẵn sàng!"); return; }
            const currentUser = firebase.auth().currentUser;
            if (!currentUser) { alert("Vui lòng đăng nhập để báo lỗi!"); return; }

            btnSubmit.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:0.78rem;"></i> Đang gửi...';
            btnSubmit.disabled = true;

            try {
                let qInfo = "Câu hỏi";
                if (window.questionBank) {
                    const q = window.questionBank.getAllQuestions().find(x => x.id === questionId);
                    if (q) qInfo = (q.grade || '') + " - " + (q.chapter || '') + " - " + (q.citation || q.examTitle || '');
                }
                await db.collection('reports').add({
                    questionId, questionSummary: qInfo, text,
                    reporterUid: currentUser.uid,
                    reporterName: currentUser.displayName || currentUser.email || 'Ẩn danh',
                    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                    status: 'pending'
                });
                if (window.MathStudioAudio) window.MathStudioAudio.tick();
                overlay.querySelector('div').innerHTML = `<div style="text-align:center; padding: 20px 0;"><div style="font-size: 2.5rem; margin-bottom: 14px;">✅</div><div style="font-size: 1.05rem; font-weight: 800; color: #f8fafc; margin-bottom: 6px;">Đã gửi thành công!</div><div style="font-size: 0.85rem; color: #94a3b8;">Cảm ơn bạn đã đóng góp. Quản trị viên sẽ sớm xem xét.</div></div>`;
                setTimeout(() => overlay.remove(), 2000);
            } catch (err) {
                console.error("Lỗi khi gửi báo cáo: ", err);
                alert("Có lỗi xảy ra, vui lòng thử lại sau.");
                btnSubmit.innerHTML = '<i class="fa-solid fa-paper-plane" style="font-size:0.78rem;"></i> Gửi Báo Cáo';
                btnSubmit.disabled = false;
            }
        });
    }

    // ==========================================
    // 2. DASHBOARD PHẢN BIỆN (ADMIN/BOSS SIDE)
    // ==========================================

    async loadReports() {
        if (!this.listEl) return;
        this.listEl.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; height:100px; gap:8px; color:#94a3b8;"><i class="fa-solid fa-spinner fa-spin" style="font-size:1.2rem; opacity:0.5;"></i><div style="font-size:0.78rem;">Đang tải dữ liệu...</div></div>`;
        if (typeof firebase === 'undefined' || typeof db === 'undefined') {
            this.listEl.innerHTML = '<div style="color:#ef4444; padding:16px; font-size:0.82rem;"><i class="fa-solid fa-circle-exclamation"></i> Lỗi kết nối CSDL.</div>';
            return;
        }
        try {
            const snapshot = await db.collection('reports').orderBy('timestamp', 'desc').get();
            this.allReports = [];
            snapshot.forEach(doc => this.allReports.push({ id: doc.id, ...doc.data() }));
            this.filterList();
        } catch (err) {
            console.error("Lỗi tải reports: ", err);
            this.listEl.innerHTML = `<div style="color:#ef4444; padding:16px; font-size:0.82rem;"><i class="fa-solid fa-circle-exclamation"></i> Lỗi kết nối. (${err.message})</div>`;
        }
    }

    filterList() {
        this.reports = this.allReports.filter(r => r.status === this.currentFilter);
        const btnClear = document.getElementById('btn-feedback-clear-all');
        if (btnClear) {
            const isResolvedOrRejected = (this.currentFilter === 'resolved' || this.currentFilter === 'rejected');
            btnClear.style.display = (isResolvedOrRejected && this.reports.length > 0) ? 'inline-block' : 'none';
        }
        this.renderList();
    }

    _formatTimeAgo(ts) {
        if (!ts || !ts.toDate) return '';
        const d = ts.toDate();
        const diffMs = Date.now() - d.getTime();
        const diffM = Math.floor(diffMs / 60000);
        if (diffM < 1) return 'vừa xong';
        if (diffM < 60) return `${diffM} phút trước`;
        const diffH = Math.floor(diffM / 60);
        if (diffH < 24) return `${diffH} giờ trước`;
        return `${Math.floor(diffH / 24)} ngày trước`;
    }

    renderList() {
        if (!this.listEl) return;
        this.listEl.innerHTML = '';
        if (this.countEl) this.countEl.textContent = this.reports.length;

        if (this.reports.length === 0) {
            const emptyMsg = { pending: 'Không có báo cáo nào đang chờ', resolved: 'Chưa có báo cáo nào được xử lý', rejected: 'Chưa có báo cáo nào bị từ chối' }[this.currentFilter] || 'Không có dữ liệu';
            this.listEl.innerHTML = `<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:40px 16px; gap:8px; color:#94a3b8;"><i class="fa-regular fa-inbox" style="font-size:1.8rem; opacity:0.35;"></i><div style="font-size:0.78rem; text-align:center; font-style:italic;">${emptyMsg}</div></div>`;
            return;
        }

        const statusConfig = {
            pending:  { dot: '#f97316', badgeColor: 'rgba(249,115,22,0.12)', badgeText: '#c2410c', label: 'Chờ xử lý' },
            resolved: { dot: '#10b981', badgeColor: 'rgba(16,185,129,0.12)', badgeText: '#065f46', label: 'Đã xử lý' },
            rejected: { dot: '#94a3b8', badgeColor: 'rgba(148,163,184,0.12)', badgeText: '#475569', label: 'Từ chối' },
        };
        const cfg = statusConfig[this.currentFilter] || statusConfig.pending;
        const showDelete = (this.currentFilter === 'resolved' || this.currentFilter === 'rejected');

        this.reports.forEach(report => {
            const card = document.createElement('div');
            card.className = 'fb-report-card' + (this.currentReport && this.currentReport.id === report.id ? ' selected' : '');

            let qTitle = report.questionId ? (report.questionId.length > 28 ? report.questionId.substring(0, 28) + '…' : report.questionId) : 'Câu hỏi';
            let qSnippet = '';
            if (window.questionBank) {
                const q = window.questionBank.getAllQuestions().find(x => x.id === report.questionId);
                if (q) {
                    qTitle = q.citation || (q.grade ? `${q.grade} · ${q.chapter || ''}` : qTitle);
                    let raw = (q.content || '').replace(/\$[^$]*\$/g, '[math]').replace(/\\[a-zA-Z]+/g, '').trim();
                    if (raw.length > 80) raw = raw.substring(0, 80) + '…';
                    qSnippet = raw;
                }
            }

            const timeStr = this._formatTimeAgo(report.timestamp);
            const avatarLetter = (report.reporterName || 'U')[0].toUpperCase();

            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
                    <div class="fb-card-type-badge" style="background:${cfg.badgeColor}; color:${cfg.badgeText}; margin-bottom:0;">
                        <span style="width:5px; height:5px; border-radius:50%; background:${cfg.dot}; display:inline-block; flex-shrink:0;"></span>
                        ${cfg.label}
                    </div>
                    ${showDelete ? `
                        <button class="fb-card-delete-btn" title="Xóa báo cáo này" style="width:22px; height:22px; border-radius:4px; display:inline-flex; align-items:center; justify-content:center; border:none; background:transparent; color:#94a3b8; cursor:pointer; transition:all 0.15s; padding:0;" onmouseover="this.style.background='rgba(239,68,68,0.12)'; this.style.color='#ef4444'" onmouseout="this.style.background='transparent'; this.style.color='#94a3b8'">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style="width:16px; height:16px; display:block;"><path d="m16.192 6.344-4.243 4.242-4.242-4.242-1.414 1.414L10.535 12l-4.242 4.242 1.414 1.414 4.242-4.242 4.243 4.242 1.414-1.414L13.364 12l4.242-4.242z"/></svg>
                        </button>
                    ` : ''}
                </div>
                <div class="fb-card-title">${this.escapeHtml(qTitle)}</div>
                ${qSnippet ? `<div class="fb-card-snippet">${this.escapeHtml(qSnippet)}</div>` : ''}
                <div class="fb-card-report-text">${this.escapeHtml(report.text || '')}</div>
                <div class="fb-card-meta">
                    <div class="fb-card-reporter">
                        <div style="width:18px; height:18px; border-radius:50%; background:linear-gradient(135deg,#6366f1,#8b5cf6); color:white; font-size:0.6rem; font-weight:800; display:flex; align-items:center; justify-content:center; flex-shrink:0;">${avatarLetter}</div>
                        ${this.escapeHtml(report.reporterName || 'Ẩn danh')}
                    </div>
                    <div class="fb-card-time">${timeStr}</div>
                </div>`;

            const delBtn = card.querySelector('.fb-card-delete-btn');
            if (delBtn) {
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.deleteReport(report);
                });
            }

            card.addEventListener('click', () => {
                this.selectReport(report);
                this.renderList();
            });
            this.listEl.appendChild(card);
        });
    }

    selectReport(report) {
        this.currentReport = report;
        const shortId = report.questionId ? (report.questionId.length > 22 ? report.questionId.substring(0, 22) + '…' : report.questionId) : 'Câu hỏi';
        this._setStatus(shortId, true);

        const isPending = this.currentFilter === 'pending';
        const isResolvedOrRejected = (this.currentFilter === 'resolved' || this.currentFilter === 'rejected');
        if (this.btnSave) this.btnSave.style.display = isPending ? 'inline-flex' : 'none';
        if (this.btnReject) this.btnReject.style.display = isPending ? 'inline-flex' : 'none';
        if (this.btnDelete) this.btnDelete.style.display = isResolvedOrRejected ? 'inline-flex' : 'none';

        if (!window.questionBank) return;
        const q = window.questionBank.getAllQuestions().find(x => x.id === report.questionId);

        if (!q) {
            if (this.editorEl) this.editorEl.value = "% LỖI: CÂU HỎI ĐÃ BỊ XÓA KHỎI HỆ THỐNG!";
            this.originalTex = this.editorEl ? this.editorEl.value : '';
            this.renderPreviewFromEditor();
            return;
        }

        if (this.editorEl) {
            this.editorEl.value = q.rawTex || q.rawQuestionSource || this.generateRawTexFallback(q);
            this.originalTex = this.editorEl.value;
        }
        this.renderPreviewFromEditor();
    }

    generateRawTexFallback(q) {
        let tex = `\\begin{cau}\n\t${(q.content || '').trim()}\n`;
        if (q.type === 'MCQ' && q.options && q.options.length === 4) {
            tex += `\t\\autocot\n`;
            tex += `\t{${q.correct === 0 ? '\\True ' : ''}${q.options[0]}}\n`;
            tex += `\t{${q.correct === 1 ? '\\True ' : ''}${q.options[1]}}\n`;
            tex += `\t{${q.correct === 2 ? '\\True ' : ''}${q.options[2]}}\n`;
            tex += `\t{${q.correct === 3 ? '\\True ' : ''}${q.options[3]}}\n`;
            const ansChar = ['A','B','C','D'][q.correct||0];
            tex += `\t\\begin{daTN}\n\t\t\\dapanTN{${q.id || 1}}{${ansChar}}\n\t\\end{daTN}\n`;
            if (q.solution) {
                tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\chotTN{${ansChar}}\n\t\\end{lgiai}\n`;
            }
        } else if (q.type === 'TABULAR' && q.statements && q.statements.length === 4) {
            tex += `\t\\choicedstable\n`;
            q.statements.forEach(st => { tex += `\t{${st.text}}\n`; });
            const ans = q.statements.map(s => s.isTrue ? 'Đ' : 'S');
            const chotAns = q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('');
            tex += `\t\\begin{daDS}\n\t\t\\dapanDS{${q.id || 1}}{${ans[0]}}{${ans[1]}}{${ans[2]}}{${ans[3]}}\n\t\\end{daDS}\n`;
            if (q.solution) {
                tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\chotDS${chotAns}\n\t\\end{lgiai}\n`;
            }
        } else if (q.type === 'SHORT') {
            tex += `\n\t\\khungdapan\n\n`;
            const chars = (q.correctValue || "0").toString().replace(/\s+/g, '').split('');
            const args = chars.slice(0, 4).map(c => `{${c}}`).join('');
            let padArgs = '';
            for (let i = chars.length; i < 4; i++) padArgs += '{}';
            tex += `\t\\begin{daTL}\n\t\t\\dapanTL{${q.id || 1}}${args}${padArgs}\n\t\\end{daTL}\n`;
            if (q.solution) {
                tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\khungdapanTL${args}${padArgs}\n\t\\end{lgiai}\n`;
            }
        } else {
            if (q.solution) {
                tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\\end{lgiai}\n`;
            }
        }
        tex += `\\end{cau}`;
        return tex;
    }

    renderPreviewFromEditor() {
        if (!this.previewEl) return;
        const tex = this.editorEl ? this.editorEl.value : '';
        if (!tex.trim()) { this._showEmptyPreview(); return; }

        let title = this.currentReport ? this.currentReport.questionId : "Câu hỏi";
        if (this.currentReport && window.questionBank) {
            const q = window.questionBank.getAllQuestions().find(x => x.id === this.currentReport.questionId);
            if (q) title = q.citation || (q.grade ? `${q.grade} - ${q.chapter}` : title);
        }

        let parsed = null;
        if (window.questionBank && typeof window.questionBank.parseRawQuestionCode === 'function') {
            parsed = window.questionBank.parseRawQuestionCode(tex);
        } else if (window.latexParser) {
            try {
                const schema = window.latexParser.parse(tex);
                if (schema) {
                    const allList = [...(schema.part1 || []), ...(schema.part2 || []), ...(schema.part3 || []), ...(schema.part4 || [])];
                    if (allList.length > 0) parsed = allList[0];
                }
            } catch (e) { }
        }

        if (!parsed) {
            this.previewEl.innerHTML = "<div style='color:#ef4444; padding: 20px;'><i class='fa-solid fa-circle-exclamation'></i> Lỗi cú pháp LaTeX hoặc không parse được!</div>";
            return;
        }

        let content = parsed.content || "Nội dung câu hỏi...";
        let solution = parsed.solution || "";
        let options = parsed.options;
        let statements = parsed.statements;
        let answerDisplay = "", isShortAns = false;

        if (parsed.type === 'MCQ' && options && options.length > 0) {
            answerDisplay = ['A', 'B', 'C', 'D'][parsed.correct || 0] || 'A';
        } else if (parsed.type === 'TABULAR' && statements && statements.length > 0) {
            answerDisplay = statements.map(s => s.isTrue ? 'Đúng' : 'Sai').join(' - ');
        } else if (parsed.correctValue !== undefined && parsed.correctValue !== null) {
            answerDisplay = parsed.correctValue; isShortAns = true;
        } else { answerDisplay = 'Đang giải...'; }

        let answerBoxHtml = '';
        if (parsed.type === 'TABULAR' && statements && statements.length > 0) {
            const parts = statements.map((st, sIdx) => { const label = ['a','b','c','d'][sIdx]||sIdx; const isDung = st.isTrue; return `<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:8px;background:${isDung?'#ecfdf5':'#fff1f2'};border:1.5px solid ${isDung?'#10b981':'#f43f5e'};font-size:0.85rem;"><b style="color:${isDung?'#065f46':'#881337'};font-weight:800;">${label}</b><span style="font-weight:800;color:${isDung?'#059669':'#e11d48'};">${isDung?'Đúng':'Sai'}</span></span>`; }).join('');
            answerBoxHtml = `<div style="display:inline-flex;align-items:center;border:1.5px solid #d97706;background:#fffbeb;border-radius:8px;padding:4px 10px;gap:8px;flex-wrap:wrap;"><span style="color:#78350f;font-weight:800;font-size:0.85rem;">Đáp án:</span>${parts}</div>`;
        } else if (isShortAns || /^[0-9.,+-]+$/.test(String(answerDisplay).replace(/\s/g,''))) {
            let chars = String(answerDisplay).replace(/\s/g,'').split('');
            while (chars.length < 4) chars.push('&nbsp;');
            const boxes = chars.map((ch,i) => `<span style="display:inline-block;min-width:28px;text-align:center;padding:2px 4px;font-weight:800;color:#92400e;border-left:${i>0?'1px solid #d97706':'none'};">${ch}</span>`).join('');
            answerBoxHtml = `<div style="display:inline-flex;align-items:center;border:1.5px solid #d97706;background:#fef3c7;border-radius:6px;overflow:hidden;"><span style="background:#fde68a;color:#78350f;font-weight:800;padding:2px 10px;border-right:1px solid #d97706;font-size:0.85rem;">Đáp án:</span><div style="display:flex;">${boxes}</div></div>`;
        } else {
            answerBoxHtml = `<div style="display:inline-flex;align-items:center;border:1.5px solid #d97706;background:#fef3c7;border-radius:6px;overflow:hidden;"><span style="background:#fde68a;color:#78350f;font-weight:800;padding:2px 10px;border-right:1px solid #d97706;font-size:0.85rem;">Đáp án:</span><span style="padding:2px 12px;font-weight:800;color:#92400e;">${answerDisplay}</span></div>`;
        }

        let extraBodyHtml = '';
        if (options && options.length > 0) {
            extraBodyHtml = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:16px 0;">${options.map((opt,oIdx) => { const letter = ['A','B','C','D'][oIdx]||String.fromCharCode(65+oIdx); return `<div style="padding:6px 12px;font-size:0.98rem;color:#1e293b;"><b>${letter}.</b> ${opt}</div>`; }).join('')}</div>`;
        } else if (statements && statements.length > 0) {
            extraBodyHtml = `<div style="display:flex;flex-direction:column;gap:8px;margin:16px 0;">${statements.map((st,sIdx) => { const letter = st.label||['a)','b)','c)','d)'][sIdx]||''; return `<div style="padding:8px 14px;border-radius:8px;background:${st.isTrue?'#ecfdf5':'#fff1f2'};border:1px solid ${st.isTrue?'#a7f3d0':'#fecdd3'};display:flex;justify-content:space-between;"><span style="color:#1e293b;"><b>${letter}</b> ${st.text}</span><span style="font-weight:800;color:${st.isTrue?'#059669':'#e11d48'};">[${st.isTrue?'Đúng':'Sai'}]</span></div>`; }).join('')}</div>`;
        }

        const processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(content) : content;
        const processedSolution = window.mathEngine ? window.mathEngine.preprocessLaTeX(solution || '') : (solution || '');

        // Notion-style report callout
        let reportCallout = '';
        if (this.currentReport && this.currentReport.text) {
            const avatarLetter = (this.currentReport.reporterName || 'U')[0].toUpperCase();
            reportCallout = `<div style="border-radius:10px;background:rgba(249,115,22,0.07);border:1px solid rgba(249,115,22,0.2);padding:12px 16px;margin-bottom:20px;display:flex;gap:12px;align-items:flex-start;">
                <div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#f97316,#ef4444);color:white;font-size:0.72rem;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px;">${avatarLetter}</div>
                <div>
                    <div style="font-size:0.75rem;font-weight:700;color:#c2410c;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:3px;">${this.escapeHtml(this.currentReport.reporterName||'Ẩn danh')} · Báo lỗi</div>
                    <div style="font-size:0.88rem;color:#92400e;line-height:1.5;font-style:italic;">"${this.escapeHtml(this.currentReport.text)}"</div>
                </div>
            </div>`;
        }

        this.previewEl.innerHTML = `
            ${reportCallout}
            <div style="margin-bottom:20px;color:#1e293b;font-size:0.95rem;">
                <span style="color:#e11d48;font-weight:800;font-size:1rem;margin-right:6px;">🌸 ${this.escapeHtml(title)}.</span>
                ${processedContent}
                ${extraBodyHtml}
            </div>
            <div style="display:flex;justify-content:flex-end;margin-bottom:24px;">${answerBoxHtml}</div>
            <div style="border-top:1.5px solid rgba(55,53,47,0.1);padding-top:20px;">
                <div style="display:flex;align-items:center;gap:8px;font-weight:800;font-size:0.95rem;color:#1e293b;margin-bottom:14px;">
                    <i class="fa-solid fa-lightbulb" style="color:#f97316;font-size:0.9rem;"></i>
                    Lời giải
                </div>
                <div style="color:#334155;line-height:1.75;font-size:0.93rem;">${processedSolution}</div>
            </div>`;

        if (window.mathEngine) {
            window.mathEngine.typeset(this.previewEl);
        } else if (window.MathJax) {
            window.MathJax.typesetPromise([this.previewEl]).catch(console.error);
        }
    }

    formatSource() {
        if (!this.editorEl) return;
        let tex = this.editorEl.value;
        tex = tex.replace(/\\begin\s*\{\s*ex\s*\}/g, '\\begin{ex}');
        tex = tex.replace(/\\end\s*\{\s*ex\s*\}/g, '\\end{ex}');
        tex = tex.replace(/\\choice/g, '\\choice\n');
        tex = tex.replace(/\\loigiai/g, '\n\\loigiai');
        this.editorEl.value = tex;
        this.renderPreviewFromEditor();
        if (window.MathStudioAudio) window.MathStudioAudio.tick();
    }

    async saveCurrentReport() {
        if (!this.currentReport) { alert("Chưa chọn báo cáo nào!"); return; }
        const tex = this.editorEl ? this.editorEl.value.trim() : '';
        if (!tex) { alert("Mã nguồn đang trống, không thể lưu!"); return; }
        if (!window.questionBank) { alert("Ngân hàng câu hỏi chưa tải xong!"); return; }

        // Tìm câu hỏi gốc trong ngân hàng trước
        const originalQ = window.questionBank.getAllQuestions().find(x => x.id === this.currentReport.questionId);
        if (!originalQ) {
            if (confirm(`Câu hỏi gốc (ID: ${this.currentReport.questionId}) không còn tồn tại trong Ngân hàng (có thể đã bị xoá).\nBạn có muốn tự động chuyển Báo cáo này sang trạng thái "Đã xử lý" để đóng lại không?`)) {
                this._markReportResolvedOnly();
            }
            return;
        }

        // Parse mã nguồn mới nếu latexParser có sẵn, nếu không thì chỉ lưu rawTex
        let newQ = null;
        if (window.latexParser) {
            try {
                const schema = window.latexParser.parse(tex);
                if (schema) {
                    const allList = [...(schema.part1 || []), ...(schema.part2 || []), ...(schema.part3 || []), ...(schema.part4 || [])];
                    if (allList.length > 0) newQ = allList[0];
                }
            } catch (parseErr) {
                console.warn("Lỗi parse LaTeX (sẽ chỉ lưu rawTex):", parseErr);
            }
        }

        // Nếu parse được câu hỏi mới => cập nhật các field tương ứng
        if (newQ) {
            if (newQ.content !== undefined && newQ.content !== null && newQ.content !== '') {
                originalQ.content = newQ.content;
            }
            if (newQ.options && newQ.options.length > 0) originalQ.options = newQ.options;
            if (newQ.solution !== undefined && newQ.solution !== null) originalQ.solution = newQ.solution;
            // Lấy đáp án đúng (có thể là field `correct` hoặc `correctAnswer`)
            const correctIdx = newQ.correct !== undefined ? newQ.correct : newQ.correctAnswer;
            if (correctIdx !== undefined && correctIdx !== null) originalQ.correctAnswer = correctIdx;
            if (newQ.statements && newQ.statements.length > 0) originalQ.statements = newQ.statements;
            if (newQ.correctValue !== undefined) originalQ.correctValue = newQ.correctValue;
        }

        // Luôn lưu rawTex và rawQuestionSource
        originalQ.rawTex = tex;
        originalQ.rawQuestionSource = tex;

        // Cập nhật vào ngân hàng câu local
        if (window.storageManager) {
            window.storageManager.idbSet(window.storageManager.EXAMS_KEY, window.storageManager.examsCache).catch(e => console.error("[Feedback] Lỗi lưu IDB:", e));
        }
        if (window.questionBank && window.questionBank.renderQuestionsGrid) {
            window.questionBank.renderQuestionsGrid();
        }

        // Cập nhật Firestore report status
        if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:0.7rem;"></i> Đang lưu...'; this.btnSave.disabled = true; }

        try {
            if (typeof db !== 'undefined') {
                await db.collection('reports').doc(this.currentReport.id).update({
                    status: 'resolved',
                    resolvedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            if (window.MathStudioAudio) window.MathStudioAudio.success();

            if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu & cập nhật'; this.btnSave.disabled = false; }
            this.currentReport = null;
            if (this.editorEl) this.editorEl.value = '';
            this._showEmptyPreview();
            this._setStatus('Đang chờ', false);
            if (this.btnSave) this.btnSave.style.display = 'none';
            if (this.btnReject) this.btnReject.style.display = 'none';
            this.loadReports();
        } catch (err) {
            console.error("Lỗi cập nhật Firestore:", err);
            alert("Đã lưu vào ngân hàng câu cục bộ, nhưng lỗi đánh dấu trên cloud: " + err.message);
            if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu & cập nhật'; this.btnSave.disabled = false; }
        }
    }

    async rejectCurrentReport() {
        if (!this.currentReport) return;
        if (!confirm("Bạn có chắc chắn muốn TỪ CHỐI báo cáo này không? (Câu hỏi sẽ không bị thay đổi)")) return;

        if (this.btnReject) { this.btnReject.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:0.7rem;"></i>'; this.btnReject.disabled = true; }

        try {
            await db.collection('reports').doc(this.currentReport.id).update({ status: 'rejected', resolvedAt: firebase.firestore.FieldValue.serverTimestamp() });
            if (window.MathStudioAudio) window.MathStudioAudio.tick();
            if (this.btnReject) { this.btnReject.innerHTML = '<i class="fa-solid fa-ban"></i> Từ chối'; this.btnReject.disabled = false; }
            this.currentReport = null;
            if (this.editorEl) this.editorEl.value = '';
            this._showEmptyPreview();
            this._setStatus('Đang chờ', false);
            if (this.btnSave) this.btnSave.style.display = 'none';
            if (this.btnReject) this.btnReject.style.display = 'none';
            if (this.btnDelete) this.btnDelete.style.display = 'none';
            this.loadReports();
        } catch (err) {
            console.error(err);
            alert("Lỗi: " + err.message);
            if (this.btnReject) { this.btnReject.innerHTML = '<i class="fa-solid fa-ban"></i> Từ chối'; this.btnReject.disabled = false; }
        }
    }

    async deleteReport(report) {
        if (!report || !report.id) return;
        const qText = report.questionId ? ` "${report.questionId}"` : '';
        if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn báo cáo${qText} này không?`)) return;

        try {
            if (typeof db !== 'undefined') {
                await db.collection('reports').doc(report.id).delete();
            }
            if (window.MathStudioAudio) window.MathStudioAudio.tick();

            this.allReports = this.allReports.filter(r => r.id !== report.id);
            if (this.currentReport && this.currentReport.id === report.id) {
                this.currentReport = null;
                if (this.editorEl) this.editorEl.value = '';
                this._showEmptyPreview();
                this._setStatus('Đang chờ', false);
                if (this.btnSave) this.btnSave.style.display = 'none';
                if (this.btnReject) this.btnReject.style.display = 'none';
                if (this.btnDelete) this.btnDelete.style.display = 'none';
            }
            this.filterList();
            if (window.showToast) {
                window.showToast("Đã xóa báo cáo thành công!", "success");
            }
        } catch (err) {
            console.error("Lỗi khi xóa báo cáo:", err);
            alert("Lỗi khi xóa: " + err.message);
        }
    }

    async clearAllInCurrentFilter() {
        if (this.currentFilter !== 'resolved' && this.currentFilter !== 'rejected') return;
        if (!this.reports || this.reports.length === 0) return;

        const label = this.currentFilter === 'resolved' ? 'ĐÃ XỬ LÝ' : 'TỪ CHỐI';
        if (!confirm(`Bạn có chắc chắn muốn xóa toàn bộ ${this.reports.length} báo cáo trong mục "${label}" không?`)) return;

        const btnClear = document.getElementById('btn-feedback-clear-all');
        if (btnClear) {
            btnClear.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang xóa...';
            btnClear.disabled = true;
        }

        try {
            if (typeof db !== 'undefined') {
                const batch = db.batch();
                this.reports.forEach(r => {
                    batch.delete(db.collection('reports').doc(r.id));
                });
                await batch.commit();
            }
            if (window.MathStudioAudio) window.MathStudioAudio.tick();

            const deletedIds = new Set(this.reports.map(r => r.id));
            this.allReports = this.allReports.filter(r => !deletedIds.has(r.id));
            this.currentReport = null;
            if (this.editorEl) this.editorEl.value = '';
            this._showEmptyPreview();
            this._setStatus('Đang chờ', false);
            if (this.btnSave) this.btnSave.style.display = 'none';
            if (this.btnReject) this.btnReject.style.display = 'none';
            if (this.btnDelete) this.btnDelete.style.display = 'none';
            this.filterList();

            if (window.showToast) {
                window.showToast(`Đã xóa sạch ${deletedIds.size} báo cáo thành công!`, "success");
            }
        } catch (err) {
            console.error("Lỗi dọn sạch báo cáo:", err);
            alert("Lỗi dọn sạch: " + err.message);
        } finally {
            if (btnClear) {
                btnClear.innerHTML = 'Dọn sạch';
                btnClear.disabled = false;
            }
        }
    }

    async _markReportResolvedOnly() {
        if (!this.currentReport) return;
        if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:0.7rem;"></i>'; this.btnSave.disabled = true; }
        try {
            if (typeof db !== 'undefined') {
                await db.collection('reports').doc(this.currentReport.id).update({
                    status: 'resolved',
                    resolvedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            }
            if (window.MathStudioAudio) window.MathStudioAudio.success();
            if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu & cập nhật'; this.btnSave.disabled = false; }
            this.currentReport = null;
            if (this.editorEl) this.editorEl.value = '';
            this._showEmptyPreview();
            this._setStatus('Đang chờ', false);
            if (this.btnSave) this.btnSave.style.display = 'none';
            if (this.btnReject) this.btnReject.style.display = 'none';
            if (this.btnDelete) this.btnDelete.style.display = 'none';
            this.loadReports();
        } catch (err) {
            console.error(err);
            alert("Lỗi: " + err.message);
            if (this.btnSave) { this.btnSave.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Lưu & cập nhật'; this.btnSave.disabled = false; }
        }
    }

    showDiffViewer() {
        if (!this.currentReport) { alert("Hãy chọn một báo cáo trước!"); return; }
        const oldTex = this.originalTex || "";
        const newTex = (this.editorEl ? this.editorEl.value : "") || "";
        if (oldTex === newTex) { alert("Mã nguồn không có sự thay đổi nào so với bản gốc!"); return; }

        const oldLines = oldTex.split('\n'), newLines = newTex.split('\n');
        let html = '<div style="font-family:Consolas,monospace;font-size:12px;line-height:1.7;">';
        let i = 0, j = 0;
        while (i < oldLines.length || j < newLines.length) {
            if (i < oldLines.length && j < newLines.length && oldLines[i] === newLines[j]) {
                html += `<div style="color:#64748b;padding:1px 10px;">&nbsp; ${this.escapeHtml(oldLines[i])}</div>`;
                i++; j++;
            } else {
                let matched = false;
                for (let k = 1; k < 6; k++) {
                    if (i+k < oldLines.length && oldLines[i+k] === newLines[j]) { for (let x=0;x<k;x++) html += `<div style="background:rgba(239,68,68,0.1);color:#ef4444;padding:1px 10px;text-decoration:line-through;">- ${this.escapeHtml(oldLines[i+x])}</div>`; i+=k; matched=true; break; }
                    if (j+k < newLines.length && oldLines[i] === newLines[j+k]) { for (let x=0;x<k;x++) html += `<div style="background:rgba(16,185,129,0.1);color:#10b981;padding:1px 10px;">+ ${this.escapeHtml(newLines[j+x])}</div>`; j+=k; matched=true; break; }
                }
                if (!matched) {
                    if (i < oldLines.length) { html += `<div style="background:rgba(239,68,68,0.1);color:#ef4444;padding:1px 10px;text-decoration:line-through;">- ${this.escapeHtml(oldLines[i])}</div>`; i++; }
                    if (j < newLines.length) { html += `<div style="background:rgba(16,185,129,0.1);color:#10b981;padding:1px 10px;">+ ${this.escapeHtml(newLines[j])}</div>`; j++; }
                }
            }
        }
        html += '</div>';

        this.previewEl.innerHTML = `
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
                <i class="fa-solid fa-code-compare" style="color:#3b82f6;"></i>
                <span style="font-weight:800;color:#3b82f6;font-size:0.88rem;text-transform:uppercase;letter-spacing:0.06em;">So sánh thay đổi</span>
                <div style="flex:1;"></div>
                <button id="btn-close-diff" style="background:transparent;border:1px solid var(--nt-border,rgba(55,53,47,0.16));border-radius:5px;padding:4px 10px;cursor:pointer;font-size:0.75rem;font-weight:600;color:#64748b;display:flex;align-items:center;gap:4px;" onmouseover="this.style.background='rgba(55,53,47,0.06)'" onmouseout="this.style.background='transparent'">
                    <i class="fa-solid fa-arrow-left" style="font-size:0.65rem;"></i> Quay lại
                </button>
            </div>
            <div style="border:1px solid var(--nt-border,rgba(55,53,47,0.16));border-radius:8px;overflow:hidden;overflow-x:auto;">${html}</div>`;

        document.getElementById('btn-close-diff').addEventListener('click', () => this.renderPreviewFromEditor());
    }

    escapeHtml(unsafe) {
        return (unsafe || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
}

// Khởi tạo global
window.feedbackManager = new FeedbackManager();
