// Boxicons Book Icons (Black & White Notion style from notionicons.so)
window.getVaultBookIcon = function(type) {
    switch(type) {
        case 'ALL':
        case 'all':
            // bx-book-content
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M20 3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM4 19V5h7v14H4zm9 0V5h7v14h-7z"/><path d="M6 7h3v2H6zm0 4h3v2H6zm9-4h3v2h-3zm0 4h3v2h-3z"/></svg>';
        case 'gki_1':
            // bx-book-open
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M21 3h-7a2.98 2.98 0 0 0-2 .78A2.98 2.98 0 0 0 10 3H3a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h5.758c.526 0 1.042.214 1.414.586l1.121 1.121c.009.009.021.012.03.021.086.079.182.149.294.196h.002a.996.996 0 0 0 .762 0h.002c.112-.047.208-.117.294-.196.009-.009.021-.012.03-.021l1.121-1.121A2.015 2.015 0 0 1 15.242 20H21a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1zM8.758 18H4V5h6c.552 0 1 .449 1 1v12.689A4.032 4.032 0 0 0 8.758 18zM20 18h-4.758c-.799 0-1.584.246-2.242.689V6c0-.551.448-1 1-1h6v13z"/></svg>';
        case 'cki_1':
            // bx-book-bookmark
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 18 5 17.654 5 17s.55-1 1.012-1H21V4a2 2 0 0 0-2-2zm-6 10-3-1.5L7 12V4h6v8z"/></svg>';
        case 'gki_2':
            // bx-book
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M6 22h13a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H6a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4zm0-18h13v12H6a2 2 0 0 0-2 2V6a2 2 0 0 1 2-2z"/></svg>';
        case 'cki_2':
            // bxs-book (solid)
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M6.012 18H21V4a2 2 0 0 0-2-2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 18 5 17.654 5 17s.55-1 1.012-1z"/></svg>';
        case 'thpt_so':
            // bx-library
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M20 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1zm-9 16H5V5h6v14zm8 0h-6V5h6v14z"/><path d="M7 7h2v2H7zm0 4h2v2H7zm8-4h2v2h-2zm0 4h2v2h-2z"/></svg>';
        case 'thpt_truong':
            // bx-book-alt
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M19.045 7.401A2.996 2.996 0 0 0 17 6H8.414L7 4.586A2 2 0 0 0 5.586 4H4c-1.103 0-2 .897-2 2v13c0 1.103.897 2 2 2h13c.801 0 1.554-.323 2.107-.909A2.99 2.99 0 0 0 20 18V8c0-.23-.028-.453-.082-.667l-.873.068zM17 19H4V6h1.586l1.707 1.707A.996.996 0 0 0 8 8h9v10c0 .552-.448 1-1 1zm1-3V8.829c.606.327 1 .966 1 1.671V18a1 1 0 0 1-.092.414A.997.997 0 0 1 18 19v-3z"/></svg>';
        case 'hsg':
            // bx-trophy (cúp - biểu trưng HSG)
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M21 6h-2V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v2H3a1 1 0 0 0-1 1v3c0 2.627 1.84 4.815 4.298 5.364A5.004 5.004 0 0 0 11 18.899V21H7v2h10v-2h-4v-2.101a5.004 5.004 0 0 0 4.702-3.535C20.16 14.815 22 12.627 22 10V7a1 1 0 0 0-1-1zM4 10V8h1v4.9A3.008 3.008 0 0 1 4 10zm7 7c-1.654 0-3-1.346-3-3V5h6v9c0 1.654-1.346 3-3 3zm8-7a3.008 3.008 0 0 1-1 2.9V8h1v2z"/></svg>';
        case 'other':
        default:
            // bx-notepad
            return '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0; display:inline-block; vertical-align:middle;"><path d="M19 3h-2.25a1 1 0 0 0-1-1h-7.5a1 1 0 0 0-1 1H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-3 0v2H8V3h8zM5 19V5h2v2h10V5h2v14H5z"/></svg>';
    }
};

/**
 * MathStudio V2 - Main Application Coordinator & SPA Routing Engine (Academic Pro)
 * Coordinates Document Repository rows, inline instant renaming, 3-tier Question Bank routing,
 * multi-file .tex upload, dynamic pagination, and theme switching (Light Academic / Dark Mode).
 */
class AppCoordinator {
    constructor() {
        this.currentView = 'vault';
        this.currentGradeFilter = 'ALL';
        this.currentSubcatFilter = 'ALL';
        this.vaultFolderCollapsedState = JSON.parse(localStorage.getItem('nt-vault-folder-collapsed') || '{}');
        this.vaultSubcatColors = JSON.parse(localStorage.getItem('nt-vault-subcat-colors') || '{}');
        this.DEFAULT_SUBCAT_COLORS = {
            'gki_1': 'blue',
            'cki_1': 'orange',
            'gki_2': 'green',
            'cki_2': 'red',
            'thpt_so': 'purple',
            'thpt_truong': 'yellow',
            'hsg': 'pink',
            'other': 'gray'
        };
        this.NOTION_COLORS = {
            'default': { id: 'default', label: 'Mặc định (Light)', hex: '#fbfbfa', text: '#37352f', border: 'rgba(55,53,47,0.12)' },
            'gray':    { id: 'gray',    label: 'Xám Notion',       hex: '#f1f1ef', text: '#37352f', border: '#e3e2e0' },
            'brown':   { id: 'brown',   label: 'Nâu Notion',       hex: '#f4eeee', text: '#603b2c', border: '#eedada' },
            'orange':  { id: 'orange',  label: 'Cam Notion',       hex: '#faebdd', text: '#854c1d', border: '#f7d8ca' },
            'yellow':  { id: 'yellow',  label: 'Vàng Notion',      hex: '#fbf3db', text: '#89632a', border: '#f5e4b7' },
            'green':   { id: 'green',   label: 'Xanh lá Notion',   hex: '#edf3ec', text: '#2b593f', border: '#d3e5d0' },
            'blue':    { id: 'blue',    label: 'Xanh dương Notion',hex: '#e7f3f8', text: '#28456c', border: '#c6e3f0' },
            'purple':  { id: 'purple',  label: 'Tím Notion',       hex: '#f6f3f9', text: '#492f64', border: '#e5dbed' },
            'pink':    { id: 'pink',    label: 'Hồng Notion',      hex: '#faf1f5', text: '#69314c', border: '#f6d7e2' },
            'red':     { id: 'red',     label: 'Đỏ pastel Notion', hex: '#fdebeb', text: '#732f2f', border: '#f9ced0' }
        };
        this.searchQuery = '';
        this.currentPage = 1;
        this.itemsPerPage = 10;
        this.init();
    }

