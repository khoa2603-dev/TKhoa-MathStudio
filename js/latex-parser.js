/**
 * MathStudio V2 - Universal LaTeX Math Exam Parser (Pro Nguyễn Thành Khoa 2026 Edition)
 * Fully supports CauTrucChung.tex format:
 *   - \begin{cau}...\end{cau} / \begin{ex}...\end{ex}
 *   - \autocot{A}{B}{C}{D} / \boncot / \haicot / \motcot / \choice
 *   - \True marker for correct MCQ option
 *   - \choicedstable{a}{b}{c}{d} for True/False tables
 *   - \dapanTN{q}{letter} / \dapanDS{q}{a}{b}{c}{d} / \dapanTL{q}{d1}{d2}{d3}{d4}
 *   - \begin{lgiai}...\end{lgiai} / \begin{daTN}...\end{daTN} etc.
 *   - \chotTN{letter} / \chotDS{a}{b}{c}{d} for solution confirmation lines
 *   - \cbov{letter} - circular badge for answer labels inside solution
 *   - \khungdapan / \khungdapanTL / \shortans for short answer boxes
 *   - \phanI / \phanII / \phanIII / \phanIV section markers
 */
class LaTeXParser {
    constructor() {
        this.version = "4.0.0-CAUTRUC-KHOA-2026";
    }

    parse(input) {
        if (!input || !input.trim()) return this.getEmptyExamStructure();
        if (input.trim().startsWith('{') && input.trim().endsWith('}')) {
            try {
                const parsed = JSON.parse(input);
                if (parsed && (parsed.title || parsed.part1)) return parsed;
            } catch (e) {}
        }
        return this.parseLaTeXToSchema(input);
    }

