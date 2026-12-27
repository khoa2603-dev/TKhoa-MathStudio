/**
 * LibraryManager — Noctorium-style question library
 * Pulls from QuestionBankManager, renders "image-card" grid with:
 *  - Sidebar tree navigation (search-filtered)
 *  - Type filter tabs (ALL / MCQ / TABULAR / SHORT / ESSAY)
 *  - 2-column card grid with MathJax rendering
 *  - Pagination (8 cards per page)
 *  - Select / Deselect + Detail modal
 */
class LibraryManager {
    constructor() {
        this.selectedQuestions = new Set();
        this.currentFilter = null; // { grade, chapter, lesson, form }
        this.currentExamFilter = null; // exam ID or Name
        this.sidebarTab = 'dang'; // 'dang' or 'de'
        this.currentType = 'ALL';  // ALL | MCQ | TABULAR | SHORT | ESSAY
        this.currentPage = 1;
        this.pageSize = 8;
        this.searchQuery = '';
        this.hideDownloaded = localStorage.getItem('lib-hide-downloaded') === 'true';
        this.onlyFavorites = false;
        this.expandedSubcats = new Set();
    }

    /* ─── Download History Tracking (Per-User Account) ── */

    getStorageUserKey() {
        if (window.authManager && window.authManager.currentUser && window.authManager.currentUser.uid) {
            return window.authManager.currentUser.uid;
        }
        try {
            if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser && firebase.auth().currentUser.uid) {
                return firebase.auth().currentUser.uid;
            }
        } catch (e) {}
        return 'anonymous';
    }

    getDownloadedMap() {
        try {
            const uid = this.getStorageUserKey();
            if (uid === 'anonymous') return {};
            const userHistory = localStorage.getItem('nt-downloaded-questions_' + uid);
            if (userHistory) {
                return JSON.parse(userHistory);
            }
            return {};
        } catch (e) {
            return {};
        }
    }

    getDownloadHistory(qId) {
        if (!qId) return null;
        const map = this.getDownloadedMap();
        return map[qId] || null;
    }

    recordDownload(questionIds) {
        if (!Array.isArray(questionIds) || questionIds.length === 0) return;
        try {
            const uid = this.getStorageUserKey();
            const map = this.getDownloadedMap();
            const nowIso = new Date().toISOString();
            questionIds.forEach(id => {
                if (!id) return;
                if (!map[id]) {
                    map[id] = { count: 0, history: [] };
                }
                map[id].count = (map[id].count || 0) + 1;
                if (!Array.isArray(map[id].history)) map[id].history = [];
                map[id].history.push(nowIso);
            });
            localStorage.setItem('nt-downloaded-questions_' + uid, JSON.stringify(map));

            // Sync to Firestore user document for cross-device persistence
            if (uid !== 'anonymous' && typeof db !== 'undefined') {
                try {
                    db.collection('users').doc(uid).set({
                        downloadHistory: map,
                        lastDownloadAt: firebase.firestore.FieldValue.serverTimestamp()
                    }, { merge: true }).catch(err => console.warn("Firestore download history sync error:", err));
                } catch(err) {}
            }

            this.renderQuestions();
            this.renderTypeTabs();
            if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                window.questionBank.renderQuestions();
            }
        } catch (e) {
            console.error("Error saving download history:", e);
        }
    }

    /* ─── Question Favorite System (Per-User Account) ── */

    getFavoritesMap() {
        try {
            const uid = this.getStorageUserKey();
            const key = uid === 'anonymous' ? 'lib-favorite-questions' : ('lib-favorite-questions_' + uid);
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
            return {};
        } catch (e) {
            return {};
        }
    }

    getFavoritesCount() {
        const map = this.getFavoritesMap();
        return Object.keys(map).length;
    }

    isFavorite(qId) {
        if (!qId) return false;
        const map = this.getFavoritesMap();
        return !!map[qId];
    }

    toggleFavorite(qId, btnEl) {
        if (!qId) return;
        try {
            const uid = this.getStorageUserKey();
            const key = uid === 'anonymous' ? 'lib-favorite-questions' : ('lib-favorite-questions_' + uid);
            const map = this.getFavoritesMap();
            const nowFav = !map[qId];
            if (nowFav) {
                map[qId] = { favoritedAt: new Date().toISOString() };
            } else {
                delete map[qId];
            }
            localStorage.setItem(key, JSON.stringify(map));

            // Sync to Firestore if logged in
            if (uid !== 'anonymous' && typeof db !== 'undefined') {
                try {
                    db.collection('users').doc(uid).set({
                        favoriteQuestions: map
                    }, { merge: true }).catch(err => console.warn("Firestore fav sync error:", err));
                } catch(err) {}
            }

            this.updateFavoritesCountUI();
            this.updateFavoritesFilterUI();

            // If modal is open for this question, update modal favorite button
            const modalFavBtn = document.querySelector('.lib-modal-fav-btn');
            if (modalFavBtn) {
                this.updateModalFavBtn(modalFavBtn, nowFav);
            }

            this.renderQuestions();
            this.renderTypeTabs();

            if (window.app && typeof window.app.showToast === 'function') {
                window.app.showToast(nowFav ? '⭐ Đã thêm câu hỏi vào mục Yêu thích!' : 'Đã bỏ yêu thích câu hỏi.', '⭐');
            }
        } catch (e) {
            console.error("Error toggling favorite:", e);
        }
    }

    toggleFavoriteFromModal(qId, btnEl) {
        this.toggleFavorite(qId, btnEl);
    }

    updateModalFavBtn(btnEl, isFav) {
        if (!btnEl) return;
        btnEl.style.background = isFav ? 'rgba(234, 179, 8, 0.12)' : 'transparent';
        btnEl.style.border = isFav ? '1px solid rgba(234, 179, 8, 0.4)' : '1px solid transparent';
        btnEl.style.color = isFav ? '#d97706' : '#787774';
        const svg = btnEl.querySelector('svg');
        if (svg) {
            svg.setAttribute('fill', isFav ? '#eab308' : 'none');
            svg.setAttribute('stroke', isFav ? '#eab308' : 'currentColor');
        }
        const text = btnEl.querySelector('span');
        if (text) {
            text.textContent = isFav ? 'Đã thích' : 'Yêu thích';
        }
    }

    toggleFilterFavorites() {
        this.onlyFavorites = !this.onlyFavorites;
        this.currentPage = 1;
        this.updateFavoritesFilterUI();
        this.renderAll();
        if (window.app && typeof window.app.showToast === 'function') {
            window.app.showToast(this.onlyFavorites ? 'Đang lọc: Chỉ hiện câu hỏi Yêu thích (⭐)' : 'Đang hiển thị tất cả câu hỏi', '⭐');
        }
    }

    updateFavoritesFilterUI() {
        const btnFilter = document.getElementById('lib-btn-filter-fav');
        const btnTop = document.getElementById('lib-btn-filter-fav-top');
        const isAct = !!this.onlyFavorites;

        if (btnFilter) {
            btnFilter.classList.toggle('fav-active', isAct);
            const svg = btnFilter.querySelector('svg');
            if (svg) svg.setAttribute('fill', isAct ? '#eab308' : 'none');
        }
        if (btnTop) {
            btnTop.classList.toggle('fav-active', isAct);
            const svg = btnTop.querySelector('svg');
            if (svg) svg.setAttribute('fill', isAct ? '#eab308' : 'none');
        }
    }

    updateFavoritesCountUI() {
        const count = this.getFavoritesCount();
        const cntTop = document.getElementById('lib-fav-count-top');
        const cntPill = document.querySelector('#lib-btn-filter-fav .lib-fav-count');

        if (cntTop) {
            cntTop.textContent = count;
            cntTop.style.display = count > 0 ? 'inline-block' : 'none';
        }
        if (cntPill) {
            cntPill.textContent = count;
            cntPill.style.display = count > 0 ? 'inline-block' : 'none';
        }
    }

    onAuthChanged(user) {
        if (!user || !user.uid) {
            this.updateFavoritesCountUI();
            this.updateFavoritesFilterUI();
            this.renderQuestions();
            this.renderTypeTabs();
            return;
        }

        const isBoss = (window.authManager && window.authManager.userRole === 'boss');
        const legacyHistory = localStorage.getItem('nt-downloaded-questions');

        // Chỉ tài khoản Boss mới kế thừa dữ liệu lịch sử cũ nếu chưa có
        if (isBoss && legacyHistory) {
            try {
                const parsed = JSON.parse(legacyHistory);
                if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
                    const currentBossHistory = localStorage.getItem('nt-downloaded-questions_' + user.uid);
                    if (!currentBossHistory || currentBossHistory === '{}') {
                        localStorage.setItem('nt-downloaded-questions_' + user.uid, legacyHistory);
                    }
                    // Xoá key cũ để không bị rò rỉ sang các tài khoản khác trên cùng máy
                    localStorage.removeItem('nt-downloaded-questions');
                }
            } catch(e) {}
        }

        if (typeof db !== 'undefined') {
            db.collection('users').doc(user.uid).get().then(doc => {
                if (doc.exists) {
                    const data = doc.data();
                    if (data && data.downloadHistory && typeof data.downloadHistory === 'object') {
                        // Người dùng đã có lịch sử tải thực tế trong tài khoản
                        localStorage.setItem('nt-downloaded-questions_' + user.uid, JSON.stringify(data.downloadHistory));
                    } else {
                        if (!isBoss) {
                            localStorage.setItem('nt-downloaded-questions_' + user.uid, '{}');
                        }
                    }

                    if (data && data.favoriteQuestions && typeof data.favoriteQuestions === 'object') {
                        localStorage.setItem('lib-favorite-questions_' + user.uid, JSON.stringify(data.favoriteQuestions));
                    }
                } else {
                    if (!isBoss) {
                        localStorage.setItem('nt-downloaded-questions_' + user.uid, '{}');
                    }
                }
                this.updateFavoritesCountUI();
                this.updateFavoritesFilterUI();
                this.renderQuestions();
                this.renderTypeTabs();
                if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                    window.questionBank.renderQuestions();
                }
            }).catch(() => {
                this.updateFavoritesCountUI();
                this.updateFavoritesFilterUI();
                this.renderQuestions();
                this.renderTypeTabs();
                if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                    window.questionBank.renderQuestions();
                }
            });
            return;
        }

        this.updateFavoritesCountUI();
        this.updateFavoritesFilterUI();
        this.renderQuestions();
        this.renderTypeTabs();
        if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
            window.questionBank.renderQuestions();
        }
    }

    formatDate(dateStr) {
        if (!dateStr) return '';
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return String(dateStr);
            return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
        } catch (e) {
            return String(dateStr);
        }
    }

    getHideDownloadedSvg(isActive) {
        if (isActive) {
            // Outline Search Icon khi bật (màu trắng theo chữ)
            return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:13px; height:13px; display:inline-block; vertical-align:middle;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;
        }
        // Outline Search Icon khi tắt
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px; height:13px; display:inline-block; vertical-align:middle;"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;
    }

    toggleHideDownloaded() {
        this.hideDownloaded = !this.hideDownloaded;
        localStorage.setItem('lib-hide-downloaded', this.hideDownloaded ? 'true' : 'false');
        this.currentPage = 1;
        this.renderAll();
        this.updateHideDownloadedUI();
        if (window.app && typeof window.app.showToast === 'function') {
            window.app.showToast(this.hideDownloaded ? 'Đã kích hoạt: Ẩn câu đã tải' : 'Đang hiển thị tất cả câu hỏi', '✦');
        }
    }

    updateHideDownloadedUI() {
        const btnFilter = document.getElementById('lib-btn-hide-downloaded');
        const svgContent = this.getHideDownloadedSvg(this.hideDownloaded);
        
        if (btnFilter) {
            btnFilter.classList.toggle('active', !!this.hideDownloaded);
            const labelEl = btnFilter.querySelector('.lib-hide-label');
            if (labelEl) labelEl.textContent = this.hideDownloaded ? 'Đang ẩn câu đã tải' : 'Ẩn câu đã tải';
            const iconEl = btnFilter.querySelector('.lib-hide-icon');
            if (iconEl) iconEl.innerHTML = svgContent;
        }
    }

    setSidebarTab(tab) {
        if (this.sidebarTab === tab) return;
        this.sidebarTab = tab;
        this.currentFilter = null;
        this.currentExamFilter = null;
        
        // Update UI
        document.querySelectorAll('.lib-sidebar-tab').forEach(el => {
            if (el.dataset.tab === tab) {
                el.classList.add('active');
                el.style.borderBottomColor = 'var(--vai-do)';
                el.style.color = 'var(--vai-do)';
            } else {
                el.classList.remove('active');
                el.style.borderBottomColor = 'transparent';
                el.style.color = '#64748b';
            }
        });
        
        const searchInput = document.getElementById('lib-sidebar-search');
        if (searchInput) {
            searchInput.placeholder = tab === 'dang' ? 'Tìm chương, bài, dạng...' : 'Tìm tên đề...';
            searchInput.value = '';
            this.searchQuery = '';
        }
        
        this.currentPage = 1;
        this.renderTree();
        this.renderAll();
    }

    /* ─── Heading Color Theme (Notion Palette) ────────── */

    getHeadingThemeList() {
        return [
            { id: 'default', label: 'Mặc định (Light)', hex: '#fbfbfa', text: '#37352f', border: 'rgba(55,53,47,0.09)', isDark: false },
            { id: 'gray', label: 'Xám Notion', hex: '#f1f1ef', text: '#37352f', border: '#e3e2e0', isDark: false },
            { id: 'brown', label: 'Nâu Notion', hex: '#f4eeee', text: '#603b2c', border: '#eedada', isDark: false },
            { id: 'orange', label: 'Cam Notion', hex: '#faebdd', text: '#854c1d', border: '#f7d8ca', isDark: false },
            { id: 'yellow', label: 'Vàng Notion', hex: '#fbf3db', text: '#89632a', border: '#f5e4b7', isDark: false },
            { id: 'green', label: 'Xanh lá Notion', hex: '#edf3ec', text: '#2b593f', border: '#d3e5d0', isDark: false },
            { id: 'blue', label: 'Xanh dương Notion', hex: '#e7f3f8', text: '#28456c', border: '#c6e3f0', isDark: false },
            { id: 'purple', label: 'Tím Notion', hex: '#f6f3f9', text: '#492f64', border: '#e5dbed', isDark: false },
            { id: 'pink', label: 'Hồng Notion', hex: '#faf1f5', text: '#69314c', border: '#f6d7e2', isDark: false },
            { id: 'red', label: 'Đỏ pastel Notion', hex: '#fdebeb', text: '#732f2f', border: '#f9ced0', isDark: false },
            { id: 'wine', label: 'Bìa đỏ thẫm (Vintage)', hex: '#48071B', text: '#E7BE84', border: 'rgba(231,190,132,0.35)', isDark: true },
            { id: 'navy', label: 'Xanh Navy', hex: '#1e3a8a', text: '#ffffff', border: '#172554', isDark: true },
            { id: 'slate', label: 'Than đen Notion', hex: '#2f2f2f', text: '#ffffff', border: '#1a1a1a', isDark: true },
        ];
    }

    getHeadingTheme() {
        const colorId = localStorage.getItem('lib-heading-color') || 'default';
        const isDark = document.body && document.body.classList.contains('dark-mode');
        if (colorId === 'default' && isDark) {
            return { id: 'default-dark', label: 'Mặc định (Dark)', hex: '#27272a', text: '#f4f4f5', border: 'rgba(255,255,255,0.1)', isDark: true };
        }
        const list = this.getHeadingThemeList();
        return list.find(c => c.id === colorId) || list[0];
    }

    setHeadingColor(colorId) {
        localStorage.setItem('lib-heading-color', colorId);
        this.renderQuestions();
        this.updateHeadingColorPreview();
        const picker = document.getElementById('lib-heading-color-picker');
        if (picker) picker.style.display = 'none';
        if (window.app && typeof window.app.showToast === 'function') {
            const theme = this.getHeadingTheme();
            window.app.showToast(`Đã đổi màu tiêu đề sang: ${theme.label}`, '🎨');
        }
    }

    updateHeadingColorPreview() {
        const previewEl = document.getElementById('lib-heading-color-preview');
        const theme = this.getHeadingTheme();
        if (previewEl) {
            previewEl.style.background = theme.hex;
            previewEl.style.borderColor = theme.isDark ? theme.hex : 'rgba(55,53,47,0.2)';
        }
    }

    openHeadingColorPicker(event) {
        event.stopPropagation();
        let picker = document.getElementById('lib-heading-color-picker');
        const isDark = document.body && document.body.classList.contains('dark-mode');

        if (!picker) {
            picker = document.createElement('div');
            picker.id = 'lib-heading-color-picker';
            picker.className = 'nt-dropdown-menu';
            picker.style.position = 'fixed';
            picker.style.zIndex = '100000';
            picker.style.borderRadius = '8px';
            picker.style.boxShadow = '0 8px 30px rgba(0,0,0,0.2)';
            picker.style.padding = '8px';
            picker.style.width = '240px';
            picker.style.maxHeight = '360px';
            picker.style.overflowY = 'auto';
            picker.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

            document.body.appendChild(picker);

            document.addEventListener('click', (e) => {
                if (!picker.contains(e.target) && !e.target.closest('#lib-btn-heading-color')) {
                    picker.style.display = 'none';
                }
            });
        }

        if (picker.style.display === 'block') {
            picker.style.display = 'none';
            return;
        }

        picker.style.background = isDark ? '#18181b' : '#ffffff';
        picker.style.border = isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(55,53,47,0.16)';
        const btn = event.currentTarget || event.target.closest('#lib-btn-heading-color') || event.target;
        const rect = btn.getBoundingClientRect();

        const pickerWidth = 240;
        const estimatedHeight = 350;
        const spaceBelow = window.innerHeight - rect.bottom - 10;
        const spaceAbove = rect.top - 10;

        let leftPos = Math.min(rect.left, window.innerWidth - pickerWidth - 10);
        if (leftPos < 10) leftPos = 10;
        picker.style.left = leftPos + 'px';

        if (spaceBelow < 260 && spaceAbove > spaceBelow) {
            picker.style.top = 'auto';
            picker.style.bottom = Math.max(10, window.innerHeight - rect.top + 6) + 'px';
            picker.style.maxHeight = Math.min(360, Math.max(180, spaceAbove)) + 'px';
        } else {
            picker.style.bottom = 'auto';
            picker.style.top = Math.max(10, rect.bottom + 6) + 'px';
            picker.style.maxHeight = Math.min(360, Math.max(180, spaceBelow)) + 'px';
        }

        picker.scrollTop = 0;
        picker.style.display = 'block';

        const currentTheme = this.getHeadingTheme();
        const colors = this.getHeadingThemeList();

        const titleCol = isDark ? '#a1a1aa' : '#787774';
        const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(55,53,47,0.08)';
        const textCol = isDark ? '#f4f4f5' : '#37352f';
        const hoverBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(55,53,47,0.06)';
        const activeBg = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(55,53,47,0.08)';

        let html = `
            <div style="font-size: 11px; font-weight: 700; color: ${titleCol}; text-transform: uppercase; letter-spacing: 0.08em; padding: 4px 6px 8px; border-bottom: 1px solid ${borderCol}; margin-bottom: 6px;">
                MÀU TIÊU ĐỀ CÂU HỎI
            </div>
            <div style="display: flex; flex-direction: column; gap: 2px;">
        `;

        colors.forEach(c => {
            const isSelected = (currentTheme.id === c.id);
            html += `
                <div onclick="window.libraryManager.setHeadingColor('${c.id}')" 
                     style="display: flex; align-items: center; gap: 10px; padding: 6px 8px; border-radius: 5px; cursor: pointer; transition: background 0.12s; background: ${isSelected ? activeBg : 'transparent'}; user-select: none;"
                     onmouseover="this.style.background='${hoverBg}'"
                     onmouseout="this.style.background='${isSelected ? activeBg : 'transparent'}'">
                    <div style="width: 18px; height: 18px; border-radius: 4px; background: ${c.hex}; border: 1px solid rgba(0,0,0,0.15); flex-shrink: 0; box-shadow: 0 1px 2px rgba(0,0,0,0.06);"></div>
                    <span style="font-size: 13px; font-weight: ${isSelected ? '700' : '500'}; color: ${textCol}; flex: 1;">${c.label}</span>
                    ${isSelected ? '<svg viewBox="0 0 24 24" style="width:14px; height:14px; fill:none; stroke:#2383e2; stroke-width:2.5;"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                </div>
            `;
        });

        html += `</div>`;
        picker.innerHTML = html;
    }

    init() {
        this.renderTree();
        this.renderAll();
        this._bindSidebarSearch();
        this.syncTheme();
        this.updateHideDownloadedUI();
        this.updateHeadingColorPreview();
        this.updateFavoritesFilterUI();
        this.updateFavoritesCountUI();
    }

    syncTheme() {
        // Notion Style: Clean minimalist palette is preserved
    }

    /* ─── Utility ─────────────────────────────────────── */

    toRoman(num) {
        const roman = {
            M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90,
            L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1
        };
        let str = '';
        for (let key of Object.keys(roman)) {
            let q = Math.floor(num / roman[key]);
            num -= q * roman[key];
            str += key.repeat(q);
        }
        return str;
    }

    getStructuredData() {
        if (!window.questionBank || !window.questionBank.topicTree) {
            return {};
        }

        const data = {};
        const qbTree = window.questionBank.topicTree;
        const allQs = (typeof window.questionBank.getAllQuestions === 'function' ? window.questionBank.getAllQuestions() : []).filter(q => q.status === 'approved');

        const countQuestions = (grade, chapter, lesson, form) => {
            return allQs.filter(q =>
                q.grade === grade &&
                q.chapter === chapter &&
                q.lesson === lesson &&
                (!form || q.form === form)
            ).length;
        };

        Object.keys(qbTree).forEach(grade => {
            const chaptersObj = {};

            qbTree[grade].forEach(chapItem => {
                const chapName = chapItem.name;
                const lessonsObj = {};

                if (chapItem.lessons) {
                    chapItem.lessons.forEach(lessonName => {
                        const cnt = countQuestions(grade, chapName, lessonName, null);
                        const formsObj = {};
                        if (chapItem.formsByLesson && chapItem.formsByLesson[lessonName]) {
                            chapItem.formsByLesson[lessonName].forEach(formName => {
                                formsObj[formName] = {
                                    count: countQuestions(grade, chapName, lessonName, formName)
                                };
                            });
                        }
                        lessonsObj[lessonName] = { count: cnt, forms: formsObj };
                    });
                }
                chaptersObj[chapName] = { lessons: lessonsObj };
            });

            data[grade] = { chapters: chaptersObj };
        });

        return data;
    }

    /* ─── Exam Classification & Sidebar Tree ──────────── */

    escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    getQuestionExamNames(q) {
        if (!q) return ["Khác (Không rõ nguồn)"];
        const names = [];
        if (Array.isArray(q.sources) && q.sources.length > 0) {
            q.sources.forEach(s => {
                let name = (s.examTitle || s.examId || '').trim();
                name = name.replace(/(?:\s*[\-\(]?\s*Câu\s*\d+\s*[\)]?)$/i, "").trim();
                if (name && !names.includes(name)) names.push(name);
            });
        }
        if (q.citation) {
            let srcName = q.citation.replace(/^Ngu?ồn:\s*/i, "").trim();
            let parts = srcName.split('|').map(s => s.trim().replace(/^Ngu?ồn:\s*/i, "").trim()).filter(Boolean);
            parts.forEach(p => {
                let clean = p.replace(/(?:\s*[\-\(]?\s*Câu\s*\d+\s*[\)]?)$/i, "").trim();
                if (clean && !names.includes(clean)) names.push(clean);
            });
        }
        if (names.length === 0) {
            if (q.sourceExamId && q.sourceExamId !== 'undefined' && q.sourceExamId !== 'null') {
                names.push(q.sourceExamId.trim());
            } else {
                names.push("Khác (Không rõ nguồn)");
            }
        }
        return names;
    }

    getQuestionExamName(q) {
        const names = this.getQuestionExamNames(q);
        return names[0] || "Khác (Không rõ nguồn)";
    }

    classifyExam(examName, questions = []) {
        if (questions && questions.length > 0) {
            const rep = questions[0];
            if (rep.manualCategory) {
                return rep.manualCategory;
            }
        }
        
        const lowerName = (examName || "").toLowerCase();

        // 1. Detect Grade
        let grade = "Toán 12";
        if (/\b(toán\s*12|lớp\s*12|khối\s*12)\b/i.test(lowerName)) grade = "Toán 12";
        else if (/\b(toán\s*11|lớp\s*11|khối\s*11)\b/i.test(lowerName)) grade = "Toán 11";
        else if (/\b(toán\s*10|lớp\s*10|khối\s*10)\b/i.test(lowerName)) grade = "Toán 10";
        else if (/\b(toán\s*9|lớp\s*9|khối\s*9)\b/i.test(lowerName)) grade = "Toán 9";
        else if (/\b(toán\s*8|lớp\s*8|khối\s*8)\b/i.test(lowerName)) grade = "Toán 8";
        else if (questions.length > 0) {
            const gradeCounts = {};
            questions.forEach(q => {
                const g = (q.grade || "").trim().toUpperCase();
                if (g.includes("12")) gradeCounts["Toán 12"] = (gradeCounts["Toán 12"] || 0) + 1;
                else if (g.includes("11")) gradeCounts["Toán 11"] = (gradeCounts["Toán 11"] || 0) + 1;
                else if (g.includes("10")) gradeCounts["Toán 10"] = (gradeCounts["Toán 10"] || 0) + 1;
                else if (g.includes("9")) gradeCounts["Toán 9"] = (gradeCounts["Toán 9"] || 0) + 1;
                else if (g.includes("8")) gradeCounts["Toán 8"] = (gradeCounts["Toán 8"] || 0) + 1;
            });
            let maxG = "Toán 12", maxC = 0;
            Object.keys(gradeCounts).forEach(g => {
                if (gradeCounts[g] > maxC) { maxC = gradeCounts[g]; maxG = g; }
            });
            grade = maxG;
        }

        // 2. Section: "thpt" vs "kiemtra" vs "hsg"
        const isTHCS = (grade === "Toán 8" || grade === "Toán 9");
        const isMockGraduation = /\b(thi\s*thử|tốt\s*nghiệp|thptqg|tn\s*thpt|chuẩn\s*cấu\s*trúc|đề\s*minh\s*họa)\b/i.test(lowerName);
        const isExamPeriod = /\b(kiểm\s*tra|giữa\s*kì|giữa\s*kỳ|cuối\s*kì|cuối\s*kỳ|học\s*kì|học\s*kỳ|\bgk[12]\b|\bck[12]\b|\bhk[12]\b|\bgki\b|\bcki\b|\bgkii\b|\bckii\b)\b/i.test(lowerName);
        const isHSG = /\b(hsg|học\s*sinh\s*giỏi|olympic|chuyên\s*sâu|bồi\s*dưỡng|năng\s*khiếu|gifted|talent)\b/i.test(lowerName);

        let section = "thpt";
        if (isHSG && !isMockGraduation && !isExamPeriod) {
            section = "hsg";
        } else if (isTHCS || (isExamPeriod && !isMockGraduation)) {
            section = "kiemtra";
        } else {
            section = "thpt";
        }

        // 3a. If section is "hsg"
        if (section === "hsg") {
            return { section: "hsg", grade };
        }

        // 3b. If section is "thpt"
        if (section === "thpt") {
            let year = "2025-2026";
            if (/2026[\s\-_/]*2027|2027/i.test(lowerName)) year = "2026-2027";
            else if (/2025[\s\-_/]*2026|2026/i.test(lowerName)) year = "2025-2026";
            else if (/2024[\s\-_/]*2025|2025/i.test(lowerName)) year = "2024-2025";
            else {
                const ym = lowerName.match(/\b(202[0-9])\b/);
                if (ym) {
                    const y = parseInt(ym[1]);
                    year = `${y - 1}-${y}`;
                }
            }

            const hasSchool = /\b(thpt|trường|chuyên|ptnk|liên\s*trường|cụm\s*trường|thcs|đhqg|đại\s*học)\b/i.test(lowerName) ||
                              /lương\s*văn\s*chánh|lê\s*thánh\s*tông|lê\s*hồng\s*phong|mỹ\s*đình|phan\s*huy\s*chú|nguyễn\s*thị\s*minh\s*khai|nguyễn\s*trãi|chu\s*văn\s*an|tinh\s*tú/i.test(lowerName);
            const hasDept = /\b(sở\s*gd|sở\s*giáo\s*dục|sgd|gd&đt|gd-đt|gdđt|bộ\s*gd|bộ\s*giáo\s*dục|bộ\s*gd&đt)\b/i.test(lowerName);

            let subcat = "Trường";
            if (hasSchool) {
                subcat = "Trường";
            } else if (hasDept || /de_(angiang|bacninh|camau|cantho|danang|daklak|dienbien|dongnai|dongthap|gialai|hatinh|haiphong|hungyen|lamdong|nghean|ninhbinh|phutho|quangtri|sonla|thainguyen|thanhhoa|tuyenquang|vinhlong)/i.test(lowerName)) {
                subcat = "Sở";
            } else {
                subcat = "Trường";
            }

            return { section: "thpt", year, subcat, grade };
        }

        // 4. If section is "kiemtra"
        let semester = "Học kì 1";
        if (/\b(học\s*kì\s*2|học\s*kỳ\s*2|hk2|giữa\s*kì\s*2|giữa\s*kỳ\s*2|cuối\s*kì\s*2|cuối\s*kỳ\s*2|gk2|ck2|gkii|ckii)\b/i.test(lowerName)) {
            semester = "Học kì 2";
        }

        let period = (semester === "Học kì 1") ? "Giữa kì 1" : "Giữa kì 2";
        if (semester === "Học kì 1") {
            if (/\b(cuối\s*kì\s*1|cuối\s*kỳ\s*1|cuối\s*hk1|cuối\s*kì|cuối\s*kỳ|ck1|cki)\b/i.test(lowerName)) {
                period = "Cuối kì 1";
            } else {
                period = "Giữa kì 1";
            }
        } else {
            if (/\b(cuối\s*kì\s*2|cuối\s*kỳ\s*2|cuối\s*hk2|cuối\s*kì|cuối\s*kỳ|ck2|ckii)\b/i.test(lowerName)) {
                period = "Cuối kì 2";
            } else {
                period = "Giữa kì 2";
            }
        }

        return { section: "kiemtra", grade, semester, period };
    }

    getExamsData() {
        if (!window.questionBank) return { thpt: {}, kiemtra: {}, hsg: [], allExams: {} };
        const questions = (typeof window.questionBank.getAllQuestions === 'function' ? window.questionBank.getAllQuestions() : []).filter(q => q.status === 'approved');
        
        const examsMap = {};
        questions.forEach(q => {
            const examNames = this.getQuestionExamNames(q);
            examNames.forEach(part => {
                const meta = this.classifyExam(part, [q]);
                
                // SECURITY CHECK: If user doesn't have access to this exam, skip entirely!
                if (window.authManager && !window.authManager.hasAccessToExam(meta)) {
                    return;
                }

                if (!examsMap[part]) {
                    examsMap[part] = {
                        name: part,
                        id: q.sourceExamId || part,
                        questions: [],
                        count: 0,
                        representativeQ: q
                    };
                }
                examsMap[part].questions.push(q);
                examsMap[part].count++;
            });
        });

        // Initialize structured tree requested by user
        const thpt = {
            "2025-2026": { "Trường": [], "Sở": [] },
            "2024-2025": { "Trường": [], "Sở": [] },
            "2026-2027": { "Trường": [], "Sở": [] }
        };

        const kiemtra = {
            "Toán 12": {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            },
            "Toán 11": {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            },
            "Toán 10": {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            },
            "Toán 9": {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            },
            "Toán 8": {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            }
        };

        const hsg = [];

        Object.values(examsMap).forEach(exam => {
            const meta = this.classifyExam(exam.name, exam.questions);
            exam.meta = meta;

            if (meta.section === "thpt") {
                if (!thpt[meta.year]) thpt[meta.year] = { "Trường": [], "Sở": [] };
                if (!thpt[meta.year][meta.subcat]) thpt[meta.year][meta.subcat] = [];
                thpt[meta.year][meta.subcat].push(exam);
            } else if (meta.section === "hsg") {
                hsg.push(exam);
            } else {
                if (!kiemtra[meta.grade]) {
                    kiemtra[meta.grade] = {
                        "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                        "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
                    };
                }
                if (!kiemtra[meta.grade][meta.semester]) {
                    kiemtra[meta.grade][meta.semester] = { "Giữa kì 1": [], "Cuối kì 1": [] };
                }
                if (!kiemtra[meta.grade][meta.semester][meta.period]) {
                    kiemtra[meta.grade][meta.semester][meta.period] = [];
                }
                kiemtra[meta.grade][meta.semester][meta.period].push(exam);
            }
        });

        // Sort exams alphabetically
        Object.keys(thpt).forEach(yr => {
            Object.keys(thpt[yr]).forEach(sc => {
                thpt[yr][sc].sort((a, b) => a.name.localeCompare(b.name));
            });
        });
        Object.keys(kiemtra).forEach(g => {
            Object.keys(kiemtra[g]).forEach(sem => {
                Object.keys(kiemtra[g][sem]).forEach(per => {
                    kiemtra[g][sem][per].sort((a, b) => a.name.localeCompare(b.name));
                });
            });
        });

        // Sort HSG alphabetically
        hsg.sort((a, b) => a.name.localeCompare(b.name));

        return { thpt, kiemtra, hsg, allExams: examsMap };
    }

    renderExamTree() {
        const treeContainer = document.getElementById('lib-tree-container');
        if (!treeContainer) return;

        const data = this.getExamsData();
        const sq = this.searchQuery.toLowerCase();
        let html = '<div class="exam-tree-container">';

        // ─────────────────────────────────────────────────────────────
        // SECTION 1: ĐỀ THI THỬ THPT
        // ─────────────────────────────────────────────────────────────
        let thptHtml = '';
        const romanNumerals = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
        const thptYears = Object.keys(data.thpt);
        const preferredThptYears = ['2025-2026', '2024-2025', '2026-2027'];
        const sortedThptYears = [
            ...preferredThptYears.filter(y => thptYears.includes(y)),
            ...thptYears.filter(y => !preferredThptYears.includes(y)).sort().reverse()
        ];

        let thptSectionHasMatch = false;

        sortedThptYears.forEach((year, yIdx) => {
            const roman = romanNumerals[yIdx] || `${yIdx + 1}`;
            const subcats = data.thpt[year] || { "Trường": [], "Sở": [] };
            
            let yearHtml = '';
            let yearHasMatch = false;

            ['Trường', 'Sở'].forEach(subcat => {
                const examsList = subcats[subcat] || [];
                const matchingExams = sq ? examsList.filter(e => e.name.toLowerCase().includes(sq)) : examsList;
                
                const subcatMatches = !sq || year.toLowerCase().includes(sq) || subcat.toLowerCase().includes(sq) || matchingExams.length > 0;
                if (!subcatMatches && sq) return;

                yearHasMatch = true;
                thptSectionHasMatch = true;

                const isCatActive = this.currentExamFilter &&
                    this.currentExamFilter.type === 'category' &&
                    this.currentExamFilter.section === 'thpt' &&
                    this.currentExamFilter.year === year &&
                    this.currentExamFilter.subcat === subcat;

                const examCount = examsList.length;

                let examsChildHtml = '';
                const subcatKey = `thpt_${year}_${subcat}`;
                const shouldExpandExams = (matchingExams.length > 0) && (isCatActive || sq || (this.expandedSubcats && this.expandedSubcats.has(subcatKey)));

                if (examsList.length > 0) {
                    const displayExams = sq ? matchingExams : examsList;
                    const itemsHtml = displayExams.map(exam => {
                        const isExamActive = this.currentExamFilter &&
                            this.currentExamFilter.type === 'exam' &&
                            this.currentExamFilter.examName === exam.name;
                        const safeExamName = exam.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
                        return `
                            <li class="exam-leaf-item ${isExamActive ? 'active' : ''}"
                                onclick="event.stopPropagation(); window.libraryManager.selectSingleExam('${safeExamName}', this);"
                                title="${this.escapeHtml(exam.name)}">
                                <span class="exam-leaf-title">${this.escapeHtml(exam.name)}</span>
                                <span class="exam-leaf-count">${exam.count} câu</span>
                            </li>
                        `;
                    }).join('');

                    examsChildHtml = `<ul class="exam-leaf-list" id="leaf_${subcatKey}" style="${shouldExpandExams ? '' : 'display:none;'}">${itemsHtml}</ul>`;
                }

                const safeYear = year.replace(/'/g, "\\'");
                yearHtml += `
                    <div class="exam-subcat-row ${isCatActive ? 'active' : ''}">
                        <button type="button" class="exam-subcat-btn ${isCatActive ? 'active' : ''}"
                                onclick="window.libraryManager.handleSubcatClick('thpt', '${safeYear}', '${subcat}', this)">
                            <span class="exam-subcat-name">${subcat}</span>
                            <div class="exam-subcat-right">
                                <span class="exam-subcat-count">${examCount} đề</span>
                                <span class="exam-subcat-arrow">&gt;</span>
                            </div>
                        </button>
                        ${examsChildHtml}
                    </div>
                `;
            });

            if (!yearHasMatch && sq) return;

            const isYearOpen = sq || yIdx === 0 || (this.currentExamFilter && this.currentExamFilter.year === year);
            thptHtml += `
                <details class="exam-group-details" ${isYearOpen ? 'open' : ''}>
                    <summary class="exam-group-summary">
                        <div class="exam-group-left">
                            <span class="exam-roman">${roman}</span>
                            <span class="exam-group-label">${year}</span>
                        </div>
                        <span class="exam-chevron">▾</span>
                    </summary>
                    <div class="exam-group-content" style="padding-top: 2px;">
                        ${yearHtml}
                    </div>
                </details>
            `;
        });

        if (!sq || thptSectionHasMatch) {
            html += `
                <div class="exam-section-block">
                    <div class="exam-section-title">Đề thi thử TN THPT</div>
                    ${thptHtml}
                </div>
            `;
        }

        // ─────────────────────────────────────────────────────────────
        // SECTION 2: ĐỀ KIỂM TRA
        // ─────────────────────────────────────────────────────────────
        let kiemtraHtml = '';
        let kiemtraSectionHasMatch = false;
        const gradesList = ['Toán 12', 'Toán 11', 'Toán 10', 'Toán 9', 'Toán 8'];

        gradesList.forEach((grade, gIdx) => {
            const gradeData = data.kiemtra[grade] || {
                "Học kì 1": { "Giữa kì 1": [], "Cuối kì 1": [] },
                "Học kì 2": { "Giữa kì 2": [], "Cuối kì 2": [] }
            };

            let gradeHtml = '';
            let gradeHasMatch = false;

            ['Học kì 1', 'Học kì 2'].forEach(sem => {
                const semData = gradeData[sem] || {};
                const periods = (sem === 'Học kì 1') ? ['Giữa kì 1', 'Cuối kì 1'] : ['Giữa kì 2', 'Cuối kì 2'];

                let semHtml = '';
                let semHasMatch = false;

                periods.forEach(per => {
                    const examsList = semData[per] || [];
                    const matchingExams = sq ? examsList.filter(e => e.name.toLowerCase().includes(sq)) : examsList;

                    const perMatches = !sq || grade.toLowerCase().includes(sq) || sem.toLowerCase().includes(sq) || per.toLowerCase().includes(sq) || matchingExams.length > 0;
                    if (!perMatches && sq) return;

                    semHasMatch = true;
                    gradeHasMatch = true;
                    kiemtraSectionHasMatch = true;

                    const isPerActive = this.currentExamFilter &&
                        this.currentExamFilter.type === 'category' &&
                        this.currentExamFilter.section === 'kiemtra' &&
                        this.currentExamFilter.grade === grade &&
                        this.currentExamFilter.semester === sem &&
                        this.currentExamFilter.period === per;

                    const examCount = examsList.length;

                    let examsChildHtml = '';
                    const leafKey = `kt_${grade}_${sem}_${per}`.replace(/\s+/g, '_');
                    const shouldExpandExams = (matchingExams.length > 0) && (isPerActive || sq || (this.expandedSubcats && this.expandedSubcats.has(leafKey)));

                    if (examsList.length > 0) {
                        const displayExams = sq ? matchingExams : examsList;
                        const itemsHtml = displayExams.map(exam => {
                            const isExamActive = this.currentExamFilter &&
                                this.currentExamFilter.type === 'exam' &&
                                this.currentExamFilter.examName === exam.name;
                            const safeExamName = exam.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
                            return `
                                <li class="exam-leaf-item ${isExamActive ? 'active' : ''}"
                                    onclick="event.stopPropagation(); window.libraryManager.selectSingleExam('${safeExamName}', this);"
                                    title="${this.escapeHtml(exam.name)}">
                                    <span class="exam-leaf-title">${this.escapeHtml(exam.name)}</span>
                                    <span class="exam-leaf-count">${exam.count} câu</span>
                                </li>
                            `;
                        }).join('');

                        examsChildHtml = `<ul class="exam-leaf-list" id="leaf_${leafKey}" style="${shouldExpandExams ? '' : 'display:none;'}">${itemsHtml}</ul>`;
                    }

                    const safeGrade = grade.replace(/'/g, "\\'");
                    const safeSem = sem.replace(/'/g, "\\'");
                    const safePer = per.replace(/'/g, "\\'");

                    semHtml += `
                        <div class="exam-subcat-row ${isPerActive ? 'active' : ''}" style="padding-left: 12px;">
                            <button type="button" class="exam-subcat-btn ${isPerActive ? 'active' : ''}"
                                    onclick="window.libraryManager.handleKiemTraClick('${safeGrade}', '${safeSem}', '${safePer}', this)">
                                <span class="exam-subcat-name">${per}</span>
                                <div class="exam-subcat-right">
                                    <span class="exam-subcat-count">${examCount} đề</span>
                                    <span class="exam-subcat-arrow">&gt;</span>
                                </div>
                            </button>
                            ${examsChildHtml}
                        </div>
                    `;
                });

                if (!semHasMatch && sq) return;

                const isSemOpen = sq || sem === 'Học kì 1' || (this.currentExamFilter && this.currentExamFilter.semester === sem);
                gradeHtml += `
                    <details class="exam-semester-details" ${isSemOpen ? 'open' : ''}>
                        <summary class="exam-semester-summary" style="list-style: none; cursor: pointer; padding: 6px 8px; border-radius: 6px; display: flex; align-items: center; justify-content: space-between; transition: background 0.15s ease;">
                            <div style="display: flex; align-items: center; gap: 6px; font-weight: 600; color: var(--nt-text, #37352f);">
                                <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="flex-shrink: 0; color: #a1a1aa;">
                                    <path fill="currentColor" d="M2.165 19.551c.186.28.499.449.835.449h15c.4 0 .762-.238.919-.606l3-7A.998.998 0 0 0 21 11h-1V8c0-1.103-.897-2-2-2h-6.655L8.789 4H4c-1.103 0-2 .897-2 2v13h.007a1 1 0 0 0 .158.551M18 8v3H6c-.4 0-.762.238-.919.606L4 14.129V8z"/>
                                </svg>
                                <span>${sem}</span>
                            </div>
                            <span class="exam-chevron">▾</span>
                        </summary>
                        <div style="padding-top: 2px;">${semHtml}</div>
                    </details>
                `;
            });

            if (!gradeHasMatch && sq) return;

            const isGradeOpen = sq || grade === 'Toán 12' || (this.currentExamFilter && this.currentExamFilter.grade === grade);
            kiemtraHtml += `
                <details class="exam-group-details" ${isGradeOpen ? 'open' : ''}>
                    <summary class="exam-group-summary" style="border-bottom: 1px solid var(--nt-border, rgba(55,53,47,0.12)); margin-bottom: 4px; padding: 6px 8px 4px; display: flex; align-items: center; justify-content: space-between;">
                        <h2 style="margin: 0; padding: 0; font-size: inherit; font-weight: inherit; border: none; flex: 1; display: flex; align-items: center; line-height: 1;">
                            <div class="hang-cay flex w-full items-center text-left font-bold"
                                 style="font-size: 0.88rem; color: #2383e2; padding: 0; background: transparent; border: none; text-transform: uppercase; letter-spacing: 0.06em; cursor: pointer; font-family: 'Lexend', 'Plus Jakarta Sans', 'Be Vietnam Pro', sans-serif; font-weight: 700;">
                                <span class="flex-1">${grade.replace('TOÁN', 'Toán')}</span>
                            </div>
                        </h2>
                        <span class="exam-chevron">▾</span>
                    </summary>
                    <div class="exam-group-content" style="padding-top: 2px;">
                        ${gradeHtml}
                    </div>
                </details>
            `;
        });

        if (!sq || kiemtraSectionHasMatch) {
            html += `
                <div class="exam-section-block">
                    <div class="exam-section-title">Đề kiểm tra</div>
                    ${kiemtraHtml}
                </div>
            `;
        }

        // ─────────────────────────────────────────────────────────────
        // SECTION 3: ĐỀ HỌC SINH GIỎI (HSG)
        // ─────────────────────────────────────────────────────────────
        let hsgHtml = '';
        let hsgSectionHasMatch = false;

        if (data.hsg && data.hsg.length > 0) {
            data.hsg.forEach(exam => {
                const examTitle = exam.name || exam.id || 'Đề HSG';
                if (sq && !examTitle.toLowerCase().includes(sq)) return;
                hsgSectionHasMatch = true;

                const isActive = this.currentExamFilter && this.currentExamFilter.type === 'hsg_exam' && this.currentExamFilter.examName === exam.name;
                const cnt = exam.count || 0;

                hsgHtml += `
                    <div class="exam-item ${isActive ? 'active' : ''}"
                         onclick="window.libraryManager.handleHsgExamClick('${exam.name.replace(/'/g,"\\'")}', this)"
                         title="${examTitle}">
                        <span class="exam-item-icon">🏆</span>
                        <span class="exam-item-name">${examTitle}</span>
                        <span class="exam-item-count">${cnt}</span>
                    </div>
                `;
            });
        }

        if (!sq || hsgSectionHasMatch) {
            html += `
                <div class="exam-section-block">
                    <div class="exam-section-title">Đề Học Sinh Giỏi (HSG)</div>
                    ${hsgHtml || '<div style="padding: 8px 12px; color: #94a3b8; font-size: 0.82rem;">Chưa có đề HSG nào</div>'}
                </div>
            `;
        }

        html += '</div>';

        if (sq && !thptSectionHasMatch && !kiemtraSectionHasMatch && !hsgSectionHasMatch) {
            html = '<div style="padding: 1.5rem 1rem; color: #94a3b8; font-size: 0.88rem; text-align: center;">Không tìm thấy đề thi phù hợp</div>';
        }

        treeContainer.innerHTML = html;
    }

    handleSubcatClick(section, year, subcat, btnEl) {
        if (!this.expandedSubcats) this.expandedSubcats = new Set();
        const key = `${section}_${year}_${subcat}`;

        if (this.currentExamFilter && this.currentExamFilter.type === 'category' &&
            this.currentExamFilter.year === year && this.currentExamFilter.subcat === subcat) {
            if (this.expandedSubcats.has(key)) {
                this.expandedSubcats.delete(key);
            } else {
                this.expandedSubcats.add(key);
            }
        } else {
            this.expandedSubcats.add(key);
            this.currentExamFilter = {
                type: 'category',
                section: 'thpt',
                year: year,
                subcat: subcat
            };
            this.currentFilter = null;
            this.currentPage = 1;
        }

        this.renderExamTree();
        this.renderAll();
    }

    handleKiemTraClick(grade, sem, per, btnEl) {
        if (!this.expandedSubcats) this.expandedSubcats = new Set();
        const key = `kt_${grade}_${sem}_${per}`.replace(/\s+/g, '_');

        if (this.currentExamFilter && this.currentExamFilter.type === 'category' &&
            this.currentExamFilter.grade === grade && this.currentExamFilter.semester === sem &&
            this.currentExamFilter.period === per) {
            if (this.expandedSubcats.has(key)) {
                this.expandedSubcats.delete(key);
            } else {
                this.expandedSubcats.add(key);
            }
        } else {
            this.expandedSubcats.add(key);
            this.currentExamFilter = {
                type: 'category',
                section: 'kiemtra',
                grade: grade,
                semester: sem,
                period: per
            };
            this.currentFilter = null;
            this.currentPage = 1;
        }

        this.renderExamTree();
        this.renderAll();
    }

    handleHsgExamClick(examName, btnEl) {
        if (this.currentExamFilter && this.currentExamFilter.type === 'hsg_exam' &&
            this.currentExamFilter.examName === examName) {
            // Toggle off — clear filter
            this.currentExamFilter = null;
        } else {
            this.currentExamFilter = {
                type: 'hsg_exam',
                section: 'hsg',
                examName: examName
            };
        }
        this.currentFilter = null;
        this.currentPage = 1;
        this.renderExamTree();
        this.renderAll();
    }

    selectSingleExam(examName, btnEl) {
        this.currentFilter = null;
        this.currentExamFilter = {
            type: 'exam',
            examName: examName
        };
        this.currentPage = 1;
        this.renderExamTree();
        this.renderAll();
    }

    renderTree() {
        if (this.sidebarTab === 'de') {
            this.renderExamTree();
            return;
        }
        const treeContainer = document.getElementById('lib-tree-container');
        if (!treeContainer) return;

        const data = this.getStructuredData();
        const sq = this.searchQuery.toLowerCase();
        let html = '';

        const grades = ['TOÁN 12', 'TOÁN 11', 'TOÁN 10', 'TOÁN 9'];

        grades.forEach((grade, index) => {
            if (!data[grade]) return;
            const gradeData = data[grade];
            const displayGrade = grade.replace('TOÁN', 'Toán');

            // filter: hide grade entirely if no chương matches
            let gradeHasMatch = !sq;
            let chapHtml = '';

            if (gradeData.chapters) {
                Object.keys(gradeData.chapters).forEach((chapName, chapIdx) => {
                    const chapData = gradeData.chapters[chapName];
                    const romanChap = this.toRoman(chapIdx + 1);
                    const displayChapName = chapName.replace(/^Chương\s+[IVXLC]+\.\s*/i, '');

                    let chapHasMatch = !sq;
                    let lessonHtml = '';

                    if (chapData.lessons) {
                        Object.keys(chapData.lessons).forEach((lessonName) => {
                            const lessonData = chapData.lessons[lessonName];
                            const lessonMatches = !sq ||
                                lessonName.toLowerCase().includes(sq) ||
                                chapName.toLowerCase().includes(sq) ||
                                grade.toLowerCase().includes(sq);

                            if (!lessonMatches) return;
                            chapHasMatch = true;

                            let formHtml = '';
                            if (lessonData.forms && Object.keys(lessonData.forms).length > 0) {
                                Object.keys(lessonData.forms).forEach(formName => {
                                    const count = lessonData.forms[formName].count;
                                    formHtml += `
                                    <li class="nut-dang" style="margin-top: 2px; margin-left: 1.2rem;">
                                        <button type="button" class="hang-cay hang-dang w-full" style="padding: 3px 6px; display: flex; align-items: flex-start; justify-content: space-between; gap: 6px; text-align: left; border-radius: 4px; border: none; background: transparent; cursor: pointer;"
                                                onclick="event.stopPropagation(); window.libraryManager.selectNode('${grade}', '${chapName}', '${lessonName}', '${formName}', this)">
                                            <span class="leading-snug flex-1" style="font-size: 0.8rem; color: #475569; line-height: 1.4;">${formName}</span>
                                            <span class="tabular-nums shrink-0" style="color: #787774; opacity: 0.8; font-size: 0.72rem; font-weight: 600; background: rgba(55,53,47,0.05); padding: 1px 5px; border-radius: 8px; margin-top: 2px;">${count}</span>
                                        </button>
                                    </li>`;
                                });
                            }

                            const lessonCount = lessonData.count || 0;
                            lessonHtml += `
                            <details class="nut-bai" style="margin-top: 4px; margin-left: 0.5rem;">
                                <summary class="cursor-pointer list-none" style="list-style:none;">
                                    <div class="hang-cay hang-bai" style="display:flex; align-items:flex-start; gap:6px; padding:4px 6px; border-radius:4px; cursor:pointer;"
                                         onclick="window.libraryManager.selectNode('${grade}', '${chapName}', '${lessonName}', null, this)">
                                        <span style="color:#787774; font-size:0.72rem; line-height:1.45; margin-top:2px;">•</span>
                                        <span class="min-w-0 flex-1" style="font-size:0.83rem; font-weight:500; line-height:1.45; color:var(--nt-text, #37352f); text-wrap:pretty;">${lessonName}</span>
                                        <span style="color:#787774; opacity:0.8; font-size:0.72rem; font-weight:600; background:rgba(55,53,47,0.06); padding:1px 6px; border-radius:10px; flex-shrink:0; line-height:1.3; margin-top:2px;">${lessonCount}</span>
                                    </div>
                                </summary>
                                <ul style="list-style: none; padding: 0; margin: 0;">${formHtml}</ul>
                            </details>`;
                        });
                    }

                    if (!chapHasMatch) return;
                    gradeHasMatch = true;

                    chapHtml += `
                    <details class="nut-chuong" style="margin-top: 4px;" ${sq ? 'open' : ''}>
                        <summary class="cursor-pointer list-none" style="list-style:none;">
                            <div class="hang-cay hang-chuong" style="display:flex; align-items:flex-start; gap:8px; padding:6px 8px; border-radius:5px; cursor:pointer;"
                                 onclick="window.libraryManager.selectNode('${grade}', '${chapName}', null, null, this)">
                                <span class="so-chuong shrink-0" style="font-size:0.75rem; font-weight:700; color:var(--nt-text-muted, #787774); width:28px; min-width:28px; text-align:left; font-family:monospace; line-height:1.45; margin-top:2px;">${romanChap}</span>
                                <span class="min-w-0 flex-1" style="font-size:0.86rem; font-weight:600; line-height:1.45; color:var(--nt-text, #37352f); text-wrap:pretty;">${displayChapName}</span>
                            </div>
                        </summary>
                        <div class="khoi-bai" style="padding-left: 1.2rem; padding-right: 0.2rem; padding-bottom: 4px;">${lessonHtml}</div>
                    </details>`;
                });
            }

            if (!gradeHasMatch) return;

            html += `
            <section class="nut-lop" style="margin-top: ${index === 0 ? '0.5rem' : '1.25rem'};">
                <h2 style="border-bottom: 1px solid var(--nt-border, rgba(55,53,47,0.12)); position: sticky; top: 0; z-index: 2; background: var(--nt-sidebar-bg, #f7f6f3); margin: 0 0 6px 0; padding: 6px 8px 4px;">
                    <button type="button" class="hang-cay flex w-full items-center text-left font-bold"
                            style="font-size: 0.88rem; color: #2383e2; padding: 0; background: transparent; border: none; cursor: pointer; text-transform: uppercase; letter-spacing: 0.06em;"
                            onclick="window.libraryManager.selectNode('${grade}', null, null, null, this)">
                        <span class="flex-1">${displayGrade}</span>
                    </button>
                </h2>
                ${chapHtml}
            </section>`;
        });

        treeContainer.innerHTML = html || '<div style="padding: 1rem; color: #aaa; font-size: 0.9rem;">Không có dữ liệu</div>';
    }

    _bindSidebarSearch() {
        const searchInput = document.getElementById('lib-sidebar-search');
        if (!searchInput) return;
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value.trim();
            this.renderTree();
        });
    }

    selectNode(grade, chapter, lesson, form, btnEl) {
        this.currentFilter = { grade, chapter, lesson, form };
        this.currentExamFilter = null;
        this.currentPage = 1;

        // Update active state in tree
        document.querySelectorAll('#lib-tree-container .dang-mo').forEach(el => el.classList.remove('dang-mo'));
        if (btnEl) {
            btnEl.parentElement.classList.add('dang-mo');
        }

        this.renderAll();
    }

    selectExam(examFilter, btnEl) {
        if (typeof examFilter === 'string') {
            this.selectSingleExam(examFilter, btnEl);
        } else if (examFilter && typeof examFilter === 'object') {
            this.currentFilter = null;
            this.currentExamFilter = examFilter;
            this.currentPage = 1;
            this.renderExamTree();
            this.renderAll();
        }
    }

    /* ─── Type Filter Tabs ────────────────────────────── */

    setTypeFilter(type) {
        this.currentType = type;
        this.currentPage = 1;

        // Update tab active state
        document.querySelectorAll('.lib-type-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.type === type);
        });

        this.renderQuestions();
        this.renderPagination();
    }

    /* ─── Filtered questions ──────────────────────────── */

    getFilteredQuestions() {
        let filtered = this.getFilteredQuestionsIgnoreType();
        if (this.currentType !== 'ALL') {
            filtered = filtered.filter(q => q.type === this.currentType);
        }
        return filtered;
    }

    /* ─── Breadcrumb ──────────────────────────────────── */

    renderBreadcrumb() {
        const el = document.getElementById('lib-breadcrumb');
        if (!el) return;
        
        if (this.sidebarTab === 'de') {
            if (!this.currentExamFilter) {
                el.innerHTML = '<span>Tất cả đề thi</span>';
                return;
            }
            if (this.currentExamFilter.type === 'category') {
                const f = this.currentExamFilter;
                const parts = ['<span>Tất cả đề thi</span>'];
                if (f.section === 'thpt') {
                    parts.push('<span>Đề thi thử TN THPT</span>');
                    if (f.year) parts.push(`<span>${f.year}</span>`);
                    if (f.subcat) parts.push(`<span>${f.subcat}</span>`);
                } else if (f.section === 'kiemtra') {
                    parts.push('<span>Đề kiểm tra</span>');
                    if (f.grade) parts.push(`<span>${f.grade}</span>`);
                    if (f.semester) parts.push(`<span>${f.semester}</span>`);
                    if (f.period) parts.push(`<span>${f.period}</span>`);
                }
                el.innerHTML = parts.join('<span class="lib-breadcrumb-sep">›</span>');
                return;
            }
            if (this.currentExamFilter.type === 'exam') {
                const targetExam = this.currentExamFilter.examName;
                const meta = this.classifyExam(targetExam);
                const parts = ['<span>Tất cả đề thi</span>'];
                if (meta.section === 'thpt') {
                    parts.push('<span>Đề thi thử TN THPT</span>');
                    parts.push(`<span>${meta.year}</span>`);
                    parts.push(`<span>${meta.subcat}</span>`);
                } else if (meta.section === 'hsg') {
                    parts.push('<span>Đề Học Sinh Giỏi (HSG)</span>');
                } else {
                    parts.push('<span>Đề kiểm tra</span>');
                    parts.push(`<span>${meta.grade}</span>`);
                    parts.push(`<span>${meta.semester}</span>`);
                    parts.push(`<span>${meta.period}</span>`);
                }
                parts.push(`<span style="font-weight:700; color:var(--vai-do-tham);">${targetExam}</span>`);
                el.innerHTML = parts.join('<span class="lib-breadcrumb-sep">›</span>');
                return;
            }
            if (this.currentExamFilter.type === 'hsg_exam') {
                const parts = ['<span>Tất cả đề thi</span>', '<span>Đề Học Sinh Giỏi (HSG)</span>'];
                parts.push(`<span style="font-weight:700; color:var(--vai-do-tham);">${this.currentExamFilter.examName}</span>`);
                el.innerHTML = parts.join('<span class="lib-breadcrumb-sep">›</span>');
                return;
            }
            el.innerHTML = `<span>${this.currentExamFilter}</span>`;
            return;
        }

        const f = this.currentFilter;
        if (!f || !f.grade) {
            el.innerHTML = '<span>Tất cả câu hỏi</span>';
            return;
        }
        const parts = [];
        if (f.grade) parts.push(`<span>${f.grade}</span>`);
        if (f.chapter) {
            const short = f.chapter.replace(/^Chương\s+[IVXLC]+\.\s*/i, '');
            parts.push(`<span>${short}</span>`);
        }
        if (f.lesson) parts.push(`<span>${f.lesson}</span>`);
        if (f.form) parts.push(`<span>${f.form}</span>`);
        el.innerHTML = parts.join('<span class="lib-breadcrumb-sep">›</span>');
    }

    /* ─── Type tabs rendering ─────────────────────────── */

    renderTypeTabs() {
        const container = document.getElementById('lib-type-tabs');
        if (!container) return;

        const allQs = this.getFilteredQuestionsIgnoreType();
        const counts = { ALL: allQs.length, MCQ: 0, TABULAR: 0, SHORT: 0, ESSAY: 0 };
        allQs.forEach(q => { if (counts[q.type] !== undefined) counts[q.type]++; });

        const tabs = [
            { type: 'ALL', label: 'Tất cả' },
            { type: 'MCQ', label: 'Trắc nghiệm' },
            { type: 'TABULAR', label: 'Đúng / Sai' },
            { type: 'SHORT', label: 'Trả lời ngắn' },
            { type: 'ESSAY', label: 'Tự luận' },
        ];

        container.innerHTML = tabs.map(t => {
            const cnt = counts[t.type];
            return `
            <button class="lib-type-tab ${this.currentType === t.type ? 'active' : ''}"
                    data-type="${t.type}"
                    onclick="window.libraryManager.setTypeFilter('${t.type}')">
                <span class="lib-tab-label">${t.label}</span>${cnt !== undefined && cnt > 0 ? `<span class="lib-tab-count">${cnt}</span>` : ''}
            </button>
            `;
        }).join('');
    }

    getFilteredQuestionsIgnoreType() {
        if (!window.questionBank) return [];
        let filtered = (typeof window.questionBank.getAllQuestions === 'function' ? window.questionBank.getAllQuestions() : []).filter(q => q.status === 'approved');
        
        // SECURITY CHECK: Filter out questions the user has no access to
        if (window.authManager) {
            filtered = filtered.filter(q => {
                const parts = this.getQuestionExamNames(q);
                return parts.some(part => {
                    const meta = this.classifyExam(part, [q]);
                    return window.authManager.hasAccessToExam(meta);
                });
            });
        }

        if (this.sidebarTab === 'dang' && this.currentFilter) {
            if (this.currentFilter.grade) filtered = filtered.filter(q => q.grade === this.currentFilter.grade);
            if (this.currentFilter.chapter) filtered = filtered.filter(q => q.chapter === this.currentFilter.chapter);
            if (this.currentFilter.lesson) filtered = filtered.filter(q => q.lesson === this.currentFilter.lesson);
            if (this.currentFilter.form) filtered = filtered.filter(q => q.form === this.currentFilter.form);
        } else if (this.sidebarTab === 'de') {
            if (this.currentExamFilter) {
                if (this.currentExamFilter.type === 'exam') {
                    const targetExam = this.currentExamFilter.examName;
                    filtered = filtered.filter(q => {
                        const qExams = this.getQuestionExamNames(q);
                        return qExams.includes(targetExam) || 
                               (q.sourceExamId && q.sourceExamId === targetExam) ||
                               (q.citation && q.citation.toLowerCase().includes(targetExam.toLowerCase()));
                    });
                } else if (this.currentExamFilter.type === 'category') {
                    const f = this.currentExamFilter;
                    filtered = filtered.filter(q => {
                        const qExams = this.getQuestionExamNames(q);
                        return qExams.some(qExam => {
                            const meta = this.classifyExam(qExam, [q]);
                            if (f.section !== meta.section) return false;
                            if (f.section === 'thpt') {
                                if (f.year && f.year !== meta.year) return false;
                                if (f.subcat && f.subcat !== meta.subcat) return false;
                            } else if (f.section === 'kiemtra') {
                                if (f.grade && f.grade !== meta.grade) return false;
                                if (f.semester && f.semester !== meta.semester) return false;
                                if (f.period && f.period !== meta.period) return false;
                            }
                            return true;
                        });
                    });
                } else if (this.currentExamFilter.type === 'hsg_exam') {
                    const targetExam = this.currentExamFilter.examName;
                    filtered = filtered.filter(q => {
                        const qExams = this.getQuestionExamNames(q);
                        return qExams.some(qExam => {
                            const meta = this.classifyExam(qExam, [q]);
                            if (meta.section !== 'hsg') return false;
                            return qExam === targetExam ||
                                   (q.citation && q.citation.toLowerCase().includes(targetExam.toLowerCase()));
                        });
                    });
                } else if (typeof this.currentExamFilter === 'string') {
                    const targetExam = this.currentExamFilter;
                    filtered = filtered.filter(q => {
                        const qExams = this.getQuestionExamNames(q);
                        return qExams.includes(targetExam) || 
                               (q.sourceExamId && q.sourceExamId === targetExam) ||
                               (q.citation && q.citation.toLowerCase().includes(targetExam.toLowerCase()));
                    });
                }
            }
        }
        if (this.hideDownloaded) {
            const dlMap = this.getDownloadedMap();
            filtered = filtered.filter(q => !dlMap[q.id] || !dlMap[q.id].count || dlMap[q.id].count <= 0);
        }
        if (this.onlyFavorites) {
            const favMap = this.getFavoritesMap();
            filtered = filtered.filter(q => !!favMap[q.id]);
        }
        return filtered;
    }

    /* ─── Render Questions Grid ───────────────────────── */

    renderQuestions() {
        const grid = document.getElementById('lib-questions-grid');
        if (!grid) return;

        const filtered = this.getFilteredQuestions();
        const total = filtered.length;
        const start = (this.currentPage - 1) * this.pageSize;
        const page = filtered.slice(start, start + this.pageSize);
        const dlMap = this.getDownloadedMap();

        // Update header count
        const countEl = document.getElementById('lib-selected-count-display');
        if (countEl) {
            countEl.textContent = `ĐANG CHỌN ${this.selectedQuestions.size} CÂU`;
        }

        if (total === 0) {
            grid.innerHTML = `
                <div class="lib-empty-state">
                    <div class="lib-empty-icon">📚</div>
                    <div>Chưa có câu hỏi nào trong mục này.</div>
                    <div style="margin-top: 6px; font-size: 0.82rem; opacity: 0.6;">${this.onlyFavorites ? 'Bạn chưa đánh dấu câu hỏi nào là Yêu thích.' : (this.hideDownloaded ? 'Tất cả câu hỏi trong mục này đã được tải trước đó.' : 'Hãy thêm câu hỏi vào ngân hàng trước.')}</div>
                </div>`;
            return;
        }

        let html = '';
        page.forEach((q, idx) => {
            const globalIdx = start + idx + 1;
            const isSelected = this.selectedQuestions.has(q.id);
            const dlInfo = dlMap[q.id];
            const isDownloaded = !!(dlInfo && dlInfo.count > 0);
            const isFav = this.isFavorite(q.id);

            let dlTooltipHtml = '';
            if (isDownloaded) {
                const dateLines = (dlInfo.history || []).map(dt => `<span class="lib-download-tooltip-date">${this.formatDate(dt)}</span>`).join('');
                dlTooltipHtml = `
                <div class="lib-download-tooltip">
                    <div class="lib-download-tooltip-title">Đã tải ${dlInfo.count} lần</div>
                    <div class="lib-download-tooltip-dates">${dateLines || `<span class="lib-download-tooltip-date">${this.formatDate(new Date())}</span>`}</div>
                </div>`;
            }

            let source = q.citation || q.examTitle || '';
            source = source.replace(/^Ngu?ồn:\s*/i, '').trim();
            if (!source) source = q.grade ? `${q.grade} — Câu ${globalIdx}` : `Câu ${globalIdx}`;
            
            const shortTitle = source.slice(0, 75) + (source.length > 75 ? '...' : '');

            let processedContent = window.mathEngine
                ? window.mathEngine.preprocessLaTeX(q.content || '')
                : (q.content || '');
            const defaultIcon = 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e';
            const iconUrl = localStorage.getItem('nt-question-icon-url') || defaultIcon;
            const iconHtml = `<span style="margin-right: 6px;"><img src="${iconUrl}" onerror="this.src='${defaultIcon}'" style="width:1.25em; height:1.25em; vertical-align:-0.25em;" alt="icon" /></span>`;
            processedContent = iconHtml + processedContent;

            let optionsHtml = '';
            if (q.type === 'MCQ' && q.options && q.options.length === 4) {
                const labels = ['A', 'B', 'C', 'D'];
                optionsHtml = '<div class="lib-card-options">';
                for (let i = 0; i < 4; i++) {
                    const processedOpt = window.mathEngine
                        ? window.mathEngine.preprocessLaTeX(q.options[i] || '')
                        : (q.options[i] || '');
                    optionsHtml += `
                        <div class="lib-card-option">
                            <span class="lib-card-option-label">${labels[i]}</span>
                            <span>${processedOpt}</span>
                        </div>`;
                }
                optionsHtml += '</div>';
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                optionsHtml = '<div style="margin-top: 8px; font-size: 0.82rem; color: #666;">';
                q.statements.slice(0, 2).forEach((st, sIdx) => {
                    const letter = ['a', 'b', 'c', 'd'][sIdx];
                    const processedText = window.mathEngine
                        ? window.mathEngine.preprocessLaTeX(st.text || '')
                        : (st.text || '');
                    optionsHtml += `<div style="margin-top: 4px;"><b style="color: var(--vai-do);">${letter})</b> ${processedText}</div>`;
                });
                if (q.statements.length > 2) optionsHtml += `<div style="margin-top: 4px; color: #aaa;">... (+${q.statements.length - 2} mệnh đề)</div>`;
                optionsHtml += '</div>';
            }

            const isDark = document.body && document.body.classList.contains('dark-mode');
            const typeBadge = isDark ? {
                MCQ: { label: 'TN', bg: 'rgba(99, 102, 241, 0.2)', color: '#a5b4fc' },
                TABULAR: { label: 'Đ/S', bg: 'rgba(16, 185, 129, 0.2)', color: '#6ee7b7' },
                SHORT: { label: 'TL', bg: 'rgba(245, 158, 11, 0.2)', color: '#fcd34d' },
                ESSAY: { label: 'TLuận', bg: 'rgba(148, 163, 184, 0.2)', color: '#cbd5e1' },
            }[q.type] || { label: '?', bg: 'rgba(148, 163, 184, 0.2)', color: '#cbd5e1' } : {
                MCQ: { label: 'TN', bg: '#e0e7ff', color: '#3730a3' },
                TABULAR: { label: 'Đ/S', bg: '#d1fae5', color: '#065f46' },
                SHORT: { label: 'TL', bg: '#fef3c7', color: '#92400e' },
                ESSAY: { label: 'TLuận', bg: '#f1f5f9', color: '#475569' },
            }[q.type] || { label: '?', bg: '#f1f5f9', color: '#475569' };

            const levelBadge = isDark ? {
                "Nhận biết": { bg: 'rgba(22, 101, 52, 0.35)', color: '#86efac' },
                "Thông hiểu": { bg: 'rgba(133, 77, 14, 0.35)', color: '#fde047' },
                "Vận dụng": { bg: 'rgba(154, 52, 18, 0.35)', color: '#fdba74' },
                "Vận dụng cao": { bg: 'rgba(153, 27, 27, 0.35)', color: '#fca5a5' },
            }[q.level] : {
                "Nhận biết": { bg: '#dcfce7', color: '#166534' },
                "Thông hiểu": { bg: '#fef9c3', color: '#854d0e' },
                "Vận dụng": { bg: '#ffedd5', color: '#9a3412' },
                "Vận dụng cao": { bg: '#fee2e2', color: '#991b1b' },
            }[q.level];
            const levelHtml = levelBadge ? `<span style="font-size: 0.65rem; padding: 2px 6px; border-radius: 4px; background: ${levelBadge.bg}; color: ${levelBadge.color}; font-weight: bold; margin-left: 6px; border: 1px solid currentColor;">${q.level}</span>` : '';

            const headTh = this.getHeadingTheme();
            const headTextCol = headTh.text;
            const headBorderCol = headTh.border;
            const headBg = headTh.hex;
            const tagBg = headTh.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(55,53,47,0.06)';
            const tagText = headTh.text;
            const checkBorder = headTh.isDark ? 'rgba(255,255,255,0.5)' : 'rgba(55,53,47,0.3)';

            html += `
            <div class="the-cau" data-chon="${isSelected ? '1' : '0'}" data-id="${q.id}"
                 onclick="window.libraryManager.toggleSelect('${q.id}', this)">
                <div class="lib-card-header" style="background: ${headBg}; color: ${headTextCol}; border-bottom: 1px solid ${headBorderCol}; display:flex; align-items:center; justify-content:space-between;">
                    <span class="lib-card-header-title" style="color: ${headTextCol}; display:flex; align-items:center; min-width:0; flex:1; overflow:hidden;">
                        <span style="background: ${tagBg}; color: ${tagText}; padding: 1px 6px; border-radius: 4px; font-weight: 700; margin-right: 4px; font-size: 0.76rem; flex-shrink:0;">Câu ${globalIdx}/${total}</span>
                        <span style="opacity:0.3; margin: 0 3px; flex-shrink:0;">|</span>
                        <span style="opacity: 0.9; margin-left: 2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${shortTitle}</span>
                        ${levelHtml}
                    </span>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                        <button class="lib-card-fav-btn ${isFav ? 'favorited' : ''}" style="background:transparent; border:none; cursor:pointer; padding:3px; border-radius:4px; display:inline-flex; align-items:center; justify-content:center; color:${isFav ? '#eab308' : headTextCol}; opacity:${isFav ? '1' : '0.45'}; transition:all 0.15s;" onmouseover="this.style.opacity='1'; this.style.color='#eab308';" onmouseout="${isFav ? "this.style.opacity='1'; this.style.color='#eab308';" : `this.style.opacity='0.45'; this.style.color='${headTextCol}';`}" onclick="event.stopPropagation(); window.libraryManager.toggleFavorite('${q.id}', this)" title="${isFav ? 'Bỏ yêu thích' : 'Yêu thích câu hỏi này'}">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="${isFav ? '#eab308' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        </button>
                        <div class="lib-card-checkbox-wrap ${isDownloaded ? 'has-downloaded' : ''}">
                            <div class="lib-card-checkbox" style="border-color: ${isSelected ? '#2383e2' : checkBorder}; ${isSelected ? 'background: #2383e2;' : ''}" onclick="event.stopPropagation(); window.libraryManager.toggleSelect('${q.id}', this.closest('.the-cau'))" title="${isDownloaded ? `Đã tải ${dlInfo.count} lần` : 'Chọn câu hỏi này'}">
                                ${isDownloaded ? `<span class="lib-downloaded-dot" style="border-color: ${headBg};"></span>` : ''}
                                <svg class="lib-card-checkbox-icon" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M2 6l3 3 5-5" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" style="fill:none; stroke: #ffffff !important;"/>
                                </svg>
                            </div>
                            ${dlTooltipHtml}
                        </div>
                    </div>
                </div>
                <div class="lib-card-body" onclick="event.stopPropagation(); window.libraryManager.openDetail('${q.id}')">
                    <div class="lib-card-content">${processedContent}</div>
                    ${optionsHtml}
                </div>
            </div>`;
        });

        grid.innerHTML = html;

        // Render MathJax
        if (window.MathJax) {
            window.MathJax.typesetPromise([grid]).catch(console.error);
        }
    }

    /* ─── Pagination ──────────────────────────────────── */

    renderPagination() {
        const container = document.getElementById('lib-pagination');
        if (!container) return;

        const total = this.getFilteredQuestions().length;
        const totalPages = Math.ceil(total / this.pageSize);

        if (totalPages <= 1) {
            container.style.display = 'none';
            return;
        }
        container.style.display = 'flex';

        container.innerHTML = `
            <button class="lib-page-btn" ${this.currentPage <= 1 ? 'disabled' : ''}
                    onclick="window.libraryManager.goToPage(${this.currentPage - 1})">
                ← TRƯỚC
            </button>
            <span class="lib-page-info">${this.currentPage} / ${totalPages}</span>
            <button class="lib-page-btn" ${this.currentPage >= totalPages ? 'disabled' : ''}
                    onclick="window.libraryManager.goToPage(${this.currentPage + 1})">
                SAU →
            </button>`;
    }

    goToPage(page) {
        const total = this.getFilteredQuestions().length;
        const totalPages = Math.ceil(total / this.pageSize);
        this.currentPage = Math.max(1, Math.min(page, totalPages));
        this.renderQuestions();
        this.renderPagination();
        // Scroll main content to top
        const mainEl = document.querySelector('#view-library .the-than');
        if (mainEl) mainEl.scrollTop = 0;
    }

    /* ─── Render All ──────────────────────────────────── */

    renderAll() {
        this.renderBreadcrumb();
        this.renderTypeTabs();
        this.renderQuestions();
        this.renderPagination();
        this.updateSelectedCount();
        this.updateFavoritesFilterUI();
        this.updateFavoritesCountUI();
    }

    /* ─── Selection ───────────────────────────────────── */

    toggleSelect(qId, cardEl) {
        if (this.selectedQuestions.has(qId)) {
            this.selectedQuestions.delete(qId);
            if (cardEl) cardEl.setAttribute('data-chon', '0');
        } else {
            this.selectedQuestions.add(qId);
            if (cardEl) cardEl.setAttribute('data-chon', '1');
        }
        this.updateSelectedCount();
    }

    selectAllInView() {
        const filtered = this.getFilteredQuestions();
        filtered.forEach(q => this.selectedQuestions.add(q.id));
        // Update cards currently visible
        document.querySelectorAll('#lib-questions-grid .the-cau').forEach(card => {
            const qId = card.getAttribute('data-id');
            if (this.selectedQuestions.has(qId)) card.setAttribute('data-chon', '1');
        });
        this.updateSelectedCount();
    }

    deselectAll() {
        this.selectedQuestions.clear();
        document.querySelectorAll('#lib-questions-grid .the-cau').forEach(card => {
            card.setAttribute('data-chon', '0');
        });
        this.updateSelectedCount();
    }

    updateSelectedCount() {
        const count = this.selectedQuestions.size;

        // Header display
        const countEl = document.getElementById('lib-selected-count-display');
        if (countEl) countEl.textContent = `ĐANG CHỌN ${count} CÂU`;

        const badgeEl = document.getElementById('lib-selected-badge');
        if (badgeEl) {
            badgeEl.textContent = count > 0 ? count : '';
            badgeEl.style.display = count > 0 ? 'inline' : 'none';
        }

        const btnDeselect = document.getElementById('lib-btn-deselect');
        const btnSelectAll = document.getElementById('lib-btn-select-all');
        const btnWordEq = document.getElementById('lib-btn-word-eq');
        const btnWordMt = document.getElementById('lib-btn-word-mt');

        if (btnDeselect) btnDeselect.disabled = count === 0;
        if (btnWordEq) btnWordEq.disabled = count === 0;
        if (btnWordMt) btnWordMt.disabled = count === 0;
    }

    /* ─── Detail Modal ────────────────────────────────── */

    openDetail(qId) {
        const filtered = typeof this.getFilteredQuestions === 'function' ? this.getFilteredQuestions() : [];
        const total = filtered.length;
        const globalIdx = filtered.findIndex(x => x.id === qId) + 1;
        const q = filtered[globalIdx - 1];
        if (!q) return;

        let source = q.citation || q.examTitle || '';
        source = source.replace(/^Ngu?ồn:\s*/i, '').trim();
        if (!source) source = q.grade ? `${q.grade} — Câu ${globalIdx}` : `Câu ${globalIdx}`;
        
        const dlMap = this.getDownloadedMap();
        const dlInfo = dlMap[qId];
        const isDownloaded = !!(dlInfo && dlInfo.count > 0);
        let dlBadge = '';
        if (isDownloaded) {
            const dateStr = (dlInfo.history || []).map(d => this.formatDate(d)).join(', ');
            dlBadge = `<span style="font-size: 0.75rem; padding: 2px 8px; border-radius: 4px; background: #fef3c7; color: #b45309; font-weight: bold; margin-left: 8px; border: 1px solid #f59e0b; vertical-align: text-bottom;" title="Lịch sử: ${dateStr}">📥 Đã tải ${dlInfo.count} lần</span>`;
        }

        const levelBadge = {
            "Nhận biết": { bg: '#dcfce7', color: '#166534' },
            "Thông hiểu": { bg: '#fef9c3', color: '#854d0e' },
            "Vận dụng": { bg: '#ffedd5', color: '#9a3412' },
            "Vận dụng cao": { bg: '#fee2e2', color: '#991b1b' },
        }[q.level];
        const levelHtml = levelBadge ? `<span style="font-size: 0.75rem; padding: 2px 8px; border-radius: 4px; background: ${levelBadge.bg}; color: ${levelBadge.color}; font-weight: bold; margin-left: 8px; border: 1px solid currentColor;">${q.level}</span>` : '';

        const shortTitle = `CÂU ${globalIdx} / ${total} <span style="opacity:0.4; margin: 0 8px;">|</span> ${source}${levelHtml}${dlBadge}`;

        const prevId = globalIdx > 1 ? filtered[globalIdx - 2].id : null;
        const nextId = globalIdx < total ? filtered[globalIdx].id : null;

        let processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(q.content || '') : (q.content || '');
        const defaultIcon = 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e';
        const iconUrl = localStorage.getItem('nt-question-icon-url') || defaultIcon;
        let rawSol = (q.solution && !/^(?:lgiai|loigiai)\s*$/i.test(q.solution.trim()))
            ? q.solution
            : 'Học sinh phân tích giả thiết và tính toán chi tiết để ra đáp số phù hợp với điều kiện đề bài.';
        rawSol = rawSol.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
        rawSol = rawSol.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
        if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
            rawSol += `\n\n\t\\chotDS${q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
        } else if (q.type === 'SHORT' && q.correctValue) {
            const chars = String(q.correctValue).replace(/\s+/g, '').split('');
            let tlArg = '';
            for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
            rawSol += `\n\n\t\\khungdapanTL${tlArg}`;
        }
        const processedSolution = window.mathEngine ? window.mathEngine.preprocessLaTeX(rawSol) : rawSol;
        const isSelected = this.selectedQuestions.has(qId);
        let optionsHtml = '';
        if (q.type === 'MCQ' && q.options && q.options.length === 4) {
            const labels = ['A', 'B', 'C', 'D'];
            optionsHtml = `<div style="display:flex; flex-wrap:wrap; gap:12px 16px; margin-top:16px; font-size:1.05rem; line-height:1.7;">`;
            for (let i = 0; i < 4; i++) {
                const processedOpt = window.mathEngine
                    ? window.mathEngine.preprocessLaTeX(q.options[i] || '')
                    : (q.options[i] || '');
                optionsHtml += `
                    <div style="flex: 1 1 calc(50% - 20px); min-width: 140px; display:flex; align-items:flex-start; gap:8px;">
                        <span style="display:inline-flex; align-items:center; justify-content:center; width:1.5em; height:1.5em; border-radius:50%; border:1px solid #0d9488; color:#0d9488; flex-shrink:0;">${labels[i]}</span>
                        <span>${processedOpt}</span>
                    </div>`;
            }
            optionsHtml += `</div>`;
        } else if (q.type === 'TABULAR' && q.statements) {
            optionsHtml = `
            <table style="width: 100%; border-collapse: collapse; border: 1.5px solid #000; margin-top: 16px; font-size: 1.05rem; line-height: 1.6;">
                <thead>
                    <tr>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold;">Phát biểu</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold; width: 44px;">Đ</th>
                        <th style="border: 1px solid #000; padding: 6px; text-align: center; font-weight: bold; width: 44px;">S</th>
                    </tr>
                </thead>
                <tbody>`;
            q.statements.forEach((st, sIdx) => {
                const letter = ['a', 'b', 'c', 'd'][sIdx] || sIdx;
                const processedText = window.mathEngine
                    ? window.mathEngine.preprocessLaTeX(st.text || '')
                    : (st.text || '');
                const isT = st.isTrue;
                const rowColor = isT ? '#dc2626' : '#000';
                const iconD = isT ? `<span style="color: #f59e0b; display:inline-flex; align-items:center; justify-content:center; width:1.5em; height:1.5em; border-radius:50%; border:1.5px solid #f59e0b; font-size:0.85em; font-weight:bold;">X</span>` : '';
                const iconS = !isT ? 'X' : '';
                optionsHtml += `
                    <tr style="color: ${rowColor};">
                        <td style="border: 1px solid #000; padding: 8px 12px;"><b>${letter})</b> ${processedText}</td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: middle; font-weight: bold;">${iconD}</td>
                        <td style="border: 1px solid #000; padding: 8px; text-align: center; vertical-align: middle; font-weight: bold;">${iconS}</td>
                    </tr>`;
            });
            optionsHtml += `
                </tbody>
            </table>`;
        }

        let solHtml = '';
        if (Array.isArray(q.solutions) && q.solutions.length > 1) {
            const tabsNav = q.solutions.map((sol, sIdx) => {
                const cleanSrc = (sol.source || `Cách ${sIdx + 1}`).replace(/^Ngu?ồn:\s*/i, '');
                return `<button type="button" class="lib-sol-tab-btn ${sIdx === 0 ? 'active' : ''}"
                    onclick="window.libraryManager.switchSolutionTab('${q.id}', ${sIdx}, this, event)"
                    style="padding:4px 10px; border-radius:6px; font-size:0.8rem; font-weight:700; border:1.5px solid ${sIdx === 0 ? '#0d9488' : '#cbd5e1'}; background:${sIdx === 0 ? '#f0fdfa' : '#f8fafc'}; color:${sIdx === 0 ? '#0f766e' : '#64748b'}; cursor:pointer; transition:all 0.15s; white-space:nowrap;">
                    📖 ${cleanSrc}
                </button>`;
            }).join('');

            const panes = q.solutions.map((sol, sIdx) => {
                let rawS = sol.text || '';
                rawS = rawS.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
                rawS = rawS.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
                if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                    rawS += `\n\n\t\\chotDS${q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
                } else if (q.type === 'SHORT' && q.correctValue) {
                    const chars = String(q.correctValue).replace(/\s+/g, '').split('');
                    let tlArg = '';
                    for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
                    rawS += `\n\n\t\\khungdapanTL${tlArg}`;
                }
                const procS = window.mathEngine ? window.mathEngine.preprocessLaTeX(rawS) : rawS;
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = procS;
                const chotRows = tempDiv.querySelectorAll('.chot-dapan-row');
                chotRows.forEach(row => row.remove());
                let cleanSol = tempDiv.innerHTML;
                return `<div class="lib-sol-pane lib-sol-pane-${q.id}" id="lib-sol-pane-${q.id}-${sIdx}" style="display:${sIdx === 0 ? 'block' : 'none'};">
                    <div style="font-size:0.82rem; font-weight:800; color:#0d9488; margin-bottom:8px;">📌 Lời giải theo nguồn: ${sol.source || `Cách ${sIdx + 1}`}</div>
                    <div>${cleanSol}</div>
                </div>`;
            }).join('');

            solHtml = `
                <div style="margin-top: 24px; font-size: 1.05rem; line-height: 1.75;">
                    <div style="display:flex; align-items:center; gap:8px; color: #0d9488; font-weight: bold; margin-bottom: 12px; font-size: 1.1rem;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        Lời giải.
                    </div>
                    <div style="display:flex; gap:8px; margin-bottom:12px; overflow-x:auto; padding-bottom:4px;" class="lib-sol-tabs-nav">
                        ${tabsNav}
                    </div>
                    <div>${panes}</div>
                </div>`;
        } else if (processedSolution) {
            // Use DOM parsing to safely remove the injected math-engine block without leaving unbalanced tags
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = processedSolution;
            const chotRows = tempDiv.querySelectorAll('.chot-dapan-row');
            chotRows.forEach(row => row.remove());
            let cleanSol = tempDiv.innerHTML;
            solHtml = `
                <div style="margin-top: 24px; font-size: 1.05rem; line-height: 1.75;">
                    <div style="display:flex; align-items:center; gap:8px; color: #0d9488; font-weight: bold; margin-bottom: 12px; font-size: 1.1rem;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                        Lời giải.
                    </div>
                    <div>${cleanSol}</div>
                </div>`;
            
            // Append our custom "Chọn đáp án" block to match PDF exactly
            if (q.type === 'MCQ' && typeof q.correct === 'number') {
                const ansLetter = ['A', 'B', 'C', 'D'][q.correct];
                solHtml += `
                <div style="margin-top: 18px; border-top: 1px dashed #e5e7eb; padding-top: 16px;">
                    <div style="display:flex; align-items:center; gap:10px; font-size:1.05rem; color:#0d9488; font-weight:700;">
                        <span>Chọn đáp án</span>
                        <span style="display:inline-flex; align-items:center; justify-content:center; width:1.8em; height:1.8em; border-radius:50%; border:2px solid #ea580c; font-weight:900; font-size:1.1rem; color:#ea580c; background:#fffbeb;">${ansLetter}</span>
                        <span style="flex:1; border-bottom: 1px dotted #9ca3af; height:0; margin-left:4px;"></span>
                        <span style="flex-shrink:0; width:18px; height:18px; border:1.5px solid #0d9488; display:inline-block; vertical-align:middle;"></span>
                    </div>
                </div>`;
            }
        }

        const headTh = this.getHeadingTheme();
        const headBg = headTh.hex;
        const headText = headTh.text;
        const headBorder = headTh.border;
        const tagBg = headTh.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(55,53,47,0.06)';
        const closeBtnBorder = headTh.isDark ? 'rgba(255,255,255,0.4)' : 'rgba(55,53,47,0.16)';
        const closeBtnColor = headTh.isDark ? headTh.text : 'var(--nt-text-muted, #787774)';

        const headerHtml = `
            <span style="color: ${headText}; font-size: 0.92rem; font-weight: 700; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                <span style="background: ${tagBg}; color: ${headText}; padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 0.8rem;">CÂU ${globalIdx} / ${total}</span>
                <span style="opacity:0.3; margin: 0 2px;">|</span>
                <span style="opacity:0.9;">${source}</span>
                ${levelHtml}
                ${dlBadge}
            </span>
            <button class="library-modal-close" title="Đóng cửa sổ (Esc)" style="color: ${closeBtnColor}; border: 1px solid ${closeBtnBorder}; background: transparent; padding: 5px 8px; border-radius: 5px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; line-height: 1; transition: all 0.15s;" onclick="window.libraryManager.closeModal(this.closest('.library-modal-overlay'))">
                <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; fill: currentColor; display: block;">
                    <path d="M5.002 21h14c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2h-14c-1.103 0-2 .897-2 2v6.001H10V7l6 5-6 5v-3.999H3.002V19c0 1.103.897 2 2 2"/>
                </svg>
            </button>
        `;

        const bodyHtml = `
            <div style="font-size: 1.05rem; line-height: 1.75;">${processedContent}</div>
            ${optionsHtml}
            ${solHtml}
        `;

        const isFav = this.isFavorite(qId);

        const footerHtml = `
            <div style="display:flex; align-items:center; gap: 6px; flex-shrink: 0; white-space: nowrap;">
                <button style="background:transparent; border:none; color:#ea580c; cursor:pointer; font-size:13px; font-weight:500; padding:6px 10px; border-radius:6px; display:inline-flex; align-items:center; gap:6px; transition:all 0.2s; white-space: nowrap; flex-shrink: 0;" onmouseover="this.style.background='rgba(234, 88, 12, 0.1)'; this.style.color='#c2410c';" onmouseout="this.style.background='transparent'; this.style.color='#ea580c';" onclick="if(window.feedbackManager) window.feedbackManager.openReportModal('${qId}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    <span style="white-space: nowrap;">Báo cáo lỗi</span>
                </button>
                <button class="admin-only" style="background:transparent; border:none; color:var(--nt-text, #37352f); cursor:pointer; font-size:13px; font-weight:600; padding:6px 10px; border-radius:6px; display:inline-flex; align-items:center; gap:6px; transition:all 0.2s; white-space: nowrap; flex-shrink: 0;" onmouseover="this.style.background='var(--nt-hover, rgba(55,53,47,0.08))'; this.style.color='#000'" onmouseout="this.style.background='transparent'; this.style.color='var(--nt-text, #37352f)'" onclick="window.libraryManager.closeModal(document.querySelector('.library-modal-overlay')); window.questionBank.openCodeEditor('${qId}')">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                    <span style="white-space: nowrap;">Sửa code</span>
                </button>
            </div>
            
            <div style="display:flex; gap: 8px; justify-content: center; flex: 1; min-width: 140px; white-space: nowrap;">
                <button id="lib-modal-prev-btn" style="background:transparent; border:none; color:#787774; cursor:${prevId ? 'pointer' : 'default'}; font-size:13px; font-weight:500; padding:6px 10px; border-radius:6px; display:inline-flex; align-items:center; gap:6px; transition:all 0.2s; white-space: nowrap; flex-shrink: 0; ${!prevId ? 'opacity:0.4;' : ''}" onmouseover="${prevId ? "this.style.background='var(--nt-hover, rgba(120,120,120,0.1))'; this.style.color='var(--nt-text, #37352f)';" : ""}" onmouseout="${prevId ? "this.style.background='transparent'; this.style.color='#787774';" : ""}" onclick="${prevId ? `window.libraryManager.openDetail('${prevId}')` : ''}" ${!prevId ? 'disabled' : ''}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    <span style="white-space: nowrap;">Trước</span>
                </button>
                <button id="lib-modal-next-btn" style="background:transparent; border:none; color:#787774; cursor:${nextId ? 'pointer' : 'default'}; font-size:13px; font-weight:500; padding:6px 10px; border-radius:6px; display:inline-flex; align-items:center; gap:6px; transition:all 0.2s; white-space: nowrap; flex-shrink: 0; ${!nextId ? 'opacity:0.4;' : ''}" onmouseover="${nextId ? "this.style.background='var(--nt-hover, rgba(120,120,120,0.1))'; this.style.color='var(--nt-text, #37352f)';" : ""}" onmouseout="${nextId ? "this.style.background='transparent'; this.style.color='#787774';" : ""}" onclick="${nextId ? `window.libraryManager.openDetail('${nextId}')` : ''}" ${!nextId ? 'disabled' : ''}>
                    <span style="white-space: nowrap;">Sau</span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>
            </div>
            
            <div style="display:flex; justify-content: flex-end; align-items: center; gap: 6px; flex-shrink: 0; white-space: nowrap;">
                <button class="lib-modal-fav-btn" style="background: ${isFav ? 'rgba(234, 179, 8, 0.12)' : 'transparent'}; border: 1px solid ${isFav ? 'rgba(234, 179, 8, 0.4)' : 'transparent'}; color: ${isFav ? '#d97706' : '#787774'}; cursor:pointer; font-size:13px; font-weight:600; padding:6px 10px; border-radius:6px; display:inline-flex; align-items:center; gap:6px; transition:all 0.2s; white-space: nowrap; flex-shrink: 0;" onmouseover="this.style.background='rgba(234, 179, 8, 0.15)'; this.style.color='#d97706'" onmouseout="${isFav ? "this.style.background='rgba(234, 179, 8, 0.12)'; this.style.color='#d97706';" : "this.style.background='transparent'; this.style.color='#787774';"}" onclick="window.libraryManager.toggleFavoriteFromModal('${qId}', this)">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="${isFav ? '#eab308' : 'none'}" stroke="${isFav ? '#eab308' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    <span style="white-space: nowrap;">${isFav ? 'Đã thích' : 'Yêu thích'}</span>
                </button>
                <button class="library-btn-primary" id="lib-modal-toggle-btn" style="flex-shrink: 0; display:inline-flex; align-items:center; gap:6px; font-size:13px; padding:6px 12px; border-radius:6px; white-space: nowrap;"
                        onclick="window.libraryManager.toggleSelectFromModal('${qId}', this)">
                    ${isSelected ? 
                        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg> <span style="white-space:nowrap;">Bỏ chọn</span>' : 
                        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> <span style="white-space:nowrap;">Chọn câu</span>'}
                </button>
            </div>
        `;

        // Check if modal overlay is already mounted in DOM (switching questions)
        let overlay = document.querySelector('.library-modal-overlay:not(.closing)');
        if (overlay) {
            // Update in-place to avoid flashing/pop-in animations
            const headerEl = overlay.querySelector('.library-modal-header');
            if (headerEl) {
                headerEl.style.background = headBg;
                headerEl.style.color = headText;
                headerEl.style.borderBottom = `1px solid ${headBorder}`;
                headerEl.innerHTML = headerHtml;
            }
            const bodyEl = overlay.querySelector('.library-modal-body');
            if (bodyEl) {
                bodyEl.scrollTop = 0;
                bodyEl.innerHTML = bodyHtml;
                if (window.MathJax) window.MathJax.typesetPromise([bodyEl]).catch(console.error);
            }
            const footerEl = overlay.querySelector('.library-modal-footer');
            if (footerEl) {
                footerEl.innerHTML = footerHtml;
            }
            return;
        }

        // Fresh open: create modal overlay
        overlay = document.createElement('div');
        overlay.className = 'library-modal-overlay the-gioi-so-tra-cuu';
        
        if (window.questionBank && typeof window.questionBank.getThemeColors === 'function') {
            const th = window.questionBank.getThemeColors();
            if (th) {
                overlay.style.setProperty('--vai-do-tham', th.grad1);
                overlay.style.setProperty('--vai-do', th.grad2 || th.grad1);
            }
        }

        overlay.onclick = (e) => { if (e.target === overlay) this.closeModal(overlay); };

        overlay.innerHTML = `
        <div class="library-modal-content">
            <div class="library-modal-header" style="background: ${headBg}; color: ${headText}; border-bottom: 1px solid ${headBorder}; display: flex; justify-content: space-between; align-items: center; padding: 12px 20px;">
                ${headerHtml}
            </div>
            <div class="library-modal-body">
                ${bodyHtml}
            </div>
            <div class="library-modal-footer" style="display: flex; justify-content: space-between; align-items: center; padding-top: 12px;">
                ${footerHtml}
            </div>
        </div>`;

        document.body.appendChild(overlay);
        if (window.MathJax) window.MathJax.typesetPromise([overlay]).catch(console.error);

        // Keyboard navigation (ArrowLeft: Previous, ArrowRight: Next, Escape: Close)
        if (!this._libKeyNavAttached) {
            this._libKeyNavAttached = true;
            window.addEventListener('keydown', (e) => {
                const activeOverlay = document.querySelector('.library-modal-overlay:not(.closing)');
                if (!activeOverlay) return;
                if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;

                if (e.key === 'Escape') {
                    this.closeModal(activeOverlay);
                } else if (e.key === 'ArrowLeft') {
                    const prevBtn = activeOverlay.querySelector('#lib-modal-prev-btn:not([disabled])');
                    if (prevBtn) prevBtn.click();
                } else if (e.key === 'ArrowRight') {
                    const nextBtn = activeOverlay.querySelector('#lib-modal-next-btn:not([disabled])');
                    if (nextBtn) nextBtn.click();
                }
            });
        }
    }

    switchSolutionTab(qId, targetIdx, btnEl, event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        const modal = btnEl.closest('.library-modal-body') || btnEl.closest('.library-modal-card') || document;
        const nav = btnEl.closest('.lib-sol-tabs-nav') || btnEl.parentElement;
        nav.querySelectorAll('.lib-sol-tab-btn').forEach((b, idx) => {
            const isActive = idx === targetIdx;
            b.classList.toggle('active', isActive);
            b.style.borderColor = isActive ? '#0d9488' : '#cbd5e1';
            b.style.background = isActive ? '#f0fdfa' : '#f8fafc';
            b.style.color = isActive ? '#0f766e' : '#64748b';
        });

        modal.querySelectorAll(`.lib-sol-pane-${qId}`).forEach((pane, idx) => {
            pane.style.display = idx === targetIdx ? 'block' : 'none';
        });

        if (window.mathEngine) {
            window.mathEngine.typeset(modal);
        }
    }

    closeModal(overlay) {
        if (!overlay) overlay = document.querySelector('.library-modal-overlay');
        if (!overlay || overlay.classList.contains('closing')) return;
        overlay.classList.add('closing');
        setTimeout(() => {
            if (overlay && overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 175);
    }

    toggleSelectFromModal(qId, btnEl) {
        const cardEl = document.querySelector(`#lib-questions-grid .the-cau[data-id="${qId}"]`);
        this.toggleSelect(qId, cardEl);
        if (btnEl) btnEl.textContent = this.selectedQuestions.has(qId) ? 'Bỏ chọn câu này' : 'Chọn câu';
    }

    jumpToQuestionInBank(qId) {
        if (!window.questionBank) return;
        const allQ = window.questionBank.getAllQuestions();
        const q = allQ.find(x => x.id === qId);
        if (!q) return;
        
        window.questionBank.jumpToQuestionBank(q.grade || 'ALL', q.chapter || 'ALL', q.lesson || 'ALL', q.form || 'ALL');
        
        setTimeout(() => {
            const card = document.querySelector(`#qb-questions-grid .the-cau[data-id="${qId}"]`);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.style.transition = 'box-shadow 0.3s, transform 0.3s';
                card.style.boxShadow = '0 0 0 4px #10b981, 0 10px 25px -5px rgba(0,0,0,0.2)';
                card.style.transform = 'scale(1.02)';
                setTimeout(() => {
                    card.style.boxShadow = '';
                    card.style.transform = '';
                }, 2000);
            }
        }, 300);
    }

    exportWord(type) {
        const count = this.selectedQuestions.size;
        if (count === 0) return;
        
        const modal = document.getElementById('modal-word-export');
        if (!modal) {
            if (window.app) window.app.showToast(`🚀 Đã chuẩn bị ${count} câu để xuất ${type}.`, '📋');
            return;
        }
        
        const titleEl = document.getElementById('we-modal-title');
        if (titleEl) {
            titleEl.textContent = `XUẤT WORD - ${type.toUpperCase()} | ${count} CÂU`;
        }

        if (window.questionBank && window.questionBank.questionsCache) {
            const allQ = window.questionBank.questionsCache;
            const selectedQ = Array.from(this.selectedQuestions).map(id => allQ.find(q => q.id === id)).filter(Boolean);
            
            let countTN = 0, countDS = 0, countTL = 0;
            selectedQ.forEach(q => {
                if (q.type === 'MCQ') countTN++;
                else if (q.type === 'TABULAR') countDS++;
                else if (q.type === 'SHORT') countTL++;
            });
            
            const subtitleParts = [];
            // Format numbers like 04, 06, etc.
            const pad = n => n < 10 ? '0' + n : n;
            if (countTN > 0) subtitleParts.push(`${pad(countTN)} câu trắc nghiệm`);
            if (countDS > 0) subtitleParts.push(`${pad(countDS)} câu đúng-sai`);
            if (countTL > 0) subtitleParts.push(`${pad(countTL)} câu trả lời ngắn`);
            
            const autoSubtitle = subtitleParts.length > 0 ? `(Đề thi gồm: ${subtitleParts.join(', ')})` : '';
            
            const subtitleEl = document.getElementById('we_exam_subtitle');
            if (subtitleEl) subtitleEl.value = autoSubtitle;
        }
        
        this.currentExportType = type;
        
        if (!this.weModalInitialized) {
            const cards = modal.querySelectorAll('.we-option-card');
            cards.forEach(card => {
                card.addEventListener('click', (e) => {
                    const radio = card.querySelector('input[type="radio"]');
                    if (radio) {
                        radio.checked = true;
                        const group = card.getAttribute('data-group');
                        modal.querySelectorAll(`.we-option-card[data-group="${group}"]`).forEach(c => {
                            c.classList.remove('active');
                        });
                        card.classList.add('active');
                    }
                });
            });
            
            const btnConfirm = document.getElementById('btn-confirm-word-export');
            if (btnConfirm) {
                btnConfirm.addEventListener('click', async () => {
                    const exportType = modal.querySelector('input[name="we_export_type"]:checked')?.value;
                    const answer = modal.querySelector('input[name="we_answer"]:checked')?.value;
                    const copies = modal.querySelector('input[name="we_copies"]:checked')?.value;
                    const tfFormat = modal.querySelector('input[name="we_tf_format"]:checked')?.value;
                    const saFormat = modal.querySelector('input[name="we_sa_format"]:checked')?.value;
                    
                    let templateHtml = null;
                    const templateInput = document.getElementById('we_template_file');
                    if (templateInput && templateInput.files.length > 0) {
                        try {
                            const file = templateInput.files[0];
                            const isMht = file.name.toLowerCase().endsWith('.mht') || file.name.toLowerCase().endsWith('.mhtml');
                            templateHtml = await new Promise((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = e => {
                                    const buffer = e.target.result;
                                    const bytes = new Uint8Array(buffer);
                                    let binaryString = '';
                                    for (let i = 0; i < bytes.length; i++) {
                                        binaryString += String.fromCharCode(bytes[i]);
                                    }
                                    resolve(binaryString);
                                };
                                reader.onerror = reject;
                                reader.readAsArrayBuffer(file);
                            });
                        } catch (e) {
                            console.error("Error reading template:", e);
                            if (window.app) window.app.showToast("Lỗi đọc file Template. Đang dùng định dạng gốc.", "⚠️");
                        }
                    }

                    const config = {
                        format: this.currentExportType,
                        exportType, answer, copies, tfFormat, saFormat,
                        questionIds: Array.from(this.selectedQuestions),
                        examTitle:   (document.getElementById('we_exam_title')?.value  || '').trim(),
                        examSubtitle:(document.getElementById('we_exam_subtitle')?.value || '').trim(),
                        examTeacher: (document.getElementById('we_exam_teacher')?.value || '').trim(),
                        examDate:    (document.getElementById('we_exam_date')?.value    || '').trim(),
                        examNote:    (document.getElementById('we_exam_note')?.value    || '').trim(),
                        questionNote:(document.getElementById('we_question_note')?.value|| '').trim(),
                        headerLeft:  (document.getElementById('we_header_left')?.value  || '').trim(),
                        headerRight: (document.getElementById('we_header_right')?.value || '').trim(),
                        footerLeft:  (document.getElementById('we_footer_left')?.value  || '').trim(),
                        footerRight: (document.getElementById('we_footer_right')?.value || '').trim(),
                        templateHtml: templateHtml,
                        isMht: templateInput && templateInput.files.length > 0 ? (templateInput.files[0].name.toLowerCase().endsWith('.mht') || templateInput.files[0].name.toLowerCase().endsWith('.mhtml')) : false
                    };
                    
                    if (window.questionBank && window.questionBank.questionsCache) {
                        const allQ = window.questionBank.questionsCache;
                        const questionsToExport = config.questionIds.map(id => allQ.find(q => q.id === id)).filter(Boolean);
                        this.generateAndDownloadWord(config, questionsToExport);
                    }
                    
                    if (window.app) {
                        window.app.showToast(`🚀 Đã tải file Word. Hãy mở MS Word và ấn Alt+\\ (MathType) để dịch công thức!`, '📋');
                    }
                    
                    modal.style.display = 'none';
                });
            }
            
            this.weModalInitialized = true;
        }
        
        modal.style.display = 'flex';
    }

    async generateAndDownloadWord(config, questions) {
        const extractImagesToMht = (htmlStr) => {
            const images = [];
            let imgIndex = 0;
            const processedHtml = htmlStr.replace(/<img[^>]+src=["']data:image\/(png|jpeg|jpg|gif);base64,([^"']+)["'][^>]*>/gi, (match, ext, b64) => {
                imgIndex++;
                const cid = `image_doc_${Date.now()}_${imgIndex}_${Math.floor(Math.random() * 10000)}.${ext}`;
                images.push({ cid, ext, b64 });
                return match.replace(`data:image/${ext};base64,${b64}`, 'cid:' + cid);
            });
            return { processedHtml, images };
        };
        let globalExtractedImages = [];
        
        if (typeof window.SVG_BUNDLE === 'undefined') {
            try {
                await new Promise((resolve) => {
                    const script = document.createElement('script');
                    script.src = 'img/tikz/svg_bundle.js?t=' + Date.now();
                    script.onload = resolve;
                    script.onerror = resolve;
                    document.head.appendChild(script);
                });
            } catch(e) {}
        }
        const convertSvgB64ToPngB64 = (svgB64) => {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    // Đợi đến khi trình duyệt decode xong SVG (naturalWidth > 0)
                    const tryDraw = (attempts) => {
                        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                            const canvas = document.createElement('canvas');
                            canvas.width = img.naturalWidth * 2;
                            canvas.height = img.naturalHeight * 2;
                            const ctx = canvas.getContext('2d');
                            ctx.fillStyle = '#ffffff';
                            ctx.fillRect(0, 0, canvas.width, canvas.height);
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                            resolve(canvas.toDataURL('image/png'));
                        } else if (attempts > 0) {
                            setTimeout(() => tryDraw(attempts - 1), 100);
                        } else {
                            resolve('');
                        }
                    };
                    tryDraw(50); // tối đa 5 giây (50 x 100ms)
                };
                img.onerror = () => resolve('');
                img.src = 'data:image/svg+xml;base64,' + svgB64;
            });
        };

        const buildContent = async (withSolution, qList = questions) => {
            const convertLaTeXToMathMLAsync = async (text) => {
                if (!text || typeof text !== 'string') return text || '';
                
                if (typeof window.katex === 'undefined') {
                    try {
                        await new Promise((resolve, reject) => {
                            const script = document.createElement('script');
                            script.src = 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js';
                            script.onload = resolve;
                            script.onerror = reject;
                            document.head.appendChild(script);
                        });
                    } catch(e) {
                        console.error("Failed to load KaTeX", e);
                    }
                }
                
                let parts = [];
                let lastIndex = 0;
                const regex = /\$\$([\s\S]*?)\$\$|(?<!\\)\$([^$]+?)\$/g;
                let m;
                
                while ((m = regex.exec(text)) !== null) {
                    parts.push(text.substring(lastIndex, m.index));
                    const isDisplay = m[1] !== undefined;
                    const innerTex = isDisplay ? m[1] : m[2];
                    
                    if (window.katex) {
                        try {
                            const mmlHtml = window.katex.renderToString(innerTex.trim(), {
                                displayMode: isDisplay,
                                output: 'mathml',
                                throwOnError: false
                            });
                            const mathMatch = mmlHtml.match(/<math[^>]*>[\s\S]*?<\/math>/i);
                            if (mathMatch) {
                                let mathml = mathMatch[0];
                                // Strip <semantics> and <annotation> to prevent Word from parsing raw TeX by mistake
                                mathml = mathml.replace(/<semantics[^>]*>([\s\S]*?)<annotation[^>]*>[\s\S]*?<\/annotation>\s*<\/semantics>/i, '$1');
                                // Convert semicolon and comma operators to text to absolutely prevent Word OMML from merging adjacent numbers ([-3;3] -> [-;33])
                                mathml = mathml.replace(/<mo[^>]*>;<\/mo>/gi, '<mtext>;</mtext>');
                                mathml = mathml.replace(/<mo[^>]*>,<\/mo>/gi, '<mtext>,</mtext>');
                                // Also wrap <mn> in mrow just as an extra precaution
                                mathml = mathml.replace(/<mn([^>]*)>([\s\S]*?)<\/mn>/gi, '<mrow><mn$1>$2</mn></mrow>');
                                
                                parts.push(`&#8203;<span style="font-family: 'Cambria Math', serif;">${mathml}</span>&#8203;`);
                            } else {
                                parts.push(`<span style="mso-no-proof: yes;">${isDisplay ? '$$'+innerTex+'$$' : '$'+innerTex+'$'}</span>`);
                            }
                        } catch(e) {
                            console.error("KaTeX Error:", e);
                            parts.push(`<span style="mso-no-proof: yes;">${isDisplay ? '$$'+innerTex+'$$' : '$'+innerTex+'$'}</span>`);
                        }
                    } else {
                        parts.push(`<span style="mso-no-proof: yes;">${isDisplay ? '$$'+innerTex+'$$' : '$'+innerTex+'$'}</span>`);
                    }
                    lastIndex = regex.lastIndex;
                }
                parts.push(text.substring(lastIndex));
                return parts.join('');
            };

            const processMath = async (text) => {
                if (config.format === 'Word Equation' || config.format === 'equation') {
                    return await convertLaTeXToMathMLAsync(text);
                } else {
                    return protectMathTypeDelimiters(text);
                }
            };

            const protectMathTypeDelimiters = (text) => {
                if (!text || typeof text !== 'string') return text || '';
                
                // $$ ... $$ luôn được bảo toàn cho MathType vì thường là phương trình phức tạp
                let res = text.replace(/\$\$([\s\S]*?)\$\$/g, (match, p1) => `<span style="mso-no-proof: yes;">$$${p1}$$</span>`);
                
                res = res.replace(/(?<!\\)\$([^$]+?)\$/g, (match, p1) => {
                    const inner = p1.trim();
                    
                    // Regex kiểm tra các dạng công thức "đơn giản" thường làm MathType lỗi
                    const isPureNumber = /^[+-]?\s*\d+(?:[.,]\d+)*$/.test(inner);
                    const isSimpleVars = /^[(]?\s*[a-zA-Z]+(?:[.,\s]+[a-zA-Z]+)*\s*[)]?$/.test(inner);
                    const isCoordinates = /^[a-zA-Z]?\s*\(\s*[+-]?\s*\d+(?:[.,]\d+)*\s*;\s*[+-]?\s*\d+(?:[.,]\d+)*(?:\s*;\s*[+-]?\s*\d+(?:[.,]\d+)*)?\s*\)$/.test(inner);
                    const isSimpleInterval = /^[\[(]\s*[+-]?\s*\d+(?:[.,]\d+)*\s*;\s*[+-]?\s*\d+(?:[.,]\d+)*\s*[\])]$/.test(inner);

                    if (isPureNumber || isSimpleVars || isCoordinates || isSimpleInterval) {
                        // Render trực tiếp bằng HTML, in nghiêng chữ cái, đổi dấu trừ
                        let html = p1.replace(/([a-zA-Z]+)/g, '<i>$1</i>');
                        html = html.replace(/-/g, '−'); // Dùng dấu minus thật thay cho hyphen
                        return `<span style="font-family: 'Times New Roman', serif;">${html}</span>`;
                    }
                    
                    // Nếu phức tạp hơn (có mũ, căn, phân số, phương trình...), bảo toàn cho MathType
                    return `<span style="mso-no-proof: yes;">$${p1}$</span>`;
                });
                return res;
            };

            let html = '';
            let count = 1;
            for (let q of qList) {
                // Nếu không có rawLatex, build HTML trực tiếp từ dữ liệu đã parse
                if (!q.rawLatex) {
                    const labelStyle = "color: #c00000; font-weight: bold; font-family: 'Times New Roman', serif;";
                    const showAns = withSolution && (config.answer === 'marked' || config.answer === 'with_answer');
                    const qNoteHtml = config.questionNote ? `<span style="color: red; font-weight: bold;">${config.questionNote}</span> ` : '';
                    let qHtml = `<span style="color: #c00000; font-weight: bold;">Câu ${count++}:</span> ${qNoteHtml}`;
                    let tempContent = q.content || '';
                    tempContent = tempContent.replace(/\\(?:vspace|hspace)\s*\*?\s*\{[^}]*\}/gi, '');
                    const safeQContent = await processMath(tempContent);
                    qHtml += (window.mathEngine ? window.mathEngine.preprocessLaTeX(safeQContent) : safeQContent);
                    
                    let summaryTableHtml = '';
                    
                    if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                        if (config.tfFormat === 'lines') {
                            const box = (isTrue) => `<td style="vertical-align: middle; width: 1%; padding-left: 10px;"><table style="border-collapse: collapse; margin: 0; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#333333"><tr><td style="width: 35px; height: 35px; text-align: center; vertical-align: middle; font-size: 14pt; font-weight: bold; color: #c00000; padding: 0;">${showAns ? (isTrue ? 'Đ' : 'S') : '&nbsp;'}</td></tr></table></td>`;
                            qHtml += `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">`;
                            for (const s of q.statements) {
                                const label = s.label || '';
                                const safeSText = await processMath(s.text || '');
                                const text = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeSText) : safeSText;
                                qHtml += `<tr><td style="vertical-align: middle; padding: 6px 0;"><span style="${labelStyle}">${label}</span> ${text}</td>${box(s.isTrue)}</tr>`;
                            }
                            qHtml += `</table>`;
                        } else {
                            const markĐ = (isTrue) => (showAns && isTrue) ? `<span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 16pt;">&#9745;</span>` : `<span style="font-family: 'Times New Roman', serif; font-size: 16pt;">&#9744;</span>`;
                            const markS = (isTrue) => (showAns && !isTrue) ? `<span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 16pt;">&#9745;</span>` : `<span style="font-family: 'Times New Roman', serif; font-size: 16pt;">&#9744;</span>`;
                            qHtml += `<table style="width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 10px; font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, serif; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#000000">
                                <tr>
                                    <td colspan="2" style="text-align: center; font-weight: bold; padding: 4px; background-color: #dae8fc; color: blue;">Khẳng định</td>
                                    <td style="text-align: center; font-weight: bold; width: 45px; padding: 4px; background-color: #dae8fc; color: blue;">Đúng</td>
                                    <td style="text-align: center; font-weight: bold; width: 45px; padding: 4px; background-color: #dae8fc; color: blue;">Sai</td>
                                </tr>`;
                            for (const s of q.statements) {
                                const label = s.label || '';
                                const safeSText = await processMath(s.text || '');
                                const text = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeSText) : safeSText;
                                qHtml += `<tr>
                                    <td style="text-align: center; font-weight: bold; width: 30px; padding: 4px 8px; background-color: #fff2cc; color: blue;">${label}</td>
                                    <td style="padding: 4px 8px; background-color: #ffffff;">${text}</td>
                                    <td style="text-align: center; vertical-align: middle; background-color: #ffe6cc;">${markĐ(s.isTrue)}</td>
                                    <td style="text-align: center; vertical-align: middle; background-color: #d9ead3;">${markS(s.isTrue)}</td>
                                </tr>`;
                            }
                            qHtml += `</table>`;
                            const c1 = showAns && q.statements[0] ? (q.statements[0].isTrue ? 'đúng' : 'sai') : '&nbsp;&nbsp;&nbsp;';
                            const c2 = showAns && q.statements[1] ? (q.statements[1].isTrue ? 'đúng' : 'sai') : '&nbsp;&nbsp;&nbsp;';
                            const c3 = showAns && q.statements[2] ? (q.statements[2].isTrue ? 'đúng' : 'sai') : '&nbsp;&nbsp;&nbsp;';
                            const c4 = showAns && q.statements[3] ? (q.statements[3].isTrue ? 'đúng' : 'sai') : '&nbsp;&nbsp;&nbsp;';
                            summaryTableHtml = `<table style="width: 100%; border: none; margin-top: 10px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">
                                <tr>
                                    <td style="white-space: nowrap; padding-right: 10px; width: 1%; vertical-align: middle;">
                                        <span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt;">Ch\u1ecdn \u0111\u00e1p \u00e1n</span> 
                                    </td>
                                    <td style="vertical-align: bottom; padding: 0; padding-bottom: 2px;">
                                        <table style="border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0; margin: 0; padding: 0;">
                                            <tr>
                                                <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; white-space: nowrap; width: auto; color: #c00000;"><span style="white-space: nowrap;"><b>a</b>&nbsp;${c1}</span></td>
                                                <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; white-space: nowrap; width: auto; color: #c00000;"><span style="white-space: nowrap;"><b>b</b>&nbsp;${c2}</span></td>
                                                <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; white-space: nowrap; width: auto; color: #c00000;"><span style="white-space: nowrap;"><b>c</b>&nbsp;${c3}</span></td>
                                                <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; white-space: nowrap; width: auto; color: #c00000;"><span style="white-space: nowrap;"><b>d</b>&nbsp;${c4}</span></td>
                                            </tr>
                                        </table>
                                    </td>
                                    <td style="vertical-align: middle; overflow: hidden; white-space: nowrap; padding-left: 10px; width: 99%;">
                                        <span style="letter-spacing: 2px; color: #333;">...............................................</span>
                                    </td>
                                    <td style="white-space: nowrap; padding-left: 5px; text-align: right; font-size: 16pt; vertical-align: middle; width: 1%;">
                                        &#9744;
                                    </td>
                                </tr>
                            </table>`;
                        }
                    } else if (q.type === 'MCQ' && q.options && q.options.length === 4) {
                        const labels = ['A', 'B', 'C', 'D'];
                        
                        let maxLen = 0;
                        let totalLen = 0;
                        for(let i = 0; i < 4; i++) {
                            let textForLen = (q.options[i] || '').replace(/<[^>]*>/g, '').replace(/\\[a-zA-Z]+/g, 'X').replace(/\s+/g, ' ').trim();
                            maxLen = Math.max(maxLen, textForLen.length);
                            totalLen += textForLen.length;
                        }
                        
                        let columns = 4;
                        if (maxLen > 45) {
                            columns = 1;
                        } else if (maxLen > 18 || totalLen > 65) {
                            columns = 2;
                        }
                        
                        qHtml += `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; mso-table-tspace: 0; mso-table-bspace: 0;">`;
                        if (columns === 4) {
                            qHtml += `<tr>`;
                            for (let i = 0; i < 4; i++) {
                                const safeOpt = await processMath(q.options[i] || '');
                                const opt = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeOpt) : safeOpt;
                                qHtml += `<td style="width: 25%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">${labels[i]}.</span> ${opt}</td>`;
                            }
                            qHtml += `</tr>`;
                        } else if (columns === 2) {
                            for (let i = 0; i < 4; i += 2) {
                                qHtml += `<tr>`;
                                for (let j = 0; j < 2; j++) {
                                    const idx = i + j;
                                    const safeOpt = await processMath(q.options[idx] || '');
                                    const opt = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeOpt) : safeOpt;
                                    qHtml += `<td style="width: 50%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">${labels[idx]}.</span> ${opt}</td>`;
                                }
                                qHtml += `</tr>`;
                            }
                        } else {
                            for (let i = 0; i < 4; i++) {
                                qHtml += `<tr>`;
                                const safeOpt = await processMath(q.options[i] || '');
                                const opt = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeOpt) : safeOpt;
                                qHtml += `<td style="width: 100%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">${labels[i]}.</span> ${opt}</td>`;
                                qHtml += `</tr>`;
                            }
                        }
                        qHtml += `</table>`;
                        if (q.correct !== undefined) {
                            const ans = labels[q.correct];
                            const displayAns = showAns ? ans : '&nbsp;&nbsp;&nbsp;';
                            summaryTableHtml = `<table style="width: 100%; border: none; margin-top: 10px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">
                                <tr>
                                    <td style="white-space: nowrap; padding-right: 5px; width: 1%;">
                                        <span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt;">Ch\u1ecdn \u0111\u00e1p \u00e1n</span> 
                                        <span style="color: #c00000; border: 1px solid #c00000; padding: 2px 8px; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt;">${displayAns}</span>
                                    </td>
                                    <td style="vertical-align: middle; overflow: hidden; white-space: nowrap; width: 99%;">
                                        <span style="letter-spacing: 2px; color: #333;">........................................................................................</span>
                                    </td>
                                    <td style="white-space: nowrap; padding-left: 5px; text-align: right; font-size: 16pt; vertical-align: middle; width: 1%;">
                                        &#9744;
                                    </td>
                                </tr>
                            </table>`;
                        }
                    } else if (q.type === 'SHORT') {
                        const chars = (showAns && q.correctValue != null) ? String(q.correctValue).replace(/\s+/g, '').split('') : [];
                        const b1 = chars[0] || '&nbsp;&nbsp;&nbsp;';
                        const b2 = chars[1] || '&nbsp;&nbsp;&nbsp;';
                        const b3 = chars[2] || '&nbsp;&nbsp;&nbsp;';
                        const b4 = chars[3] || '&nbsp;&nbsp;&nbsp;';
                        summaryTableHtml = `<table align="right" style="border-collapse: collapse; margin-top: 5px; margin-bottom: 5px; background-color: #fff9e6; border: 1px solid #ff7777; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#ff7777">
                            <tr>
                                <td style="padding: 2px 8px; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">Đáp án:</td>
                                <td style="padding: 2px 12px; text-align: center; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">${b1}</td>
                                <td style="padding: 2px 12px; text-align: center; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">${b2}</td>
                                <td style="padding: 2px 12px; text-align: center; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">${b3}</td>
                                <td style="padding: 2px 12px; text-align: center; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">${b4}</td>
                            </tr>
                        </table><br clear="all" />`;
                    }
                    
                    if (withSolution && q.solution) {
                        let tempSol = q.solution;
                        tempSol = tempSol.replace(/\\chotTN\s*\{[^}]*\}/gi, '');
                        tempSol = tempSol.replace(/\\(?:dapanDS|chotDS)\s*(?:\{[^}]*\}\s*){0,5}/gi, '');
                        tempSol = tempSol.replace(/\\(?:dapanTL|khungdapanTL)\s*(?:\{[^}]*\}\s*){0,5}/gi, '');
                        tempSol = tempSol.replace(/\\cbox\b/gi, '');
                        tempSol = tempSol.replace(/\\cbov\b/gi, '');
                        tempSol = tempSol.replace(/Ch\u1ecdn\s+\u0111\u00e1p\s+\u00e1n[^\n]*/gi, '');
                        tempSol = tempSol.replace(/Chon\s+dap\s+an[^\n]*/gi, '');
                        tempSol = tempSol.replace(/\\(?:vspace|hspace)\s*\*?\s*\{[^}]*\}/gi, '');
                        
                        const safeSolution = await processMath(tempSol);
                        const solHtml = window.mathEngine ? window.mathEngine.preprocessLaTeX(safeSolution) : safeSolution;
                        qHtml += `<div style="margin-top: 8px; font-weight: normal;"><div style="text-align: center; color: blue; font-weight: bold; font-family: 'Times New Roman', serif; font-size: 13pt; margin-bottom: 8px;">L\u1eddi gi\u1ea3i.</div><div style="font-weight: normal;">${solHtml}</div></div>`;
                    }
                    if (summaryTableHtml) {
                        qHtml += summaryTableHtml;
                    }
                    
                    html += `<div style="margin-bottom: 16px; font-weight: normal;">${qHtml}</div>`;
                    continue;
                }
                
                let tex = q.rawLatex || '';
                
                // Tự động bổ sung macro chốt đáp án nếu file gốc không có
                if (q.type === 'TABULAR' && q.statements && q.statements.length > 0 && !/\\(?:dapanDS|chotDS)/i.test(tex)) {
                    let dapan = q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('');
                    if (/\\end\{(?:lgiai|loigiai|solution)\}/i.test(tex)) {
                        tex = tex.replace(/(\\end\{(?:lgiai|loigiai|solution)\})/i, `\n\\chotDS${dapan}\n$1`);
                    } else {
                        tex += `\n\\chotDS${dapan}`;
                    }
                } else if (q.type === 'MCQ' && q.correct !== undefined && !/\\chotTN/i.test(tex)) {
                    const ansLetter = ['A', 'B', 'C', 'D'][q.correct];
                    if (/\\end\{(?:lgiai|loigiai|solution)\}/i.test(tex)) {
                        tex = tex.replace(/(\\end\{(?:lgiai|loigiai|solution)\})/i, `\n\\chotTN{${ansLetter}}\n$1`);
                    } else {
                        tex += `\n\\chotTN{${ansLetter}}`;
                    }
                } else if (q.type === 'SHORT' && q.correctValue && !/\\(?:dapanTL|khungdapanTL)/i.test(tex)) {
                    const chars = String(q.correctValue).replace(/\s+/g, '').split('');
                    let tlArg = '';
                    for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
                    if (/\\end\{(?:lgiai|loigiai|solution)\}/i.test(tex)) {
                        tex = tex.replace(/(\\end\{(?:lgiai|loigiai|solution)\})/i, `\n\\khungdapanTL${tlArg}\n$1`);
                    } else {
                        tex += `\n\\khungdapanTL${tlArg}`;
                    }
                }

                // QUAN TRỌNG: Hoist \chotDS ra ngoài \begin{lgiai}...\end{lgiai}
                // \chotTN luôn nằm ngoài lgiai nên hoạt động đúng,
                // còn \chotDS thường được soạn thảo bên trong lgiai → phải hoist ra ngoài trước.
                tex = tex.replace(
                    /(\\begin\{(?:lgiai|loigiai|solution)\})([\s\S]*?)(\\end\{(?:lgiai|loigiai|solution)\})/i,
                    (m, beginTag, content, endTag) => {
                        const chotMatch = content.match(/\\(?:dapanDS\s*\{[^}]*\}|chotDS)\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}/i);
                        if (chotMatch) {
                            const cleaned = content.replace(chotMatch[0], '');
                            return beginTag + cleaned + endTag + '\n' + chotMatch[0];
                        }
                        return m;
                    }
                );

                // --- FIX FOR \aligned ---
                tex = tex.replace(/\\aligned\b/g, '\\begin{aligned}').replace(/\\endaligned\b/g, '\\end{aligned}');
                
                tex = await processMath(tex);
                
                // Xử lý HÌNH ẢNH Base64 được nhúng trực tiếp (từ latex-parser)
                const b64SvgRegex = /\\includegraphics\{data:image\/svg\+xml;base64,([a-zA-Z0-9+/=]+)\}/g;
                let match;
                let processedTex = tex;
                while ((match = b64SvgRegex.exec(tex)) !== null) {
                    const svgB64 = match[1];
                    const pngDataUrl = await convertSvgB64ToPngB64(svgB64);
                    if (pngDataUrl) {
                        processedTex = processedTex.replace(match[0], `<br><img src="${pngDataUrl}" style="max-width:400px; display:block; margin: 10px auto;" /><br>`);
                    } else {
                        processedTex = processedTex.replace(match[0], '');
                    }
                }
                tex = processedTex;

                // Fallback cũ (trong trường hợp file chưa chạy lại script Python)
                if (window.SVG_BUNDLE) {
                    const fallbackImgRegex = /\\includegraphics\{([^}]+)\}/g;
                    let m;
                    while ((m = fallbackImgRegex.exec(tex)) !== null) {
                        const path = m[1]; // e.g. img/tikz/tikz_xxx.svg
                        const filename = path.split('/').pop();
                        if (window.SVG_BUNDLE[filename]) {
                            const svgB64 = window.SVG_BUNDLE[filename];
                            const pngDataUrl = await convertSvgB64ToPngB64(svgB64);
                            if (pngDataUrl) {
                                tex = tex.replace(m[0], `<br><img src="${pngDataUrl}" style="max-width:400px; display:block; margin: 10px auto;" /><br>`);
                            }
                        } else {
                            const basePath = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
                            let absolutePath = decodeURIComponent(basePath + path);
                            absolutePath = absolutePath.replace(/^file:\/\/\//i, '').replace(/\//g, '\\');
                            tex = tex.replace(m[0], `<br><img src="${absolutePath}" style="max-width:400px; display:block; margin: 10px auto;" /><br>`);
                        }
                    }
                } else {
                    const basePath = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);
                    const imgRegex = /\\includegraphics\{([^}]+)\}/g;
                    tex = tex.replace(imgRegex, (m, path) => {
                        let absolutePath = decodeURIComponent(basePath + path);
                        absolutePath = absolutePath.replace(/^file:\/\/\//i, '').replace(/\//g, '\\');
                        return `<br><img src="${absolutePath}" style="max-width:400px; display:block; margin: 10px auto;" /><br>`;
                    });
                }
                
                let chotTableHtml = '';

                // ─── BƯỚC 1: XÂY DỰNG BẢNG CHỐT ĐÁP ÁN (QUÉT TOÀN BỘ TEX) ───────────────
                // Thực hiện trước khi tách lời giải để các macro chốt (thường nằm trong lời giải)
                // được tìm thấy và trích xuất thành công vào chotTableHtml.
                
                tex = tex.replace(/\\chotTN\s*\{([^}]+)\}/gi, (m, ans) => {
                    ans = ans.trim().toUpperCase();
                    const showAns = withSolution && (config.answer === 'marked' || config.answer === 'with_answer');
                    if (!showAns) ans = '&nbsp;&nbsp;&nbsp;';
                    chotTableHtml += `<table style="width: 100%; border: none; margin-top: 10px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">
                        <tr>
                            <td style="white-space: nowrap; padding-right: 5px; width: 1%;">
                                <span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt;">Ch\u1ecdn \u0111\u00e1p \u00e1n</span> 
                                <span style="color: #c00000; border: 1px solid #c00000; padding: 2px 8px; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt;">${ans}</span>
                            </td>
                            <td style="vertical-align: middle; overflow: hidden; white-space: nowrap;">
                                <span style="letter-spacing: 2px; color: #333;">........................................................................................</span>
                            </td>
                            <td style="white-space: nowrap; padding-left: 5px; text-align: right; font-size: 16pt; vertical-align: middle; width: 1%;">
                                &#9744;
                            </td>
                        </tr>
                    </table>`;
                    return '';
                });

                
                tex = tex.replace(/\\(?:dapanDS\s*(?:\{[^}]*\})?|chotDS)\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/gi, (m, a1, a2, a3, a4) => {
                    const formatAns = (val) => {
                        val = val.trim();
                        if (/^(?:đ|đúng|true)$/i.test(val)) return 'đúng';
                        if (/^(?:s|sai|false)$/i.test(val)) return 'sai';
                        return val.toLowerCase();
                    };
                    const showAns = withSolution && (config.answer === 'marked' || config.answer === 'with_answer');
                    const c1 = showAns ? formatAns(a1) : '&nbsp;&nbsp;&nbsp;';
                    const c2 = showAns ? formatAns(a2) : '&nbsp;&nbsp;&nbsp;';
                    const c3 = showAns ? formatAns(a3) : '&nbsp;&nbsp;&nbsp;';
                    const c4 = showAns ? formatAns(a4) : '&nbsp;&nbsp;&nbsp;';

                    chotTableHtml += `<table style="width: 100%; border: none; margin-top: 10px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">
                        <tr>
                            <td style="white-space: nowrap; padding-right: 10px; width: 1%; vertical-align: middle;">
                                <span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt;">Chọn đáp án</span> 
                            </td>
                            <td style="vertical-align: bottom; padding: 0; padding-bottom: 2px;">
                                <table style="border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0; margin: 0; padding: 0;">
                                    <tr>
                                        <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; width: auto; white-space: nowrap; color: #c00000;"><span style="white-space: nowrap;"><b>a</b>&nbsp;${c1}</span></td>
                                        <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; width: auto; white-space: nowrap; color: #c00000;"><span style="white-space: nowrap;"><b>b</b>&nbsp;${c2}</span></td>
                                        <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; width: auto; white-space: nowrap; color: #c00000;"><span style="white-space: nowrap;"><b>c</b>&nbsp;${c3}</span></td>
                                        <td nowrap="nowrap" style="padding: 2px 10px; border: 1px solid #c00000; text-align: center; font-family: 'Times New Roman', serif; font-size: 13pt; width: auto; white-space: nowrap; color: #c00000;"><span style="white-space: nowrap;"><b>d</b>&nbsp;${c4}</span></td>
                                    </tr>
                                </table>
                            </td>
                            <td style="vertical-align: middle; overflow: hidden; white-space: nowrap; padding-left: 10px; width: 99%;">
                                <span style="letter-spacing: 2px; color: #333;">...............................................</span>
                            </td>
                            <td style="white-space: nowrap; padding-left: 5px; text-align: right; font-size: 16pt; vertical-align: middle; width: 1%;">
                                &#9744;
                            </td>
                        </tr>
                    </table>`;
                    return '';
                });

                tex = tex.replace(/\\(?:dapanTL\s*\{[^}]*\}|khungdapanTL)\s*((?:\{[^}]*\}\s*)+)/gi, (match, boxesPart) => {
                    const showAns = withSolution && (config.answer === 'marked' || config.answer === 'with_answer');
                    const boxes = [];
                    const regex = /\{([^}]*)\}/g;
                    let m;
                    while ((m = regex.exec(boxesPart)) !== null) {
                        let val = showAns ? m[1].trim() : '';
                        boxes.push(`<td style="padding: 2px 12px; text-align: center; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">${val || '&nbsp;&nbsp;&nbsp;'}</td>`);
                    }
                    return `<table align="right" style="border-collapse: collapse; margin-top: 5px; margin-bottom: 5px; background-color: #fff9e6; border: 1px solid #ff7777; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#ff7777">` +
                           `<tr><td style="padding: 2px 8px; color: #c00000; font-family: 'Times New Roman', serif; font-size: 13pt; border: 1px solid #ff7777;">Đáp án:</td>` +
                           `${boxes.join('')}</tr></table><br clear="all" />`;
                });

                // ─── BƯỚC 2: TÁCH LỜI GIẢI VÀ LÀM SẠCH ───────────────
                // Các macro chốt đáp án đã bị xóa khỏi tex ở bước 1, nên solution không còn chứa chúng nữa.
                // Ta chỉ cần strip \cbox, \cbov, text literal...
                
                const solMatchRaw = tex.match(/\\begin\{(?:lgiai|loigiai|solution)\}([\s\S]*?)\\end\{(?:lgiai|loigiai|solution)\}/i);
                let solution = '';
                if (solMatchRaw) {
                    if (withSolution) {
                        let solContent = solMatchRaw[1].trim();

                        // (a) Strip \cbox, \cbov (do nó chưa bị replace thành html entity)
                        solContent = solContent.replace(/\\cbox\b/gi, '');
                        solContent = solContent.replace(/\\cbov\b/gi, '');

                        // (b) Strip text literal "Chọn đáp án" và các biến thể viết tắt
                        solContent = solContent.replace(/Ch\u1ecdn\s+\u0111\u00e1p\s+\u00e1n[^\n]*/gi, '');
                        solContent = solContent.replace(/Chon\s+dap\s+an[^\n]*/gi, ''); // fallback ASCII
                        // Strip dòng chỉ chứa 1 chữ cái đáp án (A/B/C/D/a/b/c/d) đứng một mình
                        solContent = solContent.replace(/^\s*[A-Da-d]\s*$/gm, '');
                        // Strip dòng "a/b/c/d đúng/sai"
                        solContent = solContent.replace(/^\s*[a-d]\s+(?:\u0111\u00fang|sai|true|false)\s*$/gim, '');
                        // Strip "\u0110\u00e1p s\u1ed1 ng\u1eafn" = "Đáp số ngắn"
                        solContent = solContent.replace(/\u0110\u00e1p\s+s\u1ed1\s+ng\u1eafn[^\n]*/gi, '');
                        // Strip ký hiệu ô vuông (cả dạng ký tự unicode và HTML entity)
                        solContent = solContent.replace(/&#9744;|&#9745;/g, '');
                        solContent = solContent.replace(/[\u2610\u2611\u2612\u25a1\u25a0]/g, '');
                        // Strip dấu = thừa đứng một dòng
                        solContent = solContent.replace(/^\s*=\s*$/gm, '');
                        // Strip \vspace, \hspace, \medskip, \bigskip, \smallskip, \noindent
                        solContent = solContent.replace(/\\(?:vspace|hspace)\s*\*?\s*\{[^}]*\}/gi, '');
                        solContent = solContent.replace(/\\(?:medskip|bigskip|smallskip|noindent|indent|par)\b/gi, '');
                        // Strip \\ (LaTeX line-break) ở đầu/cuối chuỗi
                        solContent = solContent.replace(/\\\\\s*$/gm, '');

                        // Format lists
                        const solListBlocks = [];
                        solContent = solContent.replace(/\\begin\{(itemize|enumerate)\}([\s\S]*?)\\end\{\1\}/gi, (match, type, content) => {
                            const tag = type.toLowerCase() === 'itemize' ? 'ul' : 'ol';
                            let listHtml = `<${tag} style="margin-top: 4px; margin-bottom: 4px; padding-left: 20px;">`;
                            const items = content.split(/\\item/i);
                            if (items[0] && items[0].trim()) {
                                listHtml += `<div style="margin-bottom: 4px;">${items[0].trim().replace(/\n/g, ' ')}</div>`;
                            }
                            items.slice(1).forEach((itemText) => {
                                if (!itemText.trim()) return;
                                listHtml += `<li style="margin-bottom: 4px;">${itemText.trim().replace(/\n/g, ' ')}</li>`;
                            });
                            listHtml += `</${tag}>`;
                            solListBlocks.push(listHtml);
                            return `___LIST_BLOCK_${solListBlocks.length - 1}___`;
                        });

                        // Paragraph split
                        solContent = solContent.split(/\n\s*\n/).map(p => `<p style="font-weight: normal; margin-top: 4px; margin-bottom: 4px;">${p.replace(/\n/g, ' ')}</p>`).join('');
                        solContent = solContent.replace(/___LIST_BLOCK_(\d+)___/g, (match, index) => {
                            return solListBlocks[parseInt(index, 10)];
                        });

                        solution = `<div style="margin-top: 8px; font-weight: normal;"><div style="text-align: center; color: blue; font-weight: bold; font-family: 'Times New Roman', serif; font-size: 13pt; margin-bottom: 8px;">L\u1eddi gi\u1ea3i.</div><div style="font-weight: normal;">${solContent}</div></div>`;
                    }
                    // Xoá toàn bộ khối lgiai ra khỏi tex trước khi xử lý phần thân câu hỏi
                    tex = tex.replace(solMatchRaw[0], '');
                }

                // ─── BƯỚC 3: THAY THẾ MACRO TRONG PHẦN THÂN CÂU HỎI ──
                tex = tex.replace(/\\cbox/g, '&#9744;');
                tex = tex.replace(/\\cbov/g, '&#9745;');
                tex = tex.replace(/\\pll\b/g, '');
                tex = tex.replace(/\\khungdapan\b/g, 
                    `<table align="right" style="border-collapse: collapse; margin-top: 10px; margin-bottom: 10px; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#000000">` +
                    `<tr>` +
                    `<td style="padding: 4px 8px; font-family: 'Times New Roman', serif; font-size: 13pt; border: none; font-weight: bold;">Đáp án:</td>` +
                    `<td style="padding: 4px 15px; font-size: 13pt; border: 1px solid #000000;">&nbsp;&nbsp;&nbsp;</td>` +
                    `<td style="padding: 4px 15px; font-size: 13pt; border: 1px solid #000000;">&nbsp;&nbsp;&nbsp;</td>` +
                    `<td style="padding: 4px 15px; font-size: 13pt; border: 1px solid #000000;">&nbsp;&nbsp;&nbsp;</td>` +
                    `<td style="padding: 4px 15px; font-size: 13pt; border: 1px solid #000000;">&nbsp;&nbsp;&nbsp;</td>` +
                    `</tr></table><br clear="all" />`
                );
                tex = tex.replace(/\\begin\{daTuLuan\}[\s\S]*?\\end\{daTuLuan\}/gi, '');
                tex = tex.replace(/\\begin\{daTN\}[\s\S]*?\\end\{daTN\}/gi, '');
                tex = tex.replace(/\\begin\{daDS\}[\s\S]*?\\end\{daDS\}/gi, '');
                tex = tex.replace(/\\begin\{daTL\}[\s\S]*?\\end\{daTL\}/gi, '');
                tex = tex.replace(/\\begin\{center\}/gi, '');
                tex = tex.replace(/\\end\{center\}/gi, '');

                const b64Regex = /% <tikz-original>([a-zA-Z0-9+/=]+)<\/tikz-original>\n/g;
                tex = tex.replace(b64Regex, '');
                const qNoteHtml = config.questionNote ? `<span style="color: red; font-weight: bold;">${config.questionNote}</span> ` : '';
                tex = tex.replace(/\\begin\{(?:ex|bt|vd|cau)\}/gi, `<span style="color: #c00000; font-weight: bold;">Câu ${count++}:</span> ${qNoteHtml}`)
                         .replace(/\\end\{(?:ex|bt|vd|cau)\}/gi, '');

                // ─── BƯỚC 3: XỬ LÝ NỐT CÁC MACRO VÀ BUILD BODY ──────────────────────────

                // Helper to safely extract exactly N brace groups from LaTeX
                const extractBraceGroupsAndReplace = (text, macroRegex, numGroups, replacerFunc) => {
                    let match;
                    let result = text;
                    while ((match = new RegExp(macroRegex, 'i').exec(result)) !== null) {
                        const startIndex = match.index + match[0].length - 1; // points to the first '{'
                        const groups = [];
                        let depth = 0;
                        let current = '';
                        let started = false;
                        let lastIndex = startIndex;
                        
                        for (let i = startIndex; i < result.length && groups.length < numGroups; i++) {
                            lastIndex = i;
                            const ch = result[i];
                            if (ch === '{' && result[i - 1] !== '\\') {
                                depth++;
                                if (depth === 1) { started = true; current = ''; continue; }
                            }
                            if (ch === '}' && result[i - 1] !== '\\') {
                                depth--;
                                if (depth === 0 && started) {
                                    groups.push(current);
                                    current = '';
                                    started = false;
                                    continue;
                                }
                            }
                            if (started) current += ch;
                        }
                        
                        if (groups.length === numGroups) {
                            const replacement = replacerFunc(match[0], ...groups);
                            result = result.substring(0, match.index) + replacement + result.substring(lastIndex + 1);
                        } else {
                            result = result.substring(0, match.index) + "[LỖI CÚ PHÁP LATEX NGOẶC NHỌN TẠI: " + match[0] + "]" + result.substring(match.index + match[0].length);
                        }
                    }
                    return result;
                };

                // Xử lý câu Đúng/Sai dạng \choiceTF hoặc \choicedstable (bóc ngoặc nhọn thủ công, không dùng regex)
                tex = extractBraceGroupsAndReplace(tex, /\\(?:choiceTF|choicedstable|choiceds)[a-z]*\*?\s*\{/i, 4, (macroMatchText, a, b, c, d) => {
                    const isTrueA = /\\True\s*/i.test(a); a = a.replace(/\\True\s*/gi, '').trim();
                    const isTrueB = /\\True\s*/i.test(b); b = b.replace(/\\True\s*/gi, '').trim();
                    const isTrueC = /\\True\s*/i.test(c); c = c.replace(/\\True\s*/gi, '').trim();
                    const isTrueD = /\\True\s*/i.test(d); d = d.replace(/\\True\s*/gi, '').trim();
                    
                    const showAns = withSolution && (config.answer === 'marked' || config.answer === 'with_answer');
                    const labelStyle = "color: #c00000; font-weight: bold; font-family: 'Times New Roman', serif;";
                    
                    if (config.tfFormat === 'lines') {
                        const box = (isTrue) => `<td style="vertical-align: middle; width: 1%; padding-left: 10px;"><table style="border-collapse: collapse; margin: 0; padding: 0; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#333333"><tr><td style="width: 35px; height: 35px; text-align: center; vertical-align: middle; font-size: 14pt; font-weight: bold; color: #c00000; padding: 0;">${showAns ? (isTrue ? 'Đ' : 'S') : '&nbsp;'}</td></tr></table></td>`;
                        return `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; border-collapse: collapse; mso-table-tspace: 0; mso-table-bspace: 0;">
                            <tr><td style="vertical-align: middle; padding: 6px 0;"><span style="${labelStyle}">a)</span> ${a}</td>${box(isTrueA)}</tr>
                            <tr><td style="vertical-align: middle; padding: 6px 0;"><span style="${labelStyle}">b)</span> ${b}</td>${box(isTrueB)}</tr>
                            <tr><td style="vertical-align: middle; padding: 6px 0;"><span style="${labelStyle}">c)</span> ${c}</td>${box(isTrueC)}</tr>
                            <tr><td style="vertical-align: middle; padding: 6px 0;"><span style="${labelStyle}">d)</span> ${d}</td>${box(isTrueD)}</tr>
                        </table>`;
                    } else {
                        const markĐ = (isTrue) => (showAns && isTrue) ? `<span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 16pt;">&#9745;</span>` : `<span style="font-family: 'Times New Roman', serif; font-size: 16pt;">&#9744;</span>`;
                        const markS = (isTrue) => (showAns && !isTrue) ? `<span style="color: #c00000; font-family: 'Times New Roman', serif; font-size: 16pt;">&#9745;</span>` : `<span style="font-family: 'Times New Roman', serif; font-size: 16pt;">&#9744;</span>`;
                        return `<table style="width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 10px; font-family: 'Palatino Linotype', 'Book Antiqua', Palatino, serif; mso-table-tspace: 0; mso-table-bspace: 0;" border="1" bordercolor="#000000">
                            <tr>
                                <td colspan="2" style="text-align: center; font-weight: bold; padding: 4px; background-color: #dae8fc; color: blue;">Khẳng định</td>
                                <td style="text-align: center; font-weight: bold; width: 45px; padding: 4px; background-color: #dae8fc; color: blue;">Đúng</td>
                                <td style="text-align: center; font-weight: bold; width: 45px; padding: 4px; background-color: #dae8fc; color: blue;">Sai</td>
                            </tr>
                            <tr>
                                <td style="text-align: center; font-weight: bold; width: 30px; padding: 4px 8px; background-color: #fff2cc; color: blue;">a)</td>
                                <td style="padding: 4px 8px; background-color: #ffffff;">${a}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #ffe6cc;">${markĐ(isTrueA)}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #d9ead3;">${markS(isTrueA)}</td>
                            </tr>
                            <tr>
                                <td style="text-align: center; font-weight: bold; width: 30px; padding: 4px 8px; background-color: #fff2cc; color: blue;">b)</td>
                                <td style="padding: 4px 8px; background-color: #ffffff;">${b}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #ffe6cc;">${markĐ(isTrueB)}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #d9ead3;">${markS(isTrueB)}</td>
                            </tr>
                            <tr>
                                <td style="text-align: center; font-weight: bold; width: 30px; padding: 4px 8px; background-color: #fff2cc; color: blue;">c)</td>
                                <td style="padding: 4px 8px; background-color: #ffffff;">${c}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #ffe6cc;">${markĐ(isTrueC)}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #d9ead3;">${markS(isTrueC)}</td>
                            </tr>
                            <tr>
                                <td style="text-align: center; font-weight: bold; width: 30px; padding: 4px 8px; background-color: #fff2cc; color: blue;">d)</td>
                                <td style="padding: 4px 8px; background-color: #ffffff;">${d}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #ffe6cc;">${markĐ(isTrueD)}</td>
                                <td style="text-align: center; vertical-align: middle; background-color: #d9ead3;">${markS(isTrueD)}</td>
                            </tr>
                        </table>`;
                    }
                });

                // Xử lý trắc nghiệm MCQ (bóc ngoặc nhọn thủ công, không dùng regex)
                tex = extractBraceGroupsAndReplace(tex, /\\(choice|motcot|haicot|bancot|autocot)\s*\{/i, 4, (macroMatchText, a, b, c, d) => {
                    a = a.replace(/\\True\s*/gi, '');
                    b = b.replace(/\\True\s*/gi, '');
                    c = c.replace(/\\True\s*/gi, '');
                    d = d.replace(/\\True\s*/gi, '');
                    
                    const labelStyle = "color: #c00000; font-weight: bold; font-family: 'Times New Roman', serif;";
                    const cmdMatch = macroMatchText.match(/\\(choice|motcot|haicot|bancot|autocot)/i);
                    const cmd = cmdMatch ? cmdMatch[1].toLowerCase() : 'autocot';
                    
                    let columns = 4;
                    if (cmd === 'motcot') columns = 1;
                    else if (cmd === 'haicot') columns = 2;
                    else if (cmd === 'bancot') columns = 4;
                    else {
                        const opts = [a, b, c, d];
                        let maxLen = 0;
                        let totalLen = 0;
                        for(let i = 0; i < 4; i++) {
                            let textForLen = (opts[i] || '').replace(/<[^>]*>/g, '').replace(/\\[a-zA-Z]+/g, 'X').replace(/\s+/g, ' ').trim();
                            maxLen = Math.max(maxLen, textForLen.length);
                            totalLen += textForLen.length;
                        }
                        if (maxLen > 45) {
                            columns = 1;
                        } else if (maxLen > 18 || totalLen > 65) {
                            columns = 2;
                        } else {
                            columns = 4;
                        }
                    }

                    if (columns === 1) {
                        return `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; mso-table-tspace: 0; mso-table-bspace: 0;">
                            <tr><td style="vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">A.</span> ${a}</td></tr>
                            <tr><td style="vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">B.</span> ${b}</td></tr>
                            <tr><td style="vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">C.</span> ${c}</td></tr>
                            <tr><td style="vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">D.</span> ${d}</td></tr>
                        </table>`;
                    } else if (columns === 2) {
                        return `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; mso-table-tspace: 0; mso-table-bspace: 0;">
                            <tr>
                                <td style="width: 50%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">A.</span> ${a}</td>
                                <td style="width: 50%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">B.</span> ${b}</td>
                            </tr>
                            <tr>
                                <td style="width: 50%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">C.</span> ${c}</td>
                                <td style="width: 50%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">D.</span> ${d}</td>
                            </tr>
                        </table>`;
                    } else {
                        return `<table style="width: 100%; border: none; margin-top: 6px; margin-bottom: 6px; mso-table-tspace: 0; mso-table-bspace: 0;">
                            <tr>
                                <td style="width: 25%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">A.</span> ${a}</td>
                                <td style="width: 25%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">B.</span> ${b}</td>
                                <td style="width: 25%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">C.</span> ${c}</td>
                                <td style="width: 25%; vertical-align: top; padding-bottom: 8px;"><span style="${labelStyle}">D.</span> ${d}</td>
                            </tr>
                        </table>`;
                    }
                });

                // --- Strip toàn diện các LaTeX macro còn sót trong body ---
                // 1. Strip macro chốt đáp án còn thừa
                tex = tex.replace(/\\(?:dapanDS|chotDS)\s*(?:\{[^}]*\}\s*){0,5}/gi, '');
                tex = tex.replace(/\\(?:dapanTL|khungdapanTL)\s*(?:\{[^}]*\}\s*){0,5}/gi, '');
                tex = tex.replace(/\\chotTN\s*\{[^}]*\}/gi, '');
                tex = tex.replace(/\\(?:cbox|cbov)\b/gi, '');
                tex = tex.replace(/\\pll\b/gi, '');
                // 2. Strip \\vspace, \\hspace
                tex = tex.replace(/\\(?:vspace|hspace)\s*\*?\s*\{[^}]*\}/gi, '');
                tex = tex.replace(/\\(?:medskip|bigskip|smallskip|noindent|indent|par)\b/gi, '');
                tex = tex.replace(/\\\\\s*$/gm, '');
                // 3. Strip text literal 'Chon dap an'
                tex = tex.replace(/Ch\u1ecdn\s+\u0111\u00e1p\s+\u00e1n[^\n]*/gi, '');
                tex = tex.replace(/Chon\s+dap\s+an[^\n]*/gi, '');
                // 4. Strip standalone A/B/C/D
                tex = tex.replace(/^\s*[A-Da-d]\s*$/gm, '');
                // 5. Strip a/b/c/d dung/sai
                tex = tex.replace(/^\s*[a-d]\s+(?:\u0111\u00fang|sai|true|false)\s*$/gim, '');
                // 6. Strip Dap so ngan
                tex = tex.replace(/\u0110\u00e1p\s+s\u1ed1\s+ng\u1eafn[^\n]*/gi, '');
                // 7. Strip checkbox entities and unicode
                tex = tex.replace(/&#9744;|&#9745;/g, '');
                tex = tex.replace(/[\u2610\u2611\u2612\u25a1\u25a0]/g, '');
                // 8. Strip standalone =
                tex = tex.replace(/^\s*=\s*$/gm, '');

                // 9. Format lists properly before paragraph splitting
                const listBlocks = [];
                tex = tex.replace(/\\begin\{(itemize|enumerate)\}([\s\S]*?)\\end\{\1\}/gi, (match, type, content) => {
                    const tag = type.toLowerCase() === 'itemize' ? 'ul' : 'ol';
                    let listHtml = `<${tag} style="margin-top: 4px; margin-bottom: 4px; padding-left: 20px;">`;
                    const items = content.split(/\\item/i);
                    if (items[0] && items[0].trim()) {
                        listHtml += `<div style="margin-bottom: 4px;">${items[0].trim().replace(/\n/g, ' ')}</div>`;
                    }
                    items.slice(1).forEach((itemText) => {
                        if (!itemText.trim()) return;
                        listHtml += `<li style="margin-bottom: 4px;">${itemText.trim().replace(/\n/g, ' ')}</li>`;
                    });
                    listHtml += `</${tag}>`;
                    listBlocks.push(listHtml);
                    return `___LIST_BLOCK_${listBlocks.length - 1}___`;
                });

                let body = tex.split(/\n\s*\n/).map(p => `<p style="font-weight: normal; margin-top: 4px; margin-bottom: 4px;">${p.replace(/\n/g, ' ')}</p>`).join('');
                
                body = body.replace(/___LIST_BLOCK_(\d+)___/g, (match, index) => {
                    return listBlocks[parseInt(index, 10)];
                });
                
                html += `<div style="margin-bottom: 16px; font-weight: normal;">${body}${solution}${chotTableHtml}</div>`;


            }
            return html;
        };
        
        if (window.app) window.app.showToast("Đang vẽ hình ảnh sang PNG cho Word... Vui lòng đợi!", "⏳");
        
        let finalContent = '';
        if (config.copies === 'both') {
            finalContent += `<div style="text-align: center; font-size: 16pt; font-weight: bold; margin-bottom: 24px;">PHẦN 1: ĐỀ BÀI</div>`;
            finalContent += await buildContent(false);
            finalContent += `<br clear="all" style="page-break-before:always" />`;
            finalContent += `<div style="text-align: center; font-size: 16pt; font-weight: bold; margin-bottom: 24px; margin-top: 24px;">PHẦN 2: LỜI GIẢI CHI TIẾT</div>`;
            finalContent += await buildContent(true);
        } else {
            finalContent += await buildContent(true);
        }

        // --- XÂY DỰNG BẢNG ĐÁP ÁN ---
        let answerTableHtml = '';
        const qP1 = questions.filter(q => q.type === 'MCQ');
        const qP2 = questions.filter(q => q.type === 'TABULAR');
        const qP3 = questions.filter(q => q.type === 'SHORT');
        
        if (qP1.length > 0 || qP2.length > 0 || qP3.length > 0) {
            let n1 = qP1.length;
            let n2 = qP2.length * 4;
            let n3 = qP3.length;
            let maxRows = Math.max(n1, n2, n3);
            
            if (maxRows > 0) {
                // Dùng table style Word-compatible
                const cellStyle = 'padding:3pt; border:1pt solid black; font-family:"Times New Roman",serif; font-size:12pt; text-align:center; vertical-align:middle;';
                const hdStyle = 'padding:3pt; border:1pt solid black; font-family:"Times New Roman",serif; font-size:12pt; font-weight:bold; text-align:center; vertical-align:middle;';
                const blankStyle = 'border:none;';
                const HD_BG = '#FCE4D6';
                const ALT_BG = '#DDEBF7';

                answerTableHtml = `
                <br clear="all" style="mso-special-character:line-break;page-break-before:always" />
                <div style="font-family:'Times New Roman',serif;">
                    <p style="color:#C00000; font-weight:bold; font-size:14pt; margin:6pt 0;">B&#7843;ng &#273;&#225;p &#225;n:</p>
                    <table style="border-collapse:collapse; width:100%; mso-table-tspace:0; mso-table-bspace:0;" border="1" cellspacing="0" cellpadding="3">
                        <tr>
                            <td colspan="2" bgcolor="${HD_BG}" style="${hdStyle}">Ph&#7847;n I: 3 &#273;i&#7875;m</td>
                            <td colspan="2" bgcolor="${HD_BG}" style="${hdStyle}">Ph&#7847;n II: 4 &#273;i&#7875;m</td>
                            <td colspan="2" bgcolor="${HD_BG}" style="${hdStyle}">Ph&#7847;n III: 3 &#273;i&#7875;m</td>
                        </tr>
                        <tr>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">C&#226;u</td>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">&#272;&#225;p &#225;n</td>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">C&#226;u</td>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">&#272;&#225;p &#225;n</td>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">C&#226;u</td>
                            <td bgcolor="${HD_BG}" style="${hdStyle}">&#272;&#225;p &#225;n</td>
                        </tr>
                `;

                const labelsMCQ = ['A', 'B', 'C', 'D'];
                const getTabularLabel = (index) => {
                    let qIdx = Math.floor(index / 4) + 1;
                    let subLetter = ['a', 'b', 'c', 'd'][index % 4];
                    return `C&#226;u ${qIdx}${subLetter}`;
                };
                const getTabularAns = (index) => {
                    let qIdx = Math.floor(index / 4);
                    let subIdx = index % 4;
                    if (qP2[qIdx] && qP2[qIdx].statements && qP2[qIdx].statements[subIdx]) {
                        return qP2[qIdx].statements[subIdx].isTrue ? 'Đ' : 'S';
                    }
                    return '';
                };

                const isAnsVisible = true; // Luôn hiển thị đáp án trong Bảng đáp án cuối file

                for (let i = 0; i < maxRows; i++) {
                    let col1 = '', col2 = '', col3 = '';
                    
                    if (i < n1) {
                        let ans1 = labelsMCQ[qP1[i].correct] || '';
                        col1 = `<td style="${cellStyle}">C&#226;u ${i + 1}</td><td style="${cellStyle} font-weight:bold;">${ans1}</td>`;
                    } else {
                        col1 = `<td style="${blankStyle}">&nbsp;</td><td style="${blankStyle}">&nbsp;</td>`;
                    }
                    
                    if (i < n2) {
                        let ans2 = getTabularAns(i);
                        let bgColor = (Math.floor(i / 4) % 2 === 0) ? ALT_BG : '#FFFFFF';
                        col2 = `<td bgcolor="${bgColor}" style="${cellStyle} background-color:${bgColor};">${getTabularLabel(i)}</td><td bgcolor="${bgColor}" style="${cellStyle} background-color:${bgColor}; font-weight:bold;">${ans2}</td>`;
                    } else {
                        col2 = `<td style="${blankStyle}">&nbsp;</td><td style="${blankStyle}">&nbsp;</td>`;
                    }
                    
                    if (i < n3) {
                        let ans3 = '';
                        if (qP3[i].correctValue !== undefined && qP3[i].correctValue !== null) {
                            ans3 = String(qP3[i].correctValue);
                        } else if (qP3[i].short_answers && qP3[i].short_answers.length > 0) {
                            ans3 = qP3[i].short_answers.join('; ');
                        }
                        col3 = `<td style="${cellStyle}">C&#226;u ${i + 1}</td><td style="${cellStyle} font-weight:bold;">${ans3}</td>`;
                    } else {
                        col3 = `<td style="${blankStyle}">&nbsp;</td><td style="${blankStyle}">&nbsp;</td>`;
                    }
                    
                    answerTableHtml += `<tr>${col1}${col2}${col3}</tr>`;
                }
                
                answerTableHtml += `</table></div>`;
                finalContent += answerTableHtml;

            }
        }

        // Build bảng tiêu đề đề thi
        let titleTableHtml = '';
        if (config.examTitle) {
            titleTableHtml = `
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; border: 1.5px solid #002060;">
                <tr>
                    <td colspan="2" style="text-align: center; padding: 12px; border: 1.5px solid #002060;">
                        <div style="color: red; font-weight: bold; font-size: 16pt; font-family: 'Times New Roman', serif;">${config.examTitle}</div>
                        ${config.examSubtitle ? `<div style="font-size: 13pt; font-family: 'Times New Roman', serif; margin-top: 6px; color: #000;">${config.examSubtitle}</div>` : ''}
                    </td>
                </tr>
                ${(config.examTeacher || config.examDate) ? `
                <tr>
                    <td style="text-align: center; padding: 8px 10px; border: 1px dashed #002060; width: 60%; font-family: 'Times New Roman', serif; font-size: 13pt;"><b>${config.examTeacher || ''}</b></td>
                    <td style="text-align: center; padding: 8px 10px; border: 1px dashed #002060; width: 40%; font-family: 'Times New Roman', serif; font-size: 13pt;">${config.examDate || ''}</td>
                </tr>` : ''}
                ${config.examNote ? `
                <tr>
                    <td colspan="2" style="text-align: center; padding: 8px 10px; border: 1px dashed #002060; background-color: #eaf1f8; font-family: 'Times New Roman', serif; font-size: 13pt;">${config.examNote}</td>
                </tr>` : ''}
            </table>`;
        }

        let docHtml = '';

        if (config.templateHtml) {
            // Sử dụng template HTML của người dùng
            docHtml = config.templateHtml;
            
            const replacePlaceholder = (html, placeholder, value) => {
                let patternStr = '';
                for (let i = 0; i < placeholder.length; i++) {
                    let char = placeholder[i];
                    if (char === '[') char = '\\[';
                    if (char === ']') char = '\\]';
                    patternStr += char;
                    if (i < placeholder.length - 1) {
                        patternStr += '(\\s*<[^>]+>\\s*)*';
                    }
                }
                const regex = new RegExp(patternStr, 'gi');
                return html.replace(regex, () => value || '');
            };

            if (config.isMht) {
                const boundaryMatch = docHtml.match(/boundary="?([^"\r\n]+)"?/i);
                if (boundaryMatch) {
                    const boundary = boundaryMatch[1];
                    const parts = docHtml.split(boundary);
                    for (let i = 0; i < parts.length; i++) {
                        let part = parts[i];
                        if (part.match(/Content-Type:\s*text\/html/i)) {
                            const headerEnd = part.indexOf('\r\n\r\n');
                            if (headerEnd !== -1) {
                                let headers = part.substring(0, headerEnd);
                                let body = part.substring(headerEnd + 4);
                                
                                const charsetMatch = headers.match(/charset="?([^"\r\n;]+)"?/i);
                                const charset = charsetMatch ? charsetMatch[1].toLowerCase() : 'windows-1258';
                                
                                let decodedBytes = [];
                                for (let j = 0; j < body.length; j++) {
                                    if (body[j] === '=' && j + 2 < body.length) {
                                        if (body[j+1] === '\r' && body[j+2] === '\n') {
                                            j += 2;
                                        } else if (body[j+1] === '\n') {
                                            j += 1;
                                        } else {
                                            const hex = body.substring(j + 1, j + 3);
                                            const val = parseInt(hex, 16);
                                            if (!isNaN(val)) {
                                                decodedBytes.push(val);
                                                j += 2;
                                            } else {
                                                decodedBytes.push(body.charCodeAt(j));
                                            }
                                        }
                                    } else {
                                        decodedBytes.push(body.charCodeAt(j));
                                    }
                                }
                                
                                let decodedHtml = new TextDecoder(charset).decode(new Uint8Array(decodedBytes));
                                
                                // Perform replacements on the decoded string
                                decodedHtml = replacePlaceholder(decodedHtml, '[[TIEU_DE]]', config.examTitle);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[PHU_DE]]', config.examSubtitle);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[GIAO_VIEN]]', config.examTeacher);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[NGAY_THANG]]', config.examDate);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[CHU_THICH]]', config.examNote);
                                
                                const sdtMatch = config.footerLeft.match(/([0-9\s.]{9,})/);
                                const sdt = sdtMatch ? sdtMatch[1].trim() : '';
                                decodedHtml = replacePlaceholder(decodedHtml, '[[SĐT]]', sdt);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[SDT]]', sdt);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[FOOTER_TRAI]]', config.footerLeft);
                                decodedHtml = replacePlaceholder(decodedHtml, '[[FOOTER_PHAI]]', config.footerRight);
                                
                                
                                const padNum = n => n < 10 ? '0' + n : n;
                                let cTN = questions.filter(q => q.type === 'MCQ').length;
                                let cDS = questions.filter(q => q.type === 'TABULAR').length;
                                let cTL = questions.filter(q => q.type === 'SHORT').length;
                                decodedHtml = replacePlaceholder(decodedHtml, '[[SO_CAU_TN]]', padNum(cTN));
                                decodedHtml = replacePlaceholder(decodedHtml, '[[SO_CAU_DS]]', padNum(cDS));
                                decodedHtml = replacePlaceholder(decodedHtml, '[[SO_CAU_TL]]', padNum(cTL));
                                decodedHtml = replacePlaceholder(decodedHtml, '[[TONG_SO_CAU]]', padNum(questions.length));
                                
                                if (decodedHtml.includes('[[PHAN_1]]') || decodedHtml.includes('[[PHAN_2]]') || decodedHtml.includes('[[PHAN_3]]')) {
                                    const qP1 = questions.filter(q => q.type === 'MCQ');
                                    const qP2 = questions.filter(q => q.type === 'TABULAR');
                                    const qP3 = questions.filter(q => q.type === 'SHORT');
                                    
                                    const getPhanContent = async (qs) => {
                                        if (!qs || qs.length === 0) return '';
                                        let out = '';
                                        if (config.copies === 'both') {
                                            out += `<div style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 16px; margin-top: 10px;">ĐỀ BÀI</div>`;
                                            out += await buildContent(false, qs);
                                            out += `<br clear="all" style="page-break-before:always" />`;
                                            out += `<div style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 16px; margin-top: 10px;">LỜI GIẢI CHI TIẾT</div>`;
                                            out += await buildContent(true, qs);
                                        } else {
                                            out += await buildContent(true, qs);
                                        }
                                        return out;
                                    };
                                    
                                    decodedHtml = replacePlaceholder(decodedHtml, '[[PHAN_1]]', await getPhanContent(qP1));
                                    decodedHtml = replacePlaceholder(decodedHtml, '[[PHAN_2]]', await getPhanContent(qP2));
                                    decodedHtml = replacePlaceholder(decodedHtml, '[[PHAN_3]]', await getPhanContent(qP3));
                                    // Chèn bảng đáp án: dùng [[NOI_DUNG]] nếu có, nếu không thì tự động chèn trước </body>
                                    if (decodedHtml.includes('[[NOI_DUNG]]')) {
                                        decodedHtml = replacePlaceholder(decodedHtml, '[[NOI_DUNG]]', answerTableHtml);
                                    } else if (answerTableHtml) {
                                        decodedHtml = decodedHtml.replace(/<\/body>/i, () => (answerTableHtml || '') + '</body>');
                                    }
                                } else {
                                    // Không có PHAN_, dùng [[NOI_DUNG]] → finalContent (đã có bảng đáp án)
                                    decodedHtml = replacePlaceholder(decodedHtml, '[[NOI_DUNG]]', finalContent);
                                }
                                
                                // Bắt buộc đổi meta charset bên trong HTML để Word không bị override (tránh lỗi mojibake)
                                decodedHtml = decodedHtml.replace(/charset=["']?[-a-zA-Z0-9_]+["']?/gi, 'charset="utf-8"');
                                
                                const extractRes = extractImagesToMht(decodedHtml);
                                decodedHtml = extractRes.processedHtml;
                                globalExtractedImages.push(...extractRes.images);
                                
                                const utf8Bytes = new TextEncoder().encode(decodedHtml);
                                let qp = '';
                                let lineLen = 0;
                                for (let j = 0; j < utf8Bytes.length; j++) {
                                    const b = utf8Bytes[j];
                                    if (b === 13 || b === 10) {
                                        qp += String.fromCharCode(b);
                                        lineLen = 0;
                                    } else if (b < 32 || b > 126 || b === 61) {
                                        const hex = b.toString(16).toUpperCase().padStart(2, '0');
                                        qp += '=' + hex;
                                        lineLen += 3;
                                    } else {
                                        qp += String.fromCharCode(b);
                                        lineLen += 1;
                                    }
                                    if (lineLen >= 73 && j < utf8Bytes.length - 1) {
                                        qp += '=\r\n';
                                        lineLen = 0;
                                    }
                                }
                                
                                headers = headers.replace(/charset="?[^"\r\n;]+"?/i, 'charset="utf-8"');
                                parts[i] = headers + '\r\n\r\n' + qp;
                            }
                        }
                    }
                    docHtml = parts.join(boundary);
                    
                    if (globalExtractedImages.length > 0) {
                        let imageParts = '';
                        globalExtractedImages.forEach(img => {
                            imageParts += `--${boundary}\r\nContent-Type: image/${img.ext}\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <${img.cid}>\r\nContent-Location: ${img.cid}\r\n\r\n`;
                            const b64Lines = img.b64.match(/.{1,76}/g) || [];
                            imageParts += b64Lines.join('\r\n') + '\r\n\r\n';
                        });
                        const finalBoundary = `--${boundary}--`;
                        if (docHtml.includes(finalBoundary)) {
                            docHtml = docHtml.replace(finalBoundary, imageParts + finalBoundary);
                        } else {
                            docHtml += '\r\n' + imageParts + finalBoundary + '\r\n';
                        }
                    }
                }
            } else {
                let bytes = new Uint8Array(docHtml.length);
                for (let i = 0; i < docHtml.length; i++) {
                    bytes[i] = docHtml.charCodeAt(i);
                }
                if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
                    docHtml = new TextDecoder('utf-8').decode(bytes);
                } else {
                    docHtml = new TextDecoder('windows-1258').decode(bytes);
                }
                docHtml = docHtml.replace(/charset=[a-zA-Z0-9\-]+/gi, 'charset=utf-8');

                docHtml = replacePlaceholder(docHtml, '[[TIEU_DE]]', config.examTitle);
                docHtml = replacePlaceholder(docHtml, '[[PHU_DE]]', config.examSubtitle);
                docHtml = replacePlaceholder(docHtml, '[[GIAO_VIEN]]', config.examTeacher);
                docHtml = replacePlaceholder(docHtml, '[[NGAY_THANG]]', config.examDate);
                docHtml = replacePlaceholder(docHtml, '[[CHU_THICH]]', config.examNote);
                
                const padNum = n => n < 10 ? '0' + n : n;
                let cTN = questions.filter(q => q.type === 'MCQ').length;
                let cDS = questions.filter(q => q.type === 'TABULAR').length;
                let cTL = questions.filter(q => q.type === 'SHORT').length;
                docHtml = replacePlaceholder(docHtml, '[[SO_CAU_TN]]', padNum(cTN));
                docHtml = replacePlaceholder(docHtml, '[[SO_CAU_DS]]', padNum(cDS));
                docHtml = replacePlaceholder(docHtml, '[[SO_CAU_TL]]', padNum(cTL));
                docHtml = replacePlaceholder(docHtml, '[[TONG_SO_CAU]]', padNum(questions.length));
                
                if (docHtml.includes('[[PHAN_1]]') || docHtml.includes('[[PHAN_2]]') || docHtml.includes('[[PHAN_3]]')) {
                    const qP1 = questions.filter(q => q.type === 'MCQ');
                    const qP2 = questions.filter(q => q.type === 'TABULAR');
                    const qP3 = questions.filter(q => q.type === 'SHORT');
                    
                    const getPhanContent = async (qs) => {
                        if (!qs || qs.length === 0) return '';
                        let out = '';
                        if (config.copies === 'both') {
                            out += `<div style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 16px; margin-top: 10px;">ĐỀ BÀI</div>`;
                            out += await buildContent(false, qs);
                            out += `<br clear="all" style="page-break-before:always" />`;
                            out += `<div style="text-align: center; font-size: 14pt; font-weight: bold; margin-bottom: 16px; margin-top: 10px;">LỜI GIẢI CHI TIẾT</div>`;
                            out += await buildContent(true, qs);
                        } else {
                            out += await buildContent(true, qs);
                        }
                        return out;
                    };
                    
                    docHtml = replacePlaceholder(docHtml, '[[PHAN_1]]', await getPhanContent(qP1));
                    docHtml = replacePlaceholder(docHtml, '[[PHAN_2]]', await getPhanContent(qP2));
                    docHtml = replacePlaceholder(docHtml, '[[PHAN_3]]', await getPhanContent(qP3));
                    // Chèn bảng đáp án: dùng [[NOI_DUNG]] nếu có, nếu không thì tự động chèn trước </body>
                    if (docHtml.includes('[[NOI_DUNG]]')) {
                        docHtml = replacePlaceholder(docHtml, '[[NOI_DUNG]]', answerTableHtml);
                    } else if (answerTableHtml) {
                        docHtml = docHtml.replace(/<\/body>/i, () => (answerTableHtml || '') + '</body>');
                    }
                } else {
                    // Không có PHAN_, dùng [[NOI_DUNG]] → finalContent (đã có bảng đáp án)
                    docHtml = replacePlaceholder(docHtml, '[[NOI_DUNG]]', finalContent);
                }
            }

        } else {
            // Dùng định dạng mặc định (trắng)
            const headerLeft  = config.headerLeft  || '';
            const headerRight = config.headerRight || '';
            const footerLeft  = config.footerLeft  || '';
            const footerRight = config.footerRight || 'Trang {page}';
            const hasHeader = headerLeft || headerRight;
            const hasFooter = footerLeft || footerRight;

            const headerHtml = hasHeader ? `
            <div style="mso-element:header" id="h1">
                <table style="width: 100%; border-collapse: collapse; border-bottom: 2px solid #4a4a8a; margin-bottom: 4px;">
                    <tr>
                        <td style="font-family: 'Times New Roman', serif; font-size: 10pt; color: #4a4a8a; font-style: italic; padding: 4px 0;">${headerLeft}</td>
                        <td style="font-family: 'Times New Roman', serif; font-size: 10pt; color: #4a4a8a; font-style: italic; text-align: right; padding: 4px 0;">${headerRight}</td>
                    </tr>
                </table>
            </div>` : '';

            const footerHtml = hasFooter ? `
            <div style="mso-element:footer" id="f1">
                <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #ccc; margin-top: 4px;">
                    <tr>
                        <td style="font-family: 'Times New Roman', serif; font-size: 10pt; color: #555; padding: 4px 0;">${footerLeft}</td>
                        <td style="font-family: 'Times New Roman', serif; font-size: 10pt; color: #555; text-align: right; padding: 4px 0;">${footerRight.replace('{page}', '<span style="mso-field-code: PAGE">1</span>')}</td>
                    </tr>
                </table>
            </div>` : '';

            docHtml = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
            <head>
                <meta charset="utf-8">
                <title>Export Word</title>
                <style>
                    body { font-family: 'Times New Roman', serif; font-size: 13pt; line-height: 1.5; }
                    p { margin: 0 0 8px 0; }
                    @page WordSection1 {
                        ${hasHeader ? `mso-header: h1; mso-header-margin: 1cm;` : ''}
                        ${hasFooter ? `mso-footer: f1; mso-footer-margin: 1cm;` : ''}
                    }
                    div.WordSection1 { page: WordSection1; }
                </style>
            </head>
            <body>
                <div class="WordSection1">
                    ${headerHtml}
                    ${footerHtml}
                    ${titleTableHtml}
                    ${finalContent}
                </div>
            </body>
            </html>
            `;
            
            const extractRes = extractImagesToMht(docHtml);
            docHtml = extractRes.processedHtml;
            globalExtractedImages.push(...extractRes.images);
            
            if (globalExtractedImages.length > 0) {
                const boundary = "----=_NextPart_DOC_" + Date.now();
                let mhtml = `MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary="${boundary}"\r\n\r\n`;
                mhtml += `--${boundary}\r\nContent-Type: text/html; charset="utf-8"\r\nContent-Transfer-Encoding: 8bit\r\n\r\n`;
                mhtml += docHtml + `\r\n\r\n`;
                
                globalExtractedImages.forEach(img => {
                    mhtml += `--${boundary}\r\nContent-Type: image/${img.ext}\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <${img.cid}>\r\nContent-Location: ${img.cid}\r\n\r\n`;
                    const b64Lines = img.b64.match(/.{1,76}/g) || [];
                    mhtml += b64Lines.join('\r\n') + `\r\n\r\n`;
                });
                mhtml += `--${boundary}--\r\n`;
                docHtml = mhtml;
                config.isMht = true;
            }
        }
        
        const finalBlobData = config.isMht ? docHtml : '\ufeff' + docHtml;
        const blob = new Blob([finalBlobData], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Tai_Lieu_Toan_${config.format}.doc`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        // Record download history for downloaded questions
        if (config && Array.isArray(config.questionIds) && config.questionIds.length > 0) {
            this.recordDownload(config.questionIds);
        }
    }
}

window.libraryManager = new LibraryManager();

document.addEventListener('DOMContentLoaded', () => {
    window.libraryManager.init();
});