    init() {
        // 1. Setup SPA Routing functionality
        document.querySelectorAll('.nav-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-target');
                if (target) this.switchView(target);
            });
        });

        // 2. Setup Theme Switcher
        const themeBtn = document.getElementById('btn-theme-toggle');
        if (themeBtn) {
            if (localStorage.getItem('mathstudio_theme') === 'dark') {
                document.body.classList.remove('light-mode');
                document.body.classList.add('dark-mode');
                themeBtn.innerHTML = '<span>🌙</span>';
            } else {
                document.body.classList.add('light-mode');
                document.body.classList.remove('dark-mode');
                themeBtn.innerHTML = '<span>☀️</span>';
            }
            themeBtn.addEventListener('click', () => this.toggleTheme(themeBtn));
        }

        // 3. Setup Omnibar & Document Folder Search
        const searchInput = document.getElementById('search-input');
        const folderSearch = document.getElementById('doc-folder-search');

        const handleSearch = (val) => {
            this.searchQuery = val.trim().toLowerCase();
            this.currentPage = 1;
            if (this.currentView === 'qb' && window.questionBank) {
                window.questionBank.searchQuery = this.searchQuery;
                window.questionBank.renderQuestionsGrid();
            } else {
                if (this.currentView !== 'vault') this.switchView('vault');
                this.renderVaultGrid();
            }
        };

        if (searchInput) {
            searchInput.addEventListener('input', (e) => handleSearch(e.target.value));
            document.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                    e.preventDefault();
                    searchInput.focus();
                }
            });
        }
        if (folderSearch) {
            folderSearch.addEventListener('input', (e) => handleSearch(e.target.value));
        }

        // 4. Setup Grade Folder Tabs in Vault (Khối 10, 11, 12)
        document.querySelectorAll('.grade-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.grade-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentGradeFilter = tab.getAttribute('data-grade');
                this.currentSubcatFilter = 'ALL';
                this.currentPage = 1;
                this.renderVaultGrid();
            });
        });

        // 5. Setup Import / Export / Settings buttons
        this.setupStorageAndSettingsActions();

        // 7. Initial render of Repository
        this.renderVaultGrid();

        // 8. Initialize PDF Viewer Modal
        this.initPdfViewer();
    }

    
    showLoading(text = 'Đang xử lý dữ liệu...') {
        const loader = document.getElementById('global-loader');
        const loaderText = document.getElementById('global-loader-text');
        if (loader) {
            if (loaderText) loaderText.innerText = text;
            loader.style.visibility = 'visible';
            loader.style.opacity = '1';
        }
    }

    hideLoading() {
        const loader = document.getElementById('global-loader');
        if (loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.visibility = 'hidden';
            }, 300);
        }
    }

    switchView(targetViewId) {
        if (typeof targetViewId === 'string' && targetViewId.startsWith('view-')) {
            targetViewId = targetViewId.replace('view-', '');
        }

        // Enforce RBAC (Rule 8: user only accesses library; admin only library & qb)
        if (document.body.classList.contains('role-user')) {
            if (targetViewId !== 'library') {
                targetViewId = 'library';
            }
        } else if (document.body.classList.contains('role-admin')) {
            if (targetViewId !== 'library' && targetViewId !== 'qb') {
                targetViewId = 'library';
            }
        }
        // boss-only views
        // brain, vault, toc, feedback, studio, settings, tikz-renderer, exam are boss-only
        // (already handled above for non-boss roles)

        document.querySelectorAll('.app-view').forEach(view => {
            view.classList.remove('active');
            if (view.id === 'view-feedback' || view.id === 'view-exam') {
                view.style.display = 'none';
            }
        });
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('data-target') === targetViewId) {
                tab.classList.add('active');
            }
        });

        // Hide Notion app-container if it's a standalone view
        const appContainer = document.getElementById('app-container');
        if (appContainer) {
            if (targetViewId === 'feedback' || targetViewId === 'exam') {
                appContainer.style.display = 'none';
            } else {
                appContainer.style.display = 'flex';
            }
        }

        const targetEl = document.getElementById(`view-${targetViewId}`);
        if (targetEl) {
            targetEl.classList.add('active');
            if (targetViewId === 'feedback' || targetViewId === 'exam') {
                targetEl.style.display = 'flex';
            }
            this.currentView = targetViewId;
            if (window.ntUpdateBreadcrumb) window.ntUpdateBreadcrumb(targetViewId);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        if (targetViewId === 'vault') {
            this.renderVaultGrid();
            this.vaultInitialized = true;
        } else if (targetViewId === 'qb' && window.questionBank) {
            if (typeof window.questionBank.syncAllExamsToBank === 'function') {
                window.questionBank.syncAllExamsToBank(false, false);
            }
            window.questionBank.renderSidebarTree();
            window.questionBank.renderQuestionsGrid();
            this.qbInitialized = true;
        } else if (targetViewId === 'toc') {
            const doRenderToc = () => {
                if (window.questionBank) {
                    if (typeof window.questionBank.syncAllExamsToBank === 'function') {
                        window.questionBank.syncAllExamsToBank(false, false);
                    }
                    if (typeof window.questionBank.renderTableOfContents === 'function') {
                        window.questionBank.renderTableOfContents();
                    }
                }
            };
            doRenderToc();
            setTimeout(doRenderToc, 80);
            this.tocInitialized = true;
        } else if (targetViewId === 'library' && window.libraryManager) {
            if (window.questionBank && typeof window.questionBank.syncAllExamsToBank === 'function') {
                window.questionBank.syncAllExamsToBank(false, false);
            }
            if (!this.libraryInitialized) {
                window.libraryManager.init();
                this.libraryInitialized = true;
            } else if (typeof window.libraryManager.renderCards === 'function') {
                window.libraryManager.renderCards();
            }
        } else if (targetViewId === 'feedback' && window.feedbackManager) {
            if (!this.feedbackInitialized) {
                this.showLoading('Đang tải dữ liệu Phản biện...');
                setTimeout(() => {
                    if (window.questionBank && typeof window.questionBank.syncAllExamsToBank === 'function') {
                        window.questionBank.syncAllExamsToBank(false, false);
                    }
                    window.feedbackManager.init();
                    this.feedbackInitialized = true;
                    this.hideLoading();
                }, 100);
            } else {
                window.feedbackManager.loadReports(); // reload fresh reports on switch
            }
        } else if (targetViewId === 'dashboard') {
            this.updateDashboard();
        } else if (targetViewId === 'brain') {
            // Bộ Não — load danh sách user và các gói đã cấp
            if (window.authManager) {
                if (typeof window.authManager.initUsersRealtimeListener === 'function') {
                    window.authManager.initUsersRealtimeListener();
                }
                if (window.authManager.adminUserDocs && window.authManager.adminUserDocs.length > 0) {
                    if (typeof window.brainRenderList === 'function') {
                        window.brainRenderList('');
                    }
                } else {
                    if (typeof window.brainRefresh === 'function') {
                        window.brainRefresh();
                    }
                }
            }
        }
    }

    updateDashboard() {
        if (!window.storageManager || !window.questionBank) return;
        
        const allExams = window.storageManager.getAllExams();
        const allQuestions = window.questionBank.getAllQuestions();
        
        const elExams = document.getElementById('dash-total-exams');
        const elQuestions = document.getElementById('dash-total-questions');
        if (elExams) elExams.textContent = allExams.length;
        if (elQuestions) elQuestions.textContent = allQuestions.length;
        
        // Count questions by grade
        const counts = { 'Toán 9': 0, 'Toán 10': 0, 'Toán 11': 0, 'Toán 12': 0 };
        allQuestions.forEach(q => {
            if (q.grade && q.grade.includes('9')) counts['Toán 9']++;
            else if (q.grade && q.grade.includes('10')) counts['Toán 10']++;
            else if (q.grade && q.grade.includes('11')) counts['Toán 11']++;
            else counts['Toán 12']++; // default
        });
        
        const maxCount = Math.max(...Object.values(counts), 1); // prevent div by zero
        const chartContainer = document.getElementById('dash-grade-chart');
        if (chartContainer) {
            chartContainer.innerHTML = '';
            for (const [grade, count] of Object.entries(counts)) {
                const pct = (count / maxCount) * 100;
                const item = document.createElement('div');
                item.innerHTML = `
                    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-size: 0.95rem; font-weight: 600; color: #475569;">
                        <span>${grade}</span>
                        <span>${count}</span>
                    </div>
                    <div style="width: 100%; height: 16px; background: #e2e8f0; border-radius: 8px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,0.1);">
                        <div style="width: ${pct}%; height: 100%; background: linear-gradient(90deg, #3b82f6, #4f46e5); border-radius: 8px; transition: width 1s ease-out;"></div>
                    </div>
                `;
                chartContainer.appendChild(item);
            }
        }
        
        // Async fetch users if possible
        const elUsers = document.getElementById('dash-total-users');
        if (elUsers && typeof firebase !== 'undefined' && firebase.firestore) {
            firebase.firestore().collection("users").get().then(snap => {
                elUsers.textContent = snap.size;
            }).catch(e => {
                console.error("Error fetching users for dashboard", e);
                elUsers.textContent = "N/A";
            });
        }
    }

    toggleTheme(btn) {
        const isLight = document.body.classList.toggle('light-mode');
        if (isLight) {
            document.body.classList.remove('dark-mode');
        } else {
            document.body.classList.add('dark-mode');
        }
        btn.innerHTML = isLight ? '<span>☀️</span>' : '<span>🌙</span>';
        localStorage.setItem('mathstudio_theme', isLight ? 'light' : 'dark');
        
        if (window.libraryManager && typeof window.libraryManager.renderQuestions === 'function') {
            window.libraryManager.renderQuestions();
            window.libraryManager.updateHeadingColorPreview();
        }
        if (window.questionBank && typeof window.questionBank.renderQuestionsGrid === 'function') {
            window.questionBank.renderQuestionsGrid();
        }

        this.showToast(isLight ? "☀️ Đã chuyển sang Giao diện Sáng (Notion Light)" : "🌙 Đã bật Giao diện Đêm (Notion Dark)!", "🎨");
    }

    getExamCategoryLabel(exam) {
        if (exam.manualCategory) {
            const mc = exam.manualCategory;
            if (mc.section === 'thpt') {
                return `THPT ➔ ${mc.year.slice(-2)} ➔ ${mc.subcat}`;
            } else {
                return `${mc.grade.replace('Toán', 'T.')} ➔ ${mc.period.replace(' kì ', 'K')}`;
            }
        }
        if (window.libraryManager && typeof window.libraryManager.classifyExam === 'function') {
            const parsed = window.libraryManager.classifyExam(exam.title, []);
            if (parsed) {
                if (parsed.section === 'thpt') return `THPT ➔ ${parsed.year.slice(-2)} ➔ ${parsed.subcat}`;
                return `${parsed.grade.replace('Toán', 'T.')} ➔ ${parsed.period.replace(' kì ', 'K')}`;
            }
        }
        return (exam.grade || 'Toán 12').replace('Toán', 'T.');
    }

    buildCategoryModalHTML() {
        if (document.getElementById('modal-exam-category')) return;
        const html = `
        <style>
        #modal-exam-category .cat-card {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            padding: 14px 10px;
            border: 2px solid #e5e7eb;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.15s ease;
            background: #fff;
            text-align: center;
            user-select: none;
        }
        #modal-exam-category .cat-card:hover {
            border-color: #c4b5fd;
            background: #faf5ff;
        }
        #modal-exam-category .cat-card.active {
            border-color: #7c3aed;
            background: #f5f3ff;
            box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
        }
        #modal-exam-category .cat-card .cat-icon {
            width: 40px; height: 40px;
            border-radius: 10px;
            display: flex; align-items: center; justify-content: center;
            font-size: 22px;
            transition: transform 0.15s;
        }
        #modal-exam-category .cat-card:hover .cat-icon {
            transform: scale(1.1);
        }
        #modal-exam-category .cat-card .cat-label {
            font-size: 13px; font-weight: 600; color: #374151; line-height: 1.3;
        }
        #modal-exam-category .cat-card.active .cat-label { color: #5b21b6; }
        #modal-exam-category .nt-select {
            width: 100%;
            padding: 8px 10px;
            border: 1.5px solid #e5e7eb;
            border-radius: 8px;
            font-size: 13px;
            color: #374151;
            background: #fff;
            outline: none;
            transition: border-color 0.15s;
            cursor: pointer;
            appearance: none;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
            background-repeat: no-repeat;
            background-position: right 10px center;
            padding-right: 30px;
        }
        #modal-exam-category .nt-select:focus { border-color: #7c3aed; }
        #modal-exam-category .field-label {
            display: block; font-size: 11.5px; font-weight: 600;
            color: #9ca3af; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.05em;
        }
        #modal-exam-category .sub-area {
            display: flex; flex-direction: column; gap: 12px;
            padding: 14px;
            background: #fafafa;
            border: 1px solid #f0f0f0;
            border-radius: 10px;
            animation: catFadeIn 0.18s ease;
        }
        @keyframes catFadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
        #modal-exam-category .row-2 { display: flex; gap: 12px; }
        #modal-exam-category .row-2 > div { flex: 1; }
        </style>

        <div id="modal-exam-category" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.35); z-index:9999; justify-content:center; align-items:center; backdrop-filter:blur(4px); animation: none;">
            <div style="background:#fff; width:460px; max-width:94vw; border-radius:14px; box-shadow:0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.06); display:flex; flex-direction:column; overflow:hidden; border:1px solid #e5e7eb;">
                
                <!-- Header -->
                <div style="padding:18px 20px 14px; border-bottom:1px solid #f3f4f6; display:flex; justify-content:space-between; align-items:center; background:#fafafa;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div style="width:32px;height:32px;background:#f3f4f6;border-radius:8px;display:flex;align-items:center;justify-content:center;">
                            <!-- Boxicons: bx-folder-open -->
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="#374151"><path d="M20 6h-8l-2-2H4c-1.103 0-2 .897-2 2v12c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2V8c0-1.103-.897-2-2-2zm0 12H4V8h16v10z"/></svg>
                        </div>
                        <div>
                            <div style="font-size:15px;font-weight:700;color:#111827;line-height:1.2;">Phân loại nhánh</div>
                            <div style="font-size:12px;color:#9ca3af;margin-top:1px;">Chọn vị trí lưu đề trong Thư Viện</div>
                        </div>
                    </div>
                    <button onclick="window.app.closeCategoryModal()" style="background:none;border:none;cursor:pointer;color:#9ca3af;padding:6px;border-radius:6px;display:flex;align-items:center;justify-content:center;transition:background 0.15s;" onmouseover="this.style.background='#f3f4f6'" onmouseout="this.style.background='none'">
                        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                <!-- Body -->
                <div style="padding:20px; display:flex; flex-direction:column; gap:18px;">
                    <input type="hidden" id="modal-cat-exam-id" value="">

                    <!-- Section selector cards -->
                    <div>
                        <span class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.05em;">Loại đề thi</span>
                        <div style="display:flex; gap:10px;">
                            <div class="cat-card" id="cat-card-thpt" onclick="window.app.selectCatCard('thpt')">
                                <div class="cat-icon" style="background:#f3f4f6;">
                                    <svg viewBox="0 0 24 24" width="24" height="24"><path fill="black" d="M21 10h-2V4h1V2H4v2h1v6H3a1 1 0 0 0-1 1v9h20v-9a1 1 0 0 0-1-1m-7 8v-4h-4v4H7V4h10v14z"/><path fill="black" d="M9 6h2v2H9zm4 0h2v2h-2zm-4 4h2v2H9zm4 0h2v2h-2z"/></svg>
                                </div>
                                <div class="cat-label">Đề thi thử<br>TN THPT</div>
                            </div>
                            <div class="cat-card" id="cat-card-kiemtra" onclick="window.app.selectCatCard('kiemtra')">
                                <div class="cat-icon" style="background:#f3f4f6;">
                                    <!-- Boxicons: bx-notepad -->
                                    <svg viewBox="0 0 24 24" width="26" height="26" fill="#111827"><path d="M19 3h-2v1h-2V3H9v1H7V3H5C3.9 3 3 3.9 3 5v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H5V5h2v1h10V5h2v16z"/><path d="M7 9h10v2H7zm0 4h7v2H7z"/></svg>
                                </div>
                                <div class="cat-label">Đề Kiểm<br>Tra Định Kỳ</div>
                            </div>
                            <div class="cat-card" id="cat-card-hsg" onclick="window.app.selectCatCard('hsg')">
                                <div class="cat-icon" style="background:#f3f4f6;">
                                    <!-- Boxicons: bx-trophy -->
                                    <svg viewBox="0 0 24 24" width="26" height="26" fill="#111827"><path d="M21 6h-2V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v2H3a1 1 0 0 0-1 1v3c0 2.627 1.84 4.815 4.298 5.364A5.004 5.004 0 0 0 11 18.899V21H7v2h10v-2h-4v-2.101a5.004 5.004 0 0 0 4.702-3.535C20.16 14.815 22 12.627 22 10V7a1 1 0 0 0-1-1zM4 10V8h1v4.9A3.008 3.008 0 0 1 4 10zm7 7c-1.654 0-3-1.346-3-3V5h6v9c0 1.654-1.346 3-3 3zm8-7a3.008 3.008 0 0 1-1 2.9V8h1v2z"/></svg>
                                </div>
                                <div class="cat-label">Đề Học<br>Sinh Giỏi</div>
                            </div>
                        </div>
                        <input type="hidden" id="modal-cat-section-val" value="">
                    </div>

                    <!-- THPT area -->
                    <div id="modal-cat-thpt-area" class="sub-area" style="display:none;">
                        <div class="row-2">
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/><path d="M6 10h12v2H6zm0 4h8v2H6z"/></svg>
                                    Năm học
                                </label>
                                <select id="modal-cat-thpt-year" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                    <option value="2024-2025">2024 – 2025</option>
                                    <option value="2025-2026" selected>2025 – 2026</option>
                                    <option value="2026-2027">2026 – 2027</option>
                                </select>
                            </div>
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M4 5v14h16V5H4zm2 2h12v10H6V7z"/><path d="M8 9h8v2H8zm0 4h4v2H8z"/></svg>
                                    Nguồn
                                </label>
                                <select id="modal-cat-thpt-subcat" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                    <option value="Trường">Trường (THPT)</option>
                                    <option value="Sở">Sở Giáo Dục</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Kiểm tra area -->
                    <div id="modal-cat-kiemtra-area" class="sub-area" style="display:none;">
                        <div>
                            <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/><path d="M11 7h2v7h-2zm0 8h2v2h-2z"/></svg>
                                Khối lớp
                            </label>
                            <select id="modal-cat-kt-grade" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                <option value="Toán 12">Toán 12 (Lớp 12)</option>
                                <option value="Toán 11">Toán 11 (Lớp 11)</option>
                                <option value="Toán 10">Toán 10 (Lớp 10)</option>
                                <option value="Toán 9">Toán 9 (Lớp 9)</option>
                                <option value="Toán 8">Toán 8 (Lớp 8)</option>
                            </select>
                        </div>
                        <div class="row-2">
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M7 11h2v2H7zm0 4h2v2H7zm4-4h2v2h-2zm0 4h2v2h-2zm4-4h2v2h-2zm0 4h2v2h-2z"/><path d="M5 22h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-2V2h-2v2H9V2H7v2H5C3.9 4 3 4.9 3 6v14c0 1.1.9 2 2 2zm0-16h14v2H5V6z"/></svg>
                                    Học kì
                                </label>
                                <select id="modal-cat-kt-semester" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;" onchange="window.app.updateKtPeriodOpts(this.value)">
                                    <option value="Học kì 1">Học kì I</option>
                                    <option value="Học kì 2">Học kì II</option>
                                </select>
                            </div>
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/><path d="M7 7h10v2H7zm0 4h10v2H7zm0 4h5v2H7z"/></svg>
                                    Kỳ thi
                                </label>
                                <select id="modal-cat-kt-period" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                    <option value="Giữa kì 1">Giữa kì I</option>
                                    <option value="Cuối kì 1">Cuối kì I</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- HSG area -->
                    <div id="modal-cat-hsg-area" class="sub-area" style="display:none;">
                        <div class="row-2">
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/><path d="M11 7h2v7h-2zm0 8h2v2h-2z"/></svg>
                                    Khối lớp
                                </label>
                                <select id="modal-cat-hsg-grade" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                    <option value="Toán 12">Toán 12 (Lớp 12)</option>
                                    <option value="Toán 11">Toán 11 (Lớp 11)</option>
                                    <option value="Toán 10">Toán 10 (Lớp 10)</option>
                                    <option value="Toán 9">Toán 9 (Lớp 9)</option>
                                    <option value="Toán 8">Toán 8 (Lớp 8)</option>
                                </select>
                            </div>
                            <div>
                                <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                    <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/><path d="M6 10h12v2H6zm0 4h8v2H6z"/></svg>
                                    Năm học
                                </label>
                                <select id="modal-cat-hsg-year" class="nt-select" style="width:100%;padding:8px 30px 8px 10px;border:1.5px solid #e5e7eb;border-radius:8px;font-size:13px;color:#374151;background-color:#fff;outline:none;cursor:pointer;appearance:none;background-image:url('data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2712%27 height=%2712%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239ca3af%27 stroke-width=%272.5%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E');background-repeat:no-repeat;background-position:right 10px center;">
                                    <option value="2024-2025">2024 – 2025</option>
                                    <option value="2025-2026" selected>2025 – 2026</option>
                                    <option value="2026-2027">2026 – 2027</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div style="padding:14px 20px 16px; border-top:1px solid #f3f4f6; display:flex; justify-content:flex-end; gap:8px; background:#fafafa;">
                    <button onclick="window.app.closeCategoryModal()" style="padding:8px 16px;font-size:13px;font-weight:500;background:#fff;color:#374151;border:1.5px solid #e5e7eb;border-radius:8px;cursor:pointer;transition:all 0.15s;" onmouseover="this.style.borderColor='#d1d5db';this.style.background='#f9fafb'" onmouseout="this.style.borderColor='#e5e7eb';this.style.background='#fff'">Hủy bỏ</button>
                    <button onclick="window.app.saveCategoryModal()" style="padding:8px 18px;font-size:13px;font-weight:600;background:linear-gradient(135deg,#1a1a1a,#374151);color:#fff;border:none;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:7px;box-shadow:0 1px 4px rgba(0,0,0,0.2);transition:all 0.15s;" onmouseover="this.style.transform='translateY(-1px)';this.style.boxShadow='0 4px 12px rgba(0,0,0,0.25)'" onmouseout="this.style.transform='none';this.style.boxShadow='0 1px 4px rgba(0,0,0,0.2)'">
                        <!-- Boxicons: bx-save -->
                        <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M5 21h14c1.1 0 2-.9 2-2V8l-5-5H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2zm0-16h10.17L19 8.83V19h-2v-5H7v5H5V5zm5 14v-4h4v4h-4z"/></svg>
                        Lưu phân loại
                    </button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', html);
    }

    selectCatCard(section) {
        document.getElementById('cat-card-thpt').classList.toggle('active', section === 'thpt');
        document.getElementById('cat-card-kiemtra').classList.toggle('active', section === 'kiemtra');
        const cardHsg = document.getElementById('cat-card-hsg');
        if (cardHsg) cardHsg.classList.toggle('active', section === 'hsg');
        document.getElementById('modal-cat-section-val').value = section;
        document.getElementById('modal-cat-thpt-area').style.display = (section === 'thpt') ? 'flex' : 'none';
        document.getElementById('modal-cat-kiemtra-area').style.display = (section === 'kiemtra') ? 'flex' : 'none';
        const hsgArea = document.getElementById('modal-cat-hsg-area');
        if (hsgArea) hsgArea.style.display = (section === 'hsg') ? 'flex' : 'none';
    }

    selectCreateCatCard(section) {
        const cardThpt = document.getElementById('create-cat-card-thpt');
        const cardKt = document.getElementById('create-cat-card-kiemtra');
        const cardHsg = document.getElementById('create-cat-card-hsg');
        if (cardThpt) cardThpt.classList.toggle('active', section === 'thpt');
        if (cardKt) cardKt.classList.toggle('active', section === 'kiemtra');
        if (cardHsg) cardHsg.classList.toggle('active', section === 'hsg');
        const secVal = document.getElementById('create-cat-section-val');
        if (secVal) secVal.value = section;
        const thptArea = document.getElementById('create-cat-thpt-area');
        const ktArea = document.getElementById('create-cat-kiemtra-area');
        const hsgArea = document.getElementById('create-cat-hsg-area');
        if (thptArea) thptArea.style.display = (section === 'thpt') ? 'flex' : 'none';
        if (ktArea) ktArea.style.display = (section === 'kiemtra') ? 'flex' : 'none';
        if (hsgArea) hsgArea.style.display = (section === 'hsg') ? 'flex' : 'none';
    }

    toggleCatSection(section) {
        document.getElementById('modal-cat-thpt-area').style.display = (section === 'thpt') ? 'flex' : 'none';
        document.getElementById('modal-cat-kiemtra-area').style.display = (section === 'kiemtra') ? 'flex' : 'none';
        const hsgArea = document.getElementById('modal-cat-hsg-area');
        if (hsgArea) hsgArea.style.display = (section === 'hsg') ? 'flex' : 'none';
    }

    updateKtPeriodOpts(semester) {
        const sel = document.getElementById('modal-cat-kt-period');
        sel.innerHTML = '';
        if (semester === 'Học kì 1') {
            sel.innerHTML = '<option value="Giữa kì 1">Giữa kì I</option><option value="Cuối kì 1">Cuối kì I</option>';
        } else {
            sel.innerHTML = '<option value="Giữa kì 2">Giữa kì II</option><option value="Cuối kì 2">Cuối kì II</option>';
        }
    }

    openCategoryModal(examId) {
        this.buildCategoryModalHTML();
        const exam = window.storageManager.getExamById(examId);
        if (!exam) return;

        document.getElementById('modal-cat-exam-id').value = examId;

        // Determine current category
        let currentCat = exam.manualCategory;
        if (!currentCat && window.libraryManager && typeof window.libraryManager.classifyExam === 'function') {
            currentCat = window.libraryManager.classifyExam(exam.title, []);
        }

        if (currentCat && currentCat.section === 'thpt') {
            this.selectCatCard('thpt');
            document.getElementById('modal-cat-thpt-year').value = currentCat.year || '2025-2026';
            document.getElementById('modal-cat-thpt-subcat').value = currentCat.subcat || 'Trường';
        } else if (currentCat && currentCat.section === 'kiemtra') {
            this.selectCatCard('kiemtra');
            document.getElementById('modal-cat-kt-grade').value = currentCat.grade || 'Toán 12';
            document.getElementById('modal-cat-kt-semester').value = currentCat.semester || 'Học kì 1';
            this.updateKtPeriodOpts(currentCat.semester || 'Học kì 1');
            document.getElementById('modal-cat-kt-period').value = currentCat.period || 'Giữa kì 1';
        } else if (currentCat && currentCat.section === 'hsg') {
            this.selectCatCard('hsg');
            const hsgGradeEl = document.getElementById('modal-cat-hsg-grade');
            const hsgYearEl = document.getElementById('modal-cat-hsg-year');
            if (hsgGradeEl) hsgGradeEl.value = currentCat.grade || 'Toán 12';
            if (hsgYearEl) hsgYearEl.value = currentCat.year || '2025-2026';
        } else {
            // Default: kiểm tra
            this.selectCatCard('kiemtra');
        }

        const modal = document.getElementById('modal-exam-category');
        modal.style.display = 'flex';
    }

    closeCategoryModal() {
        const modal = document.getElementById('modal-exam-category');
        if (modal) modal.style.display = 'none';
    }

    saveCategoryModal() {
        const examId = document.getElementById('modal-cat-exam-id').value;
        const exam = window.storageManager.getExamById(examId);
        if (!exam) return;

        const section = document.getElementById('modal-cat-section-val').value || 'kiemtra';
        const manualCat = { section };

        if (section === 'thpt') {
            manualCat.year = document.getElementById('modal-cat-thpt-year').value;
            manualCat.subcat = document.getElementById('modal-cat-thpt-subcat').value;
        } else if (section === 'hsg') {
            manualCat.grade = document.getElementById('modal-cat-hsg-grade') ?
                document.getElementById('modal-cat-hsg-grade').value : 'Toán 12';
            manualCat.year = document.getElementById('modal-cat-hsg-year') ?
                document.getElementById('modal-cat-hsg-year').value : '2025-2026';
        } else {
            manualCat.grade = document.getElementById('modal-cat-kt-grade').value;
            manualCat.semester = document.getElementById('modal-cat-kt-semester').value;
            manualCat.period = document.getElementById('modal-cat-kt-period').value;
        }

        exam.manualCategory = manualCat;
        
        // Also update exam.grade so old legacy components still show right color
        if (section === 'kiemtra' || section === 'hsg') exam.grade = manualCat.grade;
        else exam.grade = 'Toán 12'; // Default for THPT
        
        window.storageManager.saveExam(exam, false);
        
        // Force re-sync this exam so the manualCategory is propagated to questionBank
        if (window.questionBank && typeof window.questionBank.syncExamToBank === 'function') {
            // First delete old questions of this exam from question bank to prevent duplicates/orphans
            let qbExams = window.questionBank.getAllQuestions();
            qbExams = qbExams.filter(q => q.sourceExamId !== examId);
            window.questionBank.saveAllQuestions(qbExams);
            
            // Re-sync
            window.questionBank.syncExamToBank(exam, true, false);
        }
        
        this.closeCategoryModal();
        this.renderVaultGrid();
        this.showToast("Đã cập nhật phân loại nhánh Thư viện!", "📁");
        
        // Render library tree if it's currently on library tab
        if (window.libraryManager && typeof window.libraryManager.renderExamTree === 'function') {
            window.libraryManager.renderExamTree();
        }
    }

    getExamCategoryInfo(exam) {
        if (exam.manualCategory) return exam.manualCategory;
        if (window.libraryManager && typeof window.libraryManager.classifyExam === 'function') {
            return window.libraryManager.classifyExam(exam.title || exam.name, []);
        }
        const lowerName = (exam.title || exam.name || "").toLowerCase();
        let grade = exam.grade || "Toán 12";
        let section = "kiemtra";
        if (/\b(thi\s*thử|tốt\s*nghiệp|thpt|thptqg|tn\s*thpt)\b/i.test(lowerName)) {
            section = "thpt";
            let subcat = "Trường";
            if (/\b(sở\s*gd|sở\s*giáo\s*dục|sgd|gd&đt)\b/i.test(lowerName)) subcat = "Sở";
            return { section: "thpt", grade: "Toán 12", year: "2025-2026", subcat };
        }
        if (/\b(hsg|học\s*sinh\s*giỏi|olympic|chuyên\s*sâu|bồi\s*dưỡng|năng\s*khiếu)\b/i.test(lowerName)) {
            return { section: "hsg", grade };
        }
        let semester = "Học kì 1";
        let period = "Giữa kì 1";
        if (/\b(học\s*kì\s*2|học\s*kỳ\s*2|hk2|giữa\s*kì\s*2|giữa\s*kỳ\s*2|cuối\s*kì\s*2|cuối\s*kỳ\s*2|gk2|ck2|gkii|ckii)\b/i.test(lowerName)) {
            semester = "Học kì 2";
            period = /\b(cuối\s*kì\s*2|cuối\s*kỳ\s*2|ck2|ckii)\b/i.test(lowerName) ? "Cuối kì 2" : "Giữa kì 2";
        } else {
            period = /\b(cuối\s*kì\s*1|cuối\s*kỳ\s*1|ck1|cki|cuối\s*kì|cuối\s*kỳ)\b/i.test(lowerName) ? "Cuối kì 1" : "Giữa kì 1";
        }
        return { section: "kiemtra", grade, semester, period };
    }

    getExamCategoryGroup(exam) {
        const info = this.getExamCategoryInfo(exam);
        if (info.section === 'thpt') {
            const isSo = (info.subcat === 'Sở');
            return {
                id: isSo ? 'thpt_so' : 'thpt_truong',
                name: isSo ? 'Thi Thử TN THPT — Đề Sở GD&ĐT' : 'Thi Thử TN THPT — Đề Trường THPT',
                shortName: isSo ? 'Đề Sở GD' : 'Đề Trường',
                icon: isSo ? window.getVaultBookIcon('thpt_so') : window.getVaultBookIcon('thpt_truong'),
                order: isSo ? 10 : 11
            };
        }
        // === MỤC HSG ===
        if (info.section === 'hsg') {
            return {
                id: 'hsg',
                name: 'Đề Học Sinh Giỏi (HSG)',
                shortName: 'Đề HSG',
                icon: window.getVaultBookIcon('hsg'),
                order: 20
            };
        }
        const per = (info.period || '').toLowerCase();
        const sem = (info.semester || '').toLowerCase();
        const isSem2 = sem.includes('2') || sem.includes('ii') || per.includes('2') || per.includes('ii') || per.includes('gkii') || per.includes('ckii');
        const isGiua = per.includes('giữa') || per.includes('gk') || per.includes('gki');
        const isCuoi = per.includes('cuối') || per.includes('ck') || per.includes('cki');

        if (isGiua && !isSem2) {
            return {
                id: 'gki_1',
                name: 'Giữa Học Kì 1 (GKI)',
                shortName: 'Giữa Kì 1',
                icon: window.getVaultBookIcon('gki_1'),
                order: 1
            };
        }
        if (isCuoi && !isSem2) {
            return {
                id: 'cki_1',
                name: 'Cuối Học Kì 1 (CKI)',
                shortName: 'Cuối Kì 1',
                icon: window.getVaultBookIcon('cki_1'),
                order: 2
            };
        }
        if (isGiua && isSem2) {
            return {
                id: 'gki_2',
                name: 'Giữa Học Kì 2 (GKII)',
                shortName: 'Giữa Kì 2',
                icon: window.getVaultBookIcon('gki_2'),
                order: 3
            };
        }
        if (isCuoi && isSem2) {
            return {
                id: 'cki_2',
                name: 'Cuối Học Kì 2 (CKII)',
                shortName: 'Cuối Kì 2',
                icon: window.getVaultBookIcon('cki_2'),
                order: 4
            };
        }
        return {
            id: 'other',
            name: 'Tài Liệu & Đề Khác',
            shortName: 'Đề Khác',
            icon: window.getVaultBookIcon('other'),
            order: 99
        };
    }

    getSubcatColor(subcatId) {
        if (this.vaultSubcatColors && this.vaultSubcatColors[subcatId]) {
            return this.vaultSubcatColors[subcatId];
        }
        return (this.DEFAULT_SUBCAT_COLORS && this.DEFAULT_SUBCAT_COLORS[subcatId]) ? this.DEFAULT_SUBCAT_COLORS[subcatId] : 'default';
    }

    getNotionColorObj(colorId) {
        return (this.NOTION_COLORS && this.NOTION_COLORS[colorId]) ? this.NOTION_COLORS[colorId] : this.NOTION_COLORS['default'];
    }

    setSubcatColor(subcatId, colorId) {
        if (!this.vaultSubcatColors) this.vaultSubcatColors = {};
        this.vaultSubcatColors[subcatId] = colorId;
        try {
            localStorage.setItem('nt-vault-subcat-colors', JSON.stringify(this.vaultSubcatColors));
        } catch(e) {}
        this.renderVaultGrid();
    }

    openSubcatColorPicker(event, subcatId) {
        event.stopPropagation();
        let picker = document.getElementById('vault-cat-color-picker');
        const isDark = document.body && document.body.classList.contains('dark-mode');

        if (!picker) {
            picker = document.createElement('div');
            picker.id = 'vault-cat-color-picker';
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
                const cur = document.getElementById('vault-cat-color-picker');
                if (cur && !cur.contains(e.target) && !e.target.closest('.vault-item-color-btn') && !e.target.closest('.vault-folder-color-btn')) {
                    cur.style.display = 'none';
                }
            });
        }

        if (picker.style.display === 'block' && picker.getAttribute('data-active-subcat') === subcatId) {
            picker.style.display = 'none';
            return;
        }

        picker.setAttribute('data-active-subcat', subcatId);
        picker.style.background = isDark ? '#18181b' : '#ffffff';
        picker.style.border = isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(55,53,47,0.16)';
        const btn = event.currentTarget || event.target;
        const rect = btn.getBoundingClientRect();

        const pickerWidth = 240;
        const estimatedHeight = 350;
        const spaceBelow = window.innerHeight - rect.bottom - 10;
        const spaceAbove = rect.top - 10;

        // Horizontal positioning: align right of picker with button, ensuring it stays on screen
        let leftPos = rect.right - pickerWidth;
        if (leftPos + pickerWidth > window.innerWidth - 10) {
            leftPos = window.innerWidth - pickerWidth - 10;
        }
        if (leftPos < 10) leftPos = Math.max(10, rect.left);
        picker.style.left = leftPos + 'px';

        // Vertical positioning: auto-flip UPWARDS if not enough space below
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

        const currentColor = this.getSubcatColor(subcatId);
        const colors = Object.values(this.NOTION_COLORS);

        const titleCol = isDark ? '#a1a1aa' : '#787774';
        const borderCol = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(55,53,47,0.08)';
        const textCol = isDark ? '#f4f4f5' : '#37352f';
        const hoverBg = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(55,53,47,0.06)';
        const activeBg = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(55,53,47,0.08)';

        let html = `
            <div style="font-size: 11px; font-weight: 700; color: ${titleCol}; text-transform: uppercase; letter-spacing: 0.08em; padding: 4px 6px 8px; border-bottom: 1px solid ${borderCol}; margin-bottom: 6px;">
                MÀU TIÊU ĐỀ THƯ MỤC
            </div>
            <div style="display: flex; flex-direction: column; gap: 2px;">
        `;

        colors.forEach(c => {
            const isSelected = (currentColor === c.id);
            html += `
                <div onclick="window.app.setSubcatColor('${subcatId}', '${c.id}'); document.getElementById('vault-cat-color-picker').style.display='none';" 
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

    togglePeriodDropdown(event) {
        if (event) event.stopPropagation();
        const menu = document.getElementById('vault-period-dropdown-menu');
        const btn = document.getElementById('btn-vault-period-filter');
        if (!menu) return;
        const isHidden = (menu.style.display === 'none' || !menu.style.display);
        menu.style.display = isHidden ? 'block' : 'none';
        if (btn) btn.classList.toggle('is-open', isHidden);

        if (isHidden && !this._hasVaultDropdownClickListener) {
            this._hasVaultDropdownClickListener = true;
            document.addEventListener('click', (e) => {
                const curMenu = document.getElementById('vault-period-dropdown-menu');
                const curBtn = document.getElementById('btn-vault-period-filter');
                if (curMenu && !curMenu.contains(e.target) && (!curBtn || !curBtn.contains(e.target))) {
                    curMenu.style.display = 'none';
                    if (curBtn) curBtn.classList.remove('is-open');
                }
            });
        }
    }

    renderSubfolderPills(gradeExams) {
        let subfolderBar = document.getElementById('vault-subfolder-bar');
        const grid = document.getElementById('exam-cards-grid');
        if (!subfolderBar && grid && grid.parentElement) {
            subfolderBar = document.createElement('div');
            subfolderBar.id = 'vault-subfolder-bar';
            subfolderBar.className = 'vault-subfolder-bar';
            subfolderBar.innerHTML = `
                <div id="vault-toolbar-status" style="font-size: 13.5px; font-weight: 500; color: #787774; display: flex; align-items: center; gap: 8px;"></div>
                <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                    <div id="vault-period-filter-wrapper" style="position: relative;"></div>
                    <button id="btn-vault-toggle-all-folders" class="nt-btn" title="Thu gọn hoặc mở rộng toàn bộ các thư mục kì thi" style="font-size: 13px; font-weight: 600; padding: 6px 12px; background: #fff; border: 1px solid var(--nt-border); border-radius: 6px; color: var(--nt-text); cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04);">
                        <span id="lbl-vault-toggle-all">⊟ Thu gọn tất cả</span>
                    </button>
                </div>
            `;
            grid.parentElement.insertBefore(subfolderBar, grid);
        }

        const statusEl = document.getElementById('vault-toolbar-status');
        if (statusEl) {
            const gradeName = (!this.currentGradeFilter || this.currentGradeFilter === 'ALL') ? 'Tất cả các khối' : this.currentGradeFilter;
            statusEl.innerHTML = `<span style="display:inline-flex; align-items:center; vertical-align:middle; margin-right:4px;">${window.getVaultBookIcon("all")}</span> <span style="font-weight: 700; color: var(--nt-text);">${gradeExams.length} tài liệu</span> <span style="color: rgba(55,53,47,0.4); margin: 0 4px;">•</span> <span>${gradeName}</span>`;
        }

        const counts = {
            'ALL': gradeExams.length,
            'gki_1': 0,
            'cki_1': 0,
            'gki_2': 0,
            'cki_2': 0,
            'thpt_so': 0,
            'thpt_truong': 0,
            'hsg': 0,
            'other': 0
        };

        gradeExams.forEach(exam => {
            const grp = this.getExamCategoryGroup(exam);
            if (counts[grp.id] !== undefined) counts[grp.id]++;
            else counts[grp.id] = 1;
        });

        const catDefs = [
            { id: 'gki_1', name: 'Giữa Học Kì 1', shortName: 'Giữa Kì 1', icon: window.getVaultBookIcon('gki_1') },
            { id: 'cki_1', name: 'Cuối Học Kì 1', shortName: 'Cuối Kì 1', icon: window.getVaultBookIcon('cki_1') },
            { id: 'gki_2', name: 'Giữa Học Kì 2', shortName: 'Giữa Kì 2', icon: window.getVaultBookIcon('gki_2') },
            { id: 'cki_2', name: 'Cuối Học Kì 2', shortName: 'Cuối Kì 2', icon: window.getVaultBookIcon('cki_2') },
            { id: 'thpt_so', name: 'Thi Thử Sở GD&ĐT', shortName: 'Thi Thử Sở', icon: window.getVaultBookIcon('thpt_so') },
            { id: 'thpt_truong', name: 'Thi Thử Trường THPT', shortName: 'Thi Thử Trường', icon: window.getVaultBookIcon('thpt_truong') },
            { id: 'hsg', name: 'Đề Học Sinh Giỏi', shortName: 'Học Sinh Giỏi', icon: window.getVaultBookIcon('hsg') },
            { id: 'other', name: 'Tài Liệu & Đề Khác', shortName: 'Khác', icon: window.getVaultBookIcon('other') }
        ];

        const filterWrapper = document.getElementById('vault-period-filter-wrapper');
        if (filterWrapper) {
            let activeLabel = 'Kì thi: Tất Cả';
            let activeIcon = window.getVaultBookIcon('ALL');
            let activeCount = gradeExams.length;
            let activeColorClass = 'vault-tag-default';

            if (this.currentSubcatFilter !== 'ALL') {
                const found = catDefs.find(c => c.id === this.currentSubcatFilter);
                if (found) {
                    activeLabel = found.shortName;
                    activeIcon = window.getVaultBookIcon(found.id);
                    activeCount = counts[found.id] || 0;
                    const cId = this.getSubcatColor(found.id);
                    activeColorClass = `vault-tag-${cId}`;
                }
            }

            let dropdownItemsHtml = `
                <div class="vault-dropdown-header">LỌC THEO KÌ THI</div>
                <div class="vault-dropdown-item ${this.currentSubcatFilter === 'ALL' ? 'selected' : ''}" onclick="window.app.filterBySubcat('ALL')">
                    <div class="vault-dropdown-item-left">
                        <span style="display:inline-flex; align-items:center; color:var(--nt-text);">${window.getVaultBookIcon('ALL')}</span>
                        <span style="font-size:13px; font-weight:600; color:var(--nt-text);">Tất Cả Kì Thi</span>
                    </div>
                    <div class="vault-dropdown-item-right">
                        <span class="vault-item-count">${gradeExams.length}</span>
                        ${this.currentSubcatFilter === 'ALL' ? '<span class="vault-item-check">✓</span>' : ''}
                    </div>
                </div>
                <div class="vault-dropdown-divider"></div>
            `;

            catDefs.forEach(item => {
                const count = counts[item.id] || 0;
                const isGrade12 = this.currentGradeFilter && this.currentGradeFilter.includes('12');
                if (count === 0 && (item.id === 'thpt_so' || item.id === 'thpt_truong') && !isGrade12) return;
                if (count === 0 && item.id === 'other') return;

                const isSelected = (this.currentSubcatFilter === item.id);
                const colorId = this.getSubcatColor(item.id);
                const cObj = this.getNotionColorObj(colorId);

                dropdownItemsHtml += `
                    <div class="vault-dropdown-item ${isSelected ? 'selected' : ''}" onclick="window.app.filterBySubcat('${item.id}')">
                        <div class="vault-dropdown-item-left">
                            <span class="vault-color-tag vault-tag-${colorId}">
                                <span style="display:inline-flex; align-items:center; color:inherit;">${item.icon}</span>
                                <span>${item.name}</span>
                            </span>
                        </div>
                        <div class="vault-dropdown-item-right">
                            <span class="vault-item-count">${count}</span>
                            ${isSelected ? '<span class="vault-item-check">✓</span>' : ''}
                            <span class="vault-item-color-btn" title="Đổi màu thẻ" onclick="event.stopPropagation(); window.app.openSubcatColorPicker(event, '${item.id}')" style="background:${cObj.hex}; border:1px solid rgba(0,0,0,0.18);"></span>
                        </div>
                    </div>
                `;
            });

            filterWrapper.innerHTML = `
                <button type="button" id="btn-vault-period-filter" class="vault-filter-select-btn" onclick="window.app.togglePeriodDropdown(event)" title="Chọn hiển thị giữa kì, cuối kì hoặc tất cả">
                    <span class="vault-filter-chip ${activeColorClass}">
                        <span style="display:inline-flex; align-items:center; color:inherit;">${activeIcon}</span>
                        <span>${activeLabel}</span>
                    </span>
                    <span class="vault-filter-count">${activeCount}</span>
                    <svg class="vault-dropdown-arrow" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </button>
                <div id="vault-period-dropdown-menu" class="vault-notion-dropdown" style="display: none;">
                    ${dropdownItemsHtml}
                </div>
            `;
        }

        const toggleAllBtn = document.getElementById('btn-vault-toggle-all-folders');
        if (toggleAllBtn) {
            toggleAllBtn.style.display = (this.currentSubcatFilter === 'ALL') ? 'flex' : 'none';
            toggleAllBtn.onclick = () => this.toggleAllVaultFolders();
        }
    }

    filterBySubcat(subcatId) {
        this.currentSubcatFilter = subcatId;
        this.currentPage = 1;
        const menu = document.getElementById('vault-period-dropdown-menu');
        const btn = document.getElementById('btn-vault-period-filter');
        if (menu) menu.style.display = 'none';
        if (btn) btn.classList.remove('is-open');
        this.renderVaultGrid();
    }

    toggleVaultFolder(groupId) {
        this.vaultFolderCollapsedState[groupId] = !this.vaultFolderCollapsedState[groupId];
        try {
            localStorage.setItem('nt-vault-folder-collapsed', JSON.stringify(this.vaultFolderCollapsedState));
        } catch(e) {}
        const el = document.getElementById(`folder-group-${groupId}`);
        if (el) {
            el.classList.toggle('is-collapsed', this.vaultFolderCollapsedState[groupId]);
        }
    }

    toggleAllVaultFolders() {
        const groups = document.querySelectorAll('.vault-folder-group');
        if (!groups.length) return;
        const anyExpanded = Array.from(groups).some(g => !g.classList.contains('is-collapsed'));
        const targetCollapsed = anyExpanded;
        groups.forEach(g => {
            const id = g.getAttribute('data-group-id');
            if (id) this.vaultFolderCollapsedState[id] = targetCollapsed;
            g.classList.toggle('is-collapsed', targetCollapsed);
        });
        try {
            localStorage.setItem('nt-vault-folder-collapsed', JSON.stringify(this.vaultFolderCollapsedState));
        } catch(e) {}
        const lbl = document.getElementById('lbl-vault-toggle-all');
        if (lbl) {
            lbl.textContent = targetCollapsed ? '⊞ Mở rộng tất cả' : '⊟ Thu gọn tất cả';
        }
    }

    createExamCardElement(exam) {
        const wrapper = document.createElement('div');
        wrapper.className = 'notion-exam-card';
        wrapper.style.cssText = 'background: #fff; border: 1px solid var(--nt-border); border-radius: 8px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); transition: box-shadow 0.2s, border-color 0.2s;';
        wrapper.onmouseover = () => { wrapper.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; wrapper.style.borderColor = '#d1d5db'; };
        wrapper.onmouseout = () => { wrapper.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; wrapper.style.borderColor = 'var(--nt-border)'; };

        const hasPdfExam = window.storageManager.hasPdf(exam.id, 'exam');
        const hasPdfSol  = window.storageManager.hasPdf(exam.id, 'solution');
        const hasTex     = !!(exam.rawTex || (exam.part1 && exam.part1.length > 0) || exam.totalQuestions > 0);

        const gradeVal = exam.grade || 'Toán 12';
        let badgeBg = '#ffe4e6', badgeColor = '#be123c', badgeBorder = '#fda4af';
        if (gradeVal === 'Toán 9') { badgeBg = '#fef3c7'; badgeColor = '#b45309'; badgeBorder = '#fcd34d'; }
        else if (gradeVal === 'Toán 10') { badgeBg = '#dbeafe'; badgeColor = '#1e40af'; badgeBorder = '#93c5fd'; }
        else if (gradeVal === 'Toán 11') { badgeBg = '#dcfce7'; badgeColor = '#15803d'; badgeBorder = '#86efac'; }

        wrapper.innerHTML = `
            <!-- Main Row (Chevron + Grade Selector Dropdown + Title + Instant File Status Badges) -->
            <div class="doc-row" data-id="${exam.id}" style="padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; gap: 16px; border: none; box-shadow: none; background: transparent;">
                <div class="doc-row-left" style="display: flex; align-items: center; gap: 14px; flex: 1; min-width: 0;">
                    <button class="doc-toggle-btn btn-toggle-head" data-id="${exam.id}" title="Mở gói 3 khung Đề thi, Lời giải & Mã TeX" style="background: transparent; border: 1px solid rgba(55, 53, 47, 0.16); color: #37352f; width: 26px; height: 26px; border-radius: 6px; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: all 0.2s ease;" onmouseover="this.style.background='rgba(55,53,47,0.08)'; this.style.borderColor='rgba(55,53,47,0.3)'" onmouseout="this.style.background='transparent'; this.style.borderColor='rgba(55,53,47,0.16)'">
                        <svg class="toggle-chevron" viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1); display: inline-block; flex-shrink: 0;"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                    
                    <div style="position: relative; flex-shrink: 0;">
                        <button class="exam-category-btn" data-id="${exam.id}" title="Phân loại chính xác nhánh Thư viện cho Đề thi này" onclick="window.app.openCategoryModal('${exam.id}'); event.stopPropagation();" style="background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 13px; font-weight: 600; padding: 4px 12px; border-radius: 6px; cursor: pointer; outline: none; transition: all 0.2s; display: flex; align-items: center; gap: 6px;">
                            <span class="exam-category-text" style="pointer-events: none; white-space: nowrap;">${this.getExamCategoryLabel(exam)}</span>
                            <span style="font-size: 0.65rem; pointer-events: none;">▼</span>
                        </button>
                    </div>

                    <div class="doc-title-wrapper" style="flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px;">
                        ${exam.icon ? (exam.icon.startsWith('http') || exam.icon.startsWith('data:') ? `<img src="${exam.icon}" style="width:18px;height:18px;object-fit:contain;flex-shrink:0;" />` : `<span style="font-size: 18px; flex-shrink: 0; line-height: 1;">${exam.icon}</span>`) : `<svg viewBox="0 0 24 24" style="width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;color:var(--nt-text);flex-shrink:0;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`}
                        <span class="doc-title-text" data-id="${exam.id}" title="Bấm biểu tượng bút chì để đổi tên đề" style="font-size: 16px; font-weight: 600; color: var(--nt-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; cursor: pointer;">${exam.title}</span>
                        <button class="btn-rename-exam" data-id="${exam.id}" title="Đổi tên cho Đề Thi này" style="background: transparent; border: none; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center; cursor: pointer; opacity: 0.3; transition: all 0.2s; flex-shrink: 0; color:var(--nt-text);" onmouseover="this.style.opacity='1'" onmouseout="this.style.opacity='0.3'">
                            <svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                        </button>
                    </div>
                </div>

                <!-- Instant Status Badges (Visible Directly Without Opening Toggle) -->
                <div class="doc-row-right" style="display: flex; align-items: center; gap: 10px; flex-shrink: 0; flex-wrap: wrap;">
                    ${hasPdfExam 
                        ? '<span class="pdf-pill" style="background:#dcfce7; color:#15803d; border:1px solid #86efac; font-size:12.5px; padding:4px 10px; border-radius:6px; font-weight:600; display:inline-flex; align-items:center; gap:6px; box-shadow:0 1px 2px rgba(16,185,129,0.1);"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>Đề PDF</span>' 
                        : '<span class="pdf-pill" style="background:#f9fafb; color:#9ca3af; border:1px dashed #d1d5db; font-size:12px; padding:4px 10px; border-radius:6px; font-weight:500; display:inline-flex; align-items:center; gap:6px;"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><circle cx="12" cy="12" r="10"></circle></svg>Chưa có Đề</span>'
                    }
                    ${hasPdfSol 
                        ? '<span class="pdf-pill" style="background:#fff7ed; color:#c2410c; border:1px solid #ffbb7c; font-size:12.5px; padding:4px 10px; border-radius:6px; font-weight:600; display:inline-flex; align-items:center; gap:6px; box-shadow:0 1px 2px rgba(249,115,22,0.1);"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>Giải PDF</span>' 
                        : '<span class="pdf-pill" style="background:#f9fafb; color:#9ca3af; border:1px dashed #d1d5db; font-size:12px; padding:4px 10px; border-radius:6px; font-weight:500; display:inline-flex; align-items:center; gap:6px;"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><circle cx="12" cy="12" r="10"></circle></svg>Chưa có Giải</span>'
                    }
                    ${hasTex
                        ? '<span class="pdf-pill" style="background:#fff1f2; color:#be123c; border:1px solid #fda4af; font-size:12.5px; padding:4px 10px; border-radius:6px; font-weight:600; display:inline-flex; align-items:center; gap:6px; box-shadow:0 1px 2px rgba(190,18,60,0.1);"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>Nguồn .tex</span>'
                        : '<span class="pdf-pill" style="background:#f9fafb; color:#9ca3af; border:1px dashed #d1d5db; font-size:12px; padding:4px 10px; border-radius:6px; font-weight:500; display:inline-flex; align-items:center; gap:6px;"><svg viewBox="0 0 24 24" style="width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2;"><circle cx="12" cy="12" r="10"></circle></svg>Chưa có .tex</span>'
                    }
                </div>
            </div>

            <!-- Expandable Panel (3 FRAMES: Đề Thi PDF, Lời Giải PDF & Mã Nguồn .TEX) -->
            <div class="doc-pdf-panel hidden" id="pdf-panel-${exam.id}" style="display: none; padding: 16px 24px 20px 24px; border-top: 1px solid rgba(55,53,47,0.09); background: #ffffff; transition: all 0.3s ease;">
                <div class="pdf-cards-row" style="display: flex; flex-direction: column; gap: 8px; max-width: 500px;">
                    
                    <!-- KHUNG 1: ĐỀ THI PDF -->
                    <div class="pdf-toggle-frame ${hasPdfExam ? 'frame-has-file' : 'frame-empty'}" data-id="${exam.id}" data-type="exam" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 6px; border: 1px solid rgba(55,53,47,0.16); cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.background='rgba(55,53,47,0.04)'" onmouseout="this.style.background='transparent'">
                        ${hasPdfExam 
                            ? `<div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(235,87,87,0.1); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #eb5757;">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 600; color: #37352f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Đề Thi (PDF)</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.6); display: block; line-height: 1.2;">Đã nạp file • Nhấp để xem</span>
                                   </div>
                               </div>
                               <div style="display: flex; align-items: center; flex-shrink: 0; margin-left: 12px;">
                                   <button class="btn-pdf-card-delete" data-id="${exam.id}" data-type="exam" title="Xóa file PDF này" style="background: transparent; border: none; padding: 6px; cursor: pointer; color: rgba(55,53,47,0.4); border-radius: 4px; display: flex; align-items: center;" onmouseover="this.style.background='rgba(55,53,47,0.08)'; this.style.color='#eb5757'" onmouseout="this.style.background='transparent'; this.style.color='rgba(55,53,47,0.4)'">
                                       <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                   </button>
                               </div>`
                            : `<label style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; margin: 0; cursor: pointer;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(55,53,47,0.06); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: rgba(55,53,47,0.4);">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="16 16 12 12 8 16"></polyline><line x1="12" y1="12" x2="12" y2="21"></line><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path><polyline points="16 16 12 12 8 16"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 500; color: rgba(55,53,47,0.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Đề Thi (PDF)</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.4); display: block; line-height: 1.2;">Nhấp để tải lên</span>
                                   </div>
                                   <input type="file" accept=".pdf" class="pdf-file-input" data-id="${exam.id}" data-type="exam" style="display:none;">
                               </label>`
                        }
                    </div>

                    <!-- KHUNG 2: LỜI GIẢI CHI TIẾT PDF -->
                    <div class="pdf-toggle-frame ${hasPdfSol ? 'frame-has-file' : 'frame-empty'}" data-id="${exam.id}" data-type="solution" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 6px; border: 1px solid rgba(55,53,47,0.16); cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.background='rgba(55,53,47,0.04)'" onmouseout="this.style.background='transparent'">
                        ${hasPdfSol 
                            ? `<div style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(245,158,11,0.1); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #f59e0b;">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 600; color: #37352f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Lời Giải Chi Tiết (PDF)</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.6); display: block; line-height: 1.2;">Đã nạp file • Nhấp để xem</span>
                                   </div>
                               </div>
                               <div style="display: flex; align-items: center; flex-shrink: 0; margin-left: 12px;">
                                   <button class="btn-pdf-card-delete" data-id="${exam.id}" data-type="solution" title="Xóa file PDF này" style="background: transparent; border: none; padding: 6px; cursor: pointer; color: rgba(55,53,47,0.4); border-radius: 4px; display: flex; align-items: center;" onmouseover="this.style.background='rgba(55,53,47,0.08)'; this.style.color='#eb5757'" onmouseout="this.style.background='transparent'; this.style.color='rgba(55,53,47,0.4)'">
                                       <svg viewBox="0 0 24 24" style="width: 16px; height: 16px; stroke: currentColor; fill: none; stroke-width: 2;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                   </button>
                               </div>`
                            : `<label style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; margin: 0; cursor: pointer;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(55,53,47,0.06); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: rgba(55,53,47,0.4);">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="16 16 12 12 8 16"></polyline><line x1="12" y1="12" x2="12" y2="21"></line><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path><polyline points="16 16 12 12 8 16"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 500; color: rgba(55,53,47,0.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Lời Giải Chi Tiết (PDF)</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.4); display: block; line-height: 1.2;">Nhấp để tải lên</span>
                                   </div>
                                   <input type="file" accept=".pdf" class="pdf-file-input" data-id="${exam.id}" data-type="solution" style="display:none;">
                               </label>`
                        }
                    </div>

                    <!-- KHUNG 3: MÃ NGUỒN .TEX -->
                    <div class="pdf-toggle-frame ${hasTex ? 'frame-has-file' : 'frame-empty'}" data-id="${exam.id}" style="display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; border-radius: 6px; border: 1px solid rgba(55,53,47,0.16); cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.background='rgba(55,53,47,0.04)'" onmouseout="this.style.background='transparent'">
                        ${hasTex 
                            ? `<label style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; margin: 0; cursor: pointer;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(59,130,246,0.1); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #3b82f6;">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 600; color: #37352f; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Mã Nguồn .TEX</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.6); display: block; line-height: 1.2;">Đã nạp file • Nhấp để tải đè file mới</span>
                                   </div>
                                   <input type="file" accept=".tex,.txt" class="tex-file-input" data-id="${exam.id}" style="display:none;">
                               </label>`
                            : `<label style="display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; margin: 0; cursor: pointer;">
                                   <div style="width: 32px; height: 32px; flex-shrink: 0; background: rgba(55,53,47,0.06); border-radius: 4px; display: flex; align-items: center; justify-content: center; color: rgba(55,53,47,0.4);">
                                       <svg viewBox="0 0 24 24" style="width: 20px; height: 20px; stroke: currentColor; fill: none; stroke-width: 2;"><polyline points="16 16 12 12 8 16"></polyline><line x1="12" y1="12" x2="12" y2="21"></line><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path><polyline points="16 16 12 12 8 16"></polyline></svg>
                                   </div>
                                   <div style="display: flex; flex-direction: column; min-width: 0; flex: 1;">
                                       <span style="font-size: 14px; font-weight: 500; color: rgba(55,53,47,0.6); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; line-height: 1.4;">Mã Nguồn .TEX</span>
                                       <span style="font-size: 12px; font-weight: 500; color: rgba(55,53,47,0.4); display: block; line-height: 1.2;">Nhấp để tải lên</span>
                                   </div>
                                   <input type="file" accept=".tex,.txt" class="tex-file-input" data-id="${exam.id}" style="display:none;">
                               </label>`
                        }
                    </div>

                </div>

                <!-- Dynamic Inline PDF Viewing Area (Renders Smoothly Inside Row) -->
                <div id="inline-pdf-display-${exam.id}" class="inline-pdf-container" style="display: none; width: 100%;"></div>

                <!-- Direct Quick Tools Bar -->
                <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px; padding-top: 10px; border-top: 1px solid rgba(55,53,47,0.08);">
                    <button class="btn-doc-action btn-edit-exam" data-id="${exam.id}" style="background: transparent; border: none; color: #37352f; font-size: 0.82rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 4px; transition: background 0.15s;" onmouseover="this.style.background='rgba(55,53,47,0.08)'" onmouseout="this.style.background='transparent'">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.7; flex-shrink: 0;"><path d="m18.988 2.012 3 3L19.701 7.3l-3-3zM8 16h3l7.287-7.287-3-3L8 13z"/><path d="M19 19H5V5h10v-2H5c-1.103 0-2 .897-2 2v14c0 1.103.897 2 2 2h14c1.103 0 2-.897 2-2v-10h-2v10z"/></svg>
                        <span>Soạn Studio</span>
                    </button>
                    <button class="btn-doc-action btn-export-tex" data-id="${exam.id}" style="background: transparent; border: none; color: #37352f; font-size: 0.82rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 4px; transition: background 0.15s;" onmouseover="this.style.background='rgba(55,53,47,0.08)'" onmouseout="this.style.background='transparent'">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.7; flex-shrink: 0;"><path d="m12 16 4-5h-3V4h-2v7H8z"/><path d="M20 18H4v-7H2v7c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2v-7h-2v7z"/></svg>
                        <span>Tải .tex</span>
                    </button>
                    <button class="btn-doc-action btn-delete-exam" data-id="${exam.id}" style="background: transparent; border: none; color: #eb5757; font-size: 0.82rem; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 4px; transition: background 0.15s;" onmouseover="this.style.background='rgba(235,87,87,0.1)'" onmouseout="this.style.background='transparent'">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: 0.85; flex-shrink: 0;"><path d="M5 20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8h2V6h-4V4a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2H3v2h2zM9 4h6v2H9zM8 8h9v12H7V8z"/><path d="M9 10h2v8H9zm4 0h2v8h-2z"/></svg>
                        <span>Xóa đề</span>
                    </button>
                </div>
            </div>
        `;
        return wrapper;
    }

    /**
     * Renders Document Repository with Hierarchical Folders (Giữa Kì 1, Cuối Kì 1...)
     * and Notion-style Expandable/Collapsible Folder Blocks.
     */
    renderVaultGrid() {
        const grid = document.getElementById('exam-cards-grid');
        const countSpan = document.getElementById('stat-total-exams');
        const paginationContainer = document.getElementById('doc-pagination-controls');
        if (!grid || !window.storageManager) return;

        const allExams = window.storageManager.getAllExams();
        if (countSpan) countSpan.textContent = allExams.length;

        const getNormGrade = (g) => {
            if (!g) return 'Toán 12';
            const s = g.toString().trim();
            if (s.includes('9')) return 'Toán 9';
            if (s.includes('10')) return 'Toán 10';
            if (s.includes('11')) return 'Toán 11';
            return 'Toán 12';
        };

        // Update Grade tab counters
        const countAll = allExams.length;
        const count9  = allExams.filter(e => getNormGrade(e.grade) === 'Toán 9').length;
        const count10 = allExams.filter(e => getNormGrade(e.grade) === 'Toán 10').length;
        const count11 = allExams.filter(e => getNormGrade(e.grade) === 'Toán 11').length;
        const count12 = allExams.filter(e => getNormGrade(e.grade) === 'Toán 12').length;
        const elAll = document.getElementById('cnt-grade-all');
        const el9   = document.getElementById('cnt-grade-9');
        const el10  = document.getElementById('cnt-grade-10');
        const el11  = document.getElementById('cnt-grade-11');
        const el12  = document.getElementById('cnt-grade-12');
        if (elAll) elAll.textContent = countAll;
        if (el9)   el9.textContent = count9;
        if (el10)  el10.textContent = count10;
        if (el11)  el11.textContent = count11;
        if (el12)  el12.textContent = count12;

        // 1. Filter by Selected Grade
        const gradeExams = allExams.filter(exam => {
            if (!exam) return false;
            if (!exam.title && exam.name) exam.title = exam.name;
            if (!exam.title) return false;

            const examGrade = getNormGrade(exam.grade);
            const isAllTab = (!this.currentGradeFilter || this.currentGradeFilter === 'ALL');
            const targetGrade = isAllTab ? 'ALL' : getNormGrade(this.currentGradeFilter);
            return isAllTab || (examGrade === targetGrade);
        });

        // 2. Render Sub-folder / Period Filter Pills
        this.renderSubfolderPills(gradeExams);

        // 3. Filter by Selected Sub-folder and Search Query
        const filtered = gradeExams.filter(exam => {
            const grp = this.getExamCategoryGroup(exam);
            const matchesSubcat = (this.currentSubcatFilter === 'ALL' || grp.id === this.currentSubcatFilter);

            const safeTitle = (exam.title || '').toLowerCase();
            const safeSearch = (this.searchQuery || '').toLowerCase();
            const matchesSearch = !safeSearch ||
                safeTitle.includes(safeSearch) ||
                (grp.name && grp.name.toLowerCase().includes(safeSearch)) ||
                (exam.tags && exam.tags.some(t => t.toLowerCase().includes(safeSearch))) ||
                (exam.part1 && exam.part1.some(q => (q.content || '').toLowerCase().includes(safeSearch))) ||
                (exam.questions && exam.questions.some(q => (q.content || '').toLowerCase().includes(safeSearch)));

            return matchesSubcat && matchesSearch;
        });

        grid.innerHTML = '';
        if (filtered.length === 0) {
            grid.innerHTML = `<div style="text-align:center; padding: 4rem 1rem; color:#64748b; font-size:1.1rem; background: #fff; border-radius: 12px; border: 1px dashed var(--nt-border); box-shadow: 0 1px 3px rgba(0,0,0,0.03);">
                📭 Không tìm thấy tài liệu nào trong thư mục này.<br>
                ${this.currentSubcatFilter !== 'ALL' ? `<button class="nt-btn" onclick="window.app.filterBySubcat('ALL')" style="margin-top:14px; padding: 6px 14px; background:#eff6ff; color:#1d4ed8; border:1px solid #93c5fd; font-weight:600; border-radius:6px; cursor:pointer;">Quay lại xem tất cả thư mục</button>` : ''}
            </div>`;
            if (paginationContainer) paginationContainer.innerHTML = '';
            return;
        }

        // 4. Render as Grouped Folders or Direct Sub-folder List
        if (this.currentSubcatFilter === 'ALL') {
            const groupsMap = {};
            const groupsOrder = ['gki_1', 'cki_1', 'gki_2', 'cki_2', 'thpt_so', 'thpt_truong', 'hsg', 'other'];

            filtered.forEach(exam => {
                const grp = this.getExamCategoryGroup(exam);
                if (!groupsMap[grp.id]) {
                    groupsMap[grp.id] = { group: grp, exams: [] };
                }
                groupsMap[grp.id].exams.push(exam);
            });

            groupsOrder.forEach(gid => {
                const item = groupsMap[gid];
                if (!item || item.exams.length === 0) return;

                const grp = item.group;
                const colorId = this.getSubcatColor(grp.id);
                const isCollapsed = this.searchQuery ? false : !!this.vaultFolderCollapsedState[grp.id];

                const cObj = this.getNotionColorObj(colorId);
                const groupWrapper = document.createElement('div');
                groupWrapper.className = `vault-folder-group ${isCollapsed ? 'is-collapsed' : ''}`;
                groupWrapper.id = `folder-group-${grp.id}`;
                groupWrapper.setAttribute('data-group-id', grp.id);

                groupWrapper.innerHTML = `
                    <div class="vault-folder-header vault-tag-${colorId}" onclick="window.app.toggleVaultFolder('${grp.id}')">
                        <div class="vault-folder-left">
                            <span class="vault-folder-chevron">
                                <svg viewBox="0 0 24 24" style="width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2.5;"><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </span>
                            <span style="display:inline-flex; align-items:center; line-height:1; flex-shrink:0; color:inherit;">${grp.icon}</span>
                            <span class="vault-folder-title">${grp.name}</span>
                            <span class="vault-folder-badge" style="background:rgba(255,255,255,0.7); color:inherit; border:1px solid rgba(0,0,0,0.1);">${item.exams.length} đề thi</span>
                            <span class="vault-folder-color-btn" title="Đổi màu thư mục" onclick="event.stopPropagation(); window.app.openSubcatColorPicker(event, '${grp.id}')" style="background:${cObj.hex}; border:1px solid rgba(0,0,0,0.18);"></span>
                        </div>
                        <div class="vault-folder-right">
                            <button class="vault-folder-quick-btn" onclick="event.stopPropagation(); window.app.filterBySubcat('${grp.id}')" title="Chỉ hiển thị riêng thư mục này">
                                Lọc riêng mục này ➔
                            </button>
                        </div>
                    </div>
                    <div class="vault-folder-body"></div>
                `;

                const folderBody = groupWrapper.querySelector('.vault-folder-body');
                item.exams.forEach(exam => {
                    folderBody.appendChild(this.createExamCardElement(exam));
                });

                grid.appendChild(groupWrapper);
            });

            if (paginationContainer) paginationContainer.innerHTML = '';
        } else {
            const sampleGroup = this.getExamCategoryGroup(filtered[0] || { grade: this.currentGradeFilter });
            const colorId = this.getSubcatColor(sampleGroup.id);
            const cObj = this.getNotionColorObj(colorId);
            const banner = document.createElement('div');
            banner.className = `vault-tag-${colorId}`;
            banner.style.cssText = `display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; margin-bottom: 16px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.03);`;
            banner.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="display:inline-flex; align-items:center; color:inherit;">${sampleGroup.icon}</span>
                    <span style="font-size: 15px; font-weight: 700;">Đang lọc: ${sampleGroup.name}</span>
                    <span style="font-size: 12px; font-weight: 700; padding: 2px 10px; border-radius: 12px; background: rgba(255,255,255,0.85); color: inherit; border: 1px solid rgba(0,0,0,0.1);">${filtered.length} đề thi</span>
                    <span class="vault-folder-color-btn" title="Đổi màu thư mục" onclick="event.stopPropagation(); window.app.openSubcatColorPicker(event, '${sampleGroup.id}')" style="background:${cObj.hex}; border:1px solid rgba(0,0,0,0.18);"></span>
                </div>
                <button onclick="window.app.filterBySubcat('ALL')" class="nt-btn" style="background: #fff; border: 1px solid rgba(0,0,0,0.12); color: var(--nt-text); font-size: 13px; font-weight: 600; padding: 5px 12px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; gap: 6px; box-shadow: 0 1px 2px rgba(0,0,0,0.04); transition: all 0.15s;" onmouseover="this.style.background='rgba(55,53,47,0.06)'" onmouseout="this.style.background='#fff'">
                    ✕ Xem tất cả các kì
                </button>
            `;
            grid.appendChild(banner);

            filtered.forEach(exam => {
                grid.appendChild(this.createExamCardElement(exam));
            });

            if (paginationContainer) paginationContainer.innerHTML = '';
        }

        this.bindDocumentEvents(grid);
    }

    renderPaginationControls(totalPages, container) {
        if (!container) return;
        container.innerHTML = '';
        if (totalPages <= 1) return;

        let html = '';
        if (this.currentPage > 1) {
            html += `<button class="page-btn" data-page="${this.currentPage - 1}">&lt;</button>`;
        }
        for (let p = 1; p <= totalPages; p++) {
            html += `<button class="page-btn ${p === this.currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
        }
        if (this.currentPage < totalPages) {
            html += `<button class="page-btn" data-page="${this.currentPage + 1}">&gt;</button>`;
        }
        html += `<span style="margin-left:12px; font-size:0.9rem; color:#64748b; font-weight:600;">Trang ${this.currentPage} / ${totalPages}</span>`;
        container.innerHTML = html;

        container.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const p = parseInt(btn.getAttribute('data-page'));
                if (p && p !== this.currentPage) {
                    this.currentPage = p;
                    this.renderVaultGrid();
                }
            });
        });
    }

    bindDocumentEvents(container) {
        // Strict Toggle Function with explicit display: none / block
        const togglePdfPanel = (id) => {
            const panel = document.getElementById(`pdf-panel-${id}`);
            if (!panel) return;
            const wrapper = panel.closest('.doc-row-wrapper');
            const chevron = wrapper ? wrapper.querySelector('.toggle-chevron') : null;

            const isCurrentlyHidden = panel.classList.contains('hidden') || panel.style.display === 'none';

            if (isCurrentlyHidden) {
                // Open panel
                panel.classList.remove('hidden');
                panel.style.display = 'block';
                if (wrapper) wrapper.classList.add('row-expanded');
                if (chevron) {
                    chevron.style.transform = 'rotate(90deg)';
                }
            } else {
                // Close panel
                panel.classList.add('hidden');
                panel.style.display = 'none';
                if (wrapper) wrapper.classList.remove('row-expanded');
                if (chevron) {
                    chevron.style.transform = 'rotate(0deg)';
                }
            }
        };

        // ── 1. Expand/Collapse row toggle (Button click) ──
        container.querySelectorAll('.doc-toggle-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                togglePdfPanel(id);
            });
        });

        // ── 1b. Expand/Collapse on main row click ──
        container.querySelectorAll('.doc-row').forEach(row => {
            row.style.cursor = 'pointer';
            row.addEventListener('click', (e) => {
                if (e.target.closest('.doc-actions') || e.target.closest('.doc-title-input') || e.target.closest('.doc-toggle-btn')) {
                    return;
                }
                const id = row.getAttribute('data-id');
                togglePdfPanel(id);
            });
        });

        // ── 1c. Click directly on frame 1, 2, or 3 ──
        container.querySelectorAll('.pdf-toggle-frame').forEach(frame => {
            frame.addEventListener('click', (e) => {
                if (e.target.closest('button') || e.target.closest('label') || e.target.closest('input')) {
                    return;
                }
                const id   = frame.getAttribute('data-id');
                const type = frame.getAttribute('data-type'); // 'exam' | 'solution' | null
                if (type) {
                    const hasFile = window.storageManager.hasPdf(id, type);
                    if (hasFile) {
                        const examObj = window.storageManager.getExamById(id);
                        this.openPdfViewer(id, type, examObj ? examObj.title : id);
                    } else {
                        const input = frame.querySelector('.pdf-file-input');
                        if (input) input.click();
                    }
                } else {
                    // Khung 3 (Mã nguồn .TEX)
                    const texInput = frame.querySelector('.tex-file-input');
                    if (texInput) texInput.click();
                }
            });
        });

        // ── 3. Edit in Studio ──
        container.querySelectorAll('.btn-edit-exam, .btn-view-studio').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const examObj = window.storageManager.getExamById(id);
                if (examObj && window.studioEditor) {
                    this.switchView('studio');
                    window.studioEditor.loadExamForEditing(examObj);
                    this.showToast('✍️ Đã nạp tài liệu vào Studio!', '⚡');
                }
            });
        });

        // ── 4. Export .tex ──
        container.querySelectorAll('.btn-export-tex').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const examObj = window.storageManager.getExamById(id);
                if (examObj && window.latexParser) {
                    const texStr = window.latexParser.exportToLaTeX(examObj);
                    const blob = new Blob([texStr], { type: 'text/plain;charset=utf-8' });
                    const a = document.createElement('a');
                    a.href = URL.createObjectURL(blob);
                    a.download = `${examObj.title.replace(/[^a-z0-9\u00C0-\u024F_\- ]/gi, '').replace(/\s+/g, '_')}.tex`;
                    a.click();
                    this.showToast('📥 Đã xuất file .tex!', '📜');
                }
            });
        });

        // ── 5. Run Test Mode ──
        container.querySelectorAll('.btn-run-test').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                const examObj = window.storageManager.getExamById(id);
                if (examObj && window.examRunner) {
                    const examTab = document.getElementById('tab-exam');
                    if (examTab) { examTab.style.display = 'inline-flex'; examTab.removeAttribute('disabled'); }
                    this.switchView('exam');
                    window.examRunner.startExam(examObj);
                    this.showToast('▶ Mở phòng thi!', '🎯');
                }
            });
        });

        // ── 6. Delete Exam ──
        container.querySelectorAll('.btn-delete-exam').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.getAttribute('data-id');
                if (confirm('⚠️ Bạn có chắc muốn xóa tài liệu này không?')) {
                    window.storageManager.deleteExam(id);
                    this.renderVaultGrid();
                    this.showToast('🗑️ Đã xóa tài liệu!', '✅');
                }
            });
        });

        // ── 6b. Rename Exam ──
        const triggerRename = (id) => {
            if (typeof this.handleEditExam === 'function') {
                this.handleEditExam(id);
            }
        };

        container.querySelectorAll('.btn-rename-exam').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                triggerRename(btn.getAttribute('data-id'));
            });
        });

        container.querySelectorAll('.doc-title-text').forEach(el => {
            el.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                triggerRename(el.getAttribute('data-id'));
            });
        });

        // ── 7. View PDF cards (INLINE ANIMATED EXPANSION) ──
        container.querySelectorAll('.btn-pdf-card-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id   = btn.getAttribute('data-id');
                const type = btn.getAttribute('data-type'); // 'exam' | 'solution'
                const examObj = window.storageManager.getExamById(id);
                this.openPdfViewer(id, type, examObj ? examObj.title : id);
            });
        });

        // ── 8. Upload PDF for a card ──
        container.querySelectorAll('.pdf-file-input').forEach(inp => {
            inp.addEventListener('change', async () => {
                const file = inp.files[0];
                if (!file) return;
                const id   = inp.getAttribute('data-id');
                const type = inp.getAttribute('data-type');
                const examObj = window.storageManager.getExamById(id);
                const label = type === 'solution' ? 'Lời Giải' : 'Đề Thi';

                this.showToast(`⏳ Đang xử lý file PDF ${label}...`, '📂');
                const reader = new FileReader();
                reader.onload = async (ev) => {
                    const dataUrl = ev.target.result;
                    const ok = await window.storageManager.savePdf(id, type, dataUrl, file.name);
                    if (ok) {
                        this.showToast(`✅ Đã lưu PDF ${label} cho đề: "${examObj ? examObj.title.slice(0,40) : id}"!`, '📄');
                        this.renderVaultGrid();
                        // Open panel if not open, then expand inline viewer!
                        const panel = document.getElementById(`pdf-panel-${id}`);
                        if (panel) { panel.classList.remove('hidden'); panel.style.display = 'block'; }
                        this.openPdfViewer(id, type, examObj ? examObj.title : id);
                    } else {
                        this.showToast('❌ Lưu PDF thất bại. Vui lòng thử lại!', '⚠️');
                    }
                    inp.value = '';
                };
                reader.readAsDataURL(file);
            });
        });

        // ── 8b. Upload .tex file for an exam ──
        container.querySelectorAll('.tex-file-input').forEach(inp => {
            inp.addEventListener('change', () => {
                const file = inp.files[0];
                if (!file) return;
                const id = inp.getAttribute('data-id');
                const examObj = window.storageManager.getExamById(id);

                this.showToast(`⏳ Đang xử lý file mã .tex "${file.name}"...`, '📜');
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const content = ev.target.result;
                    if (window.latexParser) {
                        const parsed = window.latexParser.parse(content);
                        if (parsed) {
                            parsed.id = id;
                            if (examObj) {
                                if (examObj.title) parsed.title = examObj.title;
                                if (examObj.icon) parsed.icon = examObj.icon;
                                if (examObj.grade) parsed.grade = examObj.grade;
                                if (examObj.createdAt) parsed.createdAt = examObj.createdAt;
                                if (examObj.tags) parsed.tags = examObj.tags;
                            }
                            const saved = window.storageManager.saveExam(parsed, true);
                            if (saved) {
                                this.showToast(`✅ Đã nạp mã .tex thành công cho đề: "${parsed.title.slice(0,35)}"!`, '🎉');
                                this.renderVaultGrid();
                                const panel = document.getElementById(`pdf-panel-${id}`);
                                if (panel) { panel.classList.remove('hidden'); panel.style.display = 'block'; }
                            } else {
                                this.showToast('❌ Nạp mã .tex thất bại (bộ nhớ đầy).', '⚠️');
                            }
                        }
                    }
                    inp.value = '';
                };
                reader.readAsText(file);
            });
        });

        // ── 8c. Grade Selector inside Row ──
        container.querySelectorAll('.exam-grade-select').forEach(sel => {
            sel.addEventListener('click', (e) => e.stopPropagation());
            sel.addEventListener('change', (e) => {
                e.stopPropagation();
                const id = sel.getAttribute('data-id');
                const newGrade = sel.value;
                const examObj = window.storageManager.getExamById(id);
                if (examObj) {
                    examObj.grade = newGrade;
                    window.storageManager.saveExam(examObj);
                    this.renderVaultGrid();
                    this.showToast(`🏷️ Đã chuyển đề thi sang thư mục ${newGrade}!`, '📦');
                }
            });
        });

        // ── 9. Delete PDF from card ──
        container.querySelectorAll('.btn-pdf-card-delete').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                e.stopPropagation();
                const id   = btn.getAttribute('data-id');
                const type = btn.getAttribute('data-type');
                const label = type === 'solution' ? 'Lời Giải' : 'Đề Thi';
                if (confirm(`⚠️ Xóa file PDF ${label} này? Bạn sẽ phải tải lên lại.`)) {
                    await window.storageManager.clearPdf(id, type);
                    this.showToast(`🗑️ Đã xóa PDF ${label}!`, '✅');
                    this.renderVaultGrid();
                }
            });
        });
    }

    /**
     * Initialize the fullscreen PDF viewer modal bindings.
     * Called once in init().
     */
    initPdfViewer() {
        // PDF viewing is handled directly inline inside each document row
    }

    /**
     * Open the INLINE ANIMATED PDF viewer directly under the 2 frames inside the row panel.
     * @param {string} id        Exam ID
     * @param {'exam'|'solution'} type
     * @param {string} examTitle Display title of exam
     */
    async openPdfViewer(id, type, examTitle) {
        const inlineContainer = document.getElementById(`inline-pdf-display-${id}`);
        if (!inlineContainer) return;

        // Toggle close if clicking the currently open type
        const activeType = inlineContainer.getAttribute('data-active-type');
        const isCurrentlyVisible = (inlineContainer.style.display !== 'none' && inlineContainer.style.display !== '');
        if (isCurrentlyVisible && activeType === type) {
            inlineContainer.style.display = 'none';
            inlineContainer.innerHTML = '';
            inlineContainer.removeAttribute('data-active-type');
            return;
        }

        const pdfData = await window.storageManager.getPdf(id, type);
        if (!pdfData || !pdfData.dataUrl) {
            this.showToast('⚠️ Chưa nạp tệp PDF cho mục này! Hãy nhấp nút Tải lên.', '⚠️');
            return;
        }

        // Convert dataUrl -> Blob -> Object URL
        const byteStr = atob(pdfData.dataUrl.split(',')[1]);
        const mime = pdfData.dataUrl.split(',')[0].split(':')[1].split(';')[0];
        const arr = new Uint8Array(byteStr.length);
        for (let i = 0; i < byteStr.length; i++) arr[i] = byteStr.charCodeAt(i);
        const blob = new Blob([arr], { type: mime });
        const blobUrl = URL.createObjectURL(blob);

        const isExam = (type === 'exam');
        const label = isExam ? 'Bản Đề Thi PDF' : 'Bản Lời Giải Chi Tiết PDF';
        const accentColor = isExam ? '#10b981' : '#f97316';

        inlineContainer.setAttribute('data-active-type', type);
        inlineContainer.style.display = 'block';
        inlineContainer.innerHTML = `
            <div class="inline-pdf-wrapper" style="background: #ffffff; border: 2px solid ${accentColor}; border-radius: 18px; padding: 18px 22px; box-shadow: 0 12px 36px rgba(15, 23, 42, 0.1); margin-top: 18px; animation: zoomInInline 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; flex-wrap: wrap; gap: 10px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <span style="font-size: 1.8rem;">${isExam ? '📄' : '💡'}</span>
                        <div>
                            <h4 style="margin: 0; font-size: 1.1rem; font-weight: 800; color: #0f172a;">${label}</h4>
                            <span style="font-size: 0.85rem; color: ${accentColor}; font-weight: 700;">${examTitle || ''}</span>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <a href="${blobUrl}" download="${isExam ? 'De_Thi' : 'Loi_Giai'}_${(examTitle||'').replace(/\s+/g,'_')}.pdf" style="background: linear-gradient(135deg, ${accentColor}, #0f172a); color: white; border: none; padding: 8px 18px; border-radius: 12px; font-weight: 700; font-size: 0.9rem; text-decoration: none; display: inline-flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);">⬇️ Tải Tệp PDF</a>
                        <button class="btn-close-inline" data-id="${id}" style="background: #f1f5f9; color: #475569; border: 1px solid #cbd5e1; padding: 8px 16px; border-radius: 12px; font-weight: 700; font-size: 0.9rem; cursor: pointer; transition: 0.2s;">✕ Thu Gọn PDF</button>
                    </div>
                </div>
                <iframe src="${blobUrl}" style="width: 100%; height: 720px; border: none; border-radius: 12px; background: #525659;" allowfullscreen></iframe>
            </div>
        `;

        // Bind close button
        const closeBtn = inlineContainer.querySelector('.btn-close-inline');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                inlineContainer.style.display = 'none';
                inlineContainer.innerHTML = '';
                inlineContainer.removeAttribute('data-active-type');
                if (blobUrl) URL.revokeObjectURL(blobUrl);
            });
        }

        // Smooth scroll into view
        inlineContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    handleEditExam(examId) {
        const exam = window.storageManager.getExamById(examId);
        if (!exam) return;

        // Ensure we don't open multiple modals
        const existingModal = document.getElementById('modal-edit-exam');
        if (existingModal) existingModal.remove();

        const modalHtml = `
            <div id="modal-edit-exam" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.65); backdrop-filter: blur(6px); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 20px; animation: fadeIn 0.2s ease;">
                <div style="background: #fff; width: 100%; max-width: 480px; border-radius: 12px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1); overflow: visible; animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);">
                    <div style="padding: 20px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
                        <h2 style="margin: 0; font-size: 1.25rem; color: #0f172a; font-weight: 700;">Chỉnh Sửa Đề Thi</h2>
                        <button onclick="document.getElementById('modal-edit-exam').remove();" style="background: transparent; border: none; font-size: 1.5rem; color: #64748b; cursor: pointer; line-height: 1; padding: 4px;">&times;</button>
                    </div>
                    <div style="padding: 24px; display: flex; flex-direction: column; gap: 16px;">
                        <div style="display: flex; gap: 12px; align-items: flex-end;">
                            <div style="width: 80px; position:relative;">
                                <label style="display:block; font-weight:600; font-size:0.9rem; color:#475569; margin-bottom:6px;">Icon</label>
                                <div id="btn-edit-icon" style="width:100%; height:42px; border:1px solid #cbd5e1; border-radius:6px; display:flex; align-items:center; justify-content:center; background:#fff; cursor:pointer; font-size:1.4rem;">
                                    ${exam.icon ? (exam.icon.startsWith('http') || exam.icon.startsWith('data:') ? `<img src="${exam.icon}" style="width:22px;height:22px;object-fit:contain;" />` : exam.icon) : '📄'}
                                </div>
                                <input type="hidden" id="edit-exam-icon" value="${exam.icon || '📄'}">
                                <div id="edit-icon-popover" style="display:none; position:absolute; top:100%; left:0; width:260px; background:#fff; border:1px solid #cbd5e1; border-radius:8px; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); padding:10px; z-index:100; margin-top:4px;">
                                    <div style="font-size:0.8rem; color:#64748b; font-weight:600; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                                        <span>Chọn Icon</span>
                                        <button id="btn-close-edit-picker" style="border:none; background:transparent; cursor:pointer; color:#94a3b8;">&times;</button>
                                    </div>
                                    <div style="margin-bottom:8px;">
                                        <input type="text" id="edit-custom-icon-url" placeholder="Dán link icon/ảnh vào đây..." style="width:100%; padding:6px 8px; border:1px solid #e2e8f0; border-radius:4px; font-size:0.85rem;">
                                    </div>
                                    <div id="edit-icon-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; max-height:160px; overflow-y:auto; padding-right:4px;">
                                    </div>
                                </div>
                            </div>
                            <div style="flex: 1;">
                                <label style="display:block; font-weight:600; font-size:0.9rem; color:#475569; margin-bottom:6px;">Tên Đề Thi</label>
                                <input type="text" id="edit-exam-name" value="${exam.title.replace(/"/g, '&quot;')}" style="width:100%; padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.95rem;">
                            </div>
                        </div>
                    </div>
                    <div style="padding:16px 24px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:10px; border-bottom-left-radius: 12px; border-bottom-right-radius: 12px;">
                        <button onclick="document.getElementById('modal-edit-exam').remove();" style="padding:8px 16px; background:#fff; color:#475569; font-weight:600; font-size:0.9rem; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer;">Hủy</button>
                        <button id="btn-confirm-edit-exam" style="padding:8px 16px; background:#6D28D9; color:#fff; font-weight:600; font-size:0.9rem; border:none; border-radius:6px; cursor:pointer;">Lưu Thay Đổi</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const nameInput = document.getElementById('edit-exam-name');
        nameInput.focus();
        nameInput.select();

        const defaultIcons = [
            "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e",
            "https://www.notion.so/icons/document_gray.svg",
            "https://www.notion.so/icons/book_gray.svg",
            "https://www.notion.so/icons/edit_gray.svg",
            "https://www.notion.so/icons/folder_gray.svg",
            "https://www.notion.so/icons/target_gray.svg",
            "https://www.notion.so/icons/clipping_gray.svg",
            "https://www.notion.so/icons/compass_gray.svg",
            "https://www.notion.so/icons/inbox_gray.svg",
            "https://www.notion.so/icons/info-alternate_gray.svg",
            "https://www.notion.so/icons/clock_gray.svg",
            "https://www.notion.so/icons/check_gray.svg",
            "https://www.notion.so/icons/settings_gray.svg"
        ];
        const commonEmojis = ["📄", "📚", "🖊️", "🎓", "📐", "🧠", "💡", "🎯", "🏆", "🌟", "🔥", "✨", "🚀", "📝", "📊", "🧪", "⚙️", "🌍"];

        const iconGrid = document.getElementById('edit-icon-grid');
        const iconPopover = document.getElementById('edit-icon-popover');
        const btnPickIcon = document.getElementById('btn-edit-icon');
        const hiddenIconInput = document.getElementById('edit-exam-icon');
        const customIconUrl = document.getElementById('edit-custom-icon-url');

        const setIcon = (val) => {
            hiddenIconInput.value = val;
            if (val.startsWith('http') || val.startsWith('data:')) {
                btnPickIcon.innerHTML = `<img src="${val}" style="width:22px;height:22px;object-fit:contain;" />`;
            } else {
                btnPickIcon.innerHTML = val;
            }
            iconPopover.style.display = 'none';
        };

        commonEmojis.forEach(emoji => {
            const btn = document.createElement('div');
            btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; font-size:1.2rem;';
            btn.onmouseover = () => btn.style.background = '#f1f5f9';
            btn.onmouseout = () => btn.style.background = 'transparent';
            btn.innerText = emoji;
            btn.onclick = () => setIcon(emoji);
            iconGrid.appendChild(btn);
        });

        defaultIcons.forEach(url => {
            const btn = document.createElement('div');
            btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; background:#f1f5f9;';
            btn.onmouseover = () => btn.style.background = '#e2e8f0';
            btn.onmouseout = () => btn.style.background = '#f1f5f9';
            btn.innerHTML = `<img src="${url}" style="width:18px;height:18px;object-fit:contain;" />`;
            btn.onclick = () => setIcon(url);
            iconGrid.appendChild(btn);
        });

        let savedCustomIcons = [];
        try { savedCustomIcons = JSON.parse(localStorage.getItem('nt-custom-icons')) || []; } catch(e) {}
        savedCustomIcons.forEach(url => {
            const btn = document.createElement('div');
            btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; background:#f1f5f9;';
            btn.onmouseover = () => btn.style.background = '#e2e8f0';
            btn.onmouseout = () => btn.style.background = '#f1f5f9';
            btn.innerHTML = `<img src="${url}" style="width:18px;height:18px;object-fit:contain;" />`;
            btn.onclick = () => setIcon(url);
            iconGrid.appendChild(btn);
        });

        btnPickIcon.onclick = () => iconPopover.style.display = iconPopover.style.display === 'none' ? 'block' : 'none';
        document.getElementById('btn-close-edit-picker').onclick = () => iconPopover.style.display = 'none';
        customIconUrl.addEventListener('input', (e) => {
            const val = e.target.value.trim();
            if (val) setIcon(val);
        });

        document.getElementById('btn-confirm-edit-exam').addEventListener('click', () => {
            const icon = hiddenIconInput.value.trim() || '📄';
            const name = nameInput.value.trim() || 'Đề Thi Mới';

            if (icon.startsWith('http') || icon.startsWith('data:')) {
                if (!defaultIcons.includes(icon) && !savedCustomIcons.includes(icon)) {
                    savedCustomIcons.unshift(icon);
                    if (savedCustomIcons.length > 30) savedCustomIcons.pop();
                    localStorage.setItem('nt-custom-icons', JSON.stringify(savedCustomIcons));
                }
            }

            exam.title = name;
            exam.icon = icon;
            window.storageManager.saveExam(exam);
            document.getElementById('modal-edit-exam').remove();
            this.renderVaultGrid();
            this.showToast('✅ Đã lưu thay đổi đề thi', 'success');
        });
    }

    setupStorageAndSettingsActions() {
        // ✨ "+ Tạo đề mới" Action
        const handleCreateNewExam = () => {
            let modal = document.getElementById('modal-create-exam');
            if (modal) modal.remove();

            const defaultGrade = (this.currentGradeFilter && this.currentGradeFilter !== 'ALL') ? this.currentGradeFilter : 'Toán 12';

            const modalHtml = `
                <style>
                #modal-create-exam .cat-card {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 8px;
                    padding: 14px 10px;
                    border: 2px solid #e5e7eb;
                    border-radius: 10px;
                    cursor: pointer;
                    transition: all 0.15s ease;
                    background: #fff;
                    text-align: center;
                    user-select: none;
                }
                #modal-create-exam .cat-card:hover {
                    border-color: #c4b5fd;
                    background: #faf5ff;
                }
                #modal-create-exam .cat-card.active {
                    border-color: #7c3aed;
                    background: #f5f3ff;
                    box-shadow: 0 0 0 3px rgba(124,58,237,0.12);
                }
                #modal-create-exam .cat-card .cat-icon {
                    width: 40px; height: 40px;
                    border-radius: 10px;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 22px;
                    transition: transform 0.15s;
                }
                #modal-create-exam .cat-card:hover .cat-icon {
                    transform: scale(1.1);
                }
                #modal-create-exam .cat-card .cat-label {
                    font-size: 13px; font-weight: 600; color: #374151; line-height: 1.3;
                }
                #modal-create-exam .cat-card.active .cat-label { color: #5b21b6; }
                #modal-create-exam .nt-select {
                    width: 100%;
                    padding: 8px 30px 8px 10px;
                    border: 1.5px solid #e5e7eb;
                    border-radius: 8px;
                    font-size: 13px;
                    color: #374151;
                    background-color: #fff;
                    outline: none;
                    cursor: pointer;
                    appearance: none;
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2.5'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 10px center;
                    transition: border-color 0.15s;
                }
                #modal-create-exam .nt-select:focus { border-color: #7c3aed; }
                #modal-create-exam .field-label {
                    display: block; font-size: 11.5px; font-weight: 600;
                    color: #9ca3af; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 0.05em;
                }
                #modal-create-exam .sub-area {
                    display: flex; flex-direction: column; gap: 12px;
                    padding: 14px;
                    background: #fafafa;
                    border: 1px solid #f0f0f0;
                    border-radius: 10px;
                    animation: catFadeIn 0.18s ease;
                }
                #modal-create-exam .row-2 { display: flex; gap: 12px; }
                #modal-create-exam .row-2 > div { flex: 1; }
                </style>

                <div id="modal-create-exam" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15,23,42,0.35); z-index:99999; justify-content:center; align-items:center; backdrop-filter:blur(4px); display:flex;">
                    <div style="background:#fff; width:460px; max-width:94vw; border-radius:14px; box-shadow:0 20px 60px rgba(0,0,0,0.15), 0 4px 16px rgba(0,0,0,0.06); display:flex; flex-direction:column; overflow:hidden; border:1px solid #e5e7eb;">
                        
                        <!-- Header -->
                        <div style="padding:18px 20px 14px; border-bottom:1px solid #f3f4f6; display:flex; justify-content:space-between; align-items:center; background:#fafafa;">
                            <div style="display:flex; align-items:center; gap:10px;">
                                <div style="width:32px;height:32px;background:#f3f4f6;border-radius:8px;display:flex;align-items:center;justify-content:center;">
                                    <svg viewBox="0 0 24 24" width="18" height="18" fill="#374151"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/></svg>
                                </div>
                                <div>
                                    <div style="font-size:15px;font-weight:700;color:#111827;line-height:1.2;">Tạo Đề Mới</div>
                                    <div style="font-size:12px;color:#9ca3af;margin-top:1px;">Khởi tạo đề thi và chọn vị trí trong Thư Viện</div>
                                </div>
                            </div>
                            <button onclick="document.getElementById('modal-create-exam').remove();" style="background:none;border:none;cursor:pointer;color:#9ca3af;padding:6px;border-radius:6px;display:flex;align-items:center;justify-content:center;transition:background 0.15s;" onmouseover="this.style.background='#f3f4f6'" onmouseout="this.style.background='none'">
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>

                        <!-- Body -->
                        <div style="padding:20px; display:flex; flex-direction:column; gap:16px; max-height:80vh; overflow-y:auto;">
                            
                            <!-- Icon & Title -->
                            <div style="display:flex; gap:12px; align-items:flex-end;">
                                <div style="width:70px; position:relative;">
                                    <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;">Icon</label>
                                    <div id="btn-pick-icon" style="width:100%; height:38px; border:1.5px solid #e5e7eb; border-radius:8px; display:flex; align-items:center; justify-content:center; background:#fff; cursor:pointer; font-size:1.3rem; transition:border-color 0.15s;"><img src="data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e" style="width:22px;height:22px;object-fit:contain;" /></div>
                                    <input type="hidden" id="create-exam-icon" value="data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e">
                                    <div id="icon-picker-popover" style="display:none; position:absolute; top:100%; left:0; width:260px; background:#fff; border:1.5px solid #e5e7eb; border-radius:10px; box-shadow:0 10px 25px -3px rgba(0,0,0,0.12); padding:12px; z-index:100; margin-top:6px;">
                                        <div style="font-size:0.8rem; color:#64748b; font-weight:600; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                                            <span>Chọn Icon</span>
                                            <button id="btn-close-icon-picker" style="border:none; background:transparent; cursor:pointer; color:#94a3b8; font-size:1.1rem;">&times;</button>
                                        </div>
                                        <div style="margin-bottom:8px;">
                                            <input type="text" id="custom-icon-url" placeholder="Dán link icon/ảnh vào đây..." style="width:100%; padding:6px 8px; border:1.5px solid #e5e7eb; border-radius:6px; font-size:0.85rem; outline:none;">
                                        </div>
                                        <div id="icon-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; max-height:160px; overflow-y:auto; padding-right:4px;">
                                        </div>
                                    </div>
                                </div>
                                <div style="flex:1;">
                                    <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;">Tên Đề Thi</label>
                                    <input type="text" id="create-exam-name" value="Đề Thi Mới - ${defaultGrade}" style="width:100%; height:38px; padding:8px 12px; border:1.5px solid #e5e7eb; border-radius:8px; font-size:13px; color:#374151; outline:none; transition:border-color 0.15s; background:#fff;">
                                </div>
                            </div>

                            <!-- Section Cards -->
                            <div>
                                <span class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:8px;text-transform:uppercase;letter-spacing:0.05em;">Loại đề thi</span>
                                <div style="display:flex; gap:10px;">
                                    <div class="cat-card" id="create-cat-card-thpt" onclick="window.app.selectCreateCatCard('thpt')">
                                        <div class="cat-icon" style="background:#f3f4f6;">
                                            <svg viewBox="0 0 24 24" width="24" height="24"><path fill="black" d="M21 10h-2V4h1V2H4v2h1v6H3a1 1 0 0 0-1 1v9h20v-9a1 1 0 0 0-1-1m-7 8v-4h-4v4H7V4h10v14z"/><path fill="black" d="M9 6h2v2H9zm4 0h2v2h-2zm-4 4h2v2H9zm4 0h2v2h-2z"/></svg>
                                        </div>
                                        <div class="cat-label">Đề thi thử<br>TN THPT</div>
                                    </div>
                                    <div class="cat-card active" id="create-cat-card-kiemtra" onclick="window.app.selectCreateCatCard('kiemtra')">
                                        <div class="cat-icon" style="background:#f3f4f6;">
                                            <svg viewBox="0 0 24 24" width="26" height="26" fill="#111827"><path d="M19 3h-2v1h-2V3H9v1H7V3H5C3.9 3 3 3.9 3 5v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H5V5h2v1h10V5h2v16z"/><path d="M7 9h10v2H7zm0 4h7v2H7z"/></svg>
                                        </div>
                                        <div class="cat-label">Đề Kiểm<br>Tra Định Kỳ</div>
                                    </div>
                                    <div class="cat-card" id="create-cat-card-hsg" onclick="window.app.selectCreateCatCard('hsg')">
                                        <div class="cat-icon" style="background:#f3f4f6;">
                                            <svg viewBox="0 0 24 24" width="26" height="26" fill="#111827"><path d="M21 6h-2V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v2H3a1 1 0 0 0-1 1v3c0 2.627 1.84 4.815 4.298 5.364A5.004 5.004 0 0 0 11 18.899V21H7v2h10v-2h-4v-2.101a5.004 5.004 0 0 0 4.702-3.535C20.16 14.815 22 12.627 22 10V7a1 1 0 0 0-1-1zM4 10V8h1v4.9A3.008 3.008 0 0 1 4 10zm7 7c-1.654 0-3-1.346-3-3V5h6v9c0 1.654-1.346 3-3 3zm8-7a3.008 3.008 0 0 1-1 2.9V8h1v2z"/></svg>
                                        </div>
                                        <div class="cat-label">Đề Học<br>Sinh Giỏi</div>
                                    </div>
                                </div>
                                <input type="hidden" id="create-cat-section-val" value="kiemtra">
                            </div>

                            <!-- THPT area -->
                            <div id="create-cat-thpt-area" class="sub-area" style="display:none;">
                                <div class="row-2">
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/><path d="M6 10h12v2H6zm0 4h8v2H6z"/></svg>
                                            Năm học
                                        </label>
                                        <select id="create-cat-thpt-year" class="nt-select">
                                            <option value="2024-2025">2024 – 2025</option>
                                            <option value="2025-2026" selected>2025 – 2026</option>
                                            <option value="2026-2027">2026 – 2027</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M4 5v14h16V5H4zm2 2h12v10H6V7z"/><path d="M8 9h8v2H8zm0 4h4v2H8z"/></svg>
                                            Nguồn
                                        </label>
                                        <select id="create-cat-thpt-subcat" class="nt-select">
                                            <option value="Trường">Trường (THPT)</option>
                                            <option value="Sở">Sở Giáo Dục</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <!-- Kiểm tra area -->
                            <div id="create-cat-kiemtra-area" class="sub-area" style="display:flex;">
                                <div>
                                    <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                        <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/><path d="M11 7h2v7h-2zm0 8h2v2h-2z"/></svg>
                                        Khối lớp
                                    </label>
                                    <select id="create-cat-kt-grade" class="nt-select">
                                        <option value="Toán 12" ${defaultGrade === 'Toán 12' ? 'selected' : ''}>Toán 12 (Lớp 12)</option>
                                        <option value="Toán 11" ${defaultGrade === 'Toán 11' ? 'selected' : ''}>Toán 11 (Lớp 11)</option>
                                        <option value="Toán 10" ${defaultGrade === 'Toán 10' ? 'selected' : ''}>Toán 10 (Lớp 10)</option>
                                        <option value="Toán 9" ${defaultGrade === 'Toán 9' ? 'selected' : ''}>Toán 9 (Lớp 9)</option>
                                        <option value="Toán 8" ${defaultGrade === 'Toán 8' ? 'selected' : ''}>Toán 8 (Lớp 8)</option>
                                    </select>
                                </div>
                                <div class="row-2">
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M7 11h2v2H7zm0 4h2v2H7zm4-4h2v2h-2zm0 4h2v2h-2zm4-4h2v2h-2zm0 4h2v2h-2z"/><path d="M5 22h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-2V2h-2v2H9V2H7v2H5C3.9 4 3 4.9 3 6v14c0 1.1.9 2 2 2zm0-16h14v2H5V6z"/></svg>
                                            Học kì
                                        </label>
                                        <select id="create-cat-kt-semester" class="nt-select" onchange="const p=document.getElementById('create-cat-kt-period'); p.innerHTML=''; if(this.value==='Học kì 1'){p.innerHTML='<option value=\\'Giữa kì 1\\'>Giữa kì I</option><option value=\\'Cuối kì 1\\'>Cuối kì I</option>';}else{p.innerHTML='<option value=\\'Giữa kì 2\\'>Giữa kì II</option><option value=\\'Cuối kì 2\\'>Cuối kì II</option>';}">
                                            <option value="Học kì 1">Học kì I</option>
                                            <option value="Học kì 2">Học kì II</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/><path d="M7 7h10v2H7zm0 4h10v2H7zm0 4h5v2H7z"/></svg>
                                            Kỳ thi
                                        </label>
                                        <select id="create-cat-kt-period" class="nt-select">
                                            <option value="Giữa kì 1">Giữa kì I</option>
                                            <option value="Cuối kì 1">Cuối kì I</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <!-- HSG area -->
                            <div id="create-cat-hsg-area" class="sub-area" style="display:none;">
                                <div class="row-2">
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/><path d="M11 7h2v7h-2zm0 8h2v2h-2z"/></svg>
                                            Khối lớp
                                        </label>
                                        <select id="create-cat-hsg-grade" class="nt-select">
                                            <option value="Toán 12" ${defaultGrade === 'Toán 12' ? 'selected' : ''}>Toán 12 (Lớp 12)</option>
                                            <option value="Toán 11" ${defaultGrade === 'Toán 11' ? 'selected' : ''}>Toán 11 (Lớp 11)</option>
                                            <option value="Toán 10" ${defaultGrade === 'Toán 10' ? 'selected' : ''}>Toán 10 (Lớp 10)</option>
                                            <option value="Toán 9" ${defaultGrade === 'Toán 9' ? 'selected' : ''}>Toán 9 (Lớp 9)</option>
                                            <option value="Toán 8" ${defaultGrade === 'Toán 8' ? 'selected' : ''}>Toán 8 (Lớp 8)</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label class="field-label" style="display:block;font-size:11.5px;font-weight:600;color:#9ca3af;margin-bottom:5px;text-transform:uppercase;letter-spacing:0.05em;display:flex;align-items:center;gap:4px;">
                                            <svg viewBox="0 0 24 24" width="12" height="12" fill="#9ca3af"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V6h16v12z"/><path d="M6 10h12v2H6zm0 4h8v2H6z"/></svg>
                                            Năm học
                                        </label>
                                        <select id="create-cat-hsg-year" class="nt-select">
                                            <option value="2024-2025">2024 – 2025</option>
                                            <option value="2025-2026" selected>2025 – 2026</option>
                                            <option value="2026-2027">2026 – 2027</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div style="padding:14px 20px 16px; border-top:1px solid #f3f4f6; display:flex; justify-content:flex-end; gap:8px; background:#fafafa;">
                            <button onclick="document.getElementById('modal-create-exam').remove();" style="padding:8px 16px;font-size:13px;font-weight:500;background:#fff;color:#374151;border:1.5px solid #e5e7eb;border-radius:8px;cursor:pointer;transition:all 0.15s;" onmouseover="this.style.borderColor='#d1d5db';this.style.background='#f9fafb'" onmouseout="this.style.borderColor='#e5e7eb';this.style.background='#fff'">Hủy bỏ</button>
                            <button id="btn-confirm-create-exam" style="padding:8px 18px;font-size:13px;font-weight:600;background:linear-gradient(135deg,#1a1a1a,#374151);color:#fff;border:none;border-radius:8px;cursor:pointer;display:flex;align-items:center;gap:7px;box-shadow:0 1px 4px rgba(0,0,0,0.2);transition:all 0.15s;" onmouseover="this.style.transform='translateY(-1px)';this.style.boxShadow='0 4px 12px rgba(0,0,0,0.25)'" onmouseout="this.style.transform='none';this.style.boxShadow='0 1px 4px rgba(0,0,0,0.2)'">
                                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z"/></svg>
                                Tạo Đề
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            document.getElementById('create-exam-name').focus();
            document.getElementById('create-exam-name').select();

            const commonEmojis = ["📄", "📚", "🖊️", "🎓", "📐", "🧠", "💡", "🎯", "🏆", "🌟", "🔥", "✨", "🚀", "📝", "📊", "🧪", "⚙️", "🌍"];
            const defaultIcons = [
                "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e",
                "https://www.notion.so/icons/document_gray.svg",
                "https://www.notion.so/icons/book_gray.svg",
                "https://www.notion.so/icons/edit_gray.svg",
                "https://www.notion.so/icons/folder_gray.svg",
                "https://www.notion.so/icons/target_gray.svg",
                "https://www.notion.so/icons/clipping_gray.svg",
                "https://www.notion.so/icons/compass_gray.svg",
                "https://www.notion.so/icons/inbox_gray.svg",
                "https://www.notion.so/icons/info-alternate_gray.svg",
                "https://www.notion.so/icons/clock_gray.svg",
                "https://www.notion.so/icons/check_gray.svg",
                "https://www.notion.so/icons/settings_gray.svg"
            ];
            
            const iconGrid = document.getElementById('icon-grid');
            const iconPopover = document.getElementById('icon-picker-popover');
            const btnPickIcon = document.getElementById('btn-pick-icon');
            const hiddenIconInput = document.getElementById('create-exam-icon');
            const customIconUrl = document.getElementById('custom-icon-url');

            const setIcon = (val) => {
                hiddenIconInput.value = val;
                if (val.startsWith('http') || val.startsWith('data:')) {
                    btnPickIcon.innerHTML = `<img src="${val}" style="width:22px;height:22px;object-fit:contain;" />`;
                } else {
                    btnPickIcon.innerHTML = val;
                }
                iconPopover.style.display = 'none';
            };

            // Render Emojis
            commonEmojis.forEach(emoji => {
                const btn = document.createElement('div');
                btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; font-size:1.2rem;';
                btn.onmouseover = () => btn.style.background = '#f1f5f9';
                btn.onmouseout = () => btn.style.background = 'transparent';
                btn.innerText = emoji;
                btn.onclick = () => setIcon(emoji);
                iconGrid.appendChild(btn);
            });

            // Render Notion Native SVGs
            defaultIcons.forEach(url => {
                const btn = document.createElement('div');
                btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; background:#f1f5f9;';
                btn.onmouseover = () => btn.style.background = '#e2e8f0';
                btn.onmouseout = () => btn.style.background = '#f1f5f9';
                btn.innerHTML = `<img src="${url}" style="width:18px;height:18px;object-fit:contain;" />`;
                btn.onclick = () => setIcon(url);
                iconGrid.appendChild(btn);
            });

                // Render Custom Icons saved from localStorage
            let savedCustomIcons = [];
            try {
                savedCustomIcons = JSON.parse(localStorage.getItem('nt-custom-icons')) || [];
            } catch(e) {}
            
            savedCustomIcons.forEach(url => {
                const btn = document.createElement('div');
                btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; background:#f1f5f9;';
                btn.onmouseover = () => btn.style.background = '#e2e8f0';
                btn.onmouseout = () => btn.style.background = '#f1f5f9';
                btn.innerHTML = `<img src="${url}" style="width:18px;height:18px;object-fit:contain;" />`;
                btn.onclick = () => setIcon(url);
                iconGrid.appendChild(btn);
            });

            btnPickIcon.onclick = () => {
                iconPopover.style.display = iconPopover.style.display === 'none' ? 'block' : 'none';
            };
            document.getElementById('btn-close-icon-picker').onclick = () => iconPopover.style.display = 'none';
            customIconUrl.addEventListener('input', (e) => {
                const val = e.target.value.trim();
                if (val) setIcon(val);
            });

            document.getElementById('btn-confirm-create-exam').addEventListener('click', () => {
                const defaultExamIcon = "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e";
                const icon = document.getElementById('create-exam-icon').value.trim() || defaultExamIcon;
                const name = document.getElementById('create-exam-name').value.trim() || 'Đề Thi Mới';
                
                const section = (document.getElementById('create-cat-section-val') ? document.getElementById('create-cat-section-val').value : null) || 'kiemtra';
                const manualCat = { section };
                
                let grade = 'Toán 12';
                
                if (section === 'thpt') {
                    manualCat.year = document.getElementById('create-cat-thpt-year').value;
                    manualCat.subcat = document.getElementById('create-cat-thpt-subcat').value;
                    grade = 'Toán 12';
                } else if (section === 'hsg') {
                    manualCat.grade = document.getElementById('create-cat-hsg-grade') ?
                        document.getElementById('create-cat-hsg-grade').value : 'Toán 12';
                    manualCat.year = document.getElementById('create-cat-hsg-year') ?
                        document.getElementById('create-cat-hsg-year').value : '2025-2026';
                    grade = manualCat.grade;
                } else {
                    manualCat.grade = document.getElementById('create-cat-kt-grade').value;
                    manualCat.semester = document.getElementById('create-cat-kt-semester').value;
                    manualCat.period = document.getElementById('create-cat-kt-period').value;
                    grade = manualCat.grade;
                }

                // Save custom icon to localStorage if it's a new URL
                if (icon.startsWith('http') || icon.startsWith('data:')) {
                    if (!defaultIcons.includes(icon) && !savedCustomIcons.includes(icon)) {
                        savedCustomIcons.unshift(icon); // Add to the beginning
                        if (savedCustomIcons.length > 30) savedCustomIcons.pop(); // limit to 30 custom icons
                        localStorage.setItem('nt-custom-icons', JSON.stringify(savedCustomIcons));
                    }
                }

                const newId = 'exam_' + Date.now();
                const newExam = {
                    id: newId,
                    icon: icon,
                    title: name,
                    grade: grade,
                    createdDate: new Date().toISOString(),
                    totalQuestions: 0,
                    questions: [],
                    part1: [], part2: [], part3: [],
                    status: 'Chưa có file',
                    manualCategory: manualCat
                };
                window.storageManager.saveExam(newExam);

                document.getElementById('modal-create-exam').remove();

                // Safely reset search and ensure we are in Vault view
                this.searchQuery = '';
                this.currentPage = 1;

                const searchInput = document.getElementById('search-input');
                if (searchInput) searchInput.value = '';
                const folderSearch = document.getElementById('doc-folder-search');
                if (folderSearch) folderSearch.value = '';

                if (this.currentView !== 'vault') {
                    this.switchView('vault');
                } else {
                    this.renderVaultGrid();
                }

                setTimeout(() => {
                    const newRow = document.querySelector(`.doc-row[data-id="${newId}"]`);
                    if (newRow) newRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);

                this.showToast(`✨ Đã tạo Đề Thi "${name}" thuộc ${grade}!`, '🆕');
            });
        };

        const createProjBtn = document.getElementById('btn-create-proj');
        const createExamBtn = document.getElementById('btn-create-exam');
        if (createProjBtn) createProjBtn.addEventListener('click', handleCreateNewExam);
        if (createExamBtn) createExamBtn.addEventListener('click', handleCreateNewExam);

        // Direct .tex File Import
        const importTexBtn = document.getElementById('btn-import-tex-direct');
        const importOldBtn = document.getElementById('btn-import-vault');
        const fileInput = document.getElementById('file-input-import');

        if (fileInput && (importTexBtn || importOldBtn)) {
            const openDialog = () => fileInput.click();
            if (importTexBtn) importTexBtn.addEventListener('click', openDialog);
            if (importOldBtn) importOldBtn.addEventListener('click', openDialog);

            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;

                let successCount = 0;
                let processed = 0;

                files.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = async (event) => {
                        const content = event.target.result;
                        if (file.name.endsWith('.json')) {
                            const res = window.storageManager.importFromJSONString ? await window.storageManager.importFromJSONString(content) : null;
                            if (res && res.success) {
                                successCount += res.count;
                            } else if (res && !res.success) {
                                window.app.showToast("❌ Lỗi nhập JSON: " + (res.error || "Không xác định"), "⚠️");
                            }
                        } else {
                            // Assume LaTeX .tex or .txt file -> Parse with LaTeXParser
                            if (window.latexParser) {
                                const parsed = window.latexParser.parse(content);
                                if (parsed) {
                                    if (file.name && !parsed.title.includes(file.name)) {
                                        parsed.title = file.name.replace(/\.[^/.]+$/, "") + " (Tải lên từ máy)";
                                    }
                                    window.storageManager.saveExam(parsed, true);
                                    successCount++;
                                }
                            }
                        }
                        processed++;
                        if (processed === files.length) {
                            this.showToast(`📥 Đã nhập và phân tích thành công ${successCount} tệp tài liệu LaTeX!`, "🎉");
                            this.renderVaultGrid();
                            fileInput.value = '';
                        }
                    };
                    reader.readAsText(file);
                });
            });
        }

        // Export Backup JSON
        const exportBtn = document.getElementById('btn-export-vault');
        if (exportBtn) {
            exportBtn.addEventListener('click', async () => {
                if (window.storageManager && window.storageManager.exportDatabaseToJSON) {
                    await window.storageManager.exportDatabaseToJSON();
                } else {
                    const allData = localStorage.getItem("mathstudio_v2_exams_vault") || "[]";
                    const blob = new Blob([allData], { type: "application/json;charset=utf-8" });
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(blob);
                    a.download = `MathStudio_Backup_${new Date().toISOString().slice(0,10)}.json`;
                    a.click();
                }
                this.showToast("📤 Đã sao lưu trọn bộ Kho Đề ra tệp JSON thành công!", "📦");
            });
        }
    }

    showToast(message, icon = "✨", duration = 3500) {
        if (!message) return;

        // Micro-sound support
        if (window.MathStudioAudio) {
            const lowMsg = String(message).toLowerCase();
            const iconStr = String(icon);
            if (iconStr.includes('❌') || iconStr.includes('⚠️') || lowMsg.includes('lỗi') || lowMsg.includes('thất bại')) {
                window.MathStudioAudio.error();
            } else {
                window.MathStudioAudio.success();
            }
        }
        
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            container.setAttribute('role', 'alert');
            container.setAttribute('aria-live', 'polite');
            document.body.appendChild(container);
        }

        // Limit active toasts to avoid screen clutter
        while (container.children.length >= 4) {
            container.removeChild(container.firstChild);
        }

        // Parse Message & Icon
        let cleanMessage = String(message).trim();
        let inferredIcon = icon || "✨";
        let toastType = 'info';

        if (icon === 'success' || icon === 'ok') {
            toastType = 'success';
            inferredIcon = '✓';
        } else if (icon === 'error' || icon === 'danger') {
            toastType = 'error';
            inferredIcon = '✕';
        } else if (icon === 'warning' || icon === 'warn') {
            toastType = 'warning';
            inferredIcon = '⚠️';
        } else if (icon === 'info') {
            toastType = 'info';
            inferredIcon = 'ℹ️';
        }

        // Extract leading emoji from message if present to prevent double-emoji glitch
        const leadingEmojiRegex = /^([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2300}-\u{23FF}\u{2B50}\u{2702}-\u{27B0}\u{FE0F}]+)\s*/u;
        const emojiMatch = cleanMessage.match(leadingEmojiRegex);
        if (emojiMatch) {
            const msgEmoji = emojiMatch[1];
            cleanMessage = cleanMessage.replace(leadingEmojiRegex, '').trim();
            // If caller passed generic or default icon, use the specific emoji from message
            if (!icon || icon === '✨' || icon === '✅' || icon === '✓' || icon === 'success' || icon === 'info') {
                inferredIcon = msgEmoji;
            }
        }

        // Infer Status Type
        const lowerMsg = cleanMessage.toLowerCase();
        if (inferredIcon === '🗑️' || inferredIcon === '🧹' || lowerMsg.includes('đã xóa') || lowerMsg.includes('xóa sạch') || lowerMsg.includes('xóa tài liệu')) {
            toastType = 'delete';
        } else if (inferredIcon === '❌' || inferredIcon === '✕' || toastType === 'error' || lowerMsg.includes('lỗi') || lowerMsg.includes('thất bại')) {
            toastType = 'error';
        } else if (inferredIcon === '⚠️' || toastType === 'warning' || lowerMsg.includes('cảnh báo') || lowerMsg.includes('chưa')) {
            toastType = 'warning';
        } else if (inferredIcon === '✅' || inferredIcon === '✓' || inferredIcon === '🎉' || inferredIcon === '✨' || inferredIcon === '🌸' || inferredIcon === '⚡' || toastType === 'success' || lowerMsg.includes('thành công') || lowerMsg.includes('đã lưu') || lowerMsg.includes('đã thêm') || lowerMsg.includes('đã nạp') || lowerMsg.includes('đã duyệt') || lowerMsg.includes('đã hoàn tác')) {
            toastType = 'success';
        }

        // Generate SVG or Emoji Content
        let iconHtml = '';
        if (inferredIcon === '✓' || inferredIcon === '✅') {
            iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        } else if (inferredIcon === '✕' || inferredIcon === '❌') {
            iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;
        } else if (inferredIcon === '⚠️') {
            iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
        } else if (inferredIcon === '🗑️') {
            iconHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
        } else {
            iconHtml = `<span>${inferredIcon}</span>`;
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${toastType}`;
        toast.innerHTML = `
            <div class="toast-icon-wrap toast-${toastType}">
                ${iconHtml}
            </div>
            <div class="toast-content">
                <span class="toast-text">${cleanMessage}</span>
            </div>
            <button class="toast-close-btn" aria-label="Đóng" title="Đóng">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
            <div class="toast-progress-bar prog-${toastType}" style="animation-duration: ${duration}ms;"></div>
        `;

        // Dismiss logic
        let isDismissed = false;
        const dismissToast = () => {
            if (isDismissed) return;
            isDismissed = true;
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(8px) scale(0.95)';
            toast.style.transition = 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)';
            setTimeout(() => {
                if (toast.parentNode) toast.remove();
            }, 220);
        };

        // Close button click
        const closeBtn = toast.querySelector('.toast-close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                dismissToast();
            });
        }

        // Auto dismiss timer
        let autoTimer = setTimeout(dismissToast, duration);

        // Pause timer on hover, resume on mouse leave
        toast.addEventListener('mouseenter', () => {
            clearTimeout(autoTimer);
            const prog = toast.querySelector('.toast-progress-bar');
            if (prog) prog.style.animationPlayState = 'paused';
        });

        toast.addEventListener('mouseleave', () => {
            const prog = toast.querySelector('.toast-progress-bar');
            if (prog) prog.style.animationPlayState = 'running';
            autoTimer = setTimeout(dismissToast, 1200);
        });

        container.appendChild(toast);
    }
}