    exportToLaTeX(examObj) {
        if (examObj.rawSource && examObj.rawSource.trim()) return examObj.rawSource;
        let tex = `% !TEX encoding = UTF-8\n\n`;
        if (examObj.part1 && examObj.part1.length > 0) {
            tex += `\\phanI\n\\setcounter{cau}{0}\n\n`;
            examObj.part1.forEach(q => {
                if (q.rawQuestionSource) { tex += `${q.rawQuestionSource.trim()}\n\n`; return; }
                tex += `\\begin{cau}\n\t${q.content.trim()}\n\t\\autocot\n`;
                tex += `\t{${q.correct === 0 ? '\\True ' : ''}${q.options[0]}}\n`;
                tex += `\t{${q.correct === 1 ? '\\True ' : ''}${q.options[1]}}\n`;
                tex += `\t{${q.correct === 2 ? '\\True ' : ''}${q.options[2]}}\n`;
                tex += `\t{${q.correct === 3 ? '\\True ' : ''}${q.options[3]}}\n`;
                const ansChar = ['A','B','C','D'][q.correct||0];
                tex += `\t\\begin{daTN}\n\t\t\\dapanTN{${q.qNum||1}}{${ansChar}}\n\t\\end{daTN}\n`;
                if (q.solution) tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\chotTN{${ansChar}}\n\t\\end{lgiai}\n`;
                tex += `\\end{cau}\n\n`;
            });
        }
        if (examObj.part2 && examObj.part2.length > 0) {
            tex += `\\phanII\n\\setcounter{cau}{0}\n\n`;
            examObj.part2.forEach(q => {
                if (q.rawQuestionSource) { tex += `${q.rawQuestionSource.trim()}\n\n`; return; }
                tex += `\\begin{cau}\n\t${q.content.trim()}\n\t\\choicedstable\n`;
                q.statements.forEach(st => { tex += `\t{${st.text}}\n`; });
                const ans = q.statements.map(s => s.isTrue ? 'Đ' : 'S');
                const chotAns = q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('');
                tex += `\n\t\\begin{daDS}\n\t\t\\dapanDS{${q.qNum||1}}{${ans[0]}}{${ans[1]}}{${ans[2]}}{${ans[3]}}\n\t\\end{daDS}\n`;
                if (q.solution) tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\chotDS${chotAns}\n\t\\end{lgiai}\n`;
                tex += `\\end{cau}\n\n`;
            });
        }
        if (examObj.part3 && examObj.part3.length > 0) {
            tex += `\\phanIII\n\\setcounter{cau}{0}\n\n`;
            examObj.part3.forEach(q => {
                if (q.rawQuestionSource) { tex += `${q.rawQuestionSource.trim()}\n\n`; return; }
                tex += `\\begin{cau}\n\t${q.content.trim()}\n\n\t\\khungdapan\n\n`;
                const chars = (q.correctValue || "0").toString().replace(/\s+/g, '').split('');
                const args = chars.slice(0, 4).map(c => `{${c}}`).join('');
                let padArgs = '';
                for (let i = chars.length; i < 4; i++) padArgs += '{}';
                tex += `\t\\begin{daTL}\n\t\t\\dapanTL{${q.qNum||1}}${args}${padArgs}\n\t\\end{daTL}\n`;
                if (q.solution) tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\t\\khungdapanTL${args}${padArgs}\n\t\\end{lgiai}\n`;
                tex += `\\end{cau}\n\n`;
            });
        }
        if (examObj.part4 && examObj.part4.length > 0) {
            tex += `\\phanIV\n\n`;
            examObj.part4.forEach(q => {
                if (q.rawQuestionSource) { tex += `${q.rawQuestionSource.trim()}\n\n`; return; }
                tex += `\\begin{cau}\n\t${q.content.trim()}\n\n`;
                if (q.solution) tex += `\t\\begin{lgiai}\n\t\t${q.solution.trim()}\n\t\\end{lgiai}\n`;
                tex += `\\end{cau}\n\n`;
            });
        }
        return tex;
    }

    parseLaTeXToSchema(latexStr) {
        const exam = this.getEmptyExamStructure();
        exam.rawSource = latexStr;

        const titleMatch = latexStr.match(/\\khungTieude\{([^}]+)\}/i) ||
                           latexStr.match(/\\title\{([^}]+)\}/i) ||
                           latexStr.match(/%\s*(?:Tiêu\s*đề|Đề):\s*([^\n]+)/i);
        exam.title = titleMatch ? titleMatch[1].trim() : "Tài Liệu Đề Thi Toán LaTeX Chuẩn Sư Phạm 2026";

        let sectionType = 'UNKNOWN';
        const combinedRegex = /(\\phanI\b(?!I)|\\phanII\b(?!I)|\\phanIII\b(?!I)|\\phanIV\b|\\section\*?\{[^}]*(?:PH[AẦ]N\s*(?:[1-4]|I[V|X]|V|TỰ\s*LUẬN)|TỰ\s*LUẬN)[^}]*\})|(\\begin\{(?:cau|ex|btp)\}[\s\S]*?\\end\{(?:cau|ex|btp)\})/gi;

        let match;
        let mcqCount = 0, tabCount = 0, shortCount = 0, essayCount = 0;

        while ((match = combinedRegex.exec(latexStr)) !== null) {
            if (match[1]) {
                const sec = match[1].toUpperCase().replace(/\s/g, '');
                if (/PHANIV|TỰLUẬN|TULUAN|PHẦNIV|PHẦN4|PHAN4/.test(sec)) sectionType = 'PART4';
                else if (/PHANIII|PHẦNIII|PHẦN3|PHAN3/.test(sec)) sectionType = 'PART3';
                else if (/PHANII|PHẦNII|PHẦN2|PHAN2/.test(sec)) sectionType = 'PART2';
                else if (/PHANI|PHẦNI|PHẦN1|PHAN1/.test(sec) || sec === '\\PHANI') sectionType = 'PART1';
                continue;
            }

            const rawQ = match[2];
            const innerContent = rawQ
                .replace(/^\\begin\{(?:cau|ex|btp)\}\s*/i, '')
                .replace(/\s*\\end\{(?:cau|ex|btp)\}$/i, '')
                .trim();

            const parsedQ = this.parseQuestionBlock(innerContent, sectionType);
            parsedQ.rawQuestionSource = rawQ;

            // Nếu block gốc có tikz-original → lưu vào rawSourceWithTikz để openCodeEditor() decode được
            if (rawQ && rawQ.includes('% <tikz-original>')) {
                parsedQ.rawSourceWithTikz = rawQ;
            }

            if (parsedQ.type === 'MCQ')    { mcqCount++;   parsedQ.qNum = mcqCount;   exam.part1.push(parsedQ); }
            else if (parsedQ.type === 'TABULAR') { tabCount++;   parsedQ.qNum = tabCount;   exam.part2.push(parsedQ); }
            else if (parsedQ.type === 'SHORT')   { shortCount++; parsedQ.qNum = shortCount; exam.part3.push(parsedQ); }
            else if (parsedQ.type === 'ESSAY')   { essayCount++; parsedQ.qNum = essayCount; exam.part4.push(parsedQ); }
        }

        if (!exam.part1.length && !exam.part2.length && !exam.part3.length && !exam.part4.length) {
            this.fallbackHeuristicParse(latexStr, exam);
        }

        exam.totalQuestions = exam.part1.length + exam.part2.length + exam.part3.length + (exam.part4 ? exam.part4.length : 0);
        return exam;
    }

    parseQuestionBlock(block, hintSection) {
        // Xử lý base64 TikZ trước khi xóa comments để bảo tồn dữ liệu ảnh offline.
        // Có 2 trường hợp format từ render_tikz_to_svg.py:
        //   1. Mới (có tikz-original): % <tikz-svg-b64>SVG_B64</tikz-svg-b64>\n% <tikz-original>CODE_B64</tikz-original>\n\includegraphics{path}
        //   2. Cũ (chỉ có svg):        % <tikz-svg-b64>SVG_B64</tikz-svg-b64>\n\includegraphics{path}

        // --- Trường hợp 1: Có cả tikz-svg-b64 và tikz-original ---
        // Giữ nguyên tikz-original dưới dạng comment đặc biệt trong rawTex
        // để openCodeEditor() trong question-bank.js có thể decode và hiển thị.
        let processed = block.replace(
            /% <tikz-svg-b64>([a-zA-Z0-9+/=]+)<\/tikz-svg-b64>\s*% <tikz-original>([a-zA-Z0-9+/=]+)<\/tikz-original>\s*\\includegraphics\{([^}]+)\}/g,
            (match, svgB64, origB64, url) => {
                // Chuyển SVG sang data URI để hiển thị; giữ lại tikz-original trong comment
                return `\\includegraphics{data:image/svg+xml;base64,${svgB64}}% <tikz-original>${origB64}</tikz-original>`;
            }
        );

        // --- Trường hợp 2: Chỉ có tikz-svg-b64 (file compiled cũ) ---
        processed = processed.replace(/%\s*<tikz-svg-b64>([a-zA-Z0-9+/=]+)<\/tikz-svg-b64>\s*\\includegraphics\{([^}]+)\}/g, (match, b64, url) => {
            return `\\includegraphics{data:image/svg+xml;base64,${b64}}`;
        });

        // Check for essay comments before stripping LaTeX comments
        const isEssayComment = /%(?:\s*câu\s*(?:hỏi\s*)?)?tự\s*luận/i.test(block);

        // Strip LaTeX line comments (unescaped %)
        processed = processed.replace(/((?<!\\))%.*/g, '').trim();

        // ─── Extract solution from \begin{lgiai}...\end{lgiai} ───
        let solutionText = "";
        const lgiaiMatch = processed.match(/\\begin\{(?:lgiai|loigiai|solution)\}([\s\S]*?)\\end\{(?:lgiai|loigiai|solution)\}/i);
        if (lgiaiMatch) {
            solutionText = lgiaiMatch[1].trim();
            // Remove placeholder 'lgiai' or 'loigiai' text
            if (/^(?:lgiai|loigiai)\s*$/i.test(solutionText)) {
                solutionText = "";
            }
            // Remove \chotTN and \chotDS from solution to avoid duplication on export
            solutionText = solutionText.replace(/\\chotTN\s*\{[A-D]\}/gi, '').replace(/\\chotDS\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}/gi, '').trim();
        }

        // ─── Strip all metadata/answer environments from main block ───
        let cleanBlock = processed
            .replace(/\\begin\{(?:lgiai|loigiai|solution)\}[\s\S]*?\\end\{(?:lgiai|loigiai|solution)\}/gi, '')
            .replace(/\\begin\{daTN\}[\s\S]*?\\end\{daTN\}/gi, '')
            .replace(/\\begin\{daDS\}[\s\S]*?\\end\{daDS\}/gi, '')
            .replace(/\\begin\{daTL\}[\s\S]*?\\end\{daTL\}/gi, '')
            .replace(/\\begin\{daTuLuan\}[\s\S]*?\\end\{daTuLuan\}/gi, '')
            .replace(/\\khungdapan\b/gi, '')
            .replace(/\\(?:noindent|indent|smallskip|medskip|bigskip|relax|ignorespaces)\b\s*/gi, '')
            .trim();

        // ─── Route by section hint or presence of structural commands ───
        const isExplicitEssay = (hintSection === 'PART4') ||
                                /\\daTuLuan/i.test(processed) ||
                                isEssayComment ||
                                /\\(?:tuluan|essay)\b/i.test(processed);

        if (isExplicitEssay) {
            return {
                type: 'ESSAY',
                content: cleanBlock.trim(),
                solution: solutionText || "Chưa có hướng dẫn giải chi tiết."
            };
        }

        if (hintSection === 'PART2' ||
            /\\choicedstable\b/i.test(cleanBlock) ||
            /\\choiceds\b/i.test(cleanBlock) ||
            /\\dapanDS\b/i.test(processed)) {
            return this.extractTabularQuestion(cleanBlock, solutionText, processed);
        }

        if (hintSection === 'PART3' ||
            /\\dapanTL\b/i.test(processed) ||
            /\\khungdapanTL\b/i.test(processed) ||
            /\\shortans\{/i.test(cleanBlock)) {
            return this.extractShortQuestion(cleanBlock, solutionText, processed);
        }

        // If block has no choice/MCQ commands and no answer commands, route to ESSAY instead of dummy MCQ
        const hasMcqSignals = /\\(?:autocot|boncot|haicot|motcot|choice)\b/i.test(cleanBlock) ||
                              /\\(?:dapanTN|chotTN)\b/i.test(processed) ||
                              /(?:^|\s)[ABCD]\.\s+/i.test(cleanBlock);

        if (!hasMcqSignals && hintSection !== 'PART1') {
            return {
                type: 'ESSAY',
                content: cleanBlock.trim(),
                solution: solutionText || "Chưa có hướng dẫn giải chi tiết."
            };
        }

        // Default → MCQ (has \autocot / \boncot / \haicot / \motcot / \choice, or \dapanTN)
        return this.extractMCQQuestion(cleanBlock, solutionText, processed);
    }

    // ================================================================
    // MCQ: \autocot{A}{B}{C}{D}  /  \boncot / \haicot / \motcot / \choice
    // Correct answer marked with \True inside one of the 4 braces
    // ================================================================
    extractMCQQuestion(cleanText, solution, originalBlock) {
        const options = ["Phương án A", "Phương án B", "Phương án C", "Phương án D"];
        let correctIdx = 0;
        let content = cleanText.trim();

        // ── First priority: \dapanTN{qNum}{B} hoặc \chotTN{B} (bỏ qua qNum ở đầu) ──
        const daMatch = originalBlock.match(/\\(?:dapanTN\s*\{[^}]*\}|chotTN)\s*\{([ABCD])\}/i);
        if (daMatch) {
            const letter = daMatch[1].toUpperCase();
            correctIdx = ['A','B','C','D'].indexOf(letter);
            if (correctIdx < 0) correctIdx = 0;
        }

        // ── Second: scan for \autocot / \boncot / \haicot / \motcot / \choice ──
        // These all take exactly 4 brace-arguments: {opt1}{opt2}{opt3}{opt4}
        const autocotRegex = /\\(?:autocot|boncot|haicot|motcot|choice)\s*([\s\S]+)/i;
        const autocotMatch = cleanText.match(autocotRegex);

        if (autocotMatch) {
            content = cleanText.substring(0, autocotMatch.index).trim();
            const remainder = autocotMatch[1];
            // Extract the 4 top-level brace groups, allowing nested braces
            const extracted = this.extractBraceGroups(remainder, 4);
            if (extracted.length >= 4) {
                for (let i = 0; i < 4; i++) {
                    let opt = extracted[i].trim();
                    // \True or \color{black} (which acts as \True in their setup) marks the correct answer
                    if (/\\True\b|\\true\b/.test(opt)) {
                        correctIdx = i;
                        opt = opt.replace(/\\True\b|\\true\b/g, '').trim();
                    }
                    options[i] = opt;
                }
            }
        } else {
            // Fallback: A. B. C. D. style
            const parts = cleanText.split(/(?:^|\s)(?:[ABCD]\.)\s+/);
            if (parts.length >= 5) {
                content = parts[0].trim();
                for (let i = 0; i < 4; i++) {
                    options[i] = parts[i+1].trim();
                    if (options[i].includes('\\True') || options[i].includes('(*)')) {
                        correctIdx = i;
                        options[i] = options[i].replace(/\\True|\\true|\(\*\)/g, '').trim();
                    }
                }
            }
        }

        return {
            type: 'MCQ',
            content: content || "Nội dung câu hỏi trắc nghiệm.",
            options,
            correct: correctIdx,
            solution: solution || "Lời giải cho câu trắc nghiệm A/B/C/D."
        };
    }

    // ================================================================
    // TABULAR / TRUE-FALSE: \choicedstable{a}{b}{c}{d}
    // Answers from \dapanDS{q}{Đ/S}{Đ/S}{Đ/S}{Đ/S}
    // ================================================================
    extractTabularQuestion(cleanText, solution, originalBlock) {
        const statements = [
            { label: 'a)', text: 'Phát biểu ý a).', isTrue: true },
            { label: 'b)', text: 'Phát biểu ý b).', isTrue: false },
            { label: 'c)', text: 'Phát biểu ý c).', isTrue: true },
            { label: 'd)', text: 'Phát biểu ý d).', isTrue: false }
        ];

        let content = cleanText.split(/\\choicedstable\b|\\choiceds\b/i)[0].trim();

        // ── Extract \choicedstable{a}{b}{c}{d} texts ──
        const cdsRegex = /\\(?:choicedstable|choiceds)\s*([\s\S]+)/i;
        const cdsMatch = cleanText.match(cdsRegex);
        if (cdsMatch) {
            const groups = this.extractBraceGroups(cdsMatch[1], 4);
            for (let i = 0; i < Math.min(4, groups.length); i++) {
                statements[i].text = groups[i].trim();
            }
        }

        // ── Extract correct answers from \dapanDS{qNum}{a}{b}{c}{d} (bỏ qua qNum ở đầu) ──
        const dsMatch = originalBlock.match(/\\dapanDS\s*\{[^}]*\}\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}/i);
        if (dsMatch) {
            for (let i = 1; i <= 4; i++) {
                const val = dsMatch[i].trim().toUpperCase();
                statements[i-1].isTrue = (val === 'Đ' || val === 'T' || val === 'ĐÚNG' || val === 'TRUE' || val === 'Đ');
            }
        } else {
            // Try \chotDS{sai}{đúng}{đúng}{sai} inside solution text
            const chotMatch = (solution || '').match(/\\chotDS\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/i);
            if (chotMatch) {
                for (let i = 1; i <= 4; i++) {
                    const val = chotMatch[i].trim().toLowerCase();
                    statements[i-1].isTrue = (val === 'đúng' || val === 'd' || val === 'đ' || val === 't');
                }
                solution = solution.replace(/\\chotDS\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}\s*\{([^}]*)\}/gi, '').trim();
            }
        }

        return {
            type: 'TABULAR',
            content: content || "Xét tính Đúng/Sai của các mệnh đề sau:",
            statements,
            solution: solution || "Phân tích lần lượt 4 mệnh đề Đúng/Sai."
        };
    }

    // ================================================================
    // SHORT ANSWER: \khungdapan / \khungdapanTL / \dapanTL{q}{d1}{d2}{d3}{d4}
    // ================================================================
    extractShortQuestion(cleanText, solution, originalBlock) {
        let content = cleanText
            .replace(/\\shortans\{[^}]+\}/gi, '')
            .replace(/\\khungdapan\b/gi, '')
            .replace(/\\(?:khungdapanTL|dapanTL)\s*((?:\s*\{[^}]*\})+)/gi, '')
            .trim();

        let correctVal = "0";

        // \dapanTL{qNum}{d1}{d2}{d3}{d4}... — Bỏ qua {qNum} đầu tiên, lấy toàn bộ các ô tiếp theo
        const tlMatch = originalBlock.match(/\\dapanTL\s*\{[^}]*\}\s*((?:\s*\{[^}]*\})+)/i);
        if (tlMatch && tlMatch[1]) {
            const groups = this.extractBraceGroups(tlMatch[1], 10);
            correctVal = groups.map(g => g.trim()).join('') || "0";
        } else {
            // \khungdapanTL{d1}{d2}{d3}{d4} in solution
            const ktlMatch = (solution || '').match(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/i) ||
                             originalBlock.match(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/i);
            if (ktlMatch && ktlMatch[1]) {
                const groups = this.extractBraceGroups(ktlMatch[1], 10);
                correctVal = groups.map(g => g.trim()).join('') || "0";
                solution = (solution || '').replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
            } else {
                const saMatch = originalBlock.match(/\\shortans\{([^}]+)\}/i);
                if (saMatch) correctVal = saMatch[1].trim();
            }
        }

        return {
            type: 'SHORT',
            content: content || "Tính giá trị và điền đáp số vào khung.",
            correctValue: correctVal,
            solution: solution || "Chưa có lời giải chi tiết."
        };
    }

    // ================================================================
    // Helper: Extract N top-level brace groups from a string
    // Handles nested braces like {$x = \frac{1}{2}$}
    // ================================================================
    extractBraceGroups(str, maxGroups = 4) {
        const groups = [];
        let depth = 0;
        let current = '';
        let started = false;

        for (let i = 0; i < str.length && groups.length < maxGroups; i++) {
            const ch = str[i];
            if (ch === '{' && str[i - 1] !== '\\') {
                depth++;
                if (depth === 1) { started = true; current = ''; continue; }
            }
            if (ch === '}' && str[i - 1] !== '\\') {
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
        return groups;
    }

    fallbackHeuristicParse(raw, examObj) {
        examObj.part1.push({
            qNum: 1,
            type: 'MCQ',
            content: raw || "Cho biểu thức $f(x) = \\int_0^1 (2x+1)\\,\\mathrm{d}x$. Tính $f(x)$.",
            options: ["$f(x) = 2$", "$f(x) = 3$", "$f(x) = 1$", "$f(x) = 0$"],
            correct: 0,
            solution: "Ta có $\\int_0^1(2x+1)\\,dx=(x^2+x)\\big|_0^1=2$. Chọn A."
        });
    }

    getEmptyExamStructure() {
        return {
            id: `exam_${Date.now()}_${Math.floor(Math.random()*1000)}`,
            icon: "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e",
            title: "Đề Thi Khảo Sát Chất Lượng Toán Học Chuẩn BGD 2026",
            createdAt: new Date().toLocaleDateString('vi-VN'),
            timeLimitMinutes: 90,
            tags: ["Lớp 12", "Đề thi 2026", "Nguyễn Thành Khoa"],
            part1: [],
            part2: [],
            part3: [],
            part4: [],
            totalQuestions: 0
        };
    }
}

// Global Export
window.latexParser = new LaTeXParser();
