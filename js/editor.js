/**
 * MathStudio V2 - Live LaTeX Studio Editor (Pro Nguyễn Thành Khoa 2025 Edition)
 * Provides real-time syntax highlighted textarea editing with throttled MathJax SVG Typesetting
 * and custom structural toolbars to build 2025 standard tests in seconds.
 */
class StudioEditor {
    constructor() {
        this.textarea = document.getElementById('studio-textarea');
        this.previewBox = document.getElementById('studio-preview-content');
        this.titleInput = document.getElementById('studio-exam-title');
        this.gradeSelect = document.getElementById('studio-exam-grade');
        this.tagsInput = document.getElementById('studio-exam-tags');
        this.renderStatus = document.getElementById('render-status');
        this.currentExamId = null;
        this.renderTimeout = null;
        this.init();
    }

    init() {
        if (!this.textarea) return;

        // Bind input events for live preview with 400ms debounce
        this.textarea.addEventListener('input', () => {
            this.setRenderStatus("🟠 Đang biên dịch...", false);
            clearTimeout(this.renderTimeout);
            this.renderTimeout = setTimeout(() => this.triggerLivePreview(), 400);
        });

        // Bind Save to Vault
        const saveBtn = document.getElementById('btn-save-studio');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveCurrentToVault());
        }

        // Bind Test Directly from Studio
        const testBtn = document.getElementById('btn-test-from-studio');
        if (testBtn) {
            testBtn.addEventListener('click', () => this.testDirectly());
        }

        // Refresh preview button
        const refreshBtn = document.getElementById('btn-refresh-preview');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.triggerLivePreview());
        }

        // Bind Print / Export PDF button
        const printBtn = document.getElementById('btn-print-pdf');
        if (printBtn) {
            printBtn.addEventListener('click', () => {
                if (window.app) window.app.showToast("🖨️ Đang xuất file PDF A4 chuẩn Sư Phạm...", "📜");
                window.print();
            });
        }

        // Bind Solution Toggle Switch
        const chkSolutions = document.getElementById('chk-toggle-solutions');
        if (chkSolutions) {
            chkSolutions.addEventListener('change', (e) => {
                const previewContainer = document.getElementById('studio-preview-content');
                if (previewContainer) {
                    if (e.target.checked) {
                        previewContainer.classList.remove('hide-solutions');
                        if (window.app) window.app.showToast("👁️ Đã hiển thị toàn bộ Lời giải chi tiết!", "✨");
                    } else {
                        previewContainer.classList.add('hide-solutions');
                        if (window.app) window.app.showToast("🙈 Đã ẩn lời giải (Chế độ Đề Thi Học Sinh)!", "⚡");
                    }
                }
            });
        }

        // Bind Zoom Scale Buttons
        document.querySelectorAll('.btn-zoom[data-scale]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-zoom[data-scale]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const scale = parseFloat(btn.getAttribute('data-scale')) || 1.0;
                const pdfDoc = document.getElementById('pdf-a4-document');
                if (pdfDoc) {
                    pdfDoc.style.transform = `scale(${scale})`;
                }
            });
        });

        // Default load sample if empty
        if (!this.textarea.value.trim()) {
            this.loadSampleTemplate();
        }
    }

    triggerLivePreview() {
        if (!window.mathEngine || !this.previewBox) return;
        const rawCode = this.textarea.value;
        window.mathEngine.renderLivePreview(rawCode, this.previewBox).then(() => {
            this.setRenderStatus("🟢 MathJax Sẵn sàng", true);

            // Maintain zoom scaling after render
            const activeZoomBtn = document.querySelector('.btn-zoom.active[data-scale]');
            if (activeZoomBtn) {
                const scale = parseFloat(activeZoomBtn.getAttribute('data-scale')) || 1.0;
                const pdfDoc = document.getElementById('pdf-a4-document');
                if (pdfDoc && scale !== 1.0) {
                    pdfDoc.style.transform = `scale(${scale})`;
                }
            }

            // Maintain solution visibility state
            const chkSol = document.getElementById('chk-toggle-solutions');
            if (chkSol && !chkSol.checked && this.previewBox) {
                this.previewBox.classList.add('hide-solutions');
            }
        });
    }

    setRenderStatus(text, isReady) {
        if (!this.renderStatus) return;
        this.renderStatus.textContent = text;
        this.renderStatus.style.borderColor = isReady ? 'var(--accent-emerald)' : 'var(--accent-gold)';
        this.renderStatus.style.color = isReady ? 'var(--accent-emerald)' : 'var(--accent-gold)';
    }

    /**
     * Insert Teacher Khoa 2025 standard LaTeX commands at cursor position
     */
    insertAtCursor(insertType) {
        let textToInsert = "";
        let cursorOffset = 0;

        switch (insertType) {
            case "question-mcq":
                textToInsert = `\\begin{cau}% Câu trắc nghiệm 4 lựa chọn\nCho hàm số $f(x) = x^3 - 3x$. Giá trị cực tiểu của hàm số bằng:\n\\autocot\n{$-2$}\n{\\True $0$}\n{$2$}\n{$-4$}\n\\begin{daTN}\n\t\\dapanTN{1}{B}\n\\end{daTN}\n\\begin{lgiai}\n\tTa có $y' = 3x^2 - 3 = 0 \\Leftrightarrow x = \\pm 1$. Tại $x=1$, hàm số đạt cực tiểu với $f(1) = -2$.\n\t\\chotTN{B}\n\\end{lgiai}\n\\end{cau}\n\n`;
                cursorOffset = 21;
                break;
            case "question-tabular":
                textToInsert = `\\begin{cau}% Câu trắc nghiệm Đúng/Sai\nTrong không gian với hệ tọa độ Oxyz, cho đường thẳng $d: \\frac{x-1}{2} = \\frac{y+1}{1} = \\frac{z}{-2}$.\n\\choicedstable\n{Vectơ chỉ phương của đường thẳng $d$ là $\\veca{u} = (2; 1; -2)$.}\n{Đường thẳng $d$ đi qua điểm $A(1; -1; 0)$.}\n{Đường thẳng $d$ vuông góc với mặt phẳng $(Oxy)$.}\n{Khoảng cách từ gốc tọa độ $O$ đến đường thẳng $d$ lớn hơn $1$.}\n\n\\begin{daDS}\n\t\\dapanDS{1}{Đ}{Đ}{S}{Đ}\n\\end{daDS}\n\\begin{lgiai}\n\t• Các ý a, b đúng theo định nghĩa phương trình chính tắc.\n\t• Ý c sai vì vectơ $\\veca{u}$ không cùng phương với vectơ pháp tuyến $\\veca{k} = (0;0;1)$ của $(Oxy)$.\n\t\\chotDS{đúng}{đúng}{sai}{đúng}\n\\end{lgiai}\n\\end{cau}\n\n`;
                cursorOffset = 21;
                break;
            case "question-short":
                textToInsert = `\\begin{cau}% Câu hỏi Trả Lời Ngắn\nMột doanh nghiệp sản xuất chi tiết máy Oxyz thiết kế vách cản nghiêng. Tính thể tích khối chóp tứ giác tối ưu lớn nhất đạt được, làm tròn đến hai chữ số thập phân.\n\n\\khungdapan\n\n\\begin{daTL}\n\t\\dapanTL{1}{7}{,}{3}{5}\n\\end{daTL}\n\\begin{lgiai}\n\tÁp dụng công thức đạo hàm tìm giá trị lớn nhất cực đại trên đoạn khảo sát, thể tích lớn nhất đạt $7{,}35\\text{ m}^3$.\n\t\\khungdapanTL{7}{.}{3}{5}\n\\end{lgiai}\n\\end{cau}\n\n`;
                cursorOffset = 21;
                break;
            default:
                textToInsert = insertType;
                cursorOffset = textToInsert.length;
        }

        const start = this.textarea.selectionStart;
        const end = this.textarea.selectionEnd;
        const oldVal = this.textarea.value;

        this.textarea.value = oldVal.substring(0, start) + textToInsert + oldVal.substring(end);
        this.textarea.focus();
        this.textarea.selectionStart = this.textarea.selectionEnd = start + textToInsert.length;

        this.triggerLivePreview();
        if (window.app) window.app.showToast("⚡ Đã chèn mã cấu trúc chuẩn Thầy Khoa V2 vào vị trí con trỏ!", "✨");
    }

    loadSampleTemplate() {
        this.titleInput.value = "Đề Thi Khảo Sát Toán Lớp 12 Chuẩn 2025 (Thầy Nguyễn Thành Khoa)";
        this.tagsInput.value = "Đề Chuẩn 2025, Thầy Khoa V2, AI & Thực Tế, 4 Phần";
        this.textarea.value = `% !TEX encoding = UTF-8
% Cấu trúc 2025 Nguyễn Thành Khoa - Đầy đủ 4 Phần I, II, III, IV

\\phanI
\\setcounter{cau}{0}

\\begin{cau}
Cho hàm số $f(x)$ liên tục trên $\\mathbb{R}$ và $\\int_1^2 f(x) \\mathrm{\\,d}x = 5$. Tính giá trị của tích phân $I = \\int_1^2 \\left[ 2f(x) - 3x^2 \\right] \\mathrm{\\,d}x$.
\\autocot
{\\True $I = 3$.}
{$I = -3$.}
{$I = 13$.}
{$I = -17$.}
\\begin{daTN}
\t\\dapanTN{1}{A}
\\end{daTN}
\\begin{lgiai}
\tTa có $I = 2 \\int_1^2 f(x) \\mathrm{\\,d}x - \\int_1^2 3x^2 \\mathrm{\\,d}x = 2 \\times 5 - (x^3)\\big|_1^2 = 10 - (8 - 1) = 3$.
\t\\chotTN{A}
\\end{lgiai}
\\end{cau}

\\phanII
\\setcounter{cau}{0}

\\begin{cau}
<b>(Bài toán AI trong Y Khoa)</b> Một trung tâm y khoa áp dụng Trí Tuệ Nhân Tạo (AI) tầm soát bệnh trên 10.000 người. Tỷ lệ mắc bệnh là $1\\%$. Khi AI cho chỉ thị màu Đỏ (nguy cơ), độ chính xác trên người có bệnh là $95\\%$, tuy nhiên có $2\\%$ trường hợp người không bệnh cũng bị báo Đỏ (dương tính giả). Xét các ý:
\\choicedstable
{Số người mắc bệnh thực tế trong nhóm là 100 người.}
{Số người không bệnh bị AI báo màu Đỏ là 198 người.}
{Xác suất một người báo Đỏ thực sự mắc bệnh là lớn hơn $50\\%$.}
{Nếu chọn ngẫu nhiên 1 người báo Đỏ, xác suất người này không bệnh khoảng $67{,}6\\%$.}

\\begin{daDS}
\t\\dapanDS{1}{Đ}{Đ}{S}{Đ}
\\end{daDS}
\\begin{lgiai}
\tNgười mắc bệnh: $10.000 \\times 1\\% = 100 \Rightarrow$ a) Đúng.
\tSố người không mang bệnh bị báo màu Đỏ: $9.900 \\times 2\\% = 198 \Rightarrow$ b) Đúng.
\tXác suất thực sự mắc bệnh khi báo Đỏ: $P = \\frac{95}{293} \\approx 32{,}4\\% < 50\\% \Rightarrow$ c) Sai.
\t\\chotDS{đúng}{đúng}{sai}{đúng}
\\end{lgiai}
\\end{cau}

\\phanIII
\\setcounter{cau}{0}

\\begin{cau}
Trong trò chơi ma trận LED, bạn Bình có một khung sắt hình chữ nhật gồm 15 ô vuông như nhau. Bình muốn chọn 4 ô vuông để gắn cụm đèn cam sao cho không có 2 ô nào kề nhau theo cạnh ngang hoặc dọc. Hỏi Bình có bao nhiêu cách chọn thỏa mãn?

\\khungdapan

\\begin{daTL}
\t\\dapanTL{1}{1}{1}{5}{2}
\\end{daTL}
\\begin{lgiai}
\tSử dụng kỹ thuật tổ hợp không liên lề, tổng số bộ cách bố trí là 1152 cách.
\t\\khungdapanTL{1}{1}{5}{2}
\\end{lgiai}
\\end{cau}

\\phanIV
\\setcounter{cau}{0}

\\begin{cau}
<b>(Tự Luận Chuẩn Khoa V2)</b> Cột trụ chính chung cư có chiều cao 10 mét, thiết diện tại độ cao $x$ (mét) có diện tích $S(x) = 15 + 2\\sin\\left(\\frac{\\pi x}{10}\\right)$ ($m^2$). Tính thể tích khối bê tông cần sử dụng cho toàn bộ trụ cột nói trên.
\\begin{lgiai}
\tThể tích khối bê tông là tích phân của diện tích mặt cắt:
\t$$V = \\int_0^{10} \\left[ 15 + 2\\sin\\left(\\frac{\\pi x}{10}\\right) \\right] \\mathrm{\\,d}x = 150 + \\frac{40}{\\pi} \\approx 162{,}73\\text{ m}^3.$$
\\end{lgiai}
\\end{cau}`;
        this.triggerLivePreview();
        if (window.app) window.app.showToast("📋 Đã nạp Đề thi mẫu chuẩn Thầy Khoa V2 (đủ 4 phần I, II, III, IV)!", "🚀");
    }

    loadExamForEditing(examObj) {
        if (!examObj) return;
        this.currentExamId = examObj.id;
        this.titleInput.value = examObj.title || "";
        if (this.gradeSelect) this.gradeSelect.value = examObj.grade || "Toán 12";
        this.tagsInput.value = (examObj.tags || []).join(", ");

        const texString = window.latexParser.exportToLaTeX(examObj);
        this.textarea.value = texString;
        this.triggerLivePreview();
    }

    saveCurrentToVault() {
        const rawCode = this.textarea.value;
        const parsed = window.latexParser.parse(rawCode);
        parsed.title = this.titleInput.value.trim() || parsed.title;
        if (this.gradeSelect) parsed.grade = this.gradeSelect.value || "Toán 12";
        parsed.tags = this.tagsInput.value.split(',').map(t => t.trim()).filter(Boolean);
        if (this.currentExamId) parsed.id = this.currentExamId;

        const success = window.storageManager.saveExam(parsed, true);
        if (success) {
            this.currentExamId = parsed.id;
            if (window.app) {
                window.app.showToast("💾 Đã lưu thành công Đề thi vào Kho lưu trữ Vault!", "🎉");
                window.app.renderVaultGrid();
            }
        }
    }

    testDirectly() {
        const rawCode = this.textarea.value;
        const parsed = window.latexParser.parse(rawCode);
        parsed.title = this.titleInput.value.trim() || "Đề thi Kiểm tra từ Studio";
        if (this.gradeSelect) parsed.grade = this.gradeSelect.value || "Toán 12";

        if (window.examRunner && window.app) {
            window.app.switchView('exam');
            window.examRunner.startExam(parsed);
        }
    }
}

// Global Export
window.studioEditor = new StudioEditor();