// Initialize Application Coordinator once DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    if (window._appInitialized) return;
    window._appInitialized = true;
    window.app = new AppCoordinator();
    window.showToast = (msg, icon, dur) => window.app ? window.app.showToast(msg, icon, dur) : null;
    console.log("🍷 MathStudio Academic Pro Initialized Successfully!");

    // Auto-seed the 39 remaining exams from user's list
    if (!localStorage.getItem('added_39_exams_v1')) {
        const examsToAdd = [
            "Đề Đà Nẵng 2025-2026",
            "Đề Đà Nẵng (lần 3) 2025-2026",
            "Đề Đak Lak (cụm 10) 2025-2026",
            "Đề THPT Chuyên Lương Văn Chánh Đắk Lắk 2025-2026",
            "Đề Điện Biên 2025-2026",
            "Đề Đồng Nai (lần 2) 2025-2026",
            "Đề Đồng Tháp 2025-2026",
            "Đề Gia Lai 2025-2026",
            "Đề Hà Tĩnh 2025-2026",
            "Đề Hải Phòng 2025-2026",
            "Đề Hải Phòng (lần 2) 2025-2026",
            "Đề Huế 2025-2026",
            "Đề Hưng Yên 2025-2026",
            "Đề Hưng Yên (lần 2) 2025-2026",
            "Đề Lâm Đồng 2025-2026",
            "Đề Nghệ An 2025-2026",
            "Đề Nghệ An (đợt 2) 2025-2026",
            "Đề Nghệ An (lần 3) 2025-2026",
            "Đề Nghệ An (lần 4) 2025-2026",
            "Đề Nghệ An (lần 5) 2025-2026",
            "Đề Ninh Bình (lần 3) 2025-2026",
            "Đề Ninh Bình (lần 4) 2025-2026",
            "Đề Phú Thọ lần 2 2025-2026",
            "Đề cụm chuyên Phú Thọ 2025-2026",
            "Đề Quảng Trị 2025-2026",
            "Đề Sơn La lần 2 2025-2026",
            "Đề Sơn La lần 3 2025-2026",
            "Đề Thái Nguyên (đợt 2) 2025-2026",
            "Đề Thanh Hóa (đợt 2) 2025-2026",
            "Đề Tuyên Quang (đợt 2) 2025-2026",
            "Đề Vĩnh Long 2025-2026",
            "Đề Cụm THPT số 1 Hà Nội 2025-2026",
            "Đề THPT Nguyễn Thị Minh Khai (Hà Nội) 2025-2026",
            "Đề THPT Mỹ Đình (Hà Nội) 2025-2026",
            "Đề thi thử tốt nghiệp THPT Nguyễn Thượng Hiền 2025-2026",
            "Đề thi thử tốt nghiệp THPT Chuyên Lê Hồng Phong (TPHCM) 2025-2026",
            "Đề thi thử tốt nghiệp THPT Chuyên Trần Đại Nghĩa (TPHCM) 2025-2026",
            "Đề thi thử tốt nghiệp Phổ Thông Năng Khiếu - Lần 1 (TPHCM) 2025-2026",
            "Đề THPT Nguyễn Khuyến - Lê Thánh Tông (đề 2) 2025-2026",
            "Đề THPT Nguyễn Khuyến - Lê Thánh Tông 2025-2026",
            "Đề THPT Nguyễn Khuyến - Lê Thánh Tông (đề 3) 2025-2026",
            "Đề THPT Nguyễn Khuyến - Lê Thánh Tông (thi thử) 2025-2026",
            "Đề THPT Nguyễn Khuyến - Lê Thánh Tông (thi thử 2) 2025-2026"
        ];
        
        setTimeout(() => {
            if (!window.storageManager) return;
            let existingExams = window.storageManager.getAllExams();
            let defaultIcon = "https://www.notion.so/icons/document_gray.svg";
            const anGiang = existingExams.find(e => e.title.includes("An Giang"));
            if (anGiang && anGiang.icon) {
                defaultIcon = anGiang.icon;
            }

            examsToAdd.reverse().forEach(title => {
                const newId = 'exam_' + Date.now() + '_' + Math.floor(Math.random()*10000);
                const newExam = {
                    id: newId,
                    icon: defaultIcon,
                    title: title,
                    grade: "Toán 12",
                    createdDate: new Date().toISOString(),
                    createdAt: new Date().toLocaleDateString('vi-VN') + ' - ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                    totalQuestions: 0,
                    questions: [],
                    part1: [], part2: [], part3: [],
                    status: 'Chưa có file'
                };
                window.storageManager.saveExam(newExam);
            });
            localStorage.setItem('added_39_exams_v1', 'true');
            // Auto reload to reflect changes
            setTimeout(() => location.reload(), 100);
        }, 1500);
    }

    // Auto-seed missing 8 "Đề Tinh Tú" exams
    if (!localStorage.getItem('added_8_tinh_tu_v1')) {
        const tinhTuExams = [
            "Đề Tinh Tú số 1 2025-2026",
            "Đề Tinh Tú số 2 2025-2026",
            "Đề Tinh Tú số 3 2025-2026",
            "Đề Tinh Tú số 4 2025-2026",
            "Đề Tinh Tú số 5 2025-2026",
            "Đề Tinh Tú số 6 2025-2026",
            "Đề Tinh Tú số 7 2025-2026",
            "Đề Tinh Tú số 8 2025-2026"
        ];
        setTimeout(() => {
            if (!window.storageManager) return;
            let existingExams = window.storageManager.getAllExams();
            let defaultIcon = "https://www.notion.so/icons/document_gray.svg";
            const anGiang = existingExams.find(e => e.title.includes("An Giang"));
            if (anGiang && anGiang.icon) {
                defaultIcon = anGiang.icon;
            }

            tinhTuExams.reverse().forEach(title => {
                const newId = 'exam_' + Date.now() + '_' + Math.floor(Math.random()*10000);
                const newExam = {
                    id: newId,
                    icon: defaultIcon,
                    title: title,
                    grade: "Toán 12",
                    createdDate: new Date().toISOString(),
                    createdAt: new Date().toLocaleDateString('vi-VN') + ' - ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                    totalQuestions: 0,
                    questions: [],
                    part1: [], part2: [], part3: [],
                    status: 'Chưa có file'
                };
                window.storageManager.saveExam(newExam);
            });
            localStorage.setItem('added_8_tinh_tu_v1', 'true');
            setTimeout(() => location.reload(), 100);
        }, 1800);
    }

    // Auto-seed missing 1 "Đề thi chính thức THPTQG năm 2025-2026"
    if (!localStorage.getItem('added_thptqg_2025_v1')) {
        setTimeout(() => {
            if (!window.storageManager) return;
            let existingExams = window.storageManager.getAllExams();
            let defaultIcon = "https://www.notion.so/icons/document_gray.svg";
            const anGiang = existingExams.find(e => e.title.includes("An Giang"));
            if (anGiang && anGiang.icon) {
                defaultIcon = anGiang.icon;
            }

            const newId = 'exam_' + Date.now() + '_' + Math.floor(Math.random()*10000);
            const newExam = {
                id: newId,
                icon: defaultIcon,
                title: "Đề thi chính thức THPTQG năm 2025-2026",
                grade: "Toán 12",
                createdDate: new Date().toISOString(),
                createdAt: new Date().toLocaleDateString('vi-VN') + ' - ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                totalQuestions: 0,
                questions: [],
                part1: [], part2: [], part3: [],
                status: 'Chưa có file'
            };
            window.storageManager.saveExam(newExam);
            localStorage.setItem('added_thptqg_2025_v1', 'true');
            setTimeout(() => location.reload(), 100);
        }, 2000);
    }
}, { once: true });

