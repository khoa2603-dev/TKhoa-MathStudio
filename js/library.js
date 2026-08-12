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

    init() {
        this.renderTree();
        this.renderAll();
        this._bindSidebarSearch();
        this.syncTheme();
    }

    syncTheme() {
        const libView = document.getElementById('view-library');
        if (libView && window.questionBank && typeof window.questionBank.getThemeColors === 'function') {
            const th = window.questionBank.getThemeColors();
            if (th) {
                libView.style.setProperty('--vai-do-tham', th.grad1);
                libView.style.setProperty('--vai-do', th.grad2 || th.grad1);
            }
        }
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

    /* ─── Sidebar Tree ─────────────────────────────────── */

    getExamsData() {
        if (!window.questionBank) return {};
        const questions = window.questionBank.getAllQuestions().filter(q => q.status === 'approved');
        const map = {};
        questions.forEach(q => {
            let srcName = q.citation || "";
            srcName = srcName.replace(/^Nguồn:\s*/i, "").trim();
            let parts = srcName.split('|').map(s => s.trim()).filter(Boolean);
            if (parts.length === 0) {
                if (q.sourceExamId && q.sourceExamId !== 'undefined' && q.sourceExamId !== 'null') {
                    parts = [q.sourceExamId];
                } else {
                    parts = ["Khác (Không rõ nguồn)"];
                }
            }
            parts.forEach(part => {
                part = part.replace(/(?:\s*[\-\(]?\s*Câu\s*\d+\s*[\)]?)$/i, "").trim();
                if (!map[part]) {
                    let yearMatch = part.match(/\b(202[0-9])\b/);
                    let group = "Năm khác";
                    if (yearMatch) {
                        let y = parseInt(yearMatch[1]);
                        group = `${y - 1}-${y}`;
                    }
                    map[part] = { name: part, group: group, count: 0, id: q.sourceExamId || part };
                }
                map[part].count++;
            });
        });
        
        const grouped = {};
        Object.values(map).forEach(exam => {
            if (!grouped[exam.group]) grouped[exam.group] = [];
            grouped[exam.group].push(exam);
        });
        
        Object.keys(grouped).forEach(k => {
            grouped[k].sort((a,b) => a.name.localeCompare(b.name));
        });
        
        return grouped;
    }

    renderExamTree() {
        const treeContainer = document.getElementById('lib-tree-container');
        if (!treeContainer) return;

        const data = this.getExamsData();
        const sq = this.searchQuery.toLowerCase();
        let html = '';

        const groups = Object.keys(data).sort().reverse();
        
        groups.forEach((groupName, index) => {
            let examsHtml = '';
            let groupHasMatch = false;
            
            data[groupName].forEach(exam => {
                if (sq && !exam.name.toLowerCase().includes(sq) && !groupName.toLowerCase().includes(sq)) return;
                groupHasMatch = true;
                
                examsHtml += `
                <li class="nut-dang" style="margin-top: 6px;">
                    <button type="button" class="hang-cay hang-dang w-full" style="padding: 10px 12px; display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: left; border-radius: 6px; border: 1px solid #e5e7eb; background: #fff;"
                            onclick="event.stopPropagation(); window.libraryManager.selectExam('${exam.name.replace(/'/g, "\\'")}', this)">
                        <span class="text-[0.88rem] leading-snug flex-1" style="font-size: 0.88rem; font-weight: 500;">${exam.name}</span>
                        <span class="tabular-nums shrink-0" style="color: var(--vai-do); opacity: 0.8; font-size: 0.82rem; font-weight: 700; background: #fef2f2; padding: 2px 6px; border-radius: 4px;">${exam.count}</span>
                    </button>
                </li>`;
            });
            
            if (!groupHasMatch) return;
            
            html += `
            <details class="nut-chuong" style="margin-top: ${index === 0 ? '0.75rem' : '1.5rem'};" ${sq || index === 0 ? 'open' : ''}>
                <summary class="cursor-pointer list-none" style="list-style:none;">
                    <div class="hang-cay hang-chuong flex w-full items-baseline gap-3 px-2 py-2" style="border-radius: 4px; border-bottom: 2px solid var(--nhu-vang);">
                        <span class="min-w-0 flex-1 leading-snug" style="font-size: 1rem; font-weight: 700; color: var(--vai-do);">${groupName}</span>
                        <span style="font-size: 0.75rem; color: #64748b;">▾</span>
                    </div>
                </summary>
                <ul style="list-style: none; padding: 0 0.5rem; margin: 0;">${examsHtml}</ul>
            </details>`;
        });
        
        treeContainer.innerHTML = html || '<div style="padding: 1rem; color: #aaa; font-size: 0.9rem;">Không tìm thấy đề thi phù hợp</div>';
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
                                    <li class="nut-dang" style="margin-top: 3px; margin-left: 1.5rem;">
                                        <button type="button" class="hang-cay hang-dang w-full" style="padding: 8px 16px; display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: left; border-radius: 4px;"
                                                onclick="event.stopPropagation(); window.libraryManager.selectNode('${grade}', '${chapName}', '${lessonName}', '${formName}', this)">
                                            <span class="text-[0.88rem] leading-snug flex-1" style="font-size: 0.88rem;">${formName}</span>
                                            <span class="tabular-nums shrink-0" style="color: var(--vai-do); opacity: 0.8; font-size: 0.82rem; font-weight: 700;">${count}</span>
                                        </button>
                                    </li>`;
                                });
                            }

                            const lessonCount = lessonData.count || 0;
                            lessonHtml += `
                            <details class="nut-bai" style="margin-top: 12px; margin-left: 1rem;">
                                <summary class="cursor-pointer list-none" style="list-style:none;">
                                    <div class="hang-cay hang-bai flex w-full items-baseline gap-2 px-3 py-1 text-left leading-snug"
                                         style="font-size: 0.9rem; font-weight: 600; border-radius: 4px;"
                                         onclick="window.libraryManager.selectNode('${grade}', '${chapName}', '${lessonName}', null, this)">
                                        <span class="min-w-0 flex-1" style="text-wrap: pretty;">${lessonName}</span>
                                        <span style="color: var(--vai-do); opacity: 0.7; font-size: 0.8rem; font-weight: 700; flex-shrink: 0;">${lessonCount}</span>
                                    </div>
                                </summary>
                                <ul style="list-style: none; padding: 0; margin: 0;">${formHtml}</ul>
                            </details>`;
                        });
                    }

                    if (!chapHasMatch) return;
                    gradeHasMatch = true;

                    chapHtml += `
                    <details class="nut-chuong" style="margin-top: 10px;" ${sq ? 'open' : ''}>
                        <summary class="cursor-pointer list-none" style="list-style:none;">
                            <div class="hang-cay hang-chuong flex w-full items-baseline gap-3 px-2 py-2"
                                 onclick="window.libraryManager.selectNode('${grade}', '${chapName}', null, null, this)"
                                 style="border-radius: 4px;">
                                <span class="so-chuong shrink-0" style="font-size: 0.76rem; font-weight: 700; font-family: monospace;">${romanChap}</span>
                                <span class="min-w-0 flex-1 leading-snug" style="font-size: 0.9rem; font-weight: 600; text-wrap: pretty;">${displayChapName}</span>
                            </div>
                        </summary>
                        <div class="khoi-bai pb-3" style="padding-left: 2.5rem; padding-right: 0.5rem;">${lessonHtml}</div>
                    </details>`;
                });
            }

            if (!gradeHasMatch) return;

            html += `
            <section class="nut-lop" style="margin-top: ${index === 0 ? '0.75rem' : '2.5rem'};">
                <h2 style="border-bottom: 0; position: sticky; top: 44px; z-index: 2; background: var(--giay); margin: 0; padding: 0;">
                    <button type="button" class="hang-cay flex w-full items-baseline text-left font-bold"
                            style="font-size: 1.3rem; color: var(--vai-do); padding: 10px 4px 6px;"
                            onclick="window.libraryManager.selectNode('${grade}', null, null, null, this)">
                        <span class="flex-1">${displayGrade}</span>
                    </button>
                    <div style="height: 3px; background: var(--nhu-vang);"></div>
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

    selectExam(examName, btnEl) {
        this.currentExamFilter = examName;
        this.currentFilter = null;
        this.currentPage = 1;

        document.querySelectorAll('#lib-tree-container .dang-mo').forEach(el => el.classList.remove('dang-mo'));
        if (btnEl) {
            btnEl.parentElement.classList.add('dang-mo');
        }

        this.renderAll();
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
        if (!window.questionBank) return [];
        let filtered = (typeof window.questionBank.getAllQuestions === 'function' ? window.questionBank.getAllQuestions() : []).filter(q => q.status === 'approved');

        if (this.sidebarTab === 'dang' && this.currentFilter) {
            if (this.currentFilter.grade) filtered = filtered.filter(q => q.grade === this.currentFilter.grade);
            if (this.currentFilter.chapter) filtered = filtered.filter(q => q.chapter === this.currentFilter.chapter);
            if (this.currentFilter.lesson) filtered = filtered.filter(q => q.lesson === this.currentFilter.lesson);
            if (this.currentFilter.form) filtered = filtered.filter(q => q.form === this.currentFilter.form);
        } else if (this.sidebarTab === 'de' && this.currentExamFilter) {
            filtered = filtered.filter(q => {
                let srcName = q.citation || "";
                srcName = srcName.replace(/^Nguồn:\s*/i, "").trim();
                let parts = srcName.split('|').map(s => s.trim()).filter(Boolean);
                if (parts.length === 0) {
                    if (q.sourceExamId && q.sourceExamId !== 'undefined' && q.sourceExamId !== 'null') {
                        parts = [q.sourceExamId];
                    } else {
                        parts = ["Khác (Không rõ nguồn)"];
                    }
                }
                let match = false;
                parts.forEach(part => {
                    part = part.replace(/(?:\s*[\-\(]?\s*Câu\s*\d+\s*[\)]?)$/i, "").trim();
                    if (part === this.currentExamFilter) match = true;
                });
                return match;
            });
        }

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

        container.innerHTML = tabs.map(t => `
            <button class="lib-type-tab ${this.currentType === t.type ? 'active' : ''}"
                    data-type="${t.type}"
                    onclick="window.libraryManager.setTypeFilter('${t.type}')">
                ${t.label}${counts[t.type] ? ` <span style="font-size:0.75rem; opacity:0.7;">${counts[t.type]}</span>` : ''}
            </button>
        `).join('');
    }

    getFilteredQuestionsIgnoreType() {
        if (!window.questionBank) return [];
        let filtered = (typeof window.questionBank.getAllQuestions === 'function' ? window.questionBank.getAllQuestions() : []).filter(q => q.status === 'approved');
        if (this.currentFilter) {
            if (this.currentFilter.grade) filtered = filtered.filter(q => q.grade === this.currentFilter.grade);
            if (this.currentFilter.chapter) filtered = filtered.filter(q => q.chapter === this.currentFilter.chapter);
            if (this.currentFilter.lesson) filtered = filtered.filter(q => q.lesson === this.currentFilter.lesson);
            if (this.currentFilter.form) filtered = filtered.filter(q => q.form === this.currentFilter.form);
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
                    <div style="margin-top: 6px; font-size: 0.82rem; opacity: 0.6;">Hãy thêm câu hỏi vào ngân hàng trước.</div>
                </div>`;
            return;
        }

        let html = '';
        page.forEach((q, idx) => {
            const globalIdx = start + idx + 1;
            const isSelected = this.selectedQuestions.has(q.id);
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

            const typeBadge = {
                MCQ: { label: 'TN', bg: '#e0e7ff', color: '#3730a3' },
                TABULAR: { label: 'Đ/S', bg: '#d1fae5', color: '#065f46' },
                SHORT: { label: 'TL', bg: '#fef3c7', color: '#92400e' },
                ESSAY: { label: 'TL', bg: '#f1f5f9', color: '#475569' },
            }[q.type] || { label: '?', bg: '#f1f5f9', color: '#475569' };

            const levelBadge = {
                "Nhận biết": { bg: '#dcfce7', color: '#166534' },
                "Thông hiểu": { bg: '#fef9c3', color: '#854d0e' },
                "Vận dụng": { bg: '#ffedd5', color: '#9a3412' },
                "Vận dụng cao": { bg: '#fee2e2', color: '#991b1b' },
            }[q.level];
            const levelHtml = levelBadge ? `<span style="font-size: 0.65rem; padding: 2px 6px; border-radius: 4px; background: ${levelBadge.bg}; color: ${levelBadge.color}; font-weight: bold; margin-left: 6px; border: 1px solid currentColor;">${q.level}</span>` : '';

            html += `
            <div class="the-cau" data-chon="${isSelected ? '1' : '0'}" data-id="${q.id}"
                 onclick="window.libraryManager.toggleSelect('${q.id}', this)">
                <div class="lib-card-header">
                    <span class="lib-card-header-title">Câu ${globalIdx}/${total} <span style="opacity:0.4; margin: 0 4px;">|</span> ${shortTitle}${levelHtml}</span>
                    <div class="lib-card-checkbox" onclick="event.stopPropagation(); window.libraryManager.toggleSelect('${q.id}', this.closest('.the-cau'))">
                        <svg class="lib-card-checkbox-icon" viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2 6l3 3 5-5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" style="fill:none; stroke: #48071B;"/>
                        </svg>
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
        
        const levelBadge = {
            "Nhận biết": { bg: '#dcfce7', color: '#166534' },
            "Thông hiểu": { bg: '#fef9c3', color: '#854d0e' },
            "Vận dụng": { bg: '#ffedd5', color: '#9a3412' },
            "Vận dụng cao": { bg: '#fee2e2', color: '#991b1b' },
        }[q.level];
        const levelHtml = levelBadge ? `<span style="font-size: 0.75rem; padding: 2px 8px; border-radius: 4px; background: ${levelBadge.bg}; color: ${levelBadge.color}; font-weight: bold; margin-left: 8px; border: 1px solid currentColor; vertical-align: text-bottom;">${q.level}</span>` : '';
        const shortTitle = `CÂU ${globalIdx} / ${total} <span style="opacity:0.4; margin: 0 8px;">|</span> ${source}${levelHtml}`;

        const prevId = globalIdx > 1 ? filtered[globalIdx - 2].id : null;
        const nextId = globalIdx < total ? filtered[globalIdx].id : null;

        let processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(q.content || '') : (q.content || '');
        const defaultIcon = 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e';
        const iconUrl = localStorage.getItem('nt-question-icon-url') || defaultIcon;
        processedContent = `<span style="margin-right: 6px;"><img src="${iconUrl}" onerror="this.src='${defaultIcon}'" style="width:1.25em; height:1.25em; vertical-align:-0.25em;" alt="icon" /></span>` + processedContent;
        let rawSol = q.solution || 'Học sinh phân tích giả thiết và tính toán chi tiết để ra đáp số phù hợp với điều kiện đề bài.';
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
            // 2-column flex layout with teal circled labels to match the grid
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
        if (processedSolution) {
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

        const overlay = document.createElement('div');
        overlay.className = 'library-modal-overlay the-gioi-so-tra-cuu';
        
        if (window.questionBank && typeof window.questionBank.getThemeColors === 'function') {
            const th = window.questionBank.getThemeColors();
            if (th) {
                overlay.style.setProperty('--vai-do-tham', th.grad1);
                overlay.style.setProperty('--vai-do', th.grad2 || th.grad1);
            }
        }
        
        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

        overlay.innerHTML = `
        <div class="library-modal-content">
            <div class="library-modal-header">
                <span>${shortTitle}</span>
                <button class="library-modal-close" onclick="this.closest('.library-modal-overlay').remove()">ĐÓNG</button>
            </div>
            <div class="library-modal-body">
                <div style="font-size: 1.05rem; line-height: 1.75;">${processedContent}</div>
                ${optionsHtml}
                ${solHtml}
            </div>
            <div class="library-modal-footer">
                <div style="display:flex; align-items:center; gap: 16px;">
                    <button style="background:transparent; border:none; color:#9ca3af; cursor:pointer; font-size:0.85rem; letter-spacing: 0.08em; padding:0;">Báo cáo lỗi</button>
                    <button style="background:transparent; border:none; color:#14b8a6; cursor:pointer; font-size:0.85rem; font-weight:700; padding:0; display:flex; align-items:center; gap:4px; transition:color 0.2s;" onmouseover="this.style.color='#0d9488'" onmouseout="this.style.color='#14b8a6'" onclick="document.querySelector('.library-modal-overlay').remove(); window.libraryManager.jumpToQuestionInBank('${qId}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
                        Sửa code
                    </button>
                </div>
                <div style="display:flex; gap: 28px; color: #6b7280; font-size: 0.9rem;">
                    <button style="background:transparent; border:none; color:inherit; cursor:pointer; ${!prevId ? 'opacity:0.35;' : ''}" onclick="${prevId ? `document.querySelector('.library-modal-overlay').remove(); window.libraryManager.openDetail('${prevId}')` : ''}" ${!prevId ? 'disabled' : ''}>&larr; trước</button>
                    <button style="background:transparent; border:none; color:inherit; cursor:pointer; ${!nextId ? 'opacity:0.35;' : ''}" onclick="${nextId ? `document.querySelector('.library-modal-overlay').remove(); window.libraryManager.openDetail('${nextId}')` : ''}" ${!nextId ? 'disabled' : ''}>sau &rarr;</button>
                </div>
                <button class="library-btn-primary" id="lib-modal-toggle-btn" style="flex-shrink: 0;"
                        onclick="window.libraryManager.toggleSelectFromModal('${qId}', this)">
                    ${isSelected ? 'Bỏ chọn câu này' : 'Chọn câu'}
                </button>
            </div>
        </div>`;

        document.body.appendChild(overlay);
        if (window.MathJax) window.MathJax.typesetPromise([overlay]).catch(console.error);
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
    }
}

window.libraryManager = new LibraryManager();

document.addEventListener('DOMContentLoaded', () => {
    window.libraryManager.init();
});
