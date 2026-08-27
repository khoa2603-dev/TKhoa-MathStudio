/**
 * MathStudio V2 - LocalStorage Manager & Sample Vault Seeder (Academic Pro Edition)
 * Manages saving/loading LaTeX exam documents with interactive inline renaming, multi-file import,
 * and status tags ("Đã giải", timestamps) precisely aligned with Teacher Khoa 2025 workflows.
 */
class StorageManager {
    constructor() {
        this.EXAMS_KEY = "mathstudio_v2_exams_vault";
        this.RESULTS_KEY = "mathstudio_v2_user_results";
        this.PDF_REGISTRY_KEY = "mathstudio_v2_pdf_registry";
        this.db = null;
        this.examsCache = []; // Memory cache for exams
        this.examsLoaded = false;
        try {
            this.pdfRegistry = JSON.parse(localStorage.getItem(this.PDF_REGISTRY_KEY)) || {};
        } catch(e) {
            this.pdfRegistry = {};
        }
        this.initVault();
    }

    initIDB() {
        return new Promise((resolve, reject) => {
            if (this.db) { resolve(this.db); return; }
            const request = indexedDB.open("MathStudioPDFDB", 1);
            request.onerror = (e) => reject(e);
            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };
            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains("pdfs")) {
                    db.createObjectStore("pdfs");
                }
            };
        });
    }

    async idbSet(key, value) {
        const db = await this.initIDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction("pdfs", "readwrite");
            const store = tx.objectStore("pdfs");
            const req = store.put(value, key);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    async idbGet(key) {
        const db = await this.initIDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction("pdfs", "readonly");
            const store = tx.objectStore("pdfs");
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    }

    async idbRemove(key) {
        const db = await this.initIDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction("pdfs", "readwrite");
            const store = tx.objectStore("pdfs");
            const req = store.delete(key);
            req.onsuccess = () => resolve(true);
            req.onerror = () => reject(req.error);
        });
    }

    async initVault() {
        // Load exams from IndexedDB
        let ex = await this.idbGet(this.EXAMS_KEY);
        let fromLocal = false;
        
        if (!ex) {
            const existing = localStorage.getItem(this.EXAMS_KEY);
            ex = existing ? JSON.parse(existing) : [];
            fromLocal = true;
        }

        if (!ex || ex.length === 0) {
            this.examsCache = [];
            this.examsLoaded = true;
            if (window.app && typeof window.app.renderVaultGrid === 'function') {
                window.app.renderVaultGrid();
            }
            return;
        }

        this.examsCache = ex;
        this.examsLoaded = true;

        if (fromLocal && ex.length > 0) {
            await this.idbSet(this.EXAMS_KEY, ex);
            localStorage.removeItem(this.EXAMS_KEY);
            console.log("[StorageManager] Migrated exams to IndexedDB");
        }

        if (window.app && typeof window.app.renderVaultGrid === 'function') {
            window.app.renderVaultGrid();
        }
        
        // Migrate old PDFs from localStorage to IndexedDB to free up 5MB quota
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith('pdf_exam_') || key.startsWith('pdf_solution_'))) {
                try {
                    const raw = localStorage.getItem(key);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        await this.idbSet(key, parsed);
                        this.pdfRegistry[key] = true;
                        localStorage.setItem(this.PDF_REGISTRY_KEY, JSON.stringify(this.pdfRegistry));
                        localStorage.removeItem(key);
                        i--; // Adjust index since we removed an item
                        console.log(`[StorageManager] Migrated ${key} to IndexedDB`);
                    }
                } catch(e) {
                    console.error("Migration error for", key, e);
                }
            }
        }
    }

    getAllExams() {
        try {
            const list = this.examsCache || [];
            if (!list || list.length === 0) {
                return [];
            }
            let modified = false;
            list.forEach((ex, i) => {
                // Ensure title exists
                if (!ex.title && ex.name) {
                    ex.title = ex.name;
                    modified = true;
                }

                // Ensure grade exists and is normalized
                if (!ex.grade || ex.grade.includes("Khối") || ex.grade.includes("Lớp")) {
                    const str = ((ex.grade || '') + ' ' + (ex.title || '') + ' ' + (ex.tags || []).join(' ')).toLowerCase();
                    if (str.includes(" 9") || str.includes("lớp 9") || str.includes("khối 9") || str.includes("thcs") || str.includes("vào 10")) {
                        ex.grade = "Toán 9";
                    } else if (str.includes("10") || str.includes("lớp 10") || str.includes("khối 10")) {
                        ex.grade = "Toán 10";
                    } else if (str.includes("11") || str.includes("lớp 11") || str.includes("khối 11")) {
                        ex.grade = "Toán 11";
                    } else {
                        ex.grade = "Toán 12";
                    }
                    modified = true;
                }

                // Ensure parts exist if questions array is present
                if ((!ex.part1 || ex.part1.length === 0) && Array.isArray(ex.questions) && ex.questions.length > 0) {
                    ex.part1 = ex.questions.filter(q => q.type === 'MCQ' || q.type === 'TN');
                    ex.part2 = ex.questions.filter(q => q.type === 'TABULAR' || q.type === 'TF' || q.type === 'D/S');
                    ex.part3 = ex.questions.filter(q => q.type === 'SHORT' || q.type === 'TLN');
                    ex.part4 = ex.questions.filter(q => q.type === 'ESSAY' || q.type === 'TL');
                    ex.totalQuestions = ex.questions.length;
                    modified = true;
                }
                
                // Đồng bộ và giữ nguyên dữ liệu mã gốc rawLatex
                ['part1', 'part2', 'part3', 'part4'].forEach(p => {
                    if (ex[p] && Array.isArray(ex[p])) {
                        ex[p].forEach(q => {
                            if (q.rawLatex && window.questionBank && typeof window.questionBank.parseRawQuestionCode === 'function') {
                                const parsed = window.questionBank.parseRawQuestionCode(q.rawLatex, q);
                                if (parsed && parsed.correctValue !== undefined && q.correctValue !== parsed.correctValue) {
                                    q.correctValue = parsed.correctValue;
                                    modified = true;
                                }
                            }
                        });
                    }
                });
            });
            if (modified) {
                this.idbSet(this.EXAMS_KEY, list).catch(e => console.error("IDB Set Error", e));
            }
            return list;
        } catch (e) {
            console.error("Failed to process exams cache:", e);
            return [];
        }
    }

    getExamById(id) {
        const exams = this.getAllExams();
        return exams.find(ex => ex.id === id) || null;
    }

    saveExam(examObj, showToast = false) {
        if (!examObj.id) examObj.id = `doc_${Date.now()}_${Math.floor(Math.random()*1000)}`;
        if (!examObj.createdAt) examObj.createdAt = new Date().toLocaleDateString('vi-VN') + ' - ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        
        // Auto check status if it contains solutions
        const hasSol = (examObj.part1 && examObj.part1.some(q => q.solution && q.solution.length > 5)) ||
                       (examObj.part2 && examObj.part2.some(q => q.solution && q.solution.length > 5)) ||
                       (examObj.part3 && examObj.part3.some(q => q.solution && q.solution.length > 5));
        examObj.status = hasSol ? "Đã giải" : "Chưa giải";

        const exams = this.examsCache;
        const index = exams.findIndex(ex => ex.id === examObj.id);
        if (index > -1) {
            exams[index] = examObj;
        } else {
            exams.unshift(examObj);
        }
        
        this.idbSet(this.EXAMS_KEY, exams).catch(e => {
            console.error("[StorageManager] saveExam quota exceeded:", e);
            if (showToast && window.app) {
                window.app.showToast('❌ Không thể lưu đề thi: Bộ nhớ đầy! (Cần xóa cache IDB).', '⚠️');
            }
        });

        if (window.questionBank && typeof window.questionBank.syncExamToBank === 'function') {
            try {
                window.questionBank.syncExamToBank(examObj, true, showToast);
            } catch(e) {
                console.warn("[StorageManager] Lỗi tự động phân loại Ngân Hàng:", e);
            }
        }
        return examObj;
    }

    renameExam(id, newTitle) {
        const exams = this.examsCache;
        const ex = exams.find(e => e.id === id);
        if (ex) {
            ex.title = newTitle.trim() || ex.title;
            this.idbSet(this.EXAMS_KEY, exams).catch(e => console.error(e));
            return true;
        }
        return false;
    }

    deleteExam(id) {
        let exams = this.examsCache;
        this.examsCache = exams.filter(ex => ex.id !== id);
        this.idbSet(this.EXAMS_KEY, this.examsCache).catch(e => console.error(e));
        // Also clean up associated PDFs
        this.clearPdf(id, 'exam');
        this.clearPdf(id, 'solution');
    }

    /**
     * Save a PDF file (as Base64 DataURL) for an exam into IndexedDB.
     * @param {string} id  - Exam ID
     * @param {'exam'|'solution'} type - Which PDF to save
     * @param {string} dataUrl - Base64 Data URL of the PDF file
     * @param {string} fileName - Original file name
     */
    async savePdf(id, type, dataUrl, fileName) {
        const key = type === 'solution' ? `pdf_solution_${id}` : `pdf_exam_${id}`;
        const obj = { dataUrl, fileName, savedAt: new Date().toISOString() };
        try {
            await this.idbSet(key, obj);
            this.pdfRegistry[key] = true;
            localStorage.setItem(this.PDF_REGISTRY_KEY, JSON.stringify(this.pdfRegistry));
            // Remove from localStorage if it exists there to free space
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.error('[StorageManager] savePdf error:', e);
            return false;
        }
    }

    /**
     * Check if a PDF exists without loading it into memory.
     * @param {string} id
     * @param {'exam'|'solution'} type
     * @returns {boolean}
     */
    hasPdf(id, type) {
        const key = type === 'solution' ? `pdf_solution_${id}` : `pdf_exam_${id}`;
        return !!this.pdfRegistry[key] || localStorage.hasOwnProperty(key);
    }

    /**
     * Get a saved PDF for an exam.
     * @param {string} id
     * @param {'exam'|'solution'} type
     * @returns {Promise<{ dataUrl: string, fileName: string } | null>}
     */
    async getPdf(id, type) {
        const key = type === 'solution' ? `pdf_solution_${id}` : `pdf_exam_${id}`;
        try {
            // Fallback to localStorage for old files
            const raw = localStorage.getItem(key);
            if (raw) return JSON.parse(raw);
            
            return await this.idbGet(key);
        } catch (e) {
            console.error('[StorageManager] getPdf error:', e);
            return null;
        }
    }

    async clearPdf(id, type) {
        const key = type === 'solution' ? `pdf_solution_${id}` : `pdf_exam_${id}`;
        localStorage.removeItem(key);
        if (this.pdfRegistry[key]) {
            delete this.pdfRegistry[key];
            localStorage.setItem(this.PDF_REGISTRY_KEY, JSON.stringify(this.pdfRegistry));
        }
        try {
            await this.idbRemove(key);
        } catch (e) {
            console.error(e);
        }
    }

    saveTestResult(examId, results) {
        const allRes = this.getAllResults();
        allRes.push({
            examId,
            timestamp: new Date().toISOString(),
            score: results.totalScore,
            summary: `${results.p1Correct} TN, ${results.p2Score}đ Đ/S, ${results.p3Correct} TLN`
        });
        localStorage.setItem(this.RESULTS_KEY, JSON.stringify(allRes));
    }

    getAllResults() {
        try {
            return JSON.parse(localStorage.getItem(this.RESULTS_KEY) || "[]");
        } catch (e) {
            return [];
        }
    }

    clearAll() {
        localStorage.removeItem(this.EXAMS_KEY);
        localStorage.removeItem(this.RESULTS_KEY);
        this.seedSampleExams();
    }

    seedSampleExams() {
        const sampleExamsList = [
            {
                id: "doc_khoa_2026_01",
                title: "Đề thi thử tốt nghiệp THPT 2026 môn Toán lần 3 sở GD&ĐT Sơn La",
                status: "Đã giải",
                createdAt: "16:40 23/05/2026",
                tags: ["Sơn La 2026", "THPT Quốc Gia", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [
                    {
                        qNum: 1,
                        type: "MCQ",
                        content: "Cho hàm số $f(x)$ liên tục trên $\\mathbb{R}$ và $\\int_1^2 f(x) \\mathrm{\\,d}x = 5$. Tính giá trị của tích phân $I = \\int_1^2 \\left[ 2f(x) - 3x^2 \\right] \\mathrm{\\,d}x$.",
                        options: ["$I = 3$.", "$I = -3$.", "$I = 13$.", "$I = -17$."],
                        correct: 0,
                        solution: "Ta có $I = 2 \\int_1^2 f(x) \\mathrm{\\,d}x - \\int_1^2 3x^2 \\mathrm{\\,d}x = 2 \\times 5 - (x^3)\\big|_1^2 = 10 - (8 - 1) = 3$."
                    },
                    {
                        qNum: 2,
                        type: "MCQ",
                        content: "Trong không gian với hệ tọa độ Oxyz, cho hai điểm $A(1; -2; 3)$ và $B(3; 0; -1)$. Phương trình mặt cầu đường kính $AB$ là:",
                        options: ["$(x-2)^2 + (y+1)^2 + (z-1)^2 = 6$.", "$(x-2)^2 + (y+1)^2 + (z-1)^2 = 24$.", "$(x-2)^2 + (y+1)^2 + (z-1)^2 = \\sqrt{6}$.", "$(x+2)^2 + (y-1)^2 + (z+1)^2 = 6$."],
                        correct: 0,
                        solution: "Tâm I của mặt cầu là trung điểm $AB \\Rightarrow I(2; -1; 1)$. Bán kính $R = \\frac{AB}{2} = \\sqrt{6}$."
                    }
                ],
                part2: [
                    {
                        qNum: 1,
                        type: "TABULAR",
                        content: "<b>(Bài toán AI trong Y Khoa)</b> Một trung tâm nghiên cứu y học áp dụng Mô hình Trí Tuệ Nhân Tạo (AI) để tầm soát một loại bệnh tim mạch trên 10.000 người. Tỷ lệ mắc bệnh là $1\\%$. Khi hệ thống AI quét và cho ra chỉ thị màu Đỏ, độ chính xác trên người có bệnh là $95\\%$, tuy nhiên có $2\\%$ trường hợp người không bệnh cũng bị chỉ thị Đỏ.",
                        statements: [
                            { label: "a)", text: "Số người mắc bệnh thực tế trong nhóm khảo sát là 100 người.", isTrue: true },
                            { label: "b)", text: "Số người không mang bệnh nhưng vẫn bị AI báo màu Đỏ là 198 người.", isTrue: true },
                            { label: "c)", text: "Xác suất để một người được AI báo màu Đỏ thực sự mắc bệnh là lớn hơn $50\\%$.", isTrue: false },
                            { label: "d)", text: "Nếu lấy ngẫu nhiên một người bị AI báo màu Đỏ, xác suất người này không mắc bệnh xấp xỉ $67{,}6\\%$.", isTrue: true }
                        ],
                        solution: "Người mắc bệnh: 100 người $\\Rightarrow$ a) Đúng.\nNgười không mang bệnh bị báo Đỏ: 198 người $\\Rightarrow$ b) Đúng.\nXác suất mắc bệnh khi báo Đỏ: $P \\approx 32{,}4\\% < 50\\% \\Rightarrow$ c) Sai."
                    }
                ],
                part3: [
                    {
                        qNum: 1,
                        type: "SHORT",
                        content: "Bạn Bình có một khung sắt hình chữ nhật gồm 15 ô vuông như nhau. Bình muốn chọn ra 4 ô vuông để gắn cụm đèn cảm biến màu cam sao cho không có 2 ô vuông nào kề nhau theo cạnh ngang hoặc dọc. Hỏi Bình có bao nhiêu cách chọn thỏa mãn?",
                        correctValue: "1152",
                        solution: "Sử dụng kỹ thuật xếp vị trí tổ hợp không liên kề trên ma trận 3x5, tổng số quy mô bộ chập là 1152 cách bố trí."
                    }
                ],
                part4: []
            },
            {
                id: "doc_khoa_2026_02",
                title: "Đề thi thử TN THPT 2026 môn Toán lần 2 trường chuyên Lê Khiết - Quảng Ngãi",
                status: "Đã giải",
                createdAt: "16:33 23/05/2026",
                tags: ["Chuyên Lê Khiết", "Quảng Ngãi", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [
                    {
                        qNum: 1,
                        type: "MCQ",
                        content: "Cho hàm số $y = \\frac{2x - 1}{x + 1}$. Đường tiệm cận ngang của đồ thị hàm số có phương trình là:",
                        options: ["$x = -1$.", "$y = 2$.", "$y = -1$.", "$x = 2$."],
                        correct: 1,
                        solution: "Tiệm cận ngang là đường thẳng $y = \\lim_{x \\to \\pm \\infty} \\frac{2x - 1}{x + 1} = 2$."
                    }
                ],
                part2: [],
                part3: []
            },
            {
                id: "doc_khoa_2026_03",
                title: "Đề thi thử TN THPT 2026 môn Toán lần 2 cụm chuyên môn số 10 - Đắk Lắk",
                status: "Đã giải",
                createdAt: "13:03 23/05/2026",
                tags: ["Đắk Lắk", "Cụm số 10", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_04",
                title: "Đề khảo sát TN THPT 2026 môn Toán trường THPT Nguyễn Du - TP HCM",
                status: "Đã giải",
                createdAt: "20:57 22/05/2026",
                tags: ["THPT Nguyễn Du", "TP HCM", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_05",
                title: "Đề khảo sát Toán 11 năm 2025 - 2026 trường THPT Cầu Giấy - Hà Nội",
                grade: "Toán 11",
                status: "Đã giải",
                createdAt: "20:55 22/05/2026",
                tags: ["Toán 11", "THPT Cầu Giấy", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_06",
                title: "Đề thi thử học kỳ II môn Toán 11 trường THPT Văn Lang - Hà Nội",
                grade: "Toán 11",
                status: "Đã giải",
                createdAt: "20:55 22/05/2026",
                tags: ["Toán 11", "THPT Văn Lang", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_07",
                title: "Đề khảo sát chất lượng Toán 10 năm 2025 - 2026 cụm 5 - Ninh Bình",
                grade: "Toán 10",
                status: "Đã giải",
                createdAt: "10:26 22/05/2026",
                tags: ["Toán 10", "Cụm 5 Ninh Bình", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_08",
                title: "Đề kiểm tra giữa kỳ 1 Toán 10 trường THPT Mai Anh Tuấn - Thanh Hóa",
                grade: "Toán 10",
                status: "Đã giải",
                createdAt: "10:24 22/05/2026",
                tags: ["Toán 10", "Thanh Hóa", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_09",
                title: "Đề thi thử vào lớp 10 năm 2026 môn Toán trường THCS Trưng Vương - Hà Nội",
                grade: "Toán 9",
                status: "Đã giải",
                createdAt: "10:19 22/05/2026",
                tags: ["Toán 9", "Thi vào 10", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            },
            {
                id: "doc_khoa_2026_10",
                title: "Đề khảo sát học kỳ II Toán 9 trường THCS - THPT Newton - Hà Nội",
                grade: "Toán 9",
                status: "Đã giải",
                createdAt: "10:12 22/05/2026",
                tags: ["Toán 9", "THCS Newton", "Đã giải"],
                totalQuestions: 22,
                timeLimitMinutes: 90,
                part1: [], part2: [], part3: []
            }
        ];

        localStorage.setItem(this.EXAMS_KEY, JSON.stringify(sampleExamsList));
    }

    async exportDatabaseToJSON() {
        const data = {};
        
        // Core DB from IndexedDB / Memory
        const exams = await this.idbGet(this.EXAMS_KEY) || this.examsCache || [];
        data["mathstudio_v2_exams_vault"] = JSON.stringify(exams);

        // Core DB from LocalStorage
        data["mathstudio_v2_user_results"] = localStorage.getItem("mathstudio_v2_user_results") || "[]";
        data["mathstudio_v2_pdf_registry"] = localStorage.getItem("mathstudio_v2_pdf_registry") || "{}";
        data["mathstudio_v2_question_bank_vault"] = localStorage.getItem("mathstudio_v2_question_bank_vault") || "[]";
        data["mathstudio_v2_topic_tree_vault"] = localStorage.getItem("mathstudio_v2_topic_tree_vault") || "{}";
        
        // Themes and Configs
        const configKeys = [
            'nt-question-theme', 'nt-question-icon-url', 'nt-saved-custom-themes', 
            'nt-grade-prefs', 'nt-chapter-prefs', 'nt-level-icons', 'nt-question-theme-custom'
        ];
        configKeys.forEach(key => {
            const val = localStorage.getItem(key);
            if (val) data[key] = val;
        });

        // Get PDFs from IndexedDB using pdfRegistry
        data.indexedDB_pdfs = {};
        const includePDFs = window.confirm("Bạn có muốn đính kèm luôn cả CÁC TỆP PDF của 56 đề vào bản sao lưu không?\n\n- [OK/Yes]: Có (Tệp sẽ RẤT NẶNG, có thể lên tới hàng trăm MB).\n- [Cancel/No]: Không, chỉ cần cấu trúc đề, mã nguồn TeX và ngân hàng câu (Tệp sẽ nhẹ và tải nhanh).");
        
        if (includePDFs) {
            for (const pdfKey in this.pdfRegistry) {
                const pdfData = await this.idbGet(pdfKey);
                if (pdfData) {
                    data.indexedDB_pdfs[pdfKey] = pdfData;
                }
            }
        }

        const blob = new Blob([JSON.stringify(data)], { type: "application/json;charset=utf-8" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `MathStudio_Backup_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
    }

    async importFromJSONString(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            let count = 0;
            
            // Check if it's the old format (just an array of exams) or the new format (object with keys)
            if (Array.isArray(data)) {
                // Legacy import (only exams)
                const currentExams = await this.idbGet(this.EXAMS_KEY) || [];
                // Simple merge
                const newExams = [...currentExams, ...data];
                // Deduplicate by ID
                const uniqueExams = Array.from(new Map(newExams.map(item => [item.id, item])).values());
                await this.idbSet(this.EXAMS_KEY, uniqueExams);
                this.examsCache = uniqueExams;
                count = data.length;
            } else if (typeof data === 'object') {
                // New full backup format
                for (const [key, val] of Object.entries(data)) {
                    if (key === 'indexedDB_pdfs') {
                        // Restore PDFs
                        for (const [pdfKey, pdfData] of Object.entries(val)) {
                            await this.idbSet(pdfKey, pdfData);
                            this.pdfRegistry[pdfKey] = true;
                            count++;
                        }
                        localStorage.setItem(this.PDF_REGISTRY_KEY, JSON.stringify(this.pdfRegistry));
                    } else if (key === 'mathstudio_v2_exams_vault') {
                        const exams = JSON.parse(val);
                        await this.idbSet(this.EXAMS_KEY, exams);
                        this.examsCache = exams;
                        count++;
                    } else if (key.startsWith('mathstudio_') || key.startsWith('nt-')) {
                        localStorage.setItem(key, val);
                        count++;
                    }
                }
            }
            
            this.examsLoaded = true;
            
            // Force reload question bank if it exists
            if (window.questionBank) {
                window.questionBank.loadVault();
            }
            
            return { success: true, count: count };
        } catch (e) {
            console.error("Import error:", e);
            return { success: false, count: 0, error: e.message };
        }
    }
}

// Global Export
window.storageManager = new StorageManager();