// UNDO PRELOAD HOOK - Wipes all pending questions and their associated new exams
(function() {
    if (localStorage.getItem('undo_preload_everything_v1')) return;
    
    setTimeout(() => {
        if (!window.storageManager || !window.questionBank) return;
        
        let questions = window.questionBank.getAllQuestions();
        const exams = window.storageManager.getAllExams();
        
        let deletedExamsCount = 0;
        let deletedQuestionsCount = 0;
        
        // 1. Delete ALL pending questions
        const initialQ = questions.length;
        questions = questions.filter(q => q.status !== 'pending');
        deletedQuestionsCount = initialQ - questions.length;
        
        // 2. Identify exams to keep (those that have at least one approved question)
        const keepExamIds = new Set();
        questions.forEach(q => {
            if (q.status === 'approved' || q.status === 'approved_modified' || !q.status) {
                if (q.sourceExamId) keepExamIds.add(q.sourceExamId);
            }
        });
        
        // 3. Delete any exam that is NOT in the keep list AND was created very recently (timestamp > 1785800000000)
        // (to avoid deleting user's freshly created manual empty exams)
        exams.forEach(ex => {
            const ts = ex.id.split('_')[1] ? parseInt(ex.id.split('_')[1]) : 0;
            const createdToday = ts > 1785800000000;
            
            if (!keepExamIds.has(ex.id) && createdToday) {
                window.storageManager.deleteExam(ex.id);
                deletedExamsCount++;
            }
        });
        
        if (deletedQuestionsCount > 0 || deletedExamsCount > 0) {
            window.questionBank.saveAllQuestions(questions);
            window.questionBank.renderSidebarTree();
            window.questionBank.renderQuestionsGrid();
            
            if (window.app) {
                window.app.showToast(`✅ Đã hoàn tác: Xóa ${deletedExamsCount} đề thi và ${deletedQuestionsCount} câu hỏi tải ngầm!`, '🧹');
            }
            setTimeout(() => location.reload(), 1500);
        }
        
        localStorage.setItem('undo_preload_everything_v1', 'true');
    }, 2000);
})();
