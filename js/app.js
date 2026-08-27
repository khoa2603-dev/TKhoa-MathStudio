/**
 * MathStudio V2 - Main Application Coordinator & SPA Routing Engine (Academic Pro)
 * Coordinates Document Repository rows, inline instant renaming, 3-tier Question Bank routing,
 * multi-file .tex upload, dynamic pagination, and theme switching (Light Academic / Dark Mode).
 */
class AppCoordinator {
    constructor() {
        this.currentView = 'vault';
        this.currentGradeFilter = 'ALL';
        this.searchQuery = '';
        this.currentPage = 1;
        this.itemsPerPage = 7;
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

        document.querySelectorAll('.app-view').forEach(view => {
            view.classList.remove('active');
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
            this.currentView = targetViewId;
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

    /**
     * Renders Document Repository Row Table with Pagination,
     * Inline Renaming, and expandable PDF toggle panel.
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

        // Filter by selected Grade
        const filtered = allExams.filter(exam => {
            if (!exam) return false;
            if (!exam.title && exam.name) exam.title = exam.name;
            if (!exam.title) return false;

            const examGrade = getNormGrade(exam.grade);
            const isAllTab = (!this.currentGradeFilter || this.currentGradeFilter === 'ALL');
            const targetGrade = isAllTab ? 'ALL' : getNormGrade(this.currentGradeFilter);
            const matchesGrade = isAllTab || (examGrade === targetGrade);
            
            const safeTitle = (exam.title || '').toLowerCase();
            const safeSearch = (this.searchQuery || '').toLowerCase();
            
            const matchesSearch = !safeSearch ||
                safeTitle.includes(safeSearch) ||
                (exam.tags && exam.tags.some(t => t.toLowerCase().includes(safeSearch))) ||
                (exam.part1 && exam.part1.some(q => (q.content || '').toLowerCase().includes(safeSearch))) ||
                (exam.questions && exam.questions.some(q => (q.content || '').toLowerCase().includes(safeSearch)));
            return matchesGrade && matchesSearch;
        });

        grid.innerHTML = '';
        if (filtered.length === 0) {
            grid.innerHTML = `<div style="text-align:center; padding: 5rem 1rem; color:#64748b; font-size:1.15rem; background: var(--bg-surface); border-radius: 12px; border: 1px dashed var(--border-color);">
                📭 Không tìm thấy tài liệu nào khớp với từ khóa.<br>
                <button class="btn-wine-primary" onclick="document.getElementById('file-input-import').click()" style="margin-top:16px;">+ Tải lên file .tex ngay</button>
            </div>`;
            if (paginationContainer) paginationContainer.innerHTML = '';
            return;
        }

        // Pagination slicing
        const totalPages = Math.ceil(filtered.length / this.itemsPerPage);
        if (this.currentPage > totalPages) this.currentPage = 1;
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const pageItems = filtered.slice(startIndex, startIndex + this.itemsPerPage);

        // Render rows with expandable PDF panel (Strict 2-Frame Toggle View)
        pageItems.forEach((exam, idx) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'notion-exam-card';
            wrapper.style.cssText = 'background: #fff; border: 1px solid var(--nt-border); border-radius: 8px; margin-bottom: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); transition: box-shadow 0.2s, border-color 0.2s;';
            wrapper.onmouseover = () => { wrapper.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; wrapper.style.borderColor = '#d1d5db'; };
            wrapper.onmouseout = () => { wrapper.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)'; wrapper.style.borderColor = 'var(--nt-border)'; };

            const statusText = exam.status || 'Đã giải';
            const hasPdfExam = window.storageManager.hasPdf(exam.id, 'exam');
            const hasPdfSol  = window.storageManager.hasPdf(exam.id, 'solution');
            const hasTex     = !!(exam.rawTex || (exam.part1 && exam.part1.length > 0) || exam.totalQuestions > 0);

            const gradeVal = exam.grade || 'Toán 12';
            let badgeBg = '#ffe4e6', badgeColor = '#be123c', badgeBorder = '#fda4af', gradeIcon = '📕';
            if (gradeVal === 'Toán 9') { badgeBg = '#fef3c7'; badgeColor = '#b45309'; badgeBorder = '#fcd34d'; gradeIcon = '📙'; }
            else if (gradeVal === 'Toán 10') { badgeBg = '#dbeafe'; badgeColor = '#1e40af'; badgeBorder = '#93c5fd'; gradeIcon = '📘'; }
            else if (gradeVal === 'Toán 11') { badgeBg = '#dcfce7'; badgeColor = '#15803d'; badgeBorder = '#86efac'; gradeIcon = '📗'; }

            wrapper.innerHTML = `
                <!-- Main Row (Chevron + Grade Selector Dropdown + Title + Instant File Status Badges) -->
                <div class="doc-row" data-id="${exam.id}" style="padding: 14px 16px; display: flex; align-items: center; justify-content: space-between; cursor: pointer; gap: 16px; border: none; box-shadow: none; background: transparent;">
                    <div class="doc-row-left" style="display: flex; align-items: center; gap: 14px; flex: 1; min-width: 0;">
                        <button class="doc-toggle-btn btn-toggle-head" data-id="${exam.id}" title="Mở gói 3 khung Đề thi, Lời giải & Mã TeX" style="background: rgba(165, 28, 48, 0.08); border: 1px solid rgba(165, 28, 48, 0.25); color: #A51C30; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0; transition: all 0.25s ease;">
                            <span class="toggle-chevron" style="font-size: 0.75rem; transition: transform 0.3s ease; display: inline-block;">▶</span>
                        </button>
                        
                        <div style="position: relative; flex-shrink: 0;">
                            <select class="exam-grade-select" data-id="${exam.id}" title="Chuyển đổi Khối lớp cho Đề thi này" style="background: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 13px; font-weight: 600; padding: 4px 24px 4px 8px; border-radius: 6px; cursor: pointer; outline: none; appearance: none; -webkit-appearance: none; transition: all 0.2s;">
                                <option value="Toán 9" ${gradeVal === 'Toán 9' ? 'selected' : ''}>Khối 9</option>
                                <option value="Toán 10" ${gradeVal === 'Toán 10' ? 'selected' : ''}>Khối 10</option>
                                <option value="Toán 11" ${gradeVal === 'Toán 11' ? 'selected' : ''}>Khối 11</option>
                                <option value="Toán 12" ${gradeVal === 'Toán 12' ? 'selected' : ''}>Khối 12</option>
                            </select>
                            <span style="position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 0.65rem; color: ${badgeColor}; pointer-events: none;">▼</span>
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
                    <div style="display: flex; justify-content: flex-end; gap: 14px; margin-top: 14px; padding-top: 10px; border-top: 1px solid #f1f5f9;">
                        <button class="btn-doc-action btn-edit-exam" data-id="${exam.id}" style="background:transparent; border:none; color:#64748b; font-size:0.82rem; font-weight:600; cursor:pointer;">✍️ Soạn Studio</button>
                        <button class="btn-doc-action btn-export-tex" data-id="${exam.id}" style="background:transparent; border:none; color:#64748b; font-size:0.82rem; font-weight:600; cursor:pointer;">📥 Tải .tex</button>
                        <button class="btn-doc-action btn-delete-exam" data-id="${exam.id}" style="background:transparent; border:none; color:#ef4444; font-size:0.82rem; font-weight:600; cursor:pointer;">🗑️ Xóa đề</button>
                    </div>
                </div>
            `;
            grid.appendChild(wrapper);
        });

        this.bindDocumentEvents(grid);
        this.renderPaginationControls(totalPages, paginationContainer);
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
                    chevron.textContent = '▼';
                    chevron.style.transform = 'rotate(180deg)';
                }
            } else {
                // Close panel
                panel.classList.add('hidden');
                panel.style.display = 'none';
                if (wrapper) wrapper.classList.remove('row-expanded');
                if (chevron) {
                    chevron.textContent = '▶';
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
                <div id="modal-create-exam" style="position:fixed; top:0; left:0; right:0; bottom:0; z-index:999999; display:flex; align-items:center; justify-content:center; background:rgba(15,23,42,0.65); backdrop-filter:blur(6px); animation:fadeIn 0.2s ease;">
                    <div style="background:#ffffff; width:90%; max-width:400px; border-radius:12px; overflow:hidden; box-shadow:0 10px 25px rgba(0,0,0,0.2); display:flex; flex-direction:column;">
                        <div style="background:#f8fafc; border-bottom:1px solid #e2e8f0; padding:16px 20px; display:flex; align-items:center; justify-content:space-between;">
                            <h3 style="margin:0; font-size:1.15rem; font-weight:700; color:#0f172a;">Tạo Đề Mới</h3>
                            <button onclick="document.getElementById('modal-create-exam').remove();" style="background:transparent; border:none; color:#64748b; font-size:1.25rem; cursor:pointer;">&times;</button>
                        </div>
                        <div style="padding: 20px; display: flex; flex-direction: column; gap: 16px;">
                            <div style="display: flex; gap: 12px; align-items: flex-end;">
                                <div style="width: 80px; position:relative;">
                                    <label style="display:block; font-weight:600; font-size:0.9rem; color:#475569; margin-bottom:6px;">Icon</label>
                                    <div id="btn-pick-icon" style="width:100%; height:42px; border:1px solid #cbd5e1; border-radius:6px; display:flex; align-items:center; justify-content:center; background:#fff; cursor:pointer; font-size:1.4rem;">📄</div>
                                    <input type="hidden" id="create-exam-icon" value="📄">
                                    <div id="icon-picker-popover" style="display:none; position:absolute; top:100%; left:0; width:260px; background:#fff; border:1px solid #cbd5e1; border-radius:8px; box-shadow:0 10px 15px -3px rgba(0,0,0,0.1); padding:10px; z-index:100; margin-top:4px;">
                                        <div style="font-size:0.8rem; color:#64748b; font-weight:600; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                                            <span>Chọn Icon</span>
                                            <button id="btn-close-icon-picker" style="border:none; background:transparent; cursor:pointer; color:#94a3b8;">&times;</button>
                                        </div>
                                        <div style="margin-bottom:8px;">
                                            <input type="text" id="custom-icon-url" placeholder="Dán link icon/ảnh vào đây..." style="width:100%; padding:6px 8px; border:1px solid #e2e8f0; border-radius:4px; font-size:0.85rem;">
                                        </div>
                                        <div id="icon-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; max-height:160px; overflow-y:auto; padding-right:4px;">
                                        </div>
                                    </div>
                                </div>
                                <div style="flex: 1;">
                                    <label style="display:block; font-weight:600; font-size:0.9rem; color:#475569; margin-bottom:6px;">Tên Đề Thi</label>
                                    <input type="text" id="create-exam-name" value="Đề Thi Mới - ${defaultGrade}" style="width:100%; padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.95rem;">
                                </div>
                            </div>
                            <div>
                                <label style="display:block; font-weight:600; font-size:0.9rem; color:#475569; margin-bottom:6px;">Khối</label>
                                <select id="create-exam-grade" style="width:100%; padding:8px 12px; border:1px solid #cbd5e1; border-radius:6px; font-size:0.95rem;">
                                    <option value="Toán 12" ${defaultGrade === 'Toán 12' ? 'selected' : ''}>Toán 12</option>
                                    <option value="Toán 11" ${defaultGrade === 'Toán 11' ? 'selected' : ''}>Toán 11</option>
                                    <option value="Toán 10" ${defaultGrade === 'Toán 10' ? 'selected' : ''}>Toán 10</option>
                                    <option value="Toán 9" ${defaultGrade === 'Toán 9' ? 'selected' : ''}>Toán 9</option>
                                </select>
                            </div>
                        </div>
                        <div style="padding:16px 20px; background:#f8fafc; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:10px;">
                            <button onclick="document.getElementById('modal-create-exam').remove();" style="padding:6px 14px; background:#fff; color:#475569; font-weight:600; font-size:0.9rem; border:1px solid #cbd5e1; border-radius:6px; cursor:pointer;">Hủy</button>
                            <button id="btn-confirm-create-exam" style="padding:6px 16px; background:#6D28D9; color:#fff; font-weight:600; font-size:0.9rem; border:none; border-radius:6px; cursor:pointer;">Tạo Đề</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
            document.getElementById('create-exam-name').focus();
            document.getElementById('create-exam-name').select();

            const commonEmojis = ["📄", "📚", "🖊️", "🎓", "📐", "🧠", "💡", "🎯", "🏆", "🌟", "🔥", "✨", "🚀", "📝", "📊", "🧪", "⚙️", "🌍"];
            const defaultIcons = [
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
                const icon = document.getElementById('create-exam-icon').value.trim() || '📄';
                const name = document.getElementById('create-exam-name').value.trim() || 'Đề Thi Mới';
                const grade = document.getElementById('create-exam-grade').value;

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
                    status: 'Chưa có file'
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
