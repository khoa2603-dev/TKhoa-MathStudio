/**
 * MathStudio V2 - Interactive Exam Runner & Automated Grading Engine
 * Configured for Vietnam High School Graduation Exam Mathematics Structure (BGD 2025)
 * Supports Part I (MCQ), Part II (Tabular True/False 0.1-0.25-0.5-1.0), Part III (Short Answer), and Part IV (Essay).
 */
class ExamRunner {
    constructor() {
        this.currentExam = null;
        this.userAnswers = {
            part1: [], // array of selected option index (0,1,2,3 or null)
            part2: [], // array of arrays of boolean/null ([ [true, false, null, true], ... ])
            part3: [], // array of strings
            part4: []  // essay notes
        };
        this.timeRemaining = 0;
        this.timerInterval = null;
        this.isSubmitted = false;

        this.initEventListeners();
    }

    initEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            if (this._erInitialized) return;
            this._erInitialized = true;
            const btnSubmit = document.getElementById('btn-submit-exam');
            if (btnSubmit) {
                btnSubmit.addEventListener('click', () => this.confirmSubmit());
            }

            const btnRetake = document.getElementById('btn-retake-test');
            if (btnRetake) {
                btnRetake.addEventListener('click', () => {
                    if (this.currentExam) this.startExam(this.currentExam.id);
                });
            }

            const btnPrint = document.getElementById('btn-print-solutions');
            if (btnPrint) {
                btnPrint.addEventListener('click', () => window.print());
            }

