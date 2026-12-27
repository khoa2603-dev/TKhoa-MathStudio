/**
 * MathStudio V2 - Math Engine (Renderer Driver & Macro Processor Nguyễn Thành Khoa)
 * Handles smooth asynchronous typesetting using MathJax 3 (SVG / CHTML)
 * Translates custom custom exam badges (\cbox, \cbov, \chotTN, \chotDS, \pll, etc.) into gorgeous HTML/CSS components.
 */
class MathEngine {
    constructor() {
        this.isRendering = false;
        this.renderQueue = [];
        this.defaultRenderer = 'svg'; // Recommended for super crisp retina rendering
        this._purgeBrokenTikzCache(); // Xóa cache cũ bị lỗi mỗi lần khởi động
    }

    /**
     * Quét toàn bộ localStorage và xóa các mục cache TikZ bị lỗi (SVG có kích thước 0 hoặc thiếu paths).
     * Việc xóa cache bị lỗi bắt buộc TikZJax phải render lại từ WebAssembly, tạo ra SVG đúng kích thước.
     */
    _purgeBrokenTikzCache() {
        try {
            const toDelete = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('MATH_STUDIO_TIKZ_SVG_')) {
                    // Xóa hết cache V4 cũ (sai kích thước và pattern)
                    if (key.includes('_V4_')) {
                        toDelete.push(key);
                        continue;
                    }
                    const val = localStorage.getItem(key);
                    if (val) {
                        const parsed = JSON.parse(val);
                        const svg = parsed && parsed.svg || '';
                        const hasPath = /<path /i.test(svg);
                        const hasViewBox = /viewBox="/i.test(svg);
                        if (!hasPath || !hasViewBox) {
                            toDelete.push(key);
                        }
                    }
                }
            }
            toDelete.forEach(k => localStorage.removeItem(k));
            if (toDelete.length > 0) {
                console.log(`[MathEngine] Purged ${toDelete.length} broken TikZ cache entries (incl. V4 legacy).`);
            }
        } catch(e) {}
    }

    /**
     * Extracts top-level brace groups from a string, allowing balanced nested braces
     * such as fractions (\frac{1}{2}) or square roots (\sqrt{2}) inside multiple-choice options.
     */
    extractBraceGroups(str, maxGroups = 4) {
        const groups = [];
        let depth = 0;
        let current = '';
        let started = false;
        let startIdx = -1;
        let endIdx = -1;

        for (let i = 0; i < str.length && groups.length < maxGroups; i++) {
            const ch = str[i];
            if (ch === '{' && str[i - 1] !== '\\') {
                depth++;
                if (depth === 1) { 
                    started = true; 
                    current = ''; 
                    if (startIdx === -1) startIdx = i;
                    continue; 
                }
            }
            if (ch === '}' && str[i - 1] !== '\\') {
                depth--;
                if (depth === 0 && started) {
                    groups.push(current);
                    current = '';
                    started = false;
                    endIdx = i + 1;
                    continue;
                }
            }
            if (started) current += ch;
        }
        groups.startIdx = startIdx;
        groups.endIdx = endIdx;
        groups.groups = groups; // backward compatibility
        return groups;
    }

    /**
     * Preprocesses custom LaTeX shortcuts commonly used in Teacher Nguyen Thanh Khoa's exams
     * prior to passing them into MathJax engine or HTML DOM.
     */
    preprocessLaTeX(rawText) {
        if (!rawText || typeof rawText !== 'string') return '';
        let processed = rawText;

        // 0. Xóa bọc \resizebox xung quanh tikzpicture nếu có
        processed = processed.replace(/\\resizebox\s*\{[^\}]*\}\s*\{[^\}]*\}\s*\{[^{}]*(\\begin\{(?:tikzpicture|circuitikz|pgfpicture)\}[\s\S]*?\\end\{(?:tikzpicture|circuitikz|pgfpicture)\})\s*\}/gi, '$1');

        // 1. Bóc tách và cô lập tuyệt đối khối hình TikZ & PGF trước mọi bước chuyển đổi văn bản để không bao giờ phá vỡ cú pháp LaTeX gốc (Tuân thủ Nguyên tắc 3 của phiên bản cực thành công)
        const tikzBlocks = [];
        processed = processed.replace(/(?:\$\$|\\\[|\$|\\\()\s*(\\begin\{(?:tikzpicture|circuitikz|pgfpicture)\}[\s\S]*?\\end\{(?:tikzpicture|circuitikz|pgfpicture)\})\s*(?:\$\$|\\\]|\$|\\\))/gi, '$1');
        processed = processed.replace(/(?:\\begin\{center\}|\\centering)\s*(\\begin\{(?:tikzpicture|circuitikz|pgfpicture)\}[\s\S]*?\\end\{(?:tikzpicture|circuitikz|pgfpicture)\})\s*(?:\\end\{center\})?/gi, '$1');
        processed = processed.replace(/\\begin\{(?:tikzpicture|circuitikz|pgfpicture)\}[\s\S]*?\\end\{(?:tikzpicture|circuitikz|pgfpicture)\}/gi, (match) => {
            const idx = tikzBlocks.length;
            tikzBlocks.push(match.trim());
            return `___TIKZ_TOKEN_${idx}___`;
        });

        // 1. Math symbols & aliases
        processed = processed.replace(/\\dgh\b/g, '^\\circ');
        // Fix \wideparenQM or \wideparen{QM} to \overparen{QM}
        processed = processed.replace(/\\wideparen(?:\{([A-Za-z0-9]+)\}|([A-Za-z0-9]+))/g, (m, g1, g2) => `\\overparen{${g1 || g2}}`);
        // Normalize weird unicode primes/quotes to standard ASCII prime
        processed = processed.replace(/[‘’´′]/g, "'");
        // Convert LaTeX quotes ``text'' to HTML curly quotes with serif font to mimic Computer Modern
        // (Moved to Section 2 to protect math blocks)
        processed = processed.replace(/\\pll\b/g, '\\parallel');
        processed = processed.replace(/\\veca\{([^}]+)\}/g, '\\overrightarrow{$1}');
        processed = processed.replace(/\\boldm\{([^}]+)\}/g, '\\mathbf{$1}');

        // Fix potential spacing inside custom matrix commands
        processed = processed.replace(/\\begin\{cases\}/g, '\\left\\{\\begin{matrix}');
        processed = processed.replace(/\\end\{cases\}/g, '\\end{matrix}\\right.');
        
        // Fix plain \aligned and \endaligned macros to proper environments for MathJax
        processed = processed.replace(/\\aligned\b/g, '\\begin{aligned}');
        processed = processed.replace(/\\endaligned\b/g, '\\end{aligned}');

        // 1.5. Strip metadata environments that should never be rendered
        processed = processed.replace(/\\begin\{daTN\}[\s\S]*?\\end\{daTN\}/gi, '');
        processed = processed.replace(/\\begin\{daDS\}[\s\S]*?\\end\{daDS\}/gi, '');
        processed = processed.replace(/\\begin\{daTL\}[\s\S]*?\\end\{daTL\}/gi, '');
        processed = processed.replace(/\\begin\{daTuLuan\}[\s\S]*?\\end\{daTuLuan\}/gi, '');

        // 1.6. Deduplicate \chotTN and \chotDS inside \begin{lgiai} to prevent multiple answer bars
        processed = processed.replace(/\\begin\{(lgiai|loigiai|solution)\}([\s\S]*?)\\end\{\1\}/gi, (match, env, content) => {
            let chotTN_match = [...content.matchAll(/\\chotTN\s*\{([A-D])\}/gi)].pop();
            let chotDS_match = [...content.matchAll(/\\chotDS\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}/gi)].pop();
            
            let cleaned = content.replace(/\\chotTN\s*\{[A-D]\}\s*\n?/gi, '')
                                 .replace(/\\chotDS\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}\s*\{[^}]+\}\s*\n?/gi, '');
            
            if (chotDS_match) {
                cleaned += `\n${chotDS_match[0]}`;
            } else if (chotTN_match) {
                cleaned += `\n${chotTN_match[0]}`;
            }
            return `\\begin{${env}}${cleaned}\\end{${env}}`;
        });

        // 1.7. EXTRACT MATH BLOCKS to protect them from HTML text formatting
        const mathBlocks = [];
        const mathPlaceholder = (index) => `___MATH_BLOCK_${index}___`;
        processed = processed.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\\begin\{equation(?:|\*)\}[\s\S]*?\\end\{equation(?:|\*)\}|\\begin\{align(?:|\*)\}[\s\S]*?\\end\{align(?:|\*)\}|\$[^$]*?\$)/g, (match) => {
            mathBlocks.push(match);
            return mathPlaceholder(mathBlocks.length - 1);
        });


        // 2. Clean up text formatting and display commands outside equations (TeX Studio PDF style)
        // Convert LaTeX quotes ``text'' to HTML curly quotes with serif font to mimic Computer Modern
        processed = processed.replace(/``([\s\S]*?)''/g, '<span style="font-family: \'Times New Roman\', serif;">“</span>$1<span style="font-family: \'Times New Roman\', serif;">”</span>');
        // Convert LaTeX en-dash (--) and em-dash (---) in text
        processed = processed.replace(/---/g, '—');
        processed = processed.replace(/--/g, '–');
        // Strip LaTeX paragraph and layout commands outside equations
        processed = processed.replace(/\\(?:noindent|indent|smallskip|medskip|bigskip|relax|ignorespaces|hfill|vfill)\b\s*/gi, '');
        processed = processed.replace(/\\(?:v|h)space\*?\s*\{[^}]*\}\s*/gi, '');
        processed = processed.replace(/\\newline\b\s*/gi, '<div class="tex-line-break"></div>');
        processed = processed.replace(/\\displaystyle\s+\\\s+/g, ' ');
        processed = processed.replace(/\\displaystyle\s*(?=[A-ZĐ_a-zđÀ-Ỹà-ỹ\\])/g, '');
        processed = processed.replace(/\\textbf\{([^}]+)\}/gi, '<b class="tex-textbf">$1</b>');
        processed = processed.replace(/\\textit\{([^}]+)\}/gi, '<i class="tex-textit">$1</i>');
        processed = processed.replace(/\\underline\{([^}]+)\}/gi, '<u class="tex-underline">$1</u>');
        processed = processed.replace(/\\emph\{([^}]+)\}/gi, '<i>$1</i>');
        processed = processed.replace(/\{\\bf\s+([^}]+)\}/gi, '<b class="tex-textbf">$1</b>');
        processed = processed.replace(/\\qquad\b/g, '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;');
        processed = processed.replace(/\\quad\b/g, '&nbsp;&nbsp;&nbsp;&nbsp;');

        // 3. Teacher Khoa's UI Badges & Icons
        processed = processed.replace(/\\faEdit\b/g, '📝');
        processed = processed.replace(/\\faCompass\b/g, '🧭');
        processed = processed.replace(/\\faGraduationCap\b/g, '🎓');

        // 4. Solution option badges (\cbov{a}, \cbox{a}) & line formatting
        // When separating solution statements (a, b, c, d), ensure each starts on a clean new paragraph with proper margin
        processed = processed.replace(/(?:\s*\\par\b\s*)*\\(cbov|cbox)\s*\{\s*([^}]+)\s*\}/gi, (match, type, val, offset) => {
            const badgeClass = type.toLowerCase() === 'cbox' ? 'badge-cbox' : 'badge-cbov-sol';
            const breakPrefix = offset > 5 ? '<div class="tex-par-break"></div>' : '';
            return `${breakPrefix}<span class="${badgeClass}">${val}</span>`;
        });

        // Any remaining standalone \par becomes a paragraph break
        processed = processed.replace(/\s*\\par\b\s*/gi, '<div class="tex-par-break"></div>');

        // 5. Solution & Answer summary bars (\chotDS, \chotTN, \chotTL - Chuẩn giao diện PDF TeX Studio)
        processed = processed.replace(/\\(?:dapanDS\s*\{[^}]*\}|chotDS)\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}\s*\{([^}]+)\}/gi, (m, a1, a2, a3, a4) => {
            const formatAns = (val) => {
                val = val.trim();
                if (/^(?:đ|đúng|true)$/i.test(val)) return 'đúng';
                if (/^(?:s|sai|false)$/i.test(val)) return 'sai';
                return val.toLowerCase();
            };
            return `<div class="chot-dapan-ds">` +
                       `<span class="chot-label">Chọn đáp án</span>` +
                       `<div class="chot-ds-grid">` +
                           `<div class="chot-ds-cell border-right"><b>a</b> ${formatAns(a1)}</div>` +
                           `<div class="chot-ds-cell border-right"><b>b</b> ${formatAns(a2)}</div>` +
                           `<div class="chot-ds-cell border-right"><b>c</b> ${formatAns(a3)}</div>` +
                           `<div class="chot-ds-cell"><b>d</b> ${formatAns(a4)}</div>` +
                       `</div>` +
                       `<span class="dot-fill-spacer"></span>` +
                       `<span class="square-end">□</span>` +
                   `</div>`;
        });

        processed = processed.replace(/\\chotTN\s*\{([^}]+)\}/gi, 
            '<div class="chot-dapan-row"><span class="chot-label">Chọn đáp án</span> <div class="chot-tn-box"><b>$1</b></div> <span class="dot-fill-spacer"></span> <span class="square-end">□</span></div>');

        processed = processed.replace(/\\(?:dapanTL\s*\{[^}]*\}|khungdapanTL)\s*((?:\{[^}]*\}\s*)+)/gi, (match, boxesPart) => {
            const boxes = [];
            const regex = /\{([^}]*)\}/g;
            let m;
            while ((m = regex.exec(boxesPart)) !== null) {
                const val = m[1].trim();
                boxes.push(`<span class="tl-box">${val || '&nbsp;'}</span>`);
            }
            return `<div class="chot-dapan-tl"><span class="chot-label">Đáp số ngắn</span> <div class="tl-boxes-grid">${boxes.join('')}</div> <span class="dot-fill-spacer"></span> <span class="square-end">□</span></div>`;
        });

        processed = processed.replace(/\\khungdapan\b/g, '');

        // 4. Transform LaTeX tables (\begin{tabular}...\end{tabular} & \begin{table}) into responsive HTML tables
        processed = processed.replace(/\\renewcommand\s*\{[^}]*\}\s*(?:\{[^}]*\})?/gi, '');
        processed = processed.replace(/\\setlength\s*\{[^}]*\}\s*(?:\{[^}]*\})?/gi, '');
        processed = processed.replace(/\\begin\{table\}(\s*\[[^\]]*\])?/gi, '');
        processed = processed.replace(/\\end\{table\}/gi, '');
        processed = processed.replace(/\\centering\b/gi, '');
        processed = processed.replace(/\\begin\{center\}/gi, '');
        processed = processed.replace(/\\end\{center\}/gi, '');
        processed = processed.replace(/\$\$?\s*(\\begin\{tabular\}[\s\S]*?\\end\{tabular\})\s*\$\$?/gi, '$1');

        processed = processed.replace(/\\begin\{tabular\}\s*(?:\{[^}]*\})?([\s\S]*?)\\end\{tabular\}/gi, (match, tableContent) => {
            let cleaned = tableContent
                .replace(/\\(?:hline|toprule|midrule|bottomrule|cline\{[^}]*\})/gi, '')
                .trim();
            const rows = cleaned.split(/\\\\\s*|\s*\\cr\s*/);
            let htmlTable = '<div class="math-table-wrapper"><table class="latex-html-table">';
            
            rows.forEach((rowStr) => {
                const trimmedRow = rowStr.trim();
                if (!trimmedRow) return;
                htmlTable += '<tr>';
                const cells = trimmedRow.split('&');
                cells.forEach((cellStr) => {
                    let cellData = cellStr.trim();
                    let colspan = 1;
                    const mcMatch = cellData.match(/\\multicolumn\{(\d+)\}\{[^}]*\}\{([\s\S]*)\}/i);
                    if (mcMatch) {
                        colspan = parseInt(mcMatch[1], 10) || 1;
                        cellData = mcMatch[2].trim();
                    }
                    cellData = cellData.replace(/\\rule\{[^}]*\}\{[^}]*\}/g, '').trim();
                    htmlTable += `<td colspan="${colspan}">${cellData}</td>`;
                });
                htmlTable += '</tr>';
            });
            htmlTable += '</table></div>';
            return htmlTable;
        });

        // Strip font-size wrappers that enclose tables (e.g. {\normalsize <div class="math-table-wrapper">...</div>})
        processed = processed.replace(/\{\s*\\(?:normalsize|large|small|footnotesize|scriptsize|Huge|huge|LARGE|Large)\b\s*(<div class="math-table-wrapper">[\s\S]*?<\/div>|\\includegraphics\s*(?:\[[^\]]*\])?\s*\{[^}]+\}|\\begin\{center\}[\s\S]*?\\end\{center\}|\\begin\{table\}[\s\S]*?\\end\{table\}|<div class="tex-image-wrapper">[\s\S]*?<\/div>)\s*\}/gi, '$1');

        // 5. Transform LaTeX list environments (\begin{itemize}, \begin{enumerate}, \begin{description}) & layout blocks
        processed = processed.replace(/\\begin\{(center|flushleft|flushright|quote|quotation)\}([\s\S]*?)\\end\{\1\}/gi, (match, env, content) => {
            const e = env.toLowerCase();
            if (e === 'center') return `<div class="tex-center" style="display: block !important; width: 100% !important; text-align: center !important; margin: 14px auto !important; clear: both !important;">${content}</div>`;
            if (e === 'flushleft') return `<div style="text-align: left; margin: 8px 0;">${content}</div>`;
            if (e === 'flushright') return `<div style="text-align: right; margin: 8px 0;">${content}</div>`;
            return `<blockquote class="tex-quote">${content}</blockquote>`;
        });

        let listLoopLimit = 10;
        const innermostListRegex = /\\begin\{(itemize|enumerate|description)\}(?:\s*\[([^\]]*)\])?((?:(?!\\begin\{(?:itemize|enumerate|description)\})[\s\S])*?)\\end\{\1\}/i;
        while (listLoopLimit-- > 0 && innermostListRegex.test(processed)) {
            processed = processed.replace(innermostListRegex, (match, type, optArg, content) => {
                const envType = type.toLowerCase();
                const isEnum = envType === 'enumerate';
                const isDesc = envType === 'description';
                const tag = isEnum ? 'ol' : 'ul';
                const listClass = isEnum ? 'tex-enumerate' : (isDesc ? 'tex-description' : 'tex-itemize');
                
                let styleAttr = '';
                if (isEnum && optArg) {
                    if (/a\)|a\b/.test(optArg)) styleAttr = ' style="list-style-type: lower-alpha;"';
                    else if (/A\)|A\b/.test(optArg)) styleAttr = ' style="list-style-type: upper-alpha;"';
                    else if (/i\)|i\b/.test(optArg)) styleAttr = ' style="list-style-type: lower-roman;"';
                    else if (/I\)|I\b/.test(optArg)) styleAttr = ' style="list-style-type: upper-roman;"';
                } else if (isDesc) {
                    styleAttr = ' style="list-style-type: none; padding-left: 12px;"';
                }

                const items = content.split(/\\item\b/);
                let itemsHtml = '';
                items.forEach((itemText, idx) => {
                    let text = itemText.trim();
                    if (idx === 0 && !text) return;
                    
                    let customBullet = '';
                    const customMatch = text.match(/^\s*\[([^\]]+)\]\s*([\s\S]*)$/);
                    let liClass = 'tex-item';
                    let liStyle = '';
                    if (customMatch) {
                        const bulletText = customMatch[1].trim();
                        text = customMatch[2].trim();
                        customBullet = isDesc ? `<b class="tex-desc-label">${bulletText}</b> ` : `<span class="tex-custom-bullet">${bulletText}</span> `;
                        liClass += ' has-custom-bullet';
                        liStyle = ' style="list-style-type: none;"';
                    }
                    itemsHtml += `<li class="${liClass}"${liStyle}>${customBullet}${text}</li>`;
                });

                return `<${tag} class="${listClass}"${styleAttr}>${itemsHtml}</${tag}>`;
            });
        }

        // 6. Transform LaTeX line breaks (\\) outside of math equations and environments into clean HTML line breaks
        processed = processed.replace(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$]*?\$|\\\([\s\S]*?\\\)|\\begin\{[^{}]+\}[\s\S]*?\\end\{[^{}]+\})|\\\\\s*/g, (match, mathBlock) => {
            if (mathBlock) {
                return mathBlock;
            }
            return '<div class="tex-line-break"></div>';
        });

        // 7. Xử lý hiển thị hình ảnh từ lệnh \includegraphics
        processed = processed.replace(/\\includegraphics\s*(?:\[[^\]]*\])?\s*\{([^}]+)\}/gi, (m, url) => {
            return `<div class="tex-image-wrapper" style="text-align: center; margin: 16px 0;"><img src="${url}" class="tex-image" style="max-width: 100%; max-height: 500px;" alt="Hình vẽ LaTeX" /></div>`;
        });

        // Hoàn trả nguyên bản mã TikZ đã được giữ trọn vẹn cú pháp sang container chờ WebAssembly biên dịch
        if (tikzBlocks.length > 0) {
            processed = processed.replace(/___TIKZ_TOKEN_(\d+)___/g, (m, idxStr) => {
                const idx = parseInt(idxStr, 10);
                const cleanTikz = tikzBlocks[idx] || '';
                const encoded = encodeURIComponent(cleanTikz);
                return `<div class="tex-tikz-wrapper" style="display: flex !important; justify-content: center !important; align-items: flex-start !important; width: 100% !important; margin: 16px 0 !important; clear: both !important; overflow-x: auto !important;"><span class="tikz-render-target" style="display: inline-block !important;" data-tikz="${encoded}"><span class="tikz-loading" style="display: inline-flex; align-items: center; gap: 8px; padding: 8px 14px; background: rgba(124, 58, 237, 0.08); border: 1px dashed var(--accent-violet); border-radius: 8px; color: var(--accent-violet); font-size: 0.88rem; font-weight: 500;"><span>⏳</span> Đang biên dịch hình vẽ TikZ (WebAssembly)...</span></span></div>`;
            });
        }

        // 8. Restore math blocks safely
        if (mathBlocks.length > 0) {
            for (let i = 0; i < mathBlocks.length; i++) {
                processed = processed.replace(mathPlaceholder(i), () => mathBlocks[i]);
            }
        }

        return processed;
    }

    /**
     * Render MathJax on a target DOM element (or array of elements) safely.
     * Uses Promise-based typesetting with automatic queuing.
     * @param {HTMLElement|Array<HTMLElement>} elements - Target container(s)
     */
    async typeset(elements = null) {
        if (!window.MathJax || !window.MathJax.typesetPromise) {
            console.warn("[MathEngine] MathJax 3 not fully initialized yet, waiting...");
            setTimeout(() => this.typeset(elements), 500);
            return;
        }

        const targetList = elements ? (Array.isArray(elements) ? elements : [elements]) : null;

        if (this.isRendering) {
            return new Promise((resolve) => {
                this.renderQueue.push({ targetList, resolve });
            });
        }

        this.isRendering = true;
        try {
            this.renderTikZ(targetList);
            await window.MathJax.typesetPromise(targetList);
        } catch (err) {
            console.error("[MathEngine] Error during MathJax SVG typesetting:", err);
        } finally {
            this.isRendering = false;
            if (this.renderQueue.length > 0) {
                const nextTask = this.renderQueue.shift();
                this.typeset(nextTask.targetList).then(nextTask.resolve);
            }
        }
    }

    /**
     * Áp dụng toàn bộ CSS fix và Pattern fix cho một SVG do TikZJax render ra.
     * Giải quyết 2 lỗi cốt lõi:
     *  1. Hình ảnh bị lệch phải (inline span không căn giữa được)  
     *  2. Pattern như north east lines bị tàng hình (cross-SVG currentColor bug của Chrome)
     */
    _applyTikzSvgFixes(svg, target) {
        // --- Fix 1: Kích thước SVG từ viewBox ---
        const vb = svg.getAttribute('viewBox');
        if (vb) {
            const p = vb.trim().split(/[\s,]+/).map(parseFloat);
            if (p.length === 4 && p[2] > 0) {
                svg.style.setProperty('width', p[2] + 'px', 'important');
                svg.style.setProperty('height', p[3] + 'px', 'important');
                svg.style.setProperty('max-width', '100%', 'important');
            }
        }
        svg.style.setProperty('display', 'block', 'important');
        svg.style.setProperty('overflow', 'visible', 'important');

        // --- Fix 2: Pattern cross-SVG currentColor bug ---
        // CRITICAL BUG CHÚ Ý: svg.getElementById() KHÔNG TỒN TẠI trên SVGElement.
        // Phải dùng svg.querySelector('#id') hoặc document.getElementById().
        // TikZJax lưu pattern gốc (pgfpat*, pgfsym*) trong một hidden SVG toàn cục.
        // Giải pháp: tìm & clone chúng vào local <defs> rồi thay currentColor → black.
        try {
            let localDefs = svg.querySelector('defs');
            if (!localDefs) {
                localDefs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
                svg.insertBefore(localDefs, svg.firstChild);
            }
            
            // Hàm helper clone một element từ document vào local defs (nếu chưa có)
            const cloneToLocalDefs = (globalId) => {
                if (!globalId) return;
                // Kiểm tra có trong local SVG chưa (ĐÚNG cách: querySelector)
                if (svg.querySelector('#' + CSS.escape(globalId))) return;
                const globalEl = document.getElementById(globalId);
                if (!globalEl) return;
                const clone = globalEl.cloneNode(true);
                // Thay tất cả currentColor bằng đen để hiển thị trên nền trắng
                clone.querySelectorAll('[stroke="currentColor"]').forEach(el => el.setAttribute('stroke', '#000000'));
                clone.querySelectorAll('[fill="currentColor"]').forEach(el => el.setAttribute('fill', 'none'));
                if (clone.getAttribute) {
                    if (clone.getAttribute('stroke') === 'currentColor') clone.setAttribute('stroke', '#000000');
                    if (clone.getAttribute('fill') === 'currentColor') clone.setAttribute('fill', 'none');
                }
                localDefs.appendChild(clone);
                // Đệ quy: nếu clone chứa <use> trỏ ra ngoài, clone tiếp
                clone.querySelectorAll('use').forEach(useEl => {
                    const h = useEl.getAttribute('xlink:href') || useEl.getAttribute('href');
                    if (h && h.startsWith('#')) cloneToLocalDefs(h.slice(1));
                });
            };
            
            // Bước 1: Xử lý tất cả pattern trong local SVG
            svg.querySelectorAll('defs pattern').forEach(pat => {
                // Fix currentColor trực tiếp trong body của pattern
                pat.querySelectorAll('[stroke="currentColor"]').forEach(el => el.setAttribute('stroke', '#000000'));
                pat.querySelectorAll('[fill="currentColor"]').forEach(el => el.setAttribute('fill', 'none'));
                
                // Clone pattern cha được reference bởi xlink:href (thường chứa patternUnits)
                const href = pat.getAttribute('xlink:href') || pat.getAttribute('href');
                if (href && href.startsWith('#')) cloneToLocalDefs(href.slice(1));
                
                // Clone symbol được reference bởi <use> bên trong pattern
                pat.querySelectorAll('use').forEach(useEl => {
                    const h = useEl.getAttribute('xlink:href') || useEl.getAttribute('href');
                    if (h && h.startsWith('#')) cloneToLocalDefs(h.slice(1));
                });
            });
            
            // Bước 2: Xử lý tất cả fill="url(#...)" trong SVG (không chỉ trong defs)
            svg.querySelectorAll('[fill^="url(#"]').forEach(el => {
                const fillVal = el.getAttribute('fill');
                const match = fillVal.match(/^url\(#([^)]+)\)$/);
                if (match) cloneToLocalDefs(match[1]);
            });

        } catch (e) {
            console.warn('[MathEngine] Pattern fix error:', e);
        }
    }

    /**
     * Generates a unique collision-resistant cache key for compiled TikZ SVGs.
     */
    getTikzCacheKey(rawTikz) {
        let hash = 0;
        for (let i = 0; i < rawTikz.length; i++) {
            const char = rawTikz.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return 'MATH_STUDIO_TIKZ_SVG_V9_DIAMOND_' + Math.abs(hash) + '_' + rawTikz.length;

    }

    /**
     * Finds embedded TikZ geometric diagrams and activates them via TikZJax WebAssembly compiler or Instant Cache.
     * By caching the compiled SVG in RAM and Persistent LocalStorage, subsequent load times drop from seconds to < 1ms (0 latency).
     */
    renderTikZ(targetList) {
        const containers = targetList || [document.body];
        if (!window._tikzMemoryCache) window._tikzMemoryCache = {};

        containers.forEach(container => {
            if (!container || !container.querySelectorAll) return;
            const targets = container.querySelectorAll('.tikz-render-target[data-tikz]');
            targets.forEach(target => {
                if (target.dataset.rendered === 'true') return;
                target.dataset.rendered = 'true';

                try {
                    let rawTikz = target.getAttribute('data-tikz') || '';
                    try {
                        rawTikz = decodeURIComponent(rawTikz);
                    } catch(err) {
                        // Fallback if raw text
                    }
                    
                    const cacheKey = this.getTikzCacheKey(rawTikz);

                    // 1. Instant RAM Cache Hit (< 0.1ms)
                    let cachedSvg = window._tikzMemoryCache[rawTikz];

                    // 2. Persistent LocalStorage Cache Hit (< 1ms)
                    if (!cachedSvg) {
                        try {
                            const stored = localStorage.getItem(cacheKey);
                            if (stored) {
                                const parsed = JSON.parse(stored);
                                // Loại bỏ cache bị lỗi là spinner tải hình (loading/animate) hoặc hình vẽ hỏng (broken-image)
                                if (parsed && parsed.code === rawTikz && parsed.svg && !/(spin|loading|loader|broken-image)/i.test(parsed.svg) && !parsed.svg.includes('animate')) {
                                    cachedSvg = parsed.svg;
                                    window._tikzMemoryCache[rawTikz] = cachedSvg;
                                }
                            }
                        } catch (e) {
                            // LocalStorage quota or access restrictions
                        }
                    }

                    // IF CACHED: Instantly inject rendered SVG without booting Wasm!
                    if (cachedSvg && !/(spin|loading|loader|broken-image)/i.test(cachedSvg) && !cachedSvg.includes('animate')) {
                        target.innerHTML = cachedSvg;
                        const svg = target.querySelector('svg');
                        if (svg) this._applyTikzSvgFixes(svg, target);
                        return; // Zero-latency exit!
                    }

                    // CACHE MISS: First-time compile via TikZJax WebAssembly
                    target.innerHTML = '';
                    
                    // Dọn dẹp khoảng trắng
                    let cleanRawTikz = rawTikz.replace(/\r/g, '').replace(/\t/g, ' ').replace(/\n\s*\n/g, '\n').trim();

                    // MỚI: Thử gọi Server Python cục bộ trước (Siêu mạnh, hỗ trợ mọi package)
                    const serverUrl = window.SERVER_URL || 'http://localhost:7080';
                    fetch(`${serverUrl}/api/render-single-tikz`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ tikz_code: cleanRawTikz })
                    })
                    .then(res => res.json())
                    .then(data => {
                        if (data.ok && data.svg) {
                            target.innerHTML = data.svg;
                            const svg = target.querySelector('svg');
                            if (svg) this._applyTikzSvgFixes(svg, target);
                            
                            // Lưu vào Lightning Cache
                            try {
                                const svgHtml = target.innerHTML;
                                if (window._tikzMemoryCache) window._tikzMemoryCache[rawTikz] = svgHtml;
                                const cacheData = JSON.stringify({ code: rawTikz, svg: svgHtml });
                                localStorage.setItem(cacheKey, cacheData);
                            } catch (err) {}
                        } else {
                            throw new Error('Server returned error');
                        }
                    })
                    .catch(() => {
                        // FALLBACK: Nếu Server tắt hoặc lỗi, dùng TikZJax WebAssembly (chạy Offline)
                        const script = document.createElement('script');
                        script.type = 'text/tikz';
                        script.dataset.packages = "tkz-tab,pgfplots,amsmath,amssymb";
                        const preamble = "\\usepackage{tkz-tab}\n\\usepackage{pgfplots}\n\\usepackage{amsmath,amssymb}\n\\usetikzlibrary{calc,angles,quotes,intersections,shapes,shapes.geometric,arrows,arrows.meta,decorations.markings,positioning,patterns,backgrounds,fit,3d,shadows,shapes.callouts,decorations.pathreplacing,lindenmayersystems}\n";
                        script.textContent = preamble + cleanRawTikz;
                        target.appendChild(script);

                        // The observer intercepts the newly created SVG from TikZJax Wasm, styles it, and caches it instantly
                        const observer = new MutationObserver((mutations, obs) => {
                            const svg = target.querySelector('svg');
                            // Đảm bảo đây là SVG hình vẽ toán học thật sự, KHÔNG PHẢI biểu tượng loading spinner của TikZJax hay hình vẽ hỏng
                            if (svg && !svg.querySelector('animate, animateTransform') && !/(spin|loading|loader|broken-image)/i.test(svg.getAttribute('class') || '') && !/(spin|loading|loader|broken-image)/i.test(svg.innerHTML || '')) {
                                this._applyTikzSvgFixes(svg, target);
                                obs.disconnect();

                                // Persist to Lightning Cache for zero-latency future loading
                                try {
                                    const svgHtml = target.innerHTML;
                                    if (window._tikzMemoryCache) window._tikzMemoryCache[rawTikz] = svgHtml;
                                    const cacheData = JSON.stringify({ code: rawTikz, svg: svgHtml });
                                    localStorage.setItem(cacheKey, cacheData);
                                } catch (err) {
                                    console.warn("[MathEngine] Storage quota reached, keeping TikZ in memory cache:", err);
                                }
                            }
                        });
                        observer.observe(target, { childList: true, subtree: true });

                        if (window.tikzjax && typeof window.tikzjax.processQueue === 'function') {
                            window.tikzjax.processQueue();
                        } else {
                            try {
                                // Wake up TikZJax WebAssembly engine (app initialization listeners are strictly protected by { once: true })
                                document.dispatchEvent(new Event('DOMContentLoaded'));
                            } catch(e) {}
                        }
                    });
                } catch (e) {
                    console.error("Error activating TikZ figure:", e);
                    target.innerHTML = '<span style="color: #ef4444; font-size: 0.9rem;">Lỗi giải mã hình vẽ TikZ.</span>';
                }
            });
        });
    }

    /**
     * Instant preview renderer for Live Studio with throttling/debouncing to keep UX responsive.
     * @param {string} latexText - Raw code from textarea
     * @param {HTMLElement} previewContainer - DOM node for output
     */
    async renderLivePreview(latexText, previewContainer) {
        if (!previewContainer) return;
        
        // Render inside an authentic A4 PDF Sheet Viewport (Chuẩn phong cách Sách Khoan & TeX Studio)
        let htmlFormatted = `<div class="pdf-a4-page" id="pdf-a4-document">`;
        try {
            const parsedMeta = window.latexParser ? window.latexParser.parse(latexText) : { title: "Đề Thi LaTeX" };
            
            // Academic Header
            htmlFormatted += `
                <div class="pdf-header">
                    <h2 class="pdf-doc-title">${parsedMeta.title || "Đề Thi Khảo Sát Chất Lượng Toán"}</h2>
                    <div class="pdf-doc-meta">Môn: Toán học • Cấu trúc Chuẩn • Biên soạn & Tự xuất bản LaTeX</div>
                    <div class="pdf-divider"></div>
                </div>
            `;
            
            // 1. Strip out non-printable setup commands and preambles
            let cleanText = latexText || "";
            cleanText = cleanText.replace(/\\documentclass(\s*\[[^\]]*\])?\{[^}]*\}/gi, '');
            cleanText = cleanText.replace(/\\usepackage(\s*\[[^\]]*\])?\{[^}]*\}/gi, '');
            cleanText = cleanText.replace(/\\geometry\{[^}]*\}/gi, '');
            cleanText = cleanText.replace(/\\usetikzlibrary\{[^}]*\}/gi, '');
            cleanText = cleanText.replace(/\\setstretch\{[^}]*\}/gi, '');
            cleanText = cleanText.replace(/\\setlength\{[^}]*\}(?:\{[^}]*\})?/gi, '');
            cleanText = cleanText.replace(/\\renewcommand\{[^}]*\}(?:\{[^}]*\})?/gi, '');
            cleanText = cleanText.replace(/\\begin\{document\}/gi, '');
            cleanText = cleanText.replace(/\\end\{document\}/gi, '');
            cleanText = cleanText.replace(/\\setcounter\{[^}]*\}\{[^}]*\}/gi, '');
            // Remove standalone comment lines (beginning with % and not \%)
            cleanText = cleanText.split('\n').filter(line => !line.trim().startsWith('%')).join('\n');
            
            // 2. Replace section commands with stylish Pro A4 Section Headers
            cleanText = cleanText.replace(/\\phanI\b/gi, '___SEC___PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn.___SEC_DESC___Thí sinh trả lời từ câu 1 đến câu hết. Mỗi câu hỏi chỉ chọn một phương án.___ENDSEC___');
            cleanText = cleanText.replace(/\\phanII\b/gi, '___SEC___PHẦN II. Câu trắc nghiệm đúng sai.___SEC_DESC___Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.___ENDSEC___');
            cleanText = cleanText.replace(/\\phanIII\b/gi, '___SEC___PHẦN III. Câu trắc nghiệm trả lời ngắn.___SEC_DESC___Thí sinh điền kết quả hoặc đáp số chốt.___ENDSEC___');
            cleanText = cleanText.replace(/\\phanIV\b/gi, '___SEC___PHẦN IV. Câu hỏi tự luận / vận dụng cao.___SEC_DESC___Trình bày lời giải chi tiết.___ENDSEC___');
            
            // 3. Sequential splitting by Section headers & Question blocks
            // Match blocks: Section header, Question (\begin{cau/ex/btp}...\end{cau/ex/btp}), or Plain Prose text/equations
            const regexBlocks = /(___SEC___[\s\S]*?___ENDSEC___|\\begin\{(?:cau|ex|btp)\}[\s\S]*?\\end\{(?:cau|ex|btp)\})/gi;
            const segments = [];
            let lastIdx = 0;
            let match;
            while ((match = regexBlocks.exec(cleanText)) !== null) {
                if (match.index > lastIdx) {
                    const prose = cleanText.substring(lastIdx, match.index).trim();
                    if (prose) segments.push({ type: 'prose', content: prose });
                }
                segments.push({ type: match[0].startsWith('___SEC___') ? 'section' : 'question', content: match[0] });
                lastIdx = regexBlocks.lastIndex;
            }
            if (lastIdx < cleanText.length) {
                const tail = cleanText.substring(lastIdx).trim();
                if (tail) segments.push({ type: 'prose', content: tail });
            }
            
            let currentQNumber = 1;
            if (segments.length === 0) {
                htmlFormatted += `<div style="padding: 50px 20px; text-align: center; color: #64748b; font-size: 1.1rem;">Trang In A4 Trắng.<br><span style="font-size:0.95rem;">Hãy gõ hoặc dán mã đề thi của Bạn vào bảng bên trái để hiển thị tài liệu PDF chuẩn 100% tại đây!</span></div>`;
            } else {
                segments.forEach(seg => {
                    if (seg.type === 'prose') {
                        htmlFormatted += `<div class="pdf-prose-block" style="margin-bottom: 16px; font-size: 1.05rem; line-height: 1.6; font-family: 'Times New Roman', Times, serif;">${this.preprocessLaTeX(seg.content)}</div>`;
                    } else if (seg.type === 'section') {
                        currentQNumber = 1; // reset counter on new section
                        const parts = seg.content.replace('___SEC___', '').replace('___ENDSEC___', '').split('___SEC_DESC___');
                        htmlFormatted += `<div class="pdf-section-header"><b>${parts[0]}</b> ${parts[1] || ""}</div>`;
                    } else if (seg.type === 'question') {
                        const qRaw = seg.content;
                        // Strip \begin and \end
                        let body = qRaw.replace(/\\begin\{(?:cau|ex|btp)\}/i, '').replace(/\\end\{(?:cau|ex|btp)\}/i, '').trim();
                        
                        // Extract Solution (\begin{lgiai}...\end{lgiai})
                        let solutionHtml = '';
                        const solMatch = body.match(/\\begin\{(?:lgiai|loigiai|solution)\}([\s\S]*?)\\end\{(?:lgiai|loigiai|solution)\}/i);
                        if (solMatch) {
                            solutionHtml = `<div class="pdf-solution-box"><span class="pdf-sol-label">Lời giải.</span><div class="pdf-sol-content">${this.preprocessLaTeX(solMatch[1].trim())}</div></div>`;
                            body = body.replace(solMatch[0], '').trim();
                        }
                        
                        // Check for \choicedstable (Tabular True/False)
                        if (body.includes('\\choicedstable')) {
                            const cdsIdx = body.search(/\\choicedstable/i);
                            let tableHtml = '';
                            if (cdsIdx !== -1) {
                                const sub = body.substring(cdsIdx);
                                const extracted = this.extractBraceGroups(sub, 4);
                                const groups = extracted.groups || extracted;
                                const endIdx = extracted.endIdx !== undefined ? extracted.endIdx : -1;
                                if (groups.length > 0) {
                                    const statements = [groups[0] || "", groups[1] || "", groups[2] || "", groups[3] || ""];
                                    // Extract answers from solution if present (\chotDS or \dapanDS)
                                    let trueFlags = [true, false, false, true];
                                    const daMatch = solMatch ? solMatch[1].match(/\\(chotDS|dapanDS)(?:\{[^}]*\})?\s*(?:\{([^}]*)\})\s*(?:\{([^}]*)\})\s*(?:\{([^}]*)\})\s*(?:\{([^}]*)\})/i) : null;
                                    if (daMatch) {
                                        trueFlags = [2,3,4,5].map(i => daMatch[i] && (daMatch[i].toLowerCase().includes('đ') || daMatch[i].toLowerCase().includes('true') || daMatch[i].toLowerCase().includes('đúng')));
                                    }
                                    const rowsHtml = statements.map((st, idx) => {
                                        const letter = ['a)', 'b)', 'c)', 'd)'][idx];
                                        const isT = trueFlags[idx];
                                        const badge = isT ? `<span class="pdf-tf-badge true-badge">Đúng</span>` : `<span class="pdf-tf-badge false-badge">Sai</span>`;
                                        return `<tr><td class="col-opt"><b>${letter}</b> ${this.preprocessLaTeX(st)}</td><td class="col-ans text-center">${badge}</td></tr>`;
                                    }).join('');
                                    tableHtml = `<table class="pdf-tabular-table"><thead><tr><th>Mệnh đề / Phát biểu</th><th class="text-center" style="width: 85px;">Đáp án</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
                                    if (endIdx !== -1) {
                                        body = (body.substring(0, cdsIdx) + sub.substring(endIdx)).trim();
                                    } else {
                                        body = body.substring(0, cdsIdx).trim();
                                    }
                                }
                            }
                            // Strip lingering daDS
                            body = body.replace(/\\begin\{daDS\}[\s\S]*?\\end\{daDS\}/gi, '').trim();
                            htmlFormatted += `<div class="pdf-question-item"><div class="pdf-q-text"><span class="pdf-q-num"><img src="${localStorage.getItem('nt-question-icon-url') || 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'}" onerror="this.src='data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'" style="width:1.3em; height:1.3em; vertical-align:-0.25em; margin-right:4px;" alt="icon" /></span> ${this.preprocessLaTeX(body)}</div>${tableHtml}${solutionHtml}</div>`;
                        }
                        // Check for MCQ (\autocot or \choice or \motcot)
                        else if (/(?:\\autocot|\\choice|\\motcot|\\haicot|\\bancot)/i.test(body)) {
                            const mcqMatch = body.match(/(\\(?:autocot|choice|motcot|haicot|bancot))/i);
                            let optsHtml = '';
                            if (mcqMatch) {
                                const mcqIdx = mcqMatch.index;
                                const sub = body.substring(mcqIdx);
                                const extracted = this.extractBraceGroups(sub, 4);
                                const groups = extracted.groups || extracted;
                                const endIdx = extracted.endIdx !== undefined ? extracted.endIdx : -1;
                                if (groups.length > 0) {
                                    const opts = groups.slice(0, 4);
                                    optsHtml = `<div class="pdf-mcq-grid">` + opts.map((opt, optIdx) => {
                                        const letter = ['A', 'B', 'C', 'D'][optIdx];
                                        const isTrue = /\\(True|true)\b/.test(opt);
                                        const cleanOpt = this.preprocessLaTeX(opt.replace(/\\(True|true)\b\s*/g, '').trim());
                                        const badge = isTrue ? `<span class="pdf-ans-frame" title="Đáp án đúng">[ ${letter} ]</span>` : `<b>${letter}.</b>`;
                                        return `<div class="pdf-mcq-opt">${badge} ${cleanOpt}</div>`;
                                    }).join('') + `</div>`;
                                    if (endIdx !== -1) {
                                        body = (body.substring(0, mcqIdx) + sub.substring(endIdx)).trim();
                                    } else {
                                        body = body.substring(0, mcqIdx).trim();
                                    }
                                }
                            }
                            body = body.replace(/\\begin\{daTN\}[\s\S]*?\\end\{daTN\}/gi, '').trim();
                            htmlFormatted += `<div class="pdf-question-item"><div class="pdf-q-text"><span class="pdf-q-num"><img src="${localStorage.getItem('nt-question-icon-url') || 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'}" onerror="this.src='data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'" style="width:1.3em; height:1.3em; vertical-align:-0.25em; margin-right:4px;" alt="icon" /></span> ${this.preprocessLaTeX(body)}</div>${optsHtml}${solutionHtml}</div>`;
                        }
                        // Otherwise Short Answer or Essay
                        else {
                            body = body.replace(/\\begin\{daTN\}[\s\S]*?\\end\{daTN\}/gi, '').trim();
                            body = body.replace(/\\begin\{daDS\}[\s\S]*?\\end\{daDS\}/gi, '').trim();
                            body = body.replace(/\\begin\{daTL\}[\s\S]*?\\end\{daTL\}/gi, '').trim();
                            body = body.replace(/\\khungdapan/gi, '').trim();
                            htmlFormatted += `<div class="pdf-question-item"><div class="pdf-q-text"><span class="pdf-q-num"><img src="${localStorage.getItem('nt-question-icon-url') || 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'}" onerror="this.src='data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'" style="width:1.3em; height:1.3em; vertical-align:-0.25em; margin-right:4px;" alt="icon" /></span> ${this.preprocessLaTeX(body)}</div>${solutionHtml}</div>`;
                        }
                        currentQNumber++;
                    }
                });
            }
            htmlFormatted += `</div>`; // End A4 sheet
        } catch (err) {
            console.error("Error during sequential A4 rendering:", err);
            htmlFormatted = `<div class="pdf-a4-page" id="pdf-a4-document"><div class="pdf-prose-block">Lỗi hiển thị tài liệu: ${err.message}</div></div>`;
        }
        
        previewContainer.innerHTML = htmlFormatted;
        await this.typeset(previewContainer);
    }

    /**
     * Switch renderer type dynamically if user wants CommonHTML instead of SVG
     */
    switchRendererType(type) {
        this.defaultRenderer = type;
        console.log(`[MathEngine] Renderer set to MathJax 3 (${type.toUpperCase()})`);
        this.typeset(); // Refresh screen
    }
}

// Global Export
window.mathEngine = new MathEngine();