            const chkWrongOnly = document.getElementById('chk-show-only-wrong');
            if (chkWrongOnly) {
                chkWrongOnly.addEventListener('change', (e) => {
                    this.filterDetailedSolutions(e.target.checked);
                });
            }
        });
    }

    startExam(examId) {
        const examData = window.storageManager.getExamById(examId);
        if (!examData) {
            alert("Không tìm thấy dữ liệu đề thi này!");
            return;
        }

        this.currentExam = examData;
        this.isSubmitted = false;

        // Initialize empty user answers
        this.userAnswers.part1 = new Array((examData.part1 || []).length).fill(null);
        this.userAnswers.part2 = (examData.part2 || []).map(q => new Array(q.statements ? q.statements.length : 4).fill(null));
        this.userAnswers.part3 = new Array((examData.part3 || []).length).fill("");
        this.userAnswers.part4 = new Array((examData.part4 || []).length).fill("");

        // Setup Header Info
        const titleEl = document.getElementById('active-exam-title');
        if (titleEl) titleEl.textContent = examData.title || "Đề Thi Khảo Sát Toán 2025";

        // Setup Timer
        const timeLimit = examData.timeLimitMinutes || 90;
        this.timeRemaining = timeLimit * 60;
        this.startTimer();

        // Render sections and navigation palette
        this.renderExamPaper();
        this.renderPalette();

        // Switch to exam view
        if (window.app && window.app.switchView) {
            window.app.switchView('exam');
        }

        // Trigger MathJax typeset
        window.mathEngine.typeset();
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.updateTimerDisplay();

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();

            if (this.timeRemaining <= 0) {
                clearInterval(this.timerInterval);
                alert("⏰ Hết giờ làm bài! Hệ thống sẽ tự động nộp bài và tính điểm.");
                this.submitExam();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const timerEl = document.getElementById('timer-display');
        if (!timerEl) return;

        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        timerEl.textContent = formatted;

        if (this.timeRemaining <= 300) {
            timerEl.style.color = 'var(--accent-crimson)';
            timerEl.style.animation = 'pulse 1s infinite';
        } else {
            timerEl.style.color = '';
            timerEl.style.animation = '';
        }
    }

    renderExamPaper() {
        // PART 1: MCQ 4 choices
        const p1Container = document.getElementById('section-mcq-container');
        const p1List = document.getElementById('mcq-questions-list');
        if (p1List && p1Container) {
            if (this.currentExam.part1 && this.currentExam.part1.length > 0) {
                p1Container.style.display = 'block';
                p1List.innerHTML = this.currentExam.part1.map((q, qIdx) => `
                    <div class="exam-question-card" id="card-p1-q${qIdx}">
                        <div class="q-header"><b>Câu ${qIdx + 1}.</b> ${window.mathEngine.preprocessLaTeX(q.content)}</div>
                        <div class="mcq-options-grid">
                            ${q.options.map((opt, oIdx) => `
                                <label class="mcq-option-label" id="lbl-p1-q${qIdx}-o${oIdx}">
                                    <input type="radio" name="p1-q${qIdx}" value="${oIdx}" onchange="window.examRunner.onMCQChange(${qIdx}, ${oIdx})">
                                    <span class="opt-indicator">${['A', 'B', 'C', 'D'][oIdx]}</span>
                                    <span class="opt-text">${window.mathEngine.preprocessLaTeX(opt)}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                `).join('');
            } else {
                p1Container.style.display = 'none';
            }
        }

        // PART 2: TABULAR TRUE/FALSE
        const p2Container = document.getElementById('section-tabular-container');
        const p2List = document.getElementById('tabular-questions-list');
        if (p2List && p2Container) {
            if (this.currentExam.part2 && this.currentExam.part2.length > 0) {
                p2Container.style.display = 'block';
                p2List.innerHTML = this.currentExam.part2.map((q, qIdx) => `
                    <div class="exam-question-card" id="card-p2-q${qIdx}">
                        <div class="q-header"><b>Câu ${qIdx + 1}.</b> ${window.mathEngine.preprocessLaTeX(q.content)}</div>
                        <table class="tabular-table">
                            <thead>
                                <tr>
                                    <th>Mệnh đề / Phát biểu</th>
                                    <th style="width: 80px; text-align: center;">Đúng</th>
                                    <th style="width: 80px; text-align: center;">Sai</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${q.statements.map((st, sIdx) => `
                                    <tr>
                                        <td><b>${st.label || ['a)','b)','c)','d)'][sIdx]}</b> ${window.mathEngine.preprocessLaTeX(st.text)}</td>
                                        <td style="text-align: center;">
                                            <input type="radio" name="p2-q${qIdx}-s${sIdx}" value="true" class="tf-radio true-radio" onchange="window.examRunner.onTabularChange(${qIdx}, ${sIdx}, true)">
                                        </td>
                                        <td style="text-align: center;">
                                            <input type="radio" name="p2-q${qIdx}-s${sIdx}" value="false" class="tf-radio false-radio" onchange="window.examRunner.onTabularChange(${qIdx}, ${sIdx}, false)">
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                `).join('');
            } else {
                p2Container.style.display = 'none';
            }
        }

        // PART 3: SHORT ANSWER
        const p3Container = document.getElementById('section-short-container');
        const p3List = document.getElementById('short-questions-list');
        if (p3List && p3Container) {
            if (this.currentExam.part3 && this.currentExam.part3.length > 0) {
                p3Container.style.display = 'block';
                p3List.innerHTML = this.currentExam.part3.map((q, qIdx) => `
                    <div class="exam-question-card" id="card-p3-q${qIdx}">
                        <div class="q-header"><b>Câu ${qIdx + 1}.</b> ${window.mathEngine.preprocessLaTeX(q.content)}</div>
                        <div class="short-answer-input-container">
                            <span class="input-label">👉 Điền đáp số của bạn:</span>
                            <input type="text" class="short-ans-input" id="input-p3-q${qIdx}" placeholder="VD: 7.35 hoặc -15" oninput="window.examRunner.onShortAnswerChange(${qIdx}, this.value)">
                        </div>
                    </div>
                `).join('');
            } else {
                p3Container.style.display = 'none';
            }
        }

        // PART 4: ESSAY (Tự luận)
        const p4Container = document.getElementById('section-essay-container');
        const p4List = document.getElementById('essay-questions-list');
        if (p4List && p4Container) {
            if (this.currentExam.part4 && this.currentExam.part4.length > 0) {
                p4Container.style.display = 'block';
                p4List.innerHTML = this.currentExam.part4.map((q, qIdx) => `
                    <div class="exam-question-card" id="card-p4-q${qIdx}">
                        <div class="q-header"><b>Câu ${qIdx + 1} (Tự luận).</b> ${window.mathEngine.preprocessLaTeX(q.content)}</div>
                        <div class="essay-note-box">
                            <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 8px;">📌 Bạn có thể gõ nháp ý tưởng giải vào khung dưới hoặc trình bày ra giấy thi:</p>
                            <textarea class="short-ans-input" style="width: 100%; height: 90px; padding: 10px; font-size: 0.95rem;" placeholder="Ghi chú nhanh các bước giải..." oninput="window.examRunner.onEssayChange(${qIdx}, this.value)"></textarea>
                        </div>
                    </div>
                `).join('');
            } else {
                p4Container.style.display = 'none';
            }
        }
    }

    renderPalette() {
        const paletteContainer = document.getElementById('palette-grid');
        if (!paletteContainer) return;
        let html = "";

        // Part 1 Palette
        if (this.currentExam.part1 && this.currentExam.part1.length > 0) {
            html += `<div class="palette-sec-label">Phần I</div><div class="palette-group">`;
            this.currentExam.part1.forEach((_, i) => {
                html += `<button class="palette-btn" id="btn-pal-p1-q${i}" onclick="window.examRunner.scrollToQuestion('card-p1-q${i}')">${i+1}</button>`;
            });
            html += `</div>`;
        }

        // Part 2 Palette
        if (this.currentExam.part2 && this.currentExam.part2.length > 0) {
            html += `<div class="palette-sec-label">Phần II</div><div class="palette-group">`;
            this.currentExam.part2.forEach((_, i) => {
                html += `<button class="palette-btn" id="btn-pal-p2-q${i}" onclick="window.examRunner.scrollToQuestion('card-p2-q${i}')">${i+1}</button>`;
            });
            html += `</div>`;
        }

        // Part 3 Palette
        if (this.currentExam.part3 && this.currentExam.part3.length > 0) {
            html += `<div class="palette-sec-label">Phần III</div><div class="palette-group">`;
            this.currentExam.part3.forEach((_, i) => {
                html += `<button class="palette-btn" id="btn-pal-p3-q${i}" onclick="window.examRunner.scrollToQuestion('card-p3-q${i}')">${i+1}</button>`;
            });
            html += `</div>`;
        }

        // Part 4 Palette
        if (this.currentExam.part4 && this.currentExam.part4.length > 0) {
            html += `<div class="palette-sec-label">Phần IV (TL)</div><div class="palette-group">`;
            this.currentExam.part4.forEach((_, i) => {
                html += `<button class="palette-btn" id="btn-pal-p4-q${i}" onclick="window.examRunner.scrollToQuestion('card-p4-q${i}')">${i+1}</button>`;
            });
            html += `</div>`;
        }

        paletteContainer.innerHTML = html;
        this.updateProgressCount();
    }

    scrollToQuestion(elementId) {
        const el = document.getElementById(elementId);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.boxShadow = "0 0 20px var(--accent-cyan-glow)";
            setTimeout(() => { el.style.boxShadow = ""; }, 1500);
        }
    }

    onMCQChange(qIndex, selectedOption) {
        this.userAnswers.part1[qIndex] = selectedOption;
        // Highlight active radio label
        for (let i = 0; i < 4; i++) {
            const lbl = document.getElementById(`lbl-p1-q${qIndex}-o${i}`);
            if (lbl) lbl.classList.toggle('selected', i === selectedOption);
        }
        const palBtn = document.getElementById(`btn-pal-p1-q${qIndex}`);
        if (palBtn) palBtn.classList.add('answered');
        this.updateProgressCount();
    }

    onTabularChange(qIndex, sIndex, val) {
        if (!this.userAnswers.part2[qIndex]) this.userAnswers.part2[qIndex] = [];
        this.userAnswers.part2[qIndex][sIndex] = val;

        // Check if all statements in this question are answered
        const isAllAnswered = this.userAnswers.part2[qIndex].every(v => v !== null && v !== undefined);
        const palBtn = document.getElementById(`btn-pal-p2-q${qIndex}`);
        if (palBtn) palBtn.classList.toggle('answered', isAllAnswered);
        this.updateProgressCount();
    }

    onShortAnswerChange(qIndex, val) {
        this.userAnswers.part3[qIndex] = val.trim();
        const palBtn = document.getElementById(`btn-pal-p3-q${qIndex}`);
        if (palBtn) palBtn.classList.toggle('answered', val.trim().length > 0);
        this.updateProgressCount();
    }

    onEssayChange(qIndex, val) {
        this.userAnswers.part4[qIndex] = val;
        const palBtn = document.getElementById(`btn-pal-p4-q${qIndex}`);
        if (palBtn) palBtn.classList.toggle('answered', val.trim().length > 0);
        this.updateProgressCount();
    }

    updateProgressCount() {
        const progressEl = document.getElementById('answered-count');
        if (!progressEl) return;

        let answered = 0;
        let total = this.currentExam ? (this.currentExam.totalQuestions || 0) : 0;

        answered += this.userAnswers.part1.filter(v => v !== null).length;
        answered += this.userAnswers.part2.filter(arr => arr && arr.every(x => x !== null)).length;
        answered += this.userAnswers.part3.filter(v => v && v.trim() !== '').length;
        answered += this.userAnswers.part4.filter(v => v && v.trim() !== '').length;

        progressEl.textContent = `${answered} / ${total} câu`;
    }

    confirmSubmit() {
        if (confirm("📝 Bạn có chắc chắn muốn nộp bài và xem Lời Giải Chi Tiết không?")) {
            this.submitExam();
        }
    }

    submitExam() {
        if (this.isSubmitted) return;
        this.isSubmitted = true;
        if (this.timerInterval) clearInterval(this.timerInterval);

        const results = this.calculateScores();
        this.showResults(results);

        if (window.app && window.app.switchView) {
            window.app.switchView('result');
        }

        window.mathEngine.typeset();
        if (window.storageManager && window.storageManager.saveTestResult) {
            window.storageManager.saveTestResult(this.currentExam.id, results);
        }
    }

    calculateScores() {
        let p1Score = 0, p2Score = 0, p3Score = 0;
        let p1Correct = 0, p3Correct = 0;
        
        // 1. Part I Scoring: Standard 0.25 points per correct item (or proportionally scaled to 3.0 points)
        const p1Count = (this.currentExam.part1 || []).length;
        const p1PointPerQ = p1Count > 0 ? (3.0 / p1Count) : 0;
        const p1Results = (this.currentExam.part1 || []).map((q, idx) => {
            const userChoice = this.userAnswers.part1[idx];
            const isCorrect = (userChoice === q.correct);
            if (isCorrect) {
                p1Correct++;
                p1Score += p1PointPerQ;
            }
            return { question: q, userChoice, isCorrect };
        });

        // 2. Part II Scoring (2025 BGD Rule per question: 1 right = 0.1, 2 = 0.25, 3 = 0.5, all 4 = 1.0)
        const p2Results = (this.currentExam.part2 || []).map((q, idx) => {
            const userArr = this.userAnswers.part2[idx] || [];
            let correctCount = 0;
            const stmtResults = q.statements.map((st, sIdx) => {
                const isCorrect = (userArr[sIdx] === st.isTrue);
                if (isCorrect) correctCount++;
                return { statement: st, userVal: userArr[sIdx], isCorrect };
            });

            let pts = 0;
            if (correctCount === 1) pts = 0.1;
            else if (correctCount === 2) pts = 0.25;
            else if (correctCount === 3) pts = 0.5;
            else if (correctCount === 4) pts = 1.0;

            p2Score += pts;
            return { question: q, stmtResults, pts, correctCount };
        });

        // 3. Part III Scoring: Short Answer (Proportionally scaled to 3.0 points total or 0.5 per question)
        const p3Count = (this.currentExam.part3 || []).length;
        const p3PointPerQ = p3Count > 0 ? (3.0 / p3Count) : 0.5;
        const p3Results = (this.currentExam.part3 || []).map((q, idx) => {
            const userVal = (this.userAnswers.part3[idx] || "").replace(',', '.').trim();
            const targetVal = (q.correctValue || "").replace(',', '.').trim();
            const isCorrect = (userVal === targetVal && userVal !== "");
            if (isCorrect) {
                p3Correct++;
                p3Score += p3PointPerQ;
            }
            return { question: q, userVal, isCorrect };
        });

        // 4. Part IV (Essay / Tự luận): Evaluated by detailed solutions
        const p4Results = (this.currentExam.part4 || []).map((q, idx) => {
            return { question: q, userNote: this.userAnswers.part4[idx] || "" };
        });

        const totalScore = Math.min(10.0, Math.round((p1Score + p2Score + p3Score) * 100) / 100);

        return {
            totalScore,
            p1Score: Math.round(p1Score * 100) / 100,
            p2Score: Math.round(p2Score * 100) / 100,
            p3Score: Math.round(p3Score * 100) / 100,
            p1Correct, p1Count, p3Correct, p3Count,
            p1Results, p2Results, p3Results, p4Results
        };
    }

    showResults(res) {
        const totalEl = document.getElementById('result-total-score');
        if (totalEl) totalEl.textContent = res.totalScore.toFixed(2);

        const statusEl = document.getElementById('result-status-text');
        if (statusEl) {
            if (res.totalScore >= 8.0) statusEl.textContent = "Xuất Sắc! Bạn Đã Đánh Kệ Toán Ngoại Hạng! 🏆";
            else if (res.totalScore >= 6.5) statusEl.textContent = "Kết Quả Khá Tốt! Tiếp Tục Phát Huy Nhá! ⭐";
            else statusEl.textContent = "Đã Hoàn Thành Cống Hiến! Hãy Bổ Sung Thêm Kiến Thức nhé! 💪";
        }

        const s1El = document.getElementById('score-p1');
        if (s1El) s1El.textContent = `${res.p1Correct} / ${res.p1Count} đúng (${res.p1Score}đ)`;
        
        const s2El = document.getElementById('score-p2');
        if (s2El) s2El.textContent = `Đạt ${res.p2Score} điểm theo quy chế BGD`;
        
        const s3El = document.getElementById('score-p3');
        if (s3El) s3El.textContent = `${res.p3Correct} / ${res.p3Count} đúng (${res.p3Score}đ)`;

        const s4El = document.getElementById('score-p4');
        if (s4El) s4El.textContent = `${(res.p4Results || []).length} câu - Xem giải bên dưới`;

        this.lastResults = res;
        this.renderDetailedSolutions(res, false);
    }

    renderDetailedSolutions(res, onlyWrong) {
        const listEl = document.getElementById('detailed-solutions-list');
        if (!listEl) return;

        let html = "";

        // Part 1 Solutions
        if (res.p1Results.length > 0) {
            html += `<div class="sol-section-title">PHẦN I. TRẮC NGHIỆM LỰA CHỌN A, B, C, D</div>`;
            res.p1Results.forEach((r, idx) => {
                if (onlyWrong && r.isCorrect) return;
                html += `
                    <div class="solution-card ${r.isCorrect ? 'sol-correct' : 'sol-wrong'}">
                        <div class="sol-q-title"><b>Câu ${idx+1}.</b> ${window.mathEngine.preprocessLaTeX(r.question.content)}</div>
                        <div class="sol-options-grid">
                            ${r.question.options.map((opt, oIdx) => `
                                <div class="sol-opt ${oIdx === r.question.correct ? 'is-target-correct' : (oIdx === r.userChoice ? 'is-user-wrong' : '')}">
                                    <b>${['A','B','C','D'][oIdx]}.</b> ${window.mathEngine.preprocessLaTeX(opt)}
                                    ${oIdx === r.question.correct ? ' ✔️ (Đáp án đúng)' : ''}
                                    ${oIdx === r.userChoice && !r.isCorrect ? ' ❌ (Bạn đã chọn)' : ''}
                                </div>
                            `).join('')}
                        </div>
                        <div class="sol-explanation">
                            <div class="sol-title">💡 Lời Giải Chi Tiết Chuẩn Thầy Khoa:</div>
                            ${window.mathEngine.preprocessLaTeX(r.question.solution || "Chưa có giải giải.")}
                        </div>
                    </div>
                `;
            });
        }

        // Part 2 Solutions
        if (res.p2Results.length > 0) {
            html += `<div class="sol-section-title">PHẦN II. TRẮC NGHIỆM ĐÚNG / SAI</div>`;
            res.p2Results.forEach((r, idx) => {
                if (onlyWrong && r.correctCount === 4) return;
                html += `
                    <div class="solution-card ${r.correctCount === 4 ? 'sol-correct' : 'sol-wrong'}">
                        <div class="sol-q-title"><b>Câu ${idx+1}.</b> ${window.mathEngine.preprocessLaTeX(r.question.content)} <span class="badge-score-p2">(${r.correctCount}/4 ý đúng - Đạt ${r.pts} điểm)</span></div>
                        <table class="tabular-table-preview">
                            <thead><tr><th>Mệnh Đề</th><th style="width:100px;">Chuẩn</th><th style="width:120px;">Bạn chọn</th><th style="width:80px;">Kết quả</th></tr></thead>
                            <tbody>
                                ${r.stmtResults.map((s, sIdx) => `
                                    <tr style="${s.isCorrect ? '' : 'background: hsla(348, 86%, 58%, 0.08);'}">
                                        <td><b>${s.statement.label || ['a)','b)','c)','d)'][sIdx]}</b> ${window.mathEngine.preprocessLaTeX(s.statement.text)}</td>
                                        <td style="text-align:center; font-weight:bold; color:var(--color-myteal);">${s.statement.isTrue ? 'ĐÚNG' : 'SAI'}</td>
                                        <td style="text-align:center;">${s.userVal === null ? '<em>Bỏ trống</em>' : (s.userVal ? 'ĐÚNG' : 'SAI')}</td>
                                        <td style="text-align:center;">${s.isCorrect ? '✔️' : '❌'}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        <div class="sol-explanation">
                            <div class="sol-title">💡 Phân Tích & Giải Thích Chi Tiết:</div>
                            ${window.mathEngine.preprocessLaTeX(r.question.solution || "Chưa có phân tích cho bảng này.")}
                        </div>
                    </div>
                `;
            });
        }

        // Part 3 Solutions
        if (res.p3Results.length > 0) {
            html += `<div class="sol-section-title">PHẦN III. TRẮC NGHIỆM TRẢ LỜI NGẮN</div>`;
            res.p3Results.forEach((r, idx) => {
                if (onlyWrong && r.isCorrect) return;
                html += `
                    <div class="solution-card ${r.isCorrect ? 'sol-correct' : 'sol-wrong'}">
                        <div class="sol-q-title"><b>Câu ${idx+1}.</b> ${window.mathEngine.preprocessLaTeX(r.question.content)}</div>
                        <div class="sol-short-ans-result">
                            <div>🎯 Đáp số chuẩn của hệ thống: <span class="correct-badge-ans">${r.question.correctValue}</span></div>
                            <div>📝 Đáp số bạn đã nhập: <span class="user-badge-ans ${r.isCorrect ? 'ok' : 'err'}">${r.userVal || '(Bỏ trống)'} ${r.isCorrect ? '✔️' : '❌'}</span></div>
                        </div>
                        <div class="sol-explanation">
                            <div class="sol-title">💡 Lời Giải & Hướng Dẫn Kỹ Năng Tính:</div>
                            ${window.mathEngine.preprocessLaTeX(r.question.solution || "Chưa có giải chi tiết.")}
                        </div>
                    </div>
                `;
            });
        }

        // Part 4 Solutions
        if (res.p4Results && res.p4Results.length > 0) {
            html += `<div class="sol-section-title">PHẦN IV. CÂU HỎI TỰ LUẬN & LỜI GIẢI ĐẦY ĐỦ</div>`;
            res.p4Results.forEach((r, idx) => {
                html += `
                    <div class="solution-card sol-neutral">
                        <div class="sol-q-title"><b>Câu ${idx+1} (Tự luận).</b> ${window.mathEngine.preprocessLaTeX(r.question.content)}</div>
                        ${r.userNote ? `<div style="padding:10px; background:rgba(255,255,255,0.05); border-radius:6px; margin-bottom:12px;"><b>📌 Ghi chú của bạn:</b><br>${r.userNote}</div>` : ''}
                        <div class="sol-explanation">
                            <div class="sol-title">💡 Lời Giải Tự Luận Chi Tiết Chuẩn LaTeX:</div>
                            ${window.mathEngine.preprocessLaTeX(r.question.solution || "Chưa có lời giải chi tiết cho câu tự luận này.")}
                        </div>
                    </div>
                `;
            });
        }

        listEl.innerHTML = html;
        window.mathEngine.typeset();
    }

    filterDetailedSolutions(onlyWrong) {
        if (this.lastResults) {
            this.renderDetailedSolutions(this.lastResults, onlyWrong);
        }
    }
}

// Global Export
window.examRunner = new ExamRunner();
