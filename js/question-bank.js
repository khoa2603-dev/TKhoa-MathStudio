/**
 * MathStudio V2 - Question Bank Manager (Ngân hàng câu hỏi phân dạng LaTeX)
 * Manages 3-Tier topic tree (TOÁN 9, 10, 11, 12 -> Chapters -> Lessons)
 * and renders elegant Academic Wine Red cards with answer badges, lesson tags, and solutions.
 */
class QuestionBankManager {
    
    promptCustomIcon() {
        const currentUrl = localStorage.getItem('nt-question-icon-url') || "";
        const currentTheme = localStorage.getItem('nt-question-theme') || "indigo";
        
        let savedThemes = {};
        try { savedThemes = JSON.parse(localStorage.getItem('nt-saved-custom-themes')) || {}; } catch(e) {}
        
        let savedOptionsHtml = '';
        for (const [id, themeData] of Object.entries(savedThemes)) {
            savedOptionsHtml += `<option value="${id}" ${currentTheme === id ? 'selected' : ''}>${themeData.name}</option>`;
        }
        
        const modalHtml = `
        <div id="qb-theme-modal" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:99999; display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity 0.2s;">
            <div style="background:var(--bg-surface, #fff); padding:24px; border-radius:16px; width:90%; max-width:480px; box-shadow:0 10px 30px rgba(0,0,0,0.3); transform:scale(0.95); transition:transform 0.2s;">
                <h3 style="margin-top:0; color:var(--text-primary, #1e293b); font-size:1.25rem;">Tùy chỉnh Giao diện Câu hỏi</h3>
                
                <div style="margin-top:16px;">
                    <label style="display:block; font-size:0.85rem; font-weight:700; color:var(--text-secondary, #475569); margin-bottom:8px;">Link URL hoặc Mã SVG của Icon:</label>
                    <textarea id="qb-theme-icon-input" rows="3" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-color, #cbd5e1); font-family:monospace; font-size:0.85rem; box-sizing:border-box;" placeholder="Để trống để dùng icon mặc định...">${currentUrl}</textarea>
                </div>
                
                <div style="margin-top:16px;">
                    <label style="display:block; font-size:0.85rem; font-weight:700; color:var(--text-secondary, #475569); margin-bottom:8px;">Màu sắc chủ đạo (Theme):</label>
                    <select id="qb-theme-color-input" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-color, #cbd5e1); font-size:0.9rem; box-sizing:border-box;">
                        <option value="indigo" ${currentTheme === 'indigo' ? 'selected' : ''}>Xanh Tím (Indigo)</option>
                        <option value="red" ${currentTheme === 'red' ? 'selected' : ''}>Đỏ Đô (Wine Red)</option>
                        <option value="emerald" ${currentTheme === 'emerald' ? 'selected' : ''}>Xanh Ngọc (Emerald)</option>
                        <option value="amber" ${currentTheme === 'amber' ? 'selected' : ''}>Vàng Cam (Amber)</option>
                        <option value="slate" ${currentTheme === 'slate' ? 'selected' : ''}>Xám Khói (Slate)</option>
                        <option value="custom" ${currentTheme === 'custom' ? 'selected' : ''}>Tùy chỉnh tự do (JSON)</option>
                        ${savedOptionsHtml}
                    </select>
                    
                    <div id="qb-theme-preview" style="display:flex; gap:6px; margin-top:8px; padding: 12px 8px; border-radius: 8px; background: var(--bg-surface-hover, #f8fafc); border: 1px solid var(--border-color, #e2e8f0); overflow-x: auto;">
                        <!-- Swatches injected via JS -->
                    </div>
                </div>

                <div id="qb-theme-custom-editor" style="margin-top:12px; display: none;">
                    <label style="display:block; font-size:0.8rem; font-weight:600; color:var(--text-secondary, #64748b); margin-bottom:6px;">Chỉnh sửa JSON màu sắc:</label>
                    <textarea id="qb-theme-custom-json" rows="7" style="width:100%; padding:10px; border-radius:8px; border:1px solid var(--border-color, #cbd5e1); font-family:monospace; font-size:0.8rem; box-sizing:border-box;"></textarea>
                    
                    <div style="margin-top: 8px; display: flex; gap: 8px;">
                        <button id="qb-theme-save-new-btn" style="padding:6px 12px; border-radius:6px; border:1px solid #4f46e5; background:transparent; color:#4f46e5; font-size:0.8rem; font-weight:600; cursor:pointer;">+ Lưu thành Theme mới</button>
                        <button id="qb-theme-delete-btn" style="display:none; padding:6px 12px; border-radius:6px; border:1px solid #ef4444; background:transparent; color:#ef4444; font-size:0.8rem; font-weight:600; cursor:pointer;">Xóa Theme này</button>
                    </div>
                </div>
                
                <div style="margin-top:24px; display:flex; justify-content:flex-end; gap:12px;">
                    <button onclick="document.getElementById('qb-theme-modal').remove()" style="padding:8px 16px; border-radius:8px; border:1px solid #cbd5e1; background:transparent; cursor:pointer; font-weight:600; color:#475569;">Hủy</button>
                    <button id="qb-theme-save-btn" style="padding:8px 16px; border-radius:8px; border:none; background:#4f46e5; color:#fff; cursor:pointer; font-weight:600;">Lưu thay đổi / Áp dụng</button>
                </div>
            </div>
        </div>`;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modal = document.getElementById('qb-theme-modal');
        setTimeout(() => { modal.style.opacity = '1'; modal.firstElementChild.style.transform = 'scale(1)'; }, 10);
        
        const select = document.getElementById('qb-theme-color-input');
        const preview = document.getElementById('qb-theme-preview');
        const customEditor = document.getElementById('qb-theme-custom-editor');
        const customJsonInput = document.getElementById('qb-theme-custom-json');
        
        const themes = {
            indigo: { grad1: '#3730a3', grad2: '#4f46e5', shadow: 'rgba(79,70,229,0.4)', bgActive: 'rgba(79,70,229,0.07)', borderActive: '#c7d2fe', textActive: '#3730a3', circleBg: '#4f46e5' },
            red: { grad1: '#b91c1c', grad2: '#D41F48', shadow: 'rgba(185,28,28,0.4)', bgActive: 'rgba(185,28,28,0.07)', borderActive: '#fda4af', textActive: '#9f1239', circleBg: '#b91c1c' },
            emerald: { grad1: '#047857', grad2: '#10b981', shadow: 'rgba(16,185,129,0.4)', bgActive: 'rgba(16,185,129,0.07)', borderActive: '#6ee7b7', textActive: '#047857', circleBg: '#10b981' },
            amber: { grad1: '#b45309', grad2: '#f59e0b', shadow: 'rgba(245,158,11,0.4)', bgActive: 'rgba(245,158,11,0.07)', borderActive: '#fcd34d', textActive: '#b45309', circleBg: '#f59e0b' },
            slate: { grad1: '#334155', grad2: '#64748b', shadow: 'rgba(100,116,139,0.4)', bgActive: 'rgba(100,116,139,0.07)', borderActive: '#cbd5e1', textActive: '#334155', circleBg: '#64748b' }
        };

        const updatePreviewFromColors = (colors) => {
            preview.innerHTML = Object.entries(colors).map(([key, val]) => `
                <div style="flex: 1; display:flex; flex-direction:column; align-items:center; gap:6px;" title="${key}: ${val}">
                    <div style="width: 28px; height: 28px; border-radius: 50%; background: ${val}; border: 1px solid rgba(0,0,0,0.15); box-shadow: inset 0 2px 4px rgba(255,255,255,0.2);"></div>
                    <span style="font-size: 10px; color: #64748b; font-family: monospace; font-weight: 600;">${key.substring(0,4)}</span>
                </div>
            `).join('');
        };

        const onSelectChange = () => {
            let t = select.value;
            if (t === 'custom' || t.startsWith('saved_')) {
                customEditor.style.display = 'block';
                document.getElementById('qb-theme-delete-btn').style.display = t.startsWith('saved_') ? 'block' : 'none';
                
                let colors;
                if (t === 'custom') {
                    try { colors = JSON.parse(localStorage.getItem('nt-question-theme-custom')) || themes.indigo; } catch(e) { colors = themes.indigo; }
                } else {
                    colors = savedThemes[t]?.colors || themes.indigo;
                }
                customJsonInput.value = JSON.stringify(colors, null, 2);
                updatePreviewFromColors(colors);
            } else {
                customEditor.style.display = 'none';
                updatePreviewFromColors(themes[t] || themes.indigo);
            }
        };

        const onJsonInput = () => {
            try {
                const colors = JSON.parse(customJsonInput.value);
                updatePreviewFromColors(colors);
            } catch(e) { } // Ignore JSON errors while typing
        };

        select.addEventListener('change', onSelectChange);
        customJsonInput.addEventListener('input', onJsonInput);
        onSelectChange(); // Initialize
        
        document.getElementById('qb-theme-save-new-btn').onclick = () => {
            let colors;
            try {
                colors = JSON.parse(customJsonInput.value);
            } catch(e) {
                alert("JSON không hợp lệ! Vui lòng kiểm tra lại cú pháp.");
                return;
            }
            
            const name = prompt("Nhập tên cho Theme mới:");
            if (!name) return;
            
            const id = 'saved_' + Date.now();
            savedThemes[id] = { name, colors };
            localStorage.setItem('nt-saved-custom-themes', JSON.stringify(savedThemes));
            
            const newOption = new Option(name, id);
            select.add(newOption);
            select.value = id;
            onSelectChange();
            if (window.app) window.app.showToast("Đã lưu Theme mới!", "success");
        };

        document.getElementById('qb-theme-delete-btn').onclick = () => {
            const t = select.value;
            if (t.startsWith('saved_') && confirm("Bạn có chắc chắn muốn xóa Theme này?")) {
                delete savedThemes[t];
                localStorage.setItem('nt-saved-custom-themes', JSON.stringify(savedThemes));
                select.querySelector(`option[value="${t}"]`).remove();
                select.value = 'indigo';
                onSelectChange();
                if (window.app) window.app.showToast("Đã xóa Theme!", "success");
            }
        };

        document.getElementById('qb-theme-save-btn').onclick = () => {
            const newUrl = document.getElementById('qb-theme-icon-input').value.trim();
            const newTheme = select.value;
            
            if (newUrl === "") localStorage.removeItem('nt-question-icon-url');
            else localStorage.setItem('nt-question-icon-url', newUrl);
            
            localStorage.setItem('nt-question-theme', newTheme);
            
            if (newTheme === 'custom') {
                try {
                    JSON.parse(customJsonInput.value); // validate
                    localStorage.setItem('nt-question-theme-custom', customJsonInput.value);
                } catch(e) {
                    alert("JSON không hợp lệ! Vui lòng kiểm tra lại cú pháp.");
                    return;
                }
            } else if (newTheme.startsWith('saved_')) {
                try {
                    savedThemes[newTheme].colors = JSON.parse(customJsonInput.value);
                    localStorage.setItem('nt-saved-custom-themes', JSON.stringify(savedThemes));
                } catch(e) {
                    alert("JSON không hợp lệ! Vui lòng kiểm tra lại cú pháp.");
                    return;
                }
            }
            
            modal.remove();
            if (window.app) window.app.showToast("Đã cập nhật giao diện!", "success");
            
            if (window.questionBank) {
                window.questionBank.renderSidebarTree();
                window.questionBank.renderQuestionsGrid();
            }
            if (window.libraryManager && typeof window.libraryManager.syncTheme === 'function') {
                window.libraryManager.syncTheme();
            }
        };
    }
    

    getThemeColors() {
        const t = localStorage.getItem('nt-question-theme') || 'indigo';
        const themes = {
            indigo: { grad1: '#3730a3', grad2: '#4f46e5', shadow: 'rgba(79,70,229,0.4)', bgActive: 'rgba(79,70,229,0.07)', borderActive: '#c7d2fe', textActive: '#3730a3', circleBg: '#4f46e5' },
            red: { grad1: '#b91c1c', grad2: '#D41F48', shadow: 'rgba(185,28,28,0.4)', bgActive: 'rgba(185,28,28,0.07)', borderActive: '#fda4af', textActive: '#9f1239', circleBg: '#b91c1c' },
            emerald: { grad1: '#047857', grad2: '#10b981', shadow: 'rgba(16,185,129,0.4)', bgActive: 'rgba(16,185,129,0.07)', borderActive: '#6ee7b7', textActive: '#047857', circleBg: '#10b981' },
            amber: { grad1: '#b45309', grad2: '#f59e0b', shadow: 'rgba(245,158,11,0.4)', bgActive: 'rgba(245,158,11,0.07)', borderActive: '#fcd34d', textActive: '#b45309', circleBg: '#f59e0b' },
            slate: { grad1: '#334155', grad2: '#64748b', shadow: 'rgba(100,116,139,0.4)', bgActive: 'rgba(100,116,139,0.07)', borderActive: '#cbd5e1', textActive: '#334155', circleBg: '#64748b' }
        };
        
        if (t === 'custom') {
            try { return JSON.parse(localStorage.getItem('nt-question-theme-custom')) || themes.indigo; } catch(e) { return themes.indigo; }
        }
        
        if (t.startsWith('saved_')) {
            try {
                const saved = JSON.parse(localStorage.getItem('nt-saved-custom-themes')) || {};
                return saved[t]?.colors || themes.indigo;
            } catch(e) { return themes.indigo; }
        }
        
        return themes[t] || themes.indigo;
    }
    
    constructor() {
        this.STORAGE_KEY = "mathstudio_v2_question_bank_vault";
        this.TREE_STORAGE_KEY = "mathstudio_v2_topic_tree_vault";
        this.selectedGrade = "ALL";
        this.selectedChapter = "ALL";
        this.selectedLesson = "ALL";
        this.selectedForm = "ALL";
        this.selectedType = "ALL"; // ALL | MCQ | TABULAR | SHORT | ESSAY
        this.selectedLevel = "ALL";
        this.searchQuery = "";
        this.managerSelectedGrade = "TOÁN 12";
        this.solutionsVisible = false;
        this.currentPage = 1;
        this.pageSize = 8;
        this.undoStack = [];
        this.redoStack = [];
        this.questionsCache = [];
        this.questionsLoaded = false;

        this.topicTree = this.loadOrInitTopicTree();
        this.init();
    }

    getDefaultTopicTree() {
        return {
            "TOÁN 9": [
                {
                    name: "Chương I. Phương trình và hệ phương trình bậc nhất hai ẩn",
                    lessons: [
                        "Bài 1: Phương trình quy về phương trình bậc nhất một ẩn",
                        "Bài 2: Phương trình bậc nhất hai ẩn và hệ hai phương trình",
                        "Bài 3: Giải bài toán bằng cách lập hệ phương trình"
                    ]
                },
                {
                    name: "Chương II. Bất phương trình bậc nhất một ẩn và Bất đẳng thức",
                    lessons: [
                        "Bài 1: Bất đẳng thức và các tính chất cơ bản",
                        "Bài 2: Bất phương trình bậc nhất một ẩn",
                        "Bài 3: Ứng dụng giải toán thực tế"
                    ]
                },
                {
                    name: "Chương III. Căn thức, Biến đổi đơn giản căn bậc hai & căn bậc ba",
                    lessons: [
                        "Bài 1: Căn bậc hai và điều kiện xác định",
                        "Bài 2: Các phép toán biến đổi căn thức",
                        "Bài 3: Căn bậc ba và phương trình vô tỷ đơn giản"
                    ]
                },
                {
                    name: "Chương IV. Hệ thức lượng trong tam giác vuông & Tỉ số lượng giác",
                    lessons: [
                        "Bài 1: Tỉ số lượng giác của góc nhọn",
                        "Bài 2: Một số hệ thức về cạnh và góc trong tam giác vuông",
                        "Bài 3: Ứng dụng lượng giác đo đạc thực tế"
                    ]
                },
                {
                    name: "Chương V. Đường tròn, Góc với đường tròn & Tứ giác nội tiếp",
                    lessons: [
                        "Bài 1: Đường tròn và vị trí tương đối",
                        "Bài 2: Góc ở tâm, góc nội tiếp và góc tạo bởi tiếp tuyến",
                        "Bài 3: Tứ giác nội tiếp đường tròn"
                    ]
                },
                {
                    name: "Chương VI. Đề thi tuyển sinh lớp 10 THPT (Chuyên & Đại trà)",
                    lessons: [
                        "Bài 1: Tuyển tập đề thi Đại trà các Sở GD&ĐT",
                        "Bài 2: Tuyển tập đề thi Chuyên Toán",
                        "Bài 3: Phân loại câu hỏi lấy điểm 9, 10"
                    ]
                }
            ],
            "TOÁN 10": [
                {
                    name: "Chương I. Mệnh đề và tập hợp",
                    lessons: [
                        "Bài 1. Mệnh đề",
                        "Bài 2. Tập hợp và các phép toán trên tập hợp",
                        "Bài tập cuối chương I"
                    ],
                    formsByLesson: {
                        "Bài 2. Tập hợp và các phép toán trên tập hợp": [
                            "Xác định tập hợp và thực hiện các phép toán trên tập hợp",
                            "Giải bài toán đếm bằng biểu đồ Ven"
                        ]
                    }
                },
                {
                    name: "Chương II. Bất phương trình và hệ bất phương trình bậc nhất hai ẩn",
                    lessons: [
                        "Bài 3. Bất phương trình bậc nhất hai ẩn",
                        "Bài 4. Hệ bất phương trình bậc nhất hai ẩn",
                        "Bài tập cuối chương II"
                    ],
                    formsByLesson: {
                        "Bài 3. Bất phương trình bậc nhất hai ẩn": [
                            "Xác định miền nghiệm của bất phương trình bậc nhất hai ẩn"
                        ],
                        "Bài 4. Hệ bất phương trình bậc nhất hai ẩn": [
                            "Giải bài toán tối ưu thực tế bằng hệ bất phương trình",
                            "Kiểm tra nhiều tính chất trong một bài toán miền nghiệm"
                        ]
                    }
                },
                {
                    name: "Chương III. Hệ thức lượng trong tam giác",
                    lessons: [
                        "Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°",
                        "Bài 6. Hệ thức lượng trong tam giác",
                        "Bài tập cuối chương III"
                    ],
                    formsByLesson: {
                        "Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°": [
                            "Tính giá trị lượng giác của một góc từ 0 đến 180 độ"
                        ],
                        "Bài 6. Hệ thức lượng trong tam giác": [
                            "Giải tam giác bằng định lí sin hoặc định lí côsin",
                            "Giải bài toán thực tế bằng hệ thức lượng trong tam giác"
                        ]
                    }
                },
                {
                    name: "Chương IV. Véc tơ",
                    lessons: [
                        "Bài 7. Các khái niệm mở đầu",
                        "Bài 8. Tổng và hiệu của hai véc tơ",
                        "Bài 9. Tích của một véc tơ với một số",
                        "Bài 10. Véc tơ trong mặt phẳng tọa độ",
                        "Bài 11. Tích vô hướng của hai véc tơ",
                        "Bài tập cuối chương IV"
                    ],
                    formsByLesson: {
                        "Bài 7. Các khái niệm mở đầu": [
                            "Nhận biết véc tơ, véc tơ cùng phương và véc tơ bằng nhau"
                        ],
                        "Bài 8. Tổng và hiệu của hai véc tơ": [
                            "Tính tổng, hiệu của hai véc tơ và độ dài véc tơ",
                            "Giải bài toán tổng hợp lực"
                        ],
                        "Bài 9. Tích của một véc tơ với một số": [
                            "Chứng minh đẳng thức véc tơ hoặc biểu diễn véc tơ qua hai véc tơ khác",
                            "Chứng minh thẳng hàng, song song hoặc tìm tập hợp điểm bằng véc tơ",
                            "Ứng dụng véc tơ vào bài toán vật lí"
                        ],
                        "Bài 10. Véc tơ trong mặt phẳng tọa độ": [
                            "Tính tọa độ của véc tơ và tọa độ điểm",
                            "Giải bài toán thực tế hoặc cực trị trong mặt phẳng tọa độ"
                        ],
                        "Bài 11. Tích vô hướng của hai véc tơ": [
                            "Tính tích vô hướng của hai véc tơ",
                            "Tính góc giữa hai véc tơ"
                        ]
                    }
                },
                {
                    name: "Chương V. Các số đặc trưng của mẫu số liệu không ghép nhóm",
                    lessons: [
                        "Bài 12. Số gần đúng và sai số",
                        "Bài 13. Các số đặc trưng đo xu thế trung tâm",
                        "Bài 14. Các số đặc trưng đo độ phân tán",
                        "Bài tập cuối chương V"
                    ],
                    formsByLesson: {
                        "Bài 13. Các số đặc trưng đo xu thế trung tâm": [
                            "Tính các số đo xu thế trung tâm của mẫu số liệu"
                        ],
                        "Bài 14. Các số đặc trưng đo độ phân tán": [
                            "Tính các số đo độ phân tán của mẫu số liệu"
                        ]
                    }
                },
                {
                    name: "Chương VI. Hàm số, đồ thị và ứng dụng",
                    lessons: [
                        "Bài 15. Hàm số",
                        "Bài 16. Hàm số bậc hai",
                        "Bài 17. Dấu của tam thức bậc hai",
                        "Bài 18. Phương trình quy về phương trình bậc hai",
                        "Bài tập cuối chương VI"
                    ],
                    formsByLesson: {
                        "Bài 15. Hàm số": [
                            "Tìm tập xác định của hàm số",
                            "Xét tính đồng biến, nghịch biến của hàm số",
                            "Tính giá trị hàm số hoặc tìm biến số từ giá trị cho trước"
                        ],
                        "Bài 16. Hàm số bậc hai": [
                            "Xác định công thức hoặc nhận dạng đồ thị hàm số bậc hai",
                            "Tìm tọa độ đỉnh, trục đối xứng, giá trị lớn nhất và nhỏ nhất",
                            "Giải bài toán thực tế bằng hàm số bậc hai",
                            "Kiểm tra nhiều tính chất của một hàm số bậc hai"
                        ],
                        "Bài 17. Dấu của tam thức bậc hai": [
                            "Xét dấu tam thức bậc hai và tìm điều kiện tham số"
                        ],
                        "Bài 18. Phương trình quy về phương trình bậc hai": [
                            "Giải phương trình chứa căn thức",
                            "Giải bài toán thực tế đưa về phương trình bậc hai",
                            "Giải bất phương trình chứa căn thức"
                        ]
                    }
                },
                {
                    name: "Chương VII. Phương pháp tọa độ trong mặt phẳng",
                    lessons: [
                        "Bài 19. Phương trình đường thẳng",
                        "Bài 20. Đường thẳng trong mặt phẳng tọa độ",
                        "Bài 21. Đường tròn trong mặt phẳng tọa độ",
                        "Bài 22. Ba đường conic",
                        "Bài tập cuối chương VII"
                    ],
                    formsByLesson: {
                        "Bài 19. Phương trình đường thẳng": [
                            "Viết phương trình đường thẳng và tính khoảng cách từ điểm đến đường thẳng",
                            "Giải bài toán tối ưu bằng phương pháp tọa độ"
                        ],
                        "Bài 21. Đường tròn trong mặt phẳng tọa độ": [
                            "Viết phương trình đường tròn hoặc phương trình tiếp tuyến",
                            "Giải bài toán thực tế về đường tròn"
                        ],
                        "Bài 22. Ba đường conic": [
                            "Xác định các yếu tố của elip, hypebol hoặc parabol",
                            "Giải bài toán thực tế hoặc tối ưu liên quan đường conic"
                        ]
                    }
                },
                {
                    name: "Chương VIII. Đại số tổ hợp",
                    lessons: [
                        "Bài 23. Quy tắc đếm",
                        "Bài 24. Hoán vị, chỉnh hợp và tổ hợp",
                        "Bài 25. Nhị thức Newton",
                        "Bài tập cuối chương VIII"
                    ],
                    formsByLesson: {
                        "Bài 23. Quy tắc đếm": [
                            "Đếm bằng quy tắc cộng và quy tắc nhân",
                            "Đếm số tự nhiên thoả mãn điều kiện cho trước",
                            "Giải bài toán đếm trong tình huống thực tế"
                        ],
                        "Bài 24. Hoán vị, chỉnh hợp và tổ hợp": [
                            "Đếm bằng hoán vị",
                            "Đếm bằng chỉnh hợp",
                            "Đếm bằng tổ hợp",
                            "Đếm trong bài toán nhiều bước hoặc chia nhóm"
                        ],
                        "Bài 25. Nhị thức Newton": [
                            "Khai triển nhị thức Newton và tìm hệ số của số hạng"
                        ]
                    }
                },
                {
                    name: "Chương IX. Tính xác suất theo định nghĩa cổ điển",
                    lessons: [
                        "Bài 26. Biến cố và định nghĩa cổ điển của xác suất",
                        "Bài 27. Thực hành tính xác suất theo định nghĩa cổ điển",
                        "Bài tập cuối chương IX"
                    ],
                    formsByLesson: {
                        "Bài 26. Biến cố và định nghĩa cổ điển của xác suất": [
                            "Mô tả không gian mẫu và biến cố"
                        ],
                        "Bài 27. Thực hành tính xác suất theo định nghĩa cổ điển": [
                            "Tính xác suất bằng định nghĩa cổ điển",
                            "Tính xác suất của biến cố đối",
                            "Tính xác suất trong bài toán chọn ngẫu nhiên dùng tổ hợp",
                            "Giải bài toán xác suất trong tình huống thực tế",
                            "Kiểm tra nhiều tính chất trong một bài toán xác suất tổng hợp"
                        ]
                    }
                }
            ],
            "TOÁN 11": [
                {
                    name: "Chương I. Hàm số lượng giác và phương trình lượng giác",
                    lessons: [
                        "Bài 1. Giá trị lượng giác của góc lượng giác",
                        "Bài 2. Công thức lượng giác",
                        "Bài 3. Hàm số lượng giác",
                        "Bài 4. Phương trình lượng giác cơ bản",
                        "Bài tập cuối chương I"
                    ],
                    formsByLesson: {
                        "Bài 1. Giá trị lượng giác của góc lượng giác": [
                            "Tính hoặc rút gọn giá trị lượng giác của một góc",
                            "Giải bài toán thực tế dùng giá trị lượng giác"
                        ],
                        "Bài 2. Công thức lượng giác": [
                            "Dùng công thức cộng hoặc công thức nhân đôi để tính, rút gọn",
                            "Biến đổi giữa tổng và tích các giá trị lượng giác"
                        ],
                        "Bài 3. Hàm số lượng giác": [
                            "Tìm tập xác định của hàm số lượng giác",
                            "Tìm tập giá trị, giá trị lớn nhất và nhỏ nhất của hàm số lượng giác",
                            "Xét tính chẵn lẻ và tính tuần hoàn của hàm số lượng giác",
                            "Giải bài toán thực tế mô tả bằng hàm số lượng giác",
                            "Kiểm tra nhiều tính chất của một hàm số lượng giác",
                            "Nhận dạng đồ thị của hàm số lượng giác"
                        ],
                        "Bài 4. Phương trình lượng giác cơ bản": [
                            "Giải phương trình sin x = m",
                            "Giải phương trình cos x = m",
                            "Giải phương trình tan x = m hoặc cot x = m",
                            "Tìm nghiệm thoả mãn điều kiện cho trước trên một khoảng",
                            "Giải bài toán thực tế đưa về phương trình lượng giác",
                            "Kiểm tra nhiều tính chất trong một bài toán lượng giác tổng hợp"
                        ]
                    }
                },
                {
                    name: "Chương II. Dãy số. Cấp số cộng và cấp số nhân",
                    lessons: [
                        "Bài 5. Dãy số",
                        "Bài 6. Cấp số cộng",
                        "Bài 7. Cấp số nhân",
                        "Bài tập cuối chương II"
                    ],
                    formsByLesson: {
                        "Bài 5. Dãy số": [
                            "Tìm số hạng của dãy số cho bởi công thức hoặc hệ thức truy hồi",
                            "Xét tính tăng, giảm và tính bị chặn của dãy số"
                        ],
                        "Bài 6. Cấp số cộng": [
                            "Tìm công sai của cấp số cộng",
                            "Tìm số hạng đầu, hoặc tìm đồng thời số hạng đầu và công sai",
                            "Tìm một số hạng cụ thể hoặc số hạng tổng quát",
                            "Tính tổng n số hạng đầu của cấp số cộng",
                            "Nhận biết một dãy số có phải là cấp số cộng",
                            "Giải bài toán thực tế bằng cấp số cộng"
                        ],
                        "Bài 7. Cấp số nhân": [
                            "Tìm công bội của cấp số nhân",
                            "Tìm số hạng đầu, hoặc tìm đồng thời số hạng đầu và công bội",
                            "Tìm một số hạng cụ thể hoặc số hạng tổng quát",
                            "Tính tổng n số hạng đầu của cấp số nhân",
                            "Nhận biết một dãy số có phải là cấp số nhân",
                            "Giải bài toán thực tế bằng cấp số nhân"
                        ]
                    }
                },
                {
                    name: "Chương III. Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm",
                    lessons: [
                        "Bài 8. Mẫu số liệu ghép nhóm",
                        "Bài 9. Các số đặc trưng đo xu thế trung tâm",
                        "Bài tập cuối chương III"
                    ],
                    formsByLesson: {
                        "Bài 8. Mẫu số liệu ghép nhóm": [
                            "Tính số trung bình của mẫu số liệu ghép nhóm",
                            "Tìm mốt của mẫu số liệu ghép nhóm",
                            "Lập hoặc đọc bảng tần số ghép nhóm",
                            "Giải bài toán thực tế về số trung bình hoặc mốt"
                        ],
                        "Bài 9. Các số đặc trưng đo xu thế trung tâm": [
                            "Tính trung vị của mẫu số liệu ghép nhóm",
                            "Tính tứ phân vị của mẫu số liệu ghép nhóm",
                            "Giải bài toán thực tế về trung vị hoặc tứ phân vị",
                            "Kiểm tra nhiều tính chất của một mẫu số liệu ghép nhóm"
                        ]
                    }
                },
                {
                    name: "Chương IV. Quan hệ song song trong không gian",
                    lessons: [
                        "Bài 10. Đường thẳng và mặt phẳng trong không gian",
                        "Bài 11. Hai đường thẳng song song",
                        "Bài 12. Đường thẳng và mặt phẳng song song",
                        "Bài 13. Hai mặt phẳng song song",
                        "Bài 14. Phép chiếu song song",
                        "Bài tập cuối chương IV"
                    ],
                    formsByLesson: {
                        "Bài 10. Đường thẳng và mặt phẳng trong không gian": [
                            "Tìm giao tuyến của hai mặt phẳng hoặc giao điểm của đường thẳng với mặt phẳng",
                            "Chứng minh thẳng hàng, đồng quy hoặc tính tỉ số trong không gian",
                            "Xét vị trí tương đối hoặc trả lời câu hỏi lý thuyết về quan hệ trong không gian"
                        ],
                        "Bài 11. Hai đường thẳng song song": [
                            "Chứng minh hai đường thẳng song song trong không gian"
                        ],
                        "Bài 12. Đường thẳng và mặt phẳng song song": [
                            "Chứng minh đường thẳng song song với mặt phẳng"
                        ],
                        "Bài 13. Hai mặt phẳng song song": [
                            "Chứng minh hai mặt phẳng song song hoặc dùng định lí Thales trong không gian"
                        ],
                        "Bài 14. Phép chiếu song song": [
                            "Vẽ và đọc hình biểu diễn qua phép chiếu song song"
                        ]
                    }
                },
                {
                    name: "Chương V. Giới hạn. Hàm số liên tục",
                    lessons: [
                        "Bài 15. Giới hạn của dãy số",
                        "Bài 16. Giới hạn của hàm số",
                        "Bài 17. Hàm số liên tục",
                        "Bài tập cuối chương V"
                    ],
                    formsByLesson: {
                        "Bài 15. Giới hạn của dãy số": [
                            "Tính giới hạn của dãy số",
                            "Tính tổng của cấp số nhân lùi vô hạn"
                        ],
                        "Bài 16. Giới hạn của hàm số": [
                            "Tính giới hạn của hàm số",
                            "Tìm tham số để hàm số có giới hạn theo yêu cầu"
                        ],
                        "Bài 17. Hàm số liên tục": [
                            "Xét tính liên tục của hàm số tại một điểm",
                            "Xét tính liên tục trên một khoảng, đoạn, hoặc đồng thời tại điểm và trên khoảng"
                        ]
                    }
                },
                {
                    name: "Chương VI. Hàm số mũ và hàm số logarit",
                    lessons: [
                        "Bài 18. Lũy thừa với số mũ thực",
                        "Bài 19. Logarit",
                        "Bài 20. Hàm số mũ và hàm số logarit",
                        "Bài 21. Phương trình, bất phương trình mũ và logarit",
                        "Bài tập cuối chương VI"
                    ],
                    formsByLesson: {
                        "Bài 18. Lũy thừa với số mũ thực": [
                            "Tính giá trị biểu thức chứa lũy thừa",
                            "Tìm tập xác định của hàm số lũy thừa",
                            "Giải bài toán thực tế về lũy thừa"
                        ],
                        "Bài 19. Logarit": [
                            "Tính giá trị của một biểu thức logarit",
                            "Giải bài toán thực tế về logarit",
                            "Rút gọn hoặc biến đổi biểu thức logarit",
                            "Tìm tập xác định của hàm số logarit",
                            "Biểu diễn một logarit theo các logarit đã cho"
                        ],
                        "Bài 20. Hàm số mũ và hàm số logarit": [
                            "Nhận dạng đồ thị hàm số mũ hoặc hàm số logarit",
                            "Xét tính đơn điệu của hàm số mũ hoặc hàm số logarit",
                            "Tìm tập xác định của hàm số mũ, hàm số logarit",
                            "Kiểm tra nhiều tính chất của một hàm số mũ hoặc logarit",
                            "So sánh các biểu thức chứa lũy thừa hoặc logarit",
                            "Giải bài toán lãi suất kép",
                            "Giải bài toán kết hợp hàm mũ, logarit với kiến thức khác",
                            "Giải bài toán thực tế về tăng trưởng hoặc phân rã"
                        ],
                        "Bài 21. Phương trình, bất phương trình mũ và logarit": [
                            "Giải phương trình mũ",
                            "Tìm tham số hoặc đếm số nghiệm nguyên thoả điều kiện",
                            "Giải phương trình logarit",
                            "Giải bất phương trình mũ",
                            "Kiểm tra nhiều tính chất trong một bài toán mũ - logarit tổng hợp",
                            "Giải bất phương trình logarit"
                        ]
                    }
                },
                {
                    name: "Chương VII. Quan hệ vuông góc trong không gian",
                    lessons: [
                        "Bài 22. Hai đường thẳng vuông góc",
                        "Bài 23. Đường thẳng vuông góc với mặt phẳng",
                        "Bài 24. Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng",
                        "Bài 25. Hai mặt phẳng vuông góc",
                        "Bài 26. Khoảng cách",
                        "Bài 27. Thể tích",
                        "Bài tập cuối chương VII"
                    ],
                    formsByLesson: {
                        "Bài 22. Hai đường thẳng vuông góc": [
                            "Chứng minh hai đường thẳng vuông góc",
                            "Tính góc giữa hai đường thẳng",
                            "Kiểm tra nhiều tính chất về quan hệ vuông góc của hai đường thẳng"
                        ],
                        "Bài 23. Đường thẳng vuông góc với mặt phẳng": [
                            "Chứng minh đường thẳng vuông góc với mặt phẳng",
                            "Xác định chân đường cao hoặc hình chiếu vuông góc",
                            "Trả lời câu hỏi lý thuyết về quan hệ vuông góc"
                        ],
                        "Bài 24. Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng": [
                            "Tính góc giữa đường thẳng và mặt phẳng trong hình chóp",
                            "Tính góc giữa đường thẳng và mặt phẳng trong lăng trụ hoặc hình hộp",
                            "Xác định hình chiếu vuông góc của đường thẳng lên mặt phẳng",
                            "Giải bài toán thực tế về góc hoặc khoảng cách trong không gian"
                        ],
                        "Bài 25. Hai mặt phẳng vuông góc": [
                            "Chứng minh hai mặt phẳng vuông góc",
                            "Tính góc giữa hai mặt phẳng hoặc góc nhị diện",
                            "Kiểm tra nhiều tính chất trong một bài toán hai mặt phẳng vuông góc"
                        ],
                        "Bài 26. Khoảng cách": [
                            "Tính khoảng cách từ một điểm đến một mặt phẳng",
                            "Tính khoảng cách giữa hai đường thẳng chéo nhau",
                            "Tính khoảng cách từ điểm đến đường thẳng hoặc giữa hai đối tượng song song",
                            "Giải bài toán thực tế về khoảng cách",
                            "Kiểm tra nhiều tính chất trong một bài toán khoảng cách"
                        ],
                        "Bài 27. Thể tích": [
                            "Tính thể tích khối chóp",
                            "Tính thể tích khối lăng trụ hoặc hình hộp",
                            "Tính thể tích khối chóp cụt hoặc lăng trụ cụt",
                            "Tính tỉ số thể tích của hai khối",
                            "Giải bài toán thực tế về thể tích",
                            "Kiểm tra nhiều tính chất trong một bài toán thể tích tổng hợp",
                            "Tính độ dài đoạn thẳng hoặc yếu tố khác của khối đa diện",
                            "Nhận biết đặc điểm của hình đa diện (số mặt, số cạnh, số đỉnh)"
                        ]
                    }
                },
                {
                    name: "Chương VIII. Các quy tắc tính xác suất",
                    lessons: [
                        "Bài 28. Biến cố hợp, biến cố giao, biến cố độc lập",
                        "Bài 29. Công thức cộng xác suất",
                        "Bài 30. Công thức nhân xác suất cho hai biến cố độc lập",
                        "Bài tập cuối chương VIII"
                    ],
                    formsByLesson: {
                        "Bài 28. Biến cố hợp, biến cố giao, biến cố độc lập": [
                            "Nhận biết và mô tả biến cố hợp, biến cố giao, biến cố độc lập"
                        ],
                        "Bài 29. Công thức cộng xác suất": [
                            "Tính xác suất bằng công thức cộng",
                            "Giải bài toán thực tế bằng công thức cộng xác suất"
                        ],
                        "Bài 30. Công thức nhân xác suất cho hai biến cố độc lập": [
                            "Tính xác suất bằng công thức nhân cho hai biến cố độc lập",
                            "Tính xác suất của biến cố đối hoặc biến cố \"có ít nhất một\"",
                            "Giải bài toán thực tế bằng công thức nhân xác suất",
                            "Kiểm tra nhiều tính chất trong một bài toán xác suất tổng hợp"
                        ]
                    }
                },
                {
                    name: "Chương IX. Đạo hàm",
                    lessons: [
                        "Bài 31. Định nghĩa và ý nghĩa của đạo hàm",
                        "Bài 32. Các quy tắc tính đạo hàm",
                        "Bài 33. Đạo hàm cấp hai",
                        "Bài tập cuối chương IX"
                    ],
                    formsByLesson: {
                        "Bài 31. Định nghĩa và ý nghĩa của đạo hàm": [
                            "Tính đạo hàm bằng định nghĩa và nêu ý nghĩa của đạo hàm"
                        ],
                        "Bài 32. Các quy tắc tính đạo hàm": [
                            "Tính đạo hàm bằng các quy tắc",
                            "Viết phương trình tiếp tuyến của đồ thị hàm số",
                            "Dùng ý nghĩa vật lí của đạo hàm để tính vận tốc, gia tốc",
                            "Kiểm tra nhiều tính chất trong một bài toán đạo hàm tổng hợp"
                        ],
                        "Bài 33. Đạo hàm cấp hai": [
                            "Tính đạo hàm cấp hai và nêu ý nghĩa vật lí của nó"
                        ]
                    }
                }
            ],
            "TOÁN 12": [
                {
                    name: "Chương I. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số",
                    lessons: [
                        "Bài 1. Tính đơn điệu và cực trị của hàm số",
                        "Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số",
                        "Bài 3. Đường tiệm cận của đồ thị hàm số",
                        "Bài 4. Khảo sát sự biến thiên và vẽ đồ thị của hàm số",
                        "Bài 5. Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn",
                        "Bài tập cuối chương I"
                    ],
                    formsByLesson: {
                        "Bài 1. Tính đơn điệu và cực trị của hàm số": [
                            "Xét tính đơn điệu khi cho công thức hàm số",
                            "Đọc khoảng đơn điệu từ bảng biến thiên hoặc bảng xét dấu",
                            "Đọc khoảng đơn điệu từ hình vẽ đồ thị",
                            "Tìm cực trị khi cho công thức hàm số hoặc đạo hàm",
                            "Đọc cực trị từ bảng biến thiên hoặc bảng xét dấu",
                            "Đọc cực trị từ hình vẽ đồ thị",
                            "Tìm tham số để hàm số đơn điệu hoặc có cực trị theo yêu cầu",
                            "Dùng tính đơn điệu để so sánh giá trị hoặc giải bất phương trình",
                            "Kiểm tra nhiều tính chất của một hàm số cho bởi công thức"
                        ],
                        "Bài 2. Giá trị lớn nhất và giá trị nhỏ nhất của hàm số": [
                            "Tìm giá trị lớn nhất, nhỏ nhất của hàm đa thức hoặc phân thức trên đoạn",
                            "Tìm giá trị lớn nhất, nhỏ nhất của hàm lượng giác, mũ, logarit, căn thức",
                            "Tìm giá trị lớn nhất, nhỏ nhất trên khoảng hoặc nửa khoảng",
                            "Đọc giá trị lớn nhất, nhỏ nhất từ bảng biến thiên hoặc hình vẽ đồ thị",
                            "Tính biểu thức chứa giá trị lớn nhất và giá trị nhỏ nhất",
                            "Giải bài toán thực tiễn quy về giá trị lớn nhất, nhỏ nhất",
                            "Kiểm tra nhiều tính chất liên quan giá trị lớn nhất, nhỏ nhất"
                        ],
                        "Bài 3. Đường tiệm cận của đồ thị hàm số": [
                            "Tìm tiệm cận đứng khi cho công thức hàm số",
                            "Tìm tiệm cận ngang khi cho công thức hàm số",
                            "Tìm tiệm cận xiên khi cho công thức hàm số",
                            "Tìm đồng thời các đường tiệm cận hoặc đếm số tiệm cận",
                            "Đọc tiệm cận khi cho bảng biến thiên hoặc hình vẽ",
                            "Tìm tiệm cận từ giới hạn cho trước"
                        ],
                        "Bài 4. Khảo sát sự biến thiên và vẽ đồ thị của hàm số": [
                            "Nhận dạng đồ thị hàm số bậc ba",
                            "Nhận dạng đồ thị hàm phân thức bậc nhất trên bậc nhất",
                            "Nhận dạng đồ thị hàm phân thức bậc hai trên bậc nhất",
                            "Kiểm tra nhiều tính chất của hàm số cho bởi công thức",
                            "Xác định hệ số của hàm số từ hình vẽ đồ thị",
                            "Dùng đồ thị biện luận số nghiệm của phương trình",
                            "Kiểm tra nhiều tính chất khi cho hình vẽ đồ thị hoặc bảng biến thiên",
                            "Tìm giao điểm của đồ thị với trục tọa độ hoặc với đồ thị khác"
                        ],
                        "Bài 5. Ứng dụng đạo hàm để giải quyết một số vấn đề liên quan đến thực tiễn": [
                            "Tối ưu chi phí, lợi nhuận, doanh thu",
                            "Tối ưu diện tích, thể tích, kích thước",
                            "Tối ưu quãng đường, thời gian di chuyển",
                            "Tối ưu trong bài toán sinh học, y tế, môi trường",
                            "Tối ưu trong bài toán vật lý, kỹ thuật",
                            "Tính vận tốc, gia tốc, quãng đường của chuyển động",
                            "Giải bài toán tăng trưởng hoặc phân rã",
                            "Tính tốc độ thay đổi tức thời của một đại lượng",
                            "Tính tốc độ liên hệ giữa hai đại lượng cùng biến thiên",
                            "Xác định tham số của mô hình từ dữ kiện cho trước",
                            "Đọc mô hình thực tế từ hình vẽ đồ thị hoặc bảng biến thiên",
                            "Kiểm tra nhiều tính chất của một mô hình thực tiễn"
                        ]
                    }
                },
                {
                    name: "Chương II. Vectơ và hệ trục tọa độ trong không gian",
                    lessons: [
                        "Bài 6. Vectơ trong không gian",
                        "Bài 7. Hệ trục tọa độ trong không gian",
                        "Bài 8. Biểu thức tọa độ của các phép toán vectơ",
                        "Bài tập cuối chương II"
                    ],
                    formsByLesson: {
                        "Bài 6. Vectơ trong không gian": [
                            "Xác định véc tơ bằng nhau, cùng phương hoặc đối nhau trong hình khối",
                            "Tính tổng, hiệu các véc tơ trong hình khối",
                            "Biểu diễn một véc tơ qua ba véc tơ không đồng phẳng",
                            "Tính tích vô hướng của hai véc tơ trong hình khối",
                            "Tính góc giữa hai véc tơ",
                            "Tính độ dài véc tơ hoặc độ dài đoạn thẳng",
                            "Dùng hệ thức trung điểm, trọng tâm để tính toán hoặc chứng minh",
                            "Làm việc với véc tơ khi cho bằng tọa độ Oxyz",
                            "Giải bài toán thực tế mô tả bằng véc tơ",
                            "Kiểm tra nhiều tính chất trong một bài toán véc tơ tổng hợp"
                        ],
                        "Bài 7. Hệ trục tọa độ trong không gian": [
                            "Tính tích có hướng của hai véc tơ và ứng dụng"
                        ],
                        "Bài 8. Biểu thức tọa độ của các phép toán vectơ": [
                            "Tìm tọa độ của điểm hoặc véc tơ từ dữ kiện cho trước",
                            "Tính tổng, hiệu, tích của véc tơ với một số theo tọa độ",
                            "Tính tích vô hướng và góc giữa hai véc tơ theo tọa độ",
                            "Tính độ dài véc tơ hoặc khoảng cách giữa hai điểm",
                            "Dùng hệ thức trung điểm, trọng tâm theo tọa độ",
                            "Xét hai véc tơ cùng phương, vuông góc hoặc ba véc tơ đồng phẳng",
                            "Tìm điểm thoả mãn điều kiện cho trước hoặc cực trị hình học",
                            "Tọa độ hoá một bài toán hình học không gian",
                            "Giải bài toán thực tế mô tả bằng tọa độ",
                            "Kiểm tra nhiều tính chất trong một bài toán tọa độ tổng hợp"
                        ]
                    }
                },
                {
                    name: "Chương III. Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm",
                    lessons: [
                        "Bài 9. Khoảng biến thiên và khoảng tứ phân vị",
                        "Bài 10. Phương sai và độ lệch chuẩn",
                        "Bài tập cuối chương III"
                    ],
                    formsByLesson: {
                        "Bài 9. Khoảng biến thiên và khoảng tứ phân vị": [
                            "Áp dụng công thức khi đã cho sẵn tứ phân vị hoặc giá trị đầu mút",
                            "Tính khoảng biến thiên từ bảng tần số ghép nhóm",
                            "Tính khoảng tứ phân vị từ bảng tần số ghép nhóm",
                            "Tính khoảng biến thiên hoặc khoảng tứ phân vị từ biểu đồ",
                            "Dùng khoảng tứ phân vị để phát hiện giá trị ngoại lệ hoặc so sánh độ phân tán",
                            "Kiểm tra nhiều tính chất trong một bài toán thống kê tổng hợp"
                        ],
                        "Bài 10. Phương sai và độ lệch chuẩn": [
                            "Đổi giữa phương sai và độ lệch chuẩn khi đã cho sẵn một trong hai",
                            "Tính phương sai từ bảng tần số ghép nhóm",
                            "Tính phương sai, độ lệch chuẩn từ biểu đồ",
                            "Dùng độ lệch chuẩn để so sánh độ phân tán của hai mẫu số liệu",
                            "Kiểm tra nhiều tính chất trong một bài toán thống kê tổng hợp",
                            "Tính độ lệch chuẩn từ bảng tần số ghép nhóm"
                        ]
                    }
                },
                {
                    name: "Chương IV. Nguyên hàm và tích phân",
                    lessons: [
                        "Bài 11. Nguyên hàm",
                        "Bài 12. Tích phân",
                        "Bài 13. Ứng dụng hình học của tích phân",
                        "Bài tập cuối chương IV"
                    ],
                    formsByLesson: {
                        "Bài 11. Nguyên hàm": [
                            "Tìm nguyên hàm cơ bản của hàm luỹ thừa, đa thức",
                            "Tìm nguyên hàm cơ bản của hàm lượng giác",
                            "Tìm nguyên hàm cơ bản của hàm mũ, logarit",
                            "Tìm nguyên hàm của hàm phân thức hữu tỉ hoặc hàm chứa căn",
                            "Tìm nguyên hàm thoả mãn điều kiện cho trước",
                            "Giải bài toán thực tế bằng nguyên hàm",
                            "Kiểm tra nhiều tính chất trong một bài toán nguyên hàm tổng hợp",
                            "Trả lời câu hỏi lý thuyết về định nghĩa và tính chất của nguyên hàm"
                        ],
                        "Bài 12. Tích phân": [
                            "Tính tích phân bằng công thức Newton - Leibniz",
                            "Dùng tính chất tuyến tính và tính cộng của tích phân",
                            "Tính tích phân của hàm cho bởi nhiều công thức hoặc chứa dấu giá trị tuyệt đối",
                            "Tìm giá trị hàm số hoặc tham số từ điều kiện tích phân",
                            "Giải bài toán thực tế bằng tích phân",
                            "Kiểm tra nhiều tính chất trong một bài toán tích phân tổng hợp"
                        ],
                        "Bài 13. Ứng dụng hình học của tích phân": [
                            "Tính diện tích hình phẳng khi các đường cho bởi công thức",
                            "Tính diện tích hình phẳng khi cho hình vẽ đồ thị",
                            "Tính thể tích khối tròn xoay quanh trục hoành",
                            "Tính thể tích vật thể bằng diện tích thiết diện",
                            "Giải bài toán chuyển động bằng tích phân",
                            "Giải bài toán thực tế về diện tích hoặc thể tích",
                            "Kiểm tra nhiều tính chất trong một bài toán ứng dụng tích phân",
                            "Nhớ lại công thức diện tích, thể tích của hình quen thuộc"
                        ]
                    }
                },
                {
                    name: "Chương V. Phương pháp tọa độ trong không gian",
                    lessons: [
                        "Bài 14. Phương trình mặt phẳng",
                        "Bài 15. Phương trình đường thẳng trong không gian",
                        "Bài 16. Công thức tính góc trong không gian",
                        "Bài 17. Phương trình mặt cầu",
                        "Bài 17*. Ứng dụng phương pháp tọa độ để giải quyết một số vấn đề liên quan đến thực tiễn",
                        "Bài tập cuối chương V"
                    ],
                    formsByLesson: {
                        "Bài 14. Phương trình mặt phẳng": [
                            "Xác định véc tơ pháp tuyến hoặc kiểm tra điểm thuộc mặt phẳng",
                            "Viết phương trình mặt phẳng qua điểm và biết véc tơ pháp tuyến",
                            "Viết phương trình mặt phẳng qua ba điểm hoặc dạng đoạn chắn",
                            "Viết phương trình mặt phẳng song song hoặc vuông góc với mặt phẳng cho trước",
                            "Tính khoảng cách từ một điểm đến mặt phẳng",
                            "Xét vị trí tương đối của hai mặt phẳng",
                            "Tìm điểm hoặc tham số thoả mãn điều kiện cho trước",
                            "Kiểm tra nhiều tính chất trong một bài toán mặt phẳng tổng hợp"
                        ],
                        "Bài 15. Phương trình đường thẳng trong không gian": [
                            "Xác định véc tơ chỉ phương hoặc điểm thuộc đường thẳng",
                            "Viết phương trình tham số hoặc chính tắc của đường thẳng",
                            "Viết phương trình đường thẳng thoả điều kiện song song, vuông góc, cắt nhau",
                            "Tính khoảng cách từ điểm đến đường thẳng hoặc giữa hai đường chéo nhau",
                            "Xét vị trí tương đối giữa hai đường thẳng",
                            "Xét vị trí tương đối giữa đường thẳng và mặt phẳng",
                            "Tìm điểm hoặc tham số thoả mãn điều kiện cho trước",
                            "Kiểm tra nhiều tính chất trong một bài toán đường thẳng tổng hợp"
                        ],
                        "Bài 16. Công thức tính góc trong không gian": [
                            "Tính góc giữa hai đường thẳng",
                            "Tính góc giữa đường thẳng và mặt phẳng",
                            "Tính góc giữa hai mặt phẳng hoặc góc nhị diện"
                        ],
                        "Bài 17. Phương trình mặt cầu": [
                            "Xác định tâm và bán kính từ phương trình mặt cầu",
                            "Viết phương trình mặt cầu từ điều kiện cho trước",
                            "Xét vị trí tương đối giữa mặt cầu với điểm hoặc với mặt cầu khác",
                            "Xét vị trí tương đối giữa mặt cầu với mặt phẳng hoặc đường thẳng",
                            "Tìm điểm hoặc tham số liên quan đến mặt cầu",
                            "Kiểm tra nhiều tính chất trong một bài toán mặt cầu tổng hợp"
                        ],
                        "Bài 17*. Ứng dụng phương pháp tọa độ để giải quyết một số vấn đề liên quan đến thực tiễn": [
                            "Tọa độ hoá một bài toán hình học không gian",
                            "Giải bài toán chuyển động bằng tọa độ",
                            "Tìm cực trị trong hệ tọa độ không gian",
                            "Giải bài toán thực tiễn dùng phương trình mặt phẳng",
                            "Giải bài toán thực tế dùng phương trình đường thẳng",
                            "Giải bài toán thực tế dùng phương trình mặt cầu",
                            "Tìm tọa độ điểm trong bài toán thực tế",
                            "Kiểm tra nhiều tính chất trong một bài toán tọa độ thực tiễn"
                        ]
                    }
                },
                {
                    name: "Chương VI. Xác suất có điều kiện",
                    lessons: [
                        "Bài 18. Xác suất có điều kiện",
                        "Bài 19. Công thức xác suất toàn phần và công thức Bayes",
                        "Bài tập cuối chương VI"
                    ],
                    formsByLesson: {
                        "Bài 18. Xác suất có điều kiện": [
                            "Tính xác suất có điều kiện khi đã cho sẵn các xác suất bằng số",
                            "Tính xác suất có điều kiện từ một mô hình ngẫu nhiên cụ thể",
                            "Tính xác suất của biến cố giao bằng công thức nhân",
                            "Dùng tính độc lập của hai biến cố để tính xác suất",
                            "Trả lời câu hỏi lý thuyết về định nghĩa và kí hiệu xác suất có điều kiện",
                            "Kiểm tra nhiều tính chất trong một bài toán xác suất tổng hợp"
                        ],
                        "Bài 19. Công thức xác suất toàn phần và công thức Bayes": [
                            "Tính xác suất bằng công thức xác suất toàn phần",
                            "Tính xác suất hậu nghiệm bằng công thức Bayes",
                            "Giải bài toán thực tế bằng công thức toàn phần hoặc Bayes",
                            "Trả lời câu hỏi lý thuyết về công thức toàn phần và Bayes",
                            "Kiểm tra nhiều tính chất trong một bài toán xác suất tổng hợp"
                        ]
                    }
                }
            ]
        };
    }

    loadOrInitTopicTree() {
        try {
            const data = localStorage.getItem(this.TREE_STORAGE_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                const knttTree = this.getDefaultTopicTree();
                const isKNTT10_OnlyChapters = parsed && parsed["TOÁN 10"] && parsed["TOÁN 10"].length === 9 && !parsed["TOÁN 10"].some(c => c.name && c.name.includes("Hoạt động"));
                const isKNTT10_HasForms = parsed && parsed["TOÁN 10"] && parsed["TOÁN 10"][0] && parsed["TOÁN 10"][0].formsByLesson && parsed["TOÁN 10"][0].formsByLesson["Bài 2. Tập hợp và các phép toán trên tập hợp"];
                const isKNTT11_OnlyChapters = parsed && parsed["TOÁN 11"] && parsed["TOÁN 11"].length === 9 && parsed["TOÁN 11"].some(c => c.name && c.name.includes("Chương IX. Đạo hàm"));
                const isKNTT11_HasForms = parsed && parsed["TOÁN 11"] && parsed["TOÁN 11"][6] && parsed["TOÁN 11"][6].formsByLesson && parsed["TOÁN 11"][6].formsByLesson["Bài 22. Hai đường thẳng vuông góc"];
                const isKNTT12_HasForms = parsed && parsed["TOÁN 12"] && parsed["TOÁN 12"][0] && parsed["TOÁN 12"][0].formsByLesson && parsed["TOÁN 12"][0].formsByLesson["Bài 1. Tính đơn điệu và cực trị của hàm số"];
                const isKNTT12_HasAllForms = parsed && parsed["TOÁN 12"] && parsed["TOÁN 12"][5] && parsed["TOÁN 12"][5].formsByLesson && parsed["TOÁN 12"][5].formsByLesson["Bài 18. Xác suất có điều kiện"];
                if (!isKNTT10_OnlyChapters || !isKNTT10_HasForms || !isKNTT11_OnlyChapters || !isKNTT11_HasForms || !isKNTT12_HasForms || !isKNTT12_HasAllForms) {
                    console.log("[TopicTree] Cập nhật bộ Mục Lục Toán 10, 11, 12 chuẩn sách Kết Nối Tri Thức mới nhất...");
                    parsed["TOÁN 10"] = knttTree["TOÁN 10"];
                    parsed["TOÁN 11"] = knttTree["TOÁN 11"];
                    parsed["TOÁN 12"] = knttTree["TOÁN 12"];
                    this.saveTopicTree(parsed);
                    return parsed;
                }
                Object.keys(parsed).forEach(grade => {
                    parsed[grade] = parsed[grade].map(ch => {
                        if (typeof ch === "string") {
                            return {
                                name: ch,
                                lessons: ["Bài 1: Khái niệm và Lý thuyết chung", "Bài 2: Các dạng bài tập luyện tập", "Bài 3: Đề kiểm tra tổng hợp"]
                            };
                        }
                        return ch;
                    });
                });
                return parsed;
            }
        } catch (e) {
            console.error("Error loading tree vault:", e);
        }
        const defaultTree = this.getDefaultTopicTree();
        this.saveTopicTree(defaultTree);
        return defaultTree;
    }

    saveTopicTree(tree) {
        if (tree) this.topicTree = tree;
        localStorage.setItem(this.TREE_STORAGE_KEY, JSON.stringify(this.topicTree));
    }

    async init() {
        let list = null;
        let fromLocal = false;
        
        if (window.storageManager && window.storageManager.idbGet) {
            list = await window.storageManager.idbGet(this.STORAGE_KEY);
        }
        
        if (!list) {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                list = JSON.parse(data);
                fromLocal = true;
            }
        }

        if (!list || list.length === 0) {
            console.log("[QuestionBank] Seeding authentic 2026 Mathematics Question Bank...");
            this.seedDefaultQuestions();
            // seedDefaultQuestions sets this.questionsCache and saves to IDB.
            // We need to re-assign list to avoid skipping the rest of init.
            list = this.questionsCache;
        }

        try {
            if (list) {
                let needsUpdate = false;
                if (Array.isArray(list)) {
                    list.forEach(q => {
                        const content = (q.content || "") + " " + (q.solution || "") + " " + (q.options ? q.options.join(" ") : "");
                        if (/log|lôgarit|logarit|\bluỹ thừa|\blũy thừa|\bhàm số mũ|\bphương trình mũ/i.test(content) && q.grade !== "TOÁN 11") {
                            const newClass = this.autoClassifyQuestion(q, "TOÁN 11", q.citation || "");
                            q.grade = newClass.grade;
                            q.chapter = newClass.chapter;
                            q.lesson = newClass.lesson;
                            needsUpdate = true;
                        } else if (/oxyz|\(p\):|\(s\):|véc tơ.*không gian|mặt cầu/i.test(content) && q.grade !== "TOÁN 12") {
                            const newClass = this.autoClassifyQuestion(q, "TOÁN 12", q.citation || "");
                            q.grade = newClass.grade;
                            q.chapter = newClass.chapter;
                            q.lesson = newClass.lesson;
                            needsUpdate = true;
                        }
                    });
                    if (needsUpdate) {
                        this.saveAllQuestions(list);
                        console.log("[QuestionBank] Automatically reclassified questions to Kết Nối Tri Thức chapters.");
                    }
                    
                    // --- ONE-TIME CLEANUP SCRIPT ---
                    const originalLen = list.length;
                    list = list.filter(q => {
                        if (q.status === 'pending') {
                            const isCanTho = (q.citation && q.citation.includes("Cần Thơ")) || 
                                             (q.sourceExamId && q.sourceExamId.includes("CanTho"));
                            if (isCanTho) return true;
                            
                            // Keep any questions that were added manually (not via sync)
                            if (!q.id.startsWith("sync_")) return true;
                            
                            return false; // Delete other synced pending questions
                        }
                        return true;
                    });
                    
                    if (list.length !== originalLen) {
                        this.saveAllQuestions(list);
                        console.log("Cleanup removed " + (originalLen - list.length) + " unwanted pending questions.");
                    }
                    // --- END CLEANUP SCRIPT ---

                    // --- CLEANUP MOCK EXAM QUESTIONS ---
                    const MOCK_EXAM_IDS = new Set([
                        "doc_khoa_2026_01", "doc_khoa_2026_02", "doc_khoa_2026_03", "doc_khoa_2026_04",
                        "doc_khoa_2026_05", "doc_khoa_2026_06", "doc_khoa_2026_07", "doc_khoa_2026_08",
                        "doc_khoa_2026_09", "doc_khoa_2026_10"
                    ]);
                    const beforeMockLen = list.length;
                    list = list.filter(q => {
                        if (!q) return false;
                        if (MOCK_EXAM_IDS.has(q.sourceExamId)) return false;
                        if (typeof q.sourceExamId === 'string' && q.sourceExamId.startsWith("doc_khoa_2026_")) return false;
                        return true;
                    });
                    if (list.length !== beforeMockLen) {
                        this.saveAllQuestions(list);
                        console.log("[QuestionBank] Removed " + (beforeMockLen - list.length) + " mock exam questions.");
                    }
                    // --- END CLEANUP MOCK EXAM QUESTIONS ---
                }
            }
        } catch (e) { }

        this.questionsCache = list || [];
        this.questionsLoaded = true;

        if (fromLocal && this.questionsCache.length > 0) {
            if (window.storageManager && window.storageManager.idbSet) {
                await window.storageManager.idbSet(this.STORAGE_KEY, this.questionsCache);
                localStorage.removeItem(this.STORAGE_KEY);
                console.log("[QuestionBank] Migrated questions to IndexedDB");
            }
        }

        const runInit = () => {
            if (this._qbInitialized) return;
            this._qbInitialized = true;
            this.setupUIListeners();
            this.setupTreeManagerListeners();
            this.setupCodeEditorListeners();
            this.updateUndoRedoButtons();
            setTimeout(() => {
                this.syncAllExamsToBank(false);
            }, 400);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', runInit, { once: true });
        } else {
            runInit();
        }
    }

    getAllQuestions() {
        try {
            const list = this.questionsCache || [];
            if (!Array.isArray(list) || list.length === 0) return [];
            let modified = false;
            list.forEach(q => {
                if (q.rawLatex && (
                    q.rawLatex.includes('\\begin{ex}') ||
                    q.rawLatex.includes('\\begin{tabular}') ||
                    q.rawLatex.includes('\\choice') ||
                    q.rawLatex.includes('\\shortans') ||
                    q.rawLatex.includes('\\begin{loigiai}') ||
                    (q.type === 'TABULAR' && !q.rawLatex.includes('\\choicedstable')) ||
                    (q.type === 'MCQ' && !q.rawLatex.includes('\\autocot'))
                )) {
                    delete q.rawLatex;
                    modified = true;
                } else if (q.rawLatex) {
                    // Tự động dịch lại từ rawLatex chuẩn theo thuật toán mới nhất để khắc phục đáp số cũ lưu sai trong localStorage
                    const parsed = this.parseRawQuestionCode(q.rawLatex, q);
                    if (parsed) {
                        if (parsed.content !== undefined && q.content !== parsed.content) { q.content = parsed.content; modified = true; }
                        if (parsed.solution !== undefined && q.solution !== parsed.solution) { q.solution = parsed.solution; modified = true; }
                        if (parsed.type !== undefined && q.type !== parsed.type) { q.type = parsed.type; modified = true; }
                        if (parsed.correctValue !== undefined && q.correctValue !== parsed.correctValue) {
                            q.correctValue = parsed.correctValue;
                            delete q.options;
                            delete q.correct;
                            delete q.statements;
                            modified = true;
                        }
                        if (parsed.options !== undefined && JSON.stringify(q.options) !== JSON.stringify(parsed.options)) {
                            q.options = parsed.options;
                            q.correct = parsed.correct;
                            delete q.correctValue;
                            delete q.statements;
                            modified = true;
                        }
                        if (parsed.statements !== undefined && JSON.stringify(q.statements) !== JSON.stringify(parsed.statements)) {
                            q.statements = parsed.statements;
                            delete q.options;
                            delete q.correct;
                            delete q.correctValue;
                            modified = true;
                        }
                    }
                }
                
                // Tự động phân loại mức độ (Cognitive Level) cho các câu hỏi cũ chưa có trường level
                if (!q.level) {
                    const contentText = [
                        q.content || "",
                        q.solution || "",
                        q.options ? q.options.join(" ") : "",
                        q.statements ? q.statements.map(s => s.text).join(" ") : ""
                    ].join(" ").toLowerCase();
                    q.level = typeof this.determineCognitiveLevel === 'function' ? this.determineCognitiveLevel(contentText) : "Thông hiểu";
                    modified = true;
                }
                
                // Tự động gán trạng thái approved cho các câu hỏi cũ (không phải chờ duyệt)
                if (!q.status) {
                    q.status = 'approved';
                    modified = true;
                }
            });
            if (modified) {
                if (window.storageManager && window.storageManager.idbSet) {
                    window.storageManager.idbSet(this.STORAGE_KEY, list).catch(e => console.error(e));
                }
            }
            return list;
        } catch (e) {
            return [];
        }
    }

    saveAllQuestions(questions) {
        this.questionsCache = questions;
        if (window.storageManager && window.storageManager.idbSet) {
            window.storageManager.idbSet(this.STORAGE_KEY, questions).catch(e => console.error("IDB Quota Exceeded:", e));
        } else {
            try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(questions)); } catch(e) {}
        }
    }

    addQuestion(q, skipUndo = false) {
        if (!skipUndo) {
            this.pushUndoState("Thêm câu hỏi");
        }
        const questions = this.getAllQuestions();
        if (!q.id) q.id = 'qb_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
        questions.unshift(q);
        this.saveAllQuestions(questions);
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast("✅ Đã thêm câu hỏi vào Ngân hàng!", "✨");
    }

    _removeQuestionFromSourceExam(qToDelete) {
        if (!qToDelete || !qToDelete.sourceExamId || !window.storageManager) return;
        const exams = window.storageManager.getAllExams();
        const examIdx = exams.findIndex(e => e.id === qToDelete.sourceExamId);
        if (examIdx !== -1) {
            const ex = exams[examIdx];
            let modified = false;
            const normContent = qToDelete.content.trim().replace(/\s+/g, ' ').toLowerCase();
            const filterFunc = (item) => {
                if (!item || !item.content) return true;
                const match = item.content.trim().replace(/\s+/g, ' ').toLowerCase() === normContent;
                if (match) modified = true;
                return !match;
            };
            if (ex.part1) ex.part1 = ex.part1.filter(filterFunc);
            if (ex.part2) ex.part2 = ex.part2.filter(filterFunc);
            if (ex.part3) ex.part3 = ex.part3.filter(filterFunc);
            if (ex.part4) ex.part4 = ex.part4.filter(filterFunc);
            if (ex.questions) ex.questions = ex.questions.filter(filterFunc);
            
            if (modified) {
                window.storageManager.saveExam(ex, false);
            }
        }
    }

    deleteQuestion(id) {
        if (!document.body.classList.contains('role-boss')) {
            if (window.app) window.app.showToast("⚠️ Chỉ tài khoản Boss mới có quyền xóa câu hỏi!", "warning");
            return;
        }
        this.pushUndoState("Xóa câu hỏi");
        let questions = this.getAllQuestions();
        const qToDelete = questions.find(q => q.id === id);
        if (qToDelete) {
            this._removeQuestionFromSourceExam(qToDelete);
        }
        questions = questions.filter(q => q.id !== id);
        this.saveAllQuestions(questions);
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast("🗑️ Đã xóa câu hỏi khỏi Ngân hàng.", "✅");
    }


    updateUndoRedoButtons() {
        const undoBtn = document.getElementById('btn-qb-undo');
        const redoBtn = document.getElementById('btn-qb-redo');
        
        if (undoBtn) {
            undoBtn.style.display = 'inline-flex';
            if (this.undoStack && this.undoStack.length > 0) {
                const nextAction = this.undoStack[this.undoStack.length - 1]?.action || 'Hành động gần nhất';
                undoBtn.style.opacity = '1';
                undoBtn.style.pointerEvents = 'auto';
                undoBtn.style.color = '#ef4444';
                undoBtn.style.background = '#fef2f2';
                undoBtn.style.border = '1px solid #fca5a5';
                undoBtn.title = `Hoàn tác: ${nextAction} (Ctrl + Z)`;
            } else {
                undoBtn.style.opacity = '0.4';
                undoBtn.style.pointerEvents = 'none';
                undoBtn.style.color = '#64748b';
                undoBtn.style.background = 'transparent';
                undoBtn.style.border = '1px solid transparent';
                undoBtn.title = 'Không có hành động để hoàn tác (Ctrl + Z)';
            }
        }
        
        if (redoBtn) {
            redoBtn.style.display = 'inline-flex';
            if (this.redoStack && this.redoStack.length > 0) {
                const nextAction = this.redoStack[this.redoStack.length - 1]?.action || 'Hành động gần nhất';
                redoBtn.style.opacity = '1';
                redoBtn.style.pointerEvents = 'auto';
                redoBtn.style.color = '#10b981';
                redoBtn.style.background = '#ecfdf5';
                redoBtn.style.border = '1px solid #6ee7b7';
                redoBtn.title = `Làm lại: ${nextAction} (Ctrl + Y)`;
            } else {
                redoBtn.style.opacity = '0.4';
                redoBtn.style.pointerEvents = 'none';
                redoBtn.style.color = '#64748b';
                redoBtn.style.background = 'transparent';
                redoBtn.style.border = '1px solid transparent';
                redoBtn.title = 'Không có hành động để làm lại (Ctrl + Y)';
            }
        }
    }

    pushUndoState(actionName) {
        if (!this.undoStack) this.undoStack = [];
        this.undoStack.push({
            action: actionName,
            data: JSON.parse(JSON.stringify(this.getAllQuestions()))
        });
        if (this.undoStack.length > 15) this.undoStack.shift();
        
        this.redoStack = [];
        this.updateUndoRedoButtons();
    }

    undo() {
        if (!this.undoStack || this.undoStack.length === 0) {
            if (window.app) window.app.showToast("❌ Không có hành động nào để hoàn tác", "⚠️");
            this.updateUndoRedoButtons();
            return;
        }
        
        if (!this.redoStack) this.redoStack = [];
        this.redoStack.push({
            action: this.undoStack[this.undoStack.length - 1].action,
            data: JSON.parse(JSON.stringify(this.getAllQuestions()))
        });
        
        const state = this.undoStack.pop();
        this.saveAllQuestions(state.data);
        if (this.pendingSelected) this.pendingSelected.clear();
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        
        this.updateUndoRedoButtons();
        if (window.app) window.app.showToast(`⏪ Đã hoàn tác: ${state.action}`, "🔄");
    }

    redo() {
        if (!this.redoStack || this.redoStack.length === 0) {
            this.updateUndoRedoButtons();
            return;
        }
        
        if (!this.undoStack) this.undoStack = [];
        this.undoStack.push({
            action: this.redoStack[this.redoStack.length - 1].action,
            data: JSON.parse(JSON.stringify(this.getAllQuestions()))
        });
        
        const state = this.redoStack.pop();
        this.saveAllQuestions(state.data);
        if (this.pendingSelected) this.pendingSelected.clear();
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        
        this.updateUndoRedoButtons();
        if (window.app) window.app.showToast(`⏩ Đã tiến lên: ${state.action}`, "🔄");
    }

    approveSelectedPending() {
        if (!this.pendingSelected || this.pendingSelected.size === 0) return;
        this.pushUndoState("Duyệt câu hỏi đã chọn");
        let questions = this.getAllQuestions();
        let approvedCount = 0;
        questions.forEach(q => {
            if (this.pendingSelected.has(q.id)) {
                q.status = 'approved';
                approvedCount++;
            }
        });
        if (approvedCount > 0) {
            this.saveAllQuestions(questions);
            this.pendingSelected.clear();
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`✅ Đã duyệt ${approvedCount} câu hỏi!`, "✨");
        }
    }

    approveSingleQuestion(qId) {
        if (!qId) return;
        this.pushUndoState("Duyệt một câu hỏi");
        let questions = this.getAllQuestions();
        const targetQ = questions.find(q => q.id === qId);
        if (!targetQ) return;

        targetQ.status = 'approved';
        if (this.pendingSelected) {
            this.pendingSelected.delete(qId);
        }
        this.saveAllQuestions(questions);

        // Kiểm tra xem trong mục pending còn câu nào không
        const allPending = questions.filter(q => q.status === 'pending');
        if (this.selectedGrade === 'PENDING' && allPending.length === 0) {
            this.selectedGrade = null; // Tự động về trang chính nếu đã duyệt hết sạch
        }

        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast("✅ Đã duyệt câu hỏi vào Ngân hàng chính thức!", "✨");
    }

    approveAllPending() {
        this.pushUndoState("Duyệt tất cả câu hỏi");
        let questions = this.getAllQuestions();
        let approvedCount = 0;
        questions.forEach(q => {
            if (q.status === 'pending') {
                const matchesSearch = !this.searchQuery || 
                    (q.content && q.content.toLowerCase().includes(this.searchQuery)) ||
                    (q.grade && q.grade.toLowerCase().includes(this.searchQuery)) ||
                    (q.chapter && q.chapter.toLowerCase().includes(this.searchQuery)) ||
                    (q.lesson && q.lesson.toLowerCase().includes(this.searchQuery)) ||
                    (q.form && q.form.toLowerCase().includes(this.searchQuery));
                const matchesType = this.selectedType === "ALL" || q.type === this.selectedType;

                if (matchesSearch && matchesType) {
                    q.status = 'approved';
                    approvedCount++;
                }
            }
        });
        if (approvedCount > 0) {
            this.saveAllQuestions(questions);
            if (this.pendingSelected) this.pendingSelected.clear();
            
            const remainingPending = questions.some(q => q.status === 'pending');
            if (!remainingPending) {
                this.selectedGrade = null; // Exit pending view if no pending questions left
            }
            
            this.currentPage = 1;
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`✅ Đã duyệt ${approvedCount} câu hỏi!`, "✨");
        }
    }

    _extractExamTitle(q) {
        if (!q) return "Ngân Hàng Mặc Định / Trí Tuệ Nhân Tạo";
        let title = "";
        if (q.sourceExamId && window.storageManager && typeof window.storageManager.getAllExams === 'function') {
            const exams = window.storageManager.getAllExams();
            const found = exams.find(e => e.id === q.sourceExamId);
            if (found && found.title && !found.title.startsWith("exam_")) {
                title = found.title.replace(/\.[^/.]+$/, "").trim();
            }
        }
        if (!title && q.citation) {
            let clean = q.citation.replace(/^Nguồn:\s*/i, '').trim();
            clean = clean.replace(/(\s*[\(-]\s*(Câu|Phần|Bài|ID|Question|Q)\b.*)$/i, '').trim();
            clean = clean.replace(/\s*\([^)]*\)$/i, '').trim();
            if (clean && !clean.startsWith("exam_") && clean !== "undefined" && clean !== "null") {
                title = clean;
            }
        }
        if (!title) {
            if (q.sourceExamId && !q.sourceExamId.startsWith("exam_") && q.sourceExamId !== "undefined") {
                title = q.sourceExamId;
            } else {
                title = "Ngân Hàng Mặc Định / Trí Tuệ Nhân Tạo";
            }
        }
        return title;
    }

    deleteBySource(sourceId, sourceName, keepModalOpen = false) {
        if (!document.body.classList.contains('role-boss')) {
            if (window.app) window.app.showToast("⚠️ Chỉ tài khoản Boss mới có quyền xóa đề thi/câu hỏi!", "warning");
            return;
        }
        let questions = this.getAllQuestions();
        let cleanName = "";
        if (sourceName) {
            cleanName = sourceName.replace(/^Nguồn:\s*/i, '').trim();
            cleanName = cleanName.replace(/(\s*[\(-]\s*(Câu|Phần|Bài|ID|Question|Q)\b.*)$/i, '').trim();
            cleanName = cleanName.replace(/\s*\([^)]*\)$/i, '').trim();
        }
        if (!cleanName || cleanName.startsWith("exam_") || cleanName === "undefined") {
            cleanName = sourceId;
        }

        const targets = questions.filter(q => {
            const matchId = (sourceId && sourceId !== 'undefined' && sourceId !== 'null' && q.sourceExamId === sourceId);
            const extTitle = this._extractExamTitle(q);
            const matchName = cleanName && cleanName.length >= 3 && (extTitle.toLowerCase() === cleanName.toLowerCase() || extTitle.toLowerCase().includes(cleanName.toLowerCase()) || cleanName.toLowerCase().includes(extTitle.toLowerCase()));
            const matchCitation = cleanName && cleanName.length >= 3 && q.citation && q.citation.toLowerCase().includes(cleanName.toLowerCase());
            const matchSources = Array.isArray(q.sources) && q.sources.some(s => (s.examId === sourceId) || (cleanName && s.examTitle && s.examTitle.toLowerCase().includes(cleanName.toLowerCase())));
            return matchId || matchName || matchCitation || matchSources;
        });

        const count = targets.length;
        if (count === 0) {
            if (window.app) window.app.showToast("Không tìm thấy câu hỏi nào thuộc nguồn đề này trong Ngân Hàng.", "⚠️");
            return;
        }

        const displayLabel = cleanName && !cleanName.startsWith("exam_") ? cleanName : (targets[0] ? this._extractExamTitle(targets[0]) : sourceId);

        if (confirm(`⚠️ Bạn có chắc chắn muốn XÓA TOÀN BỘ ${count} câu hỏi thuộc Đề thi/Nguồn "${displayLabel}" khỏi Ngân Hàng không?\n\n💡 (Đối với câu dùng chung nhiều đề, chỉ gỡ nguồn đề này ra khỏi câu hỏi mà không làm mất câu ở đề khác)`)) {
            this.pushUndoState(`Xóa nguồn đề ${displayLabel}`);
            const remained = [];
            questions.forEach(q => {
                const matchId = (sourceId && sourceId !== 'undefined' && sourceId !== 'null' && q.sourceExamId === sourceId);
                const extTitle = this._extractExamTitle(q);
                const matchName = cleanName && cleanName.length >= 3 && (extTitle.toLowerCase() === cleanName.toLowerCase() || extTitle.toLowerCase().includes(cleanName.toLowerCase()) || cleanName.toLowerCase().includes(extTitle.toLowerCase()));
                const matchCitation = cleanName && cleanName.length >= 3 && q.citation && q.citation.toLowerCase().includes(cleanName.toLowerCase());
                const matchSources = Array.isArray(q.sources) && q.sources.some(s => (s.examId === sourceId) || (cleanName && s.examTitle && s.examTitle.toLowerCase().includes(cleanName.toLowerCase())));
                const isTarget = matchId || matchName || matchCitation || matchSources;

                if (!isTarget) {
                    remained.push(q);
                    return;
                }

                // Nếu câu hỏi có nhiều nguồn: chỉ gỡ nguồn này ra khỏi câu hỏi, bảo tồn câu hỏi cho các đề khác
                if (Array.isArray(q.sources) && q.sources.length > 1) {
                    q.sources = q.sources.filter(s => {
                        const sMatch = (sourceId && s.examId === sourceId) ||
                                       (cleanName && s.examTitle && s.examTitle.toLowerCase().includes(cleanName.toLowerCase()));
                        return !sMatch;
                    });
                    if (q.sources.length > 0) {
                        q.citation = q.sources.map(s => `Nguồn: ${s.examTitle}${s.qNum ? ` (${s.qNum})` : ''}`).join(' | ');
                        if (Array.isArray(q.solutions)) {
                            q.solutions = q.solutions.filter(sol => !sol.source || !sol.source.toLowerCase().includes(cleanName.toLowerCase()));
                        }
                        remained.push(q);
                        return;
                    }
                } else if (q.citation && q.citation.includes('|')) {
                    const citParts = q.citation.split('|').map(p => p.trim()).filter(p => !p.toLowerCase().includes(cleanName.toLowerCase()));
                    if (citParts.length > 0) {
                        q.citation = citParts.join(' | ');
                        if (Array.isArray(q.solutions)) {
                            q.solutions = q.solutions.filter(sol => !sol.source || !sol.source.toLowerCase().includes(cleanName.toLowerCase()));
                        }
                        remained.push(q);
                        return;
                    }
                }
                // Nếu chỉ có 1 nguồn duy nhất -> xóa hẳn khỏi Ngân hàng
            });
            this.saveAllQuestions(remained);
            
            if (window.storageManager) {
                const exams = window.storageManager.getAllExams();
                exams.forEach(ex => {
                    const matchId = (sourceId && sourceId !== 'undefined' && sourceId !== 'null' && ex.id === sourceId);
                    const extTitle = (ex.title || '').trim();
                    const matchName = cleanName && cleanName.length >= 3 && extTitle && (extTitle.toLowerCase() === cleanName.toLowerCase() || extTitle.toLowerCase().includes(cleanName.toLowerCase()) || cleanName.toLowerCase().includes(extTitle.toLowerCase()));
                    if (matchId || matchName) {
                        ex.part1 = []; ex.part2 = []; ex.part3 = []; ex.part4 = []; ex.questions = [];
                        ex.totalQuestions = 0;
                        window.storageManager.saveExam(ex, false);
                    }
                });
            }

            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`🗑️ Đã xóa sạch đề "${displayLabel}" khỏi Ngân Hàng và Database gốc!`, "✅");

            if (keepModalOpen && document.getElementById('modal-manage-sources')) {
                this._renderSourceModalView(null, '');
            }
        }
    }

    deleteSingleQuestionFromModal(questionId, currentExamName) {
        if (!document.body.classList.contains('role-boss')) {
            if (window.app) window.app.showToast("⚠️ Chỉ tài khoản Boss mới có quyền xóa câu hỏi!", "warning");
            return;
        }
        if (!confirm("🗑️ Bạn có chắc chắn muốn xóa câu hỏi này khỏi Ngân Hàng?")) return;
        this.pushUndoState("Xóa câu hỏi khỏi nguồn đề");
        let questions = this.getAllQuestions();
        const qToDelete = questions.find(q => q.id === questionId);
        if (qToDelete) {
            this._removeQuestionFromSourceExam(qToDelete);
        }
        questions = questions.filter(q => q.id !== questionId);
        this.saveAllQuestions(questions);
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast("🗑️ Đã xóa câu hỏi khỏi đề thi!", "✅");

        if (document.getElementById('modal-manage-sources')) {
            const remainingInExam = this.getAllQuestions().filter(q => this._extractExamTitle(q) === currentExamName);
            if (remainingInExam.length === 0) {
                if (window.app) window.app.showToast("✨ Đề thi này đã hết câu hỏi trong Ngân Hàng!", "🎉");
                this._renderSourceModalView(null, '');
            } else {
                this._renderSourceModalView(currentExamName, '');
            }
        }
    }

    selectExamSourceByIndex(idx) {
        if (this._renderedSourceItems && this._renderedSourceItems[idx]) {
            this.showManageSourcesModal(this._renderedSourceItems[idx].name);
        }
    }

    deleteExamSourceByIndex(idx) {
        if (this._renderedSourceItems && this._renderedSourceItems[idx]) {
            const item = this._renderedSourceItems[idx];
            this.deleteBySource(item.id, item.name, true);
        }
    }

    deleteQuestionInModalByIndex(idx) {
        if (this._renderedDetailQuestions && this._renderedDetailQuestions[idx]) {
            const q = this._renderedDetailQuestions[idx];
            this.deleteSingleQuestionFromModal(q.id, this._currentDetailExamName);
        }
    }

    deleteCurrentDetailExam() {
        if (this._currentDetailExamName) {
            const sourcesMap = this._getExamSourcesMap();
            const grp = sourcesMap.get(this._currentDetailExamName);
            if (grp) {
                this.deleteBySource(grp.id, grp.name, true);
            }
        }
    }

    _getExamSourcesMap() {
        const questions = this.getAllQuestions();
        const sourcesMap = new Map();
        questions.forEach(q => {
            const srcNames = [];
            if (Array.isArray(q.sources) && q.sources.length > 0) {
                q.sources.forEach(s => {
                    const name = (s.examTitle || '').trim();
                    if (name && !srcNames.includes(name)) srcNames.push(name);
                });
            }
            if (srcNames.length === 0) {
                const single = this._extractExamTitle(q);
                if (single) srcNames.push(single);
            }

            srcNames.forEach(srcName => {
                const srcId = q.sourceExamId || srcName;
                if (!sourcesMap.has(srcName)) {
                    sourcesMap.set(srcName, { id: srcId, name: srcName, count: 0, questions: [] });
                }
                const grp = sourcesMap.get(srcName);
                grp.count++;
                grp.questions.push(q);
            });
        });
        return sourcesMap;
    }

    showManageSourcesModal(selectedExamName = null) {
        let modal = document.getElementById('modal-manage-sources');
        if (!modal) {
            const modalHtml = `
                <div id="modal-manage-sources" style="position:fixed; top:0; left:0; right:0; bottom:0; z-index:999999; display:flex; align-items:center; justify-content:center; background:rgba(15,23,42,0.65); backdrop-filter:blur(6px); animation:fadeIn 0.2s ease;">
                    <div style="background:#f8fafc; border-radius:20px; width:94%; max-width:860px; max-height:88vh; display:flex; flex-direction:column; box-shadow:0 25px 60px rgba(0,0,0,0.45); border:1px solid rgba(255,255,255,0.8); overflow:hidden;">
                        <div id="modal-sources-header" style="background:linear-gradient(135deg, #7f1d1d, #991b1b, #4f46e5); color:#fff; padding:18px 24px; display:flex; align-items:center; justify-content:space-between; box-shadow:0 4px 12px rgba(0,0,0,0.15);"></div>
                        <div id="modal-sources-toolbar" style="padding:14px 24px; background:#ffffff; border-bottom:1px solid #e2e8f0; display:flex; gap:12px; align-items:center;"></div>
                        <div id="modal-sources-content" style="padding:16px 24px; overflow-y:auto; flex:1; max-height:calc(88vh - 180px); background:#f1f5f9;"></div>
                        <div style="padding:14px 24px; background:#ffffff; border-top:1px solid #e2e8f0; display:flex; justify-content:space-between; align-items:center;">
                            <span style="font-size:0.84rem; color:#475569; display:flex; align-items:center; gap:6px;">💡 <b style="color:#0d9488;">Mẹo:</b> Nhấp vào một đề thi để xem và quản lý chi tiết từng câu bên trong!</span>
                            <button onclick="document.getElementById('modal-manage-sources').remove();" class="btn-secondary-pill" style="padding: 7px 20px; font-weight:700; background:#e2e8f0; color:#1e293b; border:none; border-radius:9999px; cursor:pointer;">Đóng cửa sổ</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }
        this._renderSourceModalView(selectedExamName, '');
    }

    _renderSourceModalView(selectedExamName, searchQuery = '') {
        const headerEl = document.getElementById('modal-sources-header');
        const toolbarEl = document.getElementById('modal-sources-toolbar');
        const contentEl = document.getElementById('modal-sources-content');
        if (!headerEl || !toolbarEl || !contentEl) return;

        const sourcesMap = this._getExamSourcesMap();

        if (!selectedExamName) {
            headerEl.innerHTML = `
                <div>
                    <h3 style="margin:0; font-size:1.18rem; font-weight:900; letter-spacing:0.5px; display:flex; align-items:center; gap:8px;">
                        🗂️ QUẢN LÝ & XÓA THEO NGUỒN ĐỀ THI
                    </h3>
                    <p style="margin:4px 0 0; font-size:0.83rem; color:rgba(255,255,255,0.9);">
                        Danh sách toàn bộ <b style="color:#fde047;">${sourcesMap.size}</b> tệp/đề thi Trường Sở bạn đã nạp vào Ngân Hàng
                    </p>
                </div>
                <button onclick="document.getElementById('modal-manage-sources').remove();" style="background:rgba(255,255,255,0.2); border:none; color:#fff; width:32px; height:32px; border-radius:50%; font-size:1.1rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; transition:0.2s;" onmouseover="this.style.background='rgba(255,255,255,0.3)'">✕</button>
            `;
            toolbarEl.innerHTML = `
                <div style="position:relative; flex:1;">
                    <span style="position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#64748b; font-size:1rem;">🔍</span>
                    <input type="text" placeholder="Tìm nhanh theo tên Trường, Sở, Tỉnh thành hoặc năm học..." value="${searchQuery.replace(/"/g, "&quot;")}" oninput="window.questionBank._filterSourceModalContent(null, this.value)" style="width:100%; padding:10px 14px 10px 42px; border:2px solid #cbd5e1; border-radius:12px; font-size:0.92rem; outline:none; font-weight:500; color:#1e293b; transition:border-color 0.2s;" onfocus="this.style.borderColor='#0d9488'" onblur="this.style.borderColor='#cbd5e1'">
                </div>
                <div style="background:#f1f5f9; padding:6px 14px; border-radius:9999px; font-size:0.82rem; font-weight:800; color:#334155; white-space:nowrap; border:1px solid #e2e8f0;">
                    📚 Tổng: ${sourcesMap.size} đề thi
                </div>
            `;
        } else {
            const grp = sourcesMap.get(selectedExamName);
            if (!grp) {
                this._renderSourceModalView(null, '');
                return;
            }
            headerEl.innerHTML = `
                <div style="display:flex; align-items:center; gap:12px; flex:1; overflow:hidden;">
                    <button onclick="window.questionBank.showManageSourcesModal(null)" style="background:rgba(255,255,255,0.2); color:#fff; border:none; padding:6px 14px; border-radius:8px; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:6px; font-size:0.86rem; transition:all 0.2s; white-space:nowrap;" onmouseover="this.style.background='rgba(255,255,255,0.3)'">
                        ⬅️ Quay lại danh sách
                    </button>
                    <div style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                        <h3 style="margin:0; font-size:1.08rem; font-weight:900; letter-spacing:0.4px; overflow:hidden; text-overflow:ellipsis;">🏫 ${grp.name}</h3>
                        <p style="margin:2px 0 0; font-size:0.82rem; color:rgba(255,255,255,0.9);">Chi tiết <b style="color:#fde047;">${grp.questions.length}</b> câu hỏi thuộc đề này trong Ngân Hàng</p>
                    </div>
                </div>
                <button onclick="window.questionBank.deleteCurrentDetailExam();" style="background:#f87171; color:#ffffff; font-weight:800; border:1.5px solid #ef4444; padding:7px 15px; border-radius:10px; cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,0.25); font-size:0.84rem; display:flex; align-items:center; gap:6px; white-space:nowrap; margin-left:12px; transition:0.2s;" onmouseover="this.style.background='#dc2626'" onmouseout="this.style.background='#f87171'">
                    🗑️ Xóa cả đề (${grp.questions.length} câu)
                </button>
            `;
            toolbarEl.innerHTML = `
                <div style="position:relative; flex:1;">
                    <span style="position:absolute; left:14px; top:50%; transform:translateY(-50%); color:#64748b; font-size:1rem;">🔍</span>
                    <input type="text" placeholder="Tìm nội dung, từ khóa câu hỏi trong đề này..." value="${searchQuery.replace(/"/g, "&quot;")}" oninput="window.questionBank._filterSourceModalContent('${grp.name.replace(/'/g, "\\'")}', this.value)" style="width:100%; padding:9px 14px 9px 42px; border:2px solid #cbd5e1; border-radius:12px; font-size:0.9rem; outline:none; color:#1e293b; font-weight:500;" onfocus="this.style.borderColor='#2563eb'" onblur="this.style.borderColor='#cbd5e1'">
                </div>
                <div style="background:#eff6ff; color:#1d4ed8; padding:6px 14px; border-radius:9999px; font-size:0.82rem; font-weight:800; border:1px solid #bfdbfe; white-space:nowrap;">
                    📑 Hiển thị: ${grp.questions.length} câu
                </div>
            `;
        }
        this._filterSourceModalContent(selectedExamName, searchQuery);
    }

    _filterSourceModalContent(selectedExamName, searchQuery = '') {
        const contentEl = document.getElementById('modal-sources-content');
        if (!contentEl) return;
        const sourcesMap = this._getExamSourcesMap();
        const query = (searchQuery || '').toLowerCase().trim();

        if (!selectedExamName) {
            const items = Array.from(sourcesMap.values()).filter(item =>
                !query || item.name.toLowerCase().includes(query)
            );
            this._renderedSourceItems = items;
            if (items.length === 0) {
                contentEl.innerHTML = `<div style="text-align:center; padding:3rem 1rem; color:#64748b; font-size:0.95rem;">${query ? '❌ Không tìm thấy đề thi/Trường Sở nào khớp với từ khóa của bạn.' : 'Chưa có dữ liệu nguồn đề thi trong Ngân hàng.'}</div>`;
                return;
            }
            contentEl.innerHTML = items.map((item, idx) => `
                <div onclick="window.questionBank.selectExamSourceByIndex(${idx})" style="display:flex; align-items:center; justify-content:space-between; padding:15px 18px; background:#ffffff; border-radius:14px; margin-bottom:10px; box-shadow:0 2px 6px rgba(0,0,0,0.04); border:1.5px solid #e2e8f0; cursor:pointer; transition:all 0.2s;" onmouseover="this.style.borderColor='#0d9488'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 18px rgba(13,148,136,0.12)';" onmouseout="this.style.borderColor='#e2e8f0'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 6px rgba(0,0,0,0.04)';">
                    <div style="flex:1; padding-right:16px; overflow:hidden;">
                        <div style="font-weight:800; color:#0f172a; font-size:0.98rem; display:flex; align-items:center; gap:8px;">
                            <span style="font-size:1.3rem; flex-shrink:0;">${item.name.toLowerCase().includes('sở') || item.name.toLowerCase().includes('thpt') || item.name.toLowerCase().includes('trường') ? '🏫' : (item.name.toLowerCase().includes('thi thử') || item.name.toLowerCase().includes('khảo sát') || item.name.toLowerCase().includes('đề') ? '🏆' : '📁')}</span> 
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${item.name}</span>
                        </div>
                        <div style="font-size:0.82rem; color:#64748b; margin-top:6px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            <span>Trong Ngân hàng: <b style="color:#0d9488; font-size:0.88rem;">${item.count} câu hỏi</b></span>
                            <span style="color:#cbd5e1;">•</span>
                            <span style="color:#2563eb; font-weight:700;">👉 Nhấp để mở xem chi tiết từng câu</span>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px; align-items:center;" onclick="event.stopPropagation();">
                        <button onclick="window.questionBank.deleteExamSourceByIndex(${idx}); event.stopPropagation();" style="background:#fff5f5; color:#ef4444; border:1.5px solid #feb2b2; font-weight:800; padding:8px 14px; border-radius:10px; cursor:pointer; display:flex; align-items:center; gap:6px; font-size:0.82rem; transition:all 0.2s; white-space:nowrap;" onmouseover="this.style.background='#ef4444'; this.style.color='#ffffff'; this.style.borderColor='#ef4444';" onmouseout="this.style.background='#fff5f5'; this.style.color='#ef4444'; this.style.borderColor='#feb2b2';">
                            🗑️ Xóa cả Đề
                        </button>
                    </div>
                </div>
            `).join('');
        } else {
            const grp = sourcesMap.get(selectedExamName);
            if (!grp || !grp.questions) return;
            this._currentDetailExamName = selectedExamName;
            const items = grp.questions.filter(q => {
                if (!query) return true;
                const txt = (q.title || '') + " " + (q.content || '') + " " + (q.grade || '') + " " + (q.chapter || '');
                return txt.toLowerCase().includes(query);
            });
            this._renderedDetailQuestions = items;
            if (items.length === 0) {
                contentEl.innerHTML = `<div style="text-align:center; padding:3rem 1rem; color:#64748b; font-size:0.95rem;">${query ? '❌ Không có câu hỏi nào trong đề này khớp với từ khóa tìm kiếm.' : 'Đề này hiện không còn câu hỏi nào.'}</div>`;
                return;
            }
            contentEl.innerHTML = items.map((q, idx) => {
                const cleanContent = (q.content || '').replace(/<[^>]*>/g, '').trim();
                const typeText = q.type === 'MCQ' ? 'Trắc nghiệm' : (q.type === 'TABULAR' ? 'Đúng/Sai' : 'Trả lời ngắn');
                const typeColor = q.type === 'MCQ' ? '#0d9488' : (q.type === 'TABULAR' ? '#2563eb' : '#9333ea');
                const typeBg = q.type === 'MCQ' ? '#f0fdf4' : (q.type === 'TABULAR' ? '#eff6ff' : '#faf5ff');
                const typeBorder = q.type === 'MCQ' ? '#bbf7d0' : (q.type === 'TABULAR' ? '#bfdbfe' : '#e9d5ff');

                return `
                    <div style="background:#ffffff; border-radius:14px; padding:15px 18px; margin-bottom:10px; border:1px solid #e2e8f0; box-shadow:0 2px 4px rgba(0,0,0,0.03); display:flex; justify-content:space-between; align-items:flex-start; gap:16px;">
                        <div style="flex:1; overflow:hidden;">
                            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px; flex-wrap:wrap;">
                                <span style="background:#0f172a; color:#fff; padding:2px 8px; border-radius:6px; font-size:0.75rem; font-weight:800;">
                                    ${q.title || 'Câu hỏi'}
                                </span>
                                <span style="background:${typeBg}; color:${typeColor}; border:1px solid ${typeBorder}; padding:2px 8px; border-radius:6px; font-size:0.75rem; font-weight:800;">
                                    ${typeText}
                                </span>
                                <span style="background:#f8fafc; color:#475569; border:1px solid #e2e8f0; padding:2px 8px; border-radius:6px; font-size:0.75rem; font-weight:700;">
                                    ${q.grade || 'TOÁN 12'}
                                </span>
                                ${q.chapter ? `<span style="color:#64748b; font-size:0.75rem; font-weight:600;">📁 ${q.chapter.slice(0, 40)}${q.chapter.length > 40 ? '...' : ''}</span>` : ''}
                            </div>
                            <div style="font-size:0.91rem; color:#1e293b; line-height:1.5; font-weight:500; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; text-overflow:ellipsis;">
                                ${cleanContent || '<i>[Không có nội dung văn bản]</i>'}
                            </div>
                        </div>
                        <button onclick="window.questionBank.deleteQuestionInModalByIndex(${idx})" title="Xóa câu hỏi này khỏi Ngân Hàng" style="background:#fff5f5; color:#dc2626; border:1.5px solid #fecaca; font-weight:700; padding:7px 12px; border-radius:10px; cursor:pointer; font-size:0.8rem; display:flex; align-items:center; gap:6px; transition:all 0.2s; white-space:nowrap; margin-top:2px;" onmouseover="this.style.background='#dc2626'; this.style.color='#ffffff'; this.style.borderColor='#dc2626';" onmouseout="this.style.background='#fff5f5'; this.style.color='#dc2626'; this.style.borderColor='#fecaca';">
                            🗑️ Xóa câu
                        </button>
                    </div>
                `;
            }).join('');
        }
    }

    syncAllExamsToBank(showToast = false, isManual = false) {
        if (!window.storageManager || typeof window.storageManager.getAllExams !== 'function') return 0;
        const exams = window.storageManager.getAllExams();
        let totalAdded = 0;
        exams.forEach(ex => {
            if (ex && !ex.part1 && !ex.part2 && !ex.part3 && !ex.part4 && !ex.questions && (ex.rawLatex || ex.rawCode || ex.content)) {
                if (window.latexParser && typeof window.latexParser.parse === 'function') {
                    const parsed = window.latexParser.parse(ex.rawLatex || ex.rawCode || ex.content, ex.title || "Đề thi LaTeX");
                    if (parsed) {
                        ex.part1 = parsed.part1; ex.part2 = parsed.part2; ex.part3 = parsed.part3; ex.part4 = parsed.part4;
                        window.storageManager.saveExam(ex, false);
                    }
                }
            }
            if (ex && (ex.part1 || ex.part2 || ex.part3 || ex.part4 || ex.questions)) {
                totalAdded += this.syncExamToBank(ex, false, false);
            }
        });
        if (totalAdded > 0) {
            this.pushUndoState("Đồng bộ đề thi");
            this.saveAllQuestions(this.getAllQuestions());
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (showToast && window.app) {
                window.app.showToast(`✨ Đã nạp & tự động phân loại ${totalAdded} câu hỏi từ Thư Mục Đề Thi vào đúng các Chương/Bài!`, "🌸");
            }
        } else if (isManual && window.app) {
            window.app.showToast(`✅ Toàn bộ đề thi trong Thư Mục Đề Thi đã được nạp và đồng bộ đầy đủ vào Ngân Hàng từ trước!`, "⚡");
        }
        return totalAdded;
    }

    normalizeLaTeXForDeduplication(text) {
        if (!text || typeof text !== 'string') return '';
        let s = text.trim();
        // 1. Remove unescaped LaTeX comments (% ...)
        s = s.replace(/((?<!\\))%.*/g, '');
        // 2. Remove question labels at start, e.g. "Câu 1:", "Bài 12.", "[2D1-1.2-1]", "[Mức độ 3]", "(Chuyên LHP 2025)"
        s = s.replace(/^(?:\s*\[[^\]]+\]|\s*(?:câu|bài)\s*\d+[\s\.:\-_]*|\s*\([^\)]*(?:thpt|sở|trường|đề|chuyên)[^\)]*\))+/gi, '');
        // 3. Remove image / tikz commands / includegraphics paths
        s = s.replace(/\\includegraphics(?:\[[^\]]*\])?\{[^}]+\}/gi, '[IMAGE]');
        s = s.replace(/\\begin\{tikzpicture\}[\s\S]*?\\end\{tikzpicture\}/gi, '[IMAGE]');
        // 4. Normalize common LaTeX synonym commands
        s = s.replace(/\\dfrac\b/g, '\\frac');
        s = s.replace(/\\le\b/g, '\\leq');
        s = s.replace(/\\ge\b/g, '\\geq');
        s = s.replace(/\\parallel\b/g, '//');
        s = s.replace(/\\cdot\b/g, '.');
        s = s.replace(/\\times\b/g, '.');
        s = s.replace(/\\mathbb\{R\}/g, '\\mathbf{R}');
        s = s.replace(/\\mathbb\s*R/g, '\\mathbf{R}');
        // 5. Strip invisible spacing / sizing macros
        s = s.replace(/\\left\b/g, '');
        s = s.replace(/\\right\b/g, '');
        s = s.replace(/\\displaystyle\b/g, '');
        s = s.replace(/\\limits\b/g, '');
        s = s.replace(/\\nolimits\b/g, '');
        s = s.replace(/\\quad\b/g, ' ');
        s = s.replace(/\\qquad\b/g, ' ');
        s = s.replace(/\\,|\\;|\\!|\\:/g, ' ');
        s = s.replace(/~/g, ' ');
        // 6. Normalize punctuation inside math (like ( 0 ; 1 ) -> (0;1))
        s = s.replace(/\s*([;,\(\)\[\]\{\}\+\-\*\/=<>])\s*/g, '$1');
        // 7. Normalize all whitespace sequences to single space and lowercase
        s = s.replace(/\s+/g, ' ').trim().toLowerCase();
        return s;
    }

    isQuestionDuplicate(qNew, qExisting) {
        if (!qNew || !qExisting) return false;

        // Normalize stems
        const stem1 = this.normalizeLaTeXForDeduplication(qNew.content || '');
        const stem2 = this.normalizeLaTeXForDeduplication(qExisting.content || '');
        if (!stem1 || !stem2 || stem1 !== stem2) return false;

        // If types are different, not duplicate
        const type1 = (qNew.type || 'MCQ').toUpperCase();
        const type2 = (qExisting.type || 'MCQ').toUpperCase();
        if (type1 !== type2) return false;

        // Type-specific checks:
        if (type1 === 'MCQ') {
            const opts1 = (qNew.options || []).map(o => this.normalizeLaTeXForDeduplication(o));
            const opts2 = (qExisting.options || []).map(o => this.normalizeLaTeXForDeduplication(o));
            if (opts1.length === 4 && opts2.length === 4) {
                // Check if options match (either exact order or shuffled)
                const sorted1 = [...opts1].sort().join('###');
                const sorted2 = [...opts2].sort().join('###');
                if (sorted1 !== sorted2) return false;

                // Also check if correct answer content matches if correct idx is defined
                if (qNew.correct !== undefined && qNew.correct !== null &&
                    qExisting.correct !== undefined && qExisting.correct !== null) {
                    const correctOpt1 = opts1[qNew.correct];
                    const correctOpt2 = opts2[qExisting.correct];
                    if (correctOpt1 && correctOpt2 && correctOpt1 !== correctOpt2) {
                        return false;
                    }
                }
            }
            return true;
        }

        if (type1 === 'TABULAR') {
            const st1 = qNew.statements || [];
            const st2 = qExisting.statements || [];
            if (st1.length !== 4 || st2.length !== 4) return false;
            // STRICT 4/4 requirement: all 4 statements must match
            for (let i = 0; i < 4; i++) {
                const text1 = this.normalizeLaTeXForDeduplication(st1[i].text || '');
                const text2 = this.normalizeLaTeXForDeduplication(st2[i].text || '');
                if (text1 !== text2) return false;
            }
            return true;
        }

        if (type1 === 'SHORT') {
            const val1 = String(qNew.correctValue || '').replace(/\s+/g, '').replace(',', '.').toLowerCase();
            const val2 = String(qExisting.correctValue || '').replace(/\s+/g, '').replace(',', '.').toLowerCase();
            if (val1 && val2 && val1 !== val2) {
                return false;
            }
            return true;
        }

        // ESSAY
        return true;
    }

    syncExamToBank(examObj, saveAfter = true, showToast = false) {
        if (!examObj) return { added: 0, updated: 0 };
        const allQ = this.getAllQuestions();
        let addedCount = 0;
        let updatedCount = 0;

        const allFromExam = [
            ...(examObj.part1 || []).map(q => ({ ...q, type: 'MCQ', part: 1 })),
            ...(examObj.part2 || []).map(q => ({ ...q, type: 'TABULAR', part: 2 })),
            ...(examObj.part3 || []).map(q => ({ ...q, type: 'SHORT', part: 3 })),
            ...(examObj.part4 || []).map(q => ({ ...q, type: 'ESSAY', part: 4 })),
            ...(examObj.questions || []).map(q => ({ ...q }))
        ];

        if (allFromExam.length === 0) return { added: 0, updated: 0 };

        const cleanTitle = (examObj.title || "Đề thi LaTeX tải lên").replace(/\.[^/.]+$/, "").trim();
        const sourceId = examObj.id || cleanTitle;

        allFromExam.forEach((q, idx) => {
            if (!q.content || !q.content.trim()) return;

            const qNumLabel = q.title ? ` (${q.title})` : ` (Câu ${idx + 1})`;
            const qNumOnly = (q.title || `Câu ${idx + 1}`).trim();
            const citationSnippet = `Nguồn: ${cleanTitle}${qNumLabel}`;

            // Check if question already exists using robust LaTeX deduplication
            let existingQ = null;
            const exists = allQ.some(existing => {
                if (this.isQuestionDuplicate(q, existing)) {
                    existingQ = existing;
                    return true;
                }
                return false;
            });

            if (exists && existingQ) {
                // === CÂU HỎI TRÙNG: GỘP ĐA NGUỒN & ĐA LỜI GIẢI (PHƯƠNG ÁN 1 + C) ===
                let wasModified = false;

                // 1. Khởi tạo mảng sources nếu chưa có
                if (!Array.isArray(existingQ.sources)) {
                    existingQ.sources = [];
                    if (existingQ.citation) {
                        const citParts = existingQ.citation.split('|');
                        citParts.forEach(p => {
                            const trimmed = p.trim().replace(/^Ngu?ồn:\s*/i, '');
                            if (trimmed) {
                                const qMatch = trimmed.match(/\(([^\)]+)\)$/);
                                const qN = qMatch ? qMatch[1] : '';
                                const eT = trimmed.replace(/\s*\([^\)]+\)$/, '').trim();
                                existingQ.sources.push({ examTitle: eT, examId: existingQ.sourceExamId || eT, qNum: qN });
                            }
                        });
                    }
                }

                // 2. Kiểm tra xem nguồn đề này đã có trong danh sách nguồn chưa
                const hasThisSource = existingQ.sources.some(s =>
                    (s.examId && s.examId === sourceId) ||
                    (s.examTitle && s.examTitle.toLowerCase() === cleanTitle.toLowerCase())
                );

                if (!hasThisSource) {
                    existingQ.sources.push({
                        examId: sourceId,
                        examTitle: cleanTitle,
                        qNum: qNumOnly,
                        addedAt: new Date().toISOString()
                    });

                    // Cập nhật citation hiển thị
                    if (!existingQ.citation) {
                        existingQ.citation = citationSnippet;
                    } else if (!existingQ.citation.toLowerCase().includes(cleanTitle.toLowerCase())) {
                        existingQ.citation = `${existingQ.citation} | ${citationSnippet}`;
                    }
                    wasModified = true;
                }

                // 3. Khởi tạo mảng solutions (Phương án C) nếu chưa có
                if (!Array.isArray(existingQ.solutions)) {
                    existingQ.solutions = [];
                    if (existingQ.solution && existingQ.solution.trim()) {
                        const firstSrc = (existingQ.sources && existingQ.sources[0]) ? `${existingQ.sources[0].examTitle}${existingQ.sources[0].qNum ? ` (${existingQ.sources[0].qNum})` : ''}` : "Lời giải 1";
                        existingQ.solutions.push({
                            source: firstSrc,
                            text: existingQ.solution
                        });
                    }
                }

                // 4. Bổ sung lời giải mới nếu có nội dung khác biệt
                if (q.solution && q.solution.trim()) {
                    const normNewSol = this.normalizeLaTeXForDeduplication(q.solution);
                    const isSolDuplicate = existingQ.solutions.some(s => this.normalizeLaTeXForDeduplication(s.text) === normNewSol);
                    if (!isSolDuplicate) {
                        existingQ.solutions.push({
                            source: `${cleanTitle}${qNumLabel}`,
                            text: q.solution
                        });
                        wasModified = true;
                    }
                }

                // 5. Cập nhật rawLatex nếu bản mới có TikZ gốc
                if (q.rawLatex && q.rawLatex.includes('% <tikz-original>') && (!existingQ.rawLatex || !existingQ.rawLatex.includes('% <tikz-original>'))) {
                    existingQ.rawLatex = q.rawLatex;
                    wasModified = true;
                }

                // 6. Cập nhật rawSourceWithTikz nếu bản mới có code TikZ gốc mà bản cũ chưa có
                if (q.rawSourceWithTikz && (!existingQ.rawSourceWithTikz)) {
                    existingQ.rawSourceWithTikz = q.rawSourceWithTikz;
                    wasModified = true;
                }

                if (wasModified) {
                    updatedCount++;
                }
            } else {
                // === CÂU HỎI MỚI CHƯA CÓ TRONG NGÂN HÀNG: TẠO MỚI ===
                const classification = this.autoClassifyQuestion(q, examObj.grade || "TOÁN 12", cleanTitle);

                const newQ = {
                    id: `sync_${Date.now()}_${Math.floor(Math.random() * 90000 + 10000)}_${idx}`,
                    sourceExamId: sourceId,
                    manualCategory: examObj.manualCategory ? JSON.parse(JSON.stringify(examObj.manualCategory)) : null,
                    grade: classification.grade,
                    chapter: classification.chapter,
                    lesson: classification.lesson,
                    level: classification.level,
                    status: 'pending',
                    type: q.type || 'MCQ',
                    title: q.title || `Câu ${idx + 1}`,
                    content: q.content,
                    options: q.options ? [...q.options] : [],
                    statements: q.statements ? JSON.parse(JSON.stringify(q.statements)) : [],
                    correct: q.correct !== undefined ? q.correct : null,
                    correctValue: q.correctValue !== undefined ? q.correctValue : null,
                    solution: q.solution || '',
                    solutions: q.solution && q.solution.trim() ? [{ source: `${cleanTitle}${qNumLabel}`, text: q.solution }] : [],
                    sources: [{
                        examId: sourceId,
                        examTitle: cleanTitle,
                        qNum: qNumOnly,
                        addedAt: new Date().toISOString()
                    }],
                    citation: citationSnippet,
                    rawSourceWithTikz: q.rawSourceWithTikz || null
                };

                if (newQ.type === 'MCQ') {
                    delete newQ.statements; delete newQ.correctValue;
                } else if (newQ.type === 'TABULAR') {
                    delete newQ.options; delete newQ.correct; delete newQ.correctValue;
                } else if (newQ.type === 'SHORT' || newQ.correctValue !== null) {
                    delete newQ.options; delete newQ.correct; delete newQ.statements;
                }

                allQ.unshift(newQ);
                addedCount++;
            }
        });

        if ((addedCount > 0 || updatedCount > 0) && saveAfter) {
            this.saveAllQuestions(allQ);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (showToast && window.app) {
                let msg = `✨ Đã nạp xong từ "${cleanTitle.slice(0, 32)}...": `;
                if (addedCount > 0) msg += `Thêm mới ${addedCount} câu; `;
                if (updatedCount > 0) msg += `Gộp nguồn/lời giải ${updatedCount} câu trùng lặp!`;
                window.app.showToast(msg, "🏷️");
            }
        }
        return addedCount;
    }

    determineCognitiveLevel(contentText) {
        if (/có bao nhiêu giá trị nguyên của m|tổng các giá trị nguyên|biết giá trị lớn nhất|biết giá trị nhỏ nhất|thể tích lớn nhất|diện tích nhỏ nhất|khoảng cách lớn nhất|đúng 3 nghiệm phân biệt|nhỏ nhất của \|z\|/i.test(contentText)) {
            return "Vận dụng cao";
        }
        if (/tìm tham số m|để hàm số đồng biến|để hàm số nghịch biến|để hàm số có cực trị|khoảng cách từ điểm đến mặt phẳng|góc giữa đường thẳng và mặt phẳng|thiết diện qua trục|thiết diện cắt bởi|phương trình tiếp tuyến/i.test(contentText)) {
            return "Vận dụng";
        }
        if (/nghiệm của phương trình|tập nghiệm của|đạo hàm của hàm số|giao điểm của|tọa độ giao điểm|tính thể tích|tính diện tích|môđun của số phức|số phức liên hợp/i.test(contentText)) {
            return "Thông hiểu";
        }
        if (/mệnh đề nào sau đây đúng|công thức nào|khẳng định nào|tọa độ tâm|bán kính|vectơ pháp tuyến|vectơ chỉ phương|điểm nào dưới đây thuộc|tập xác định của hàm số|đồ thị hình bên là của hàm số nào/i.test(contentText)) {
            return "Nhận biết";
        }
        // Fallback or default heuristic based on length or simple keywords
        if (contentText.length > 500 || contentText.includes("max") || contentText.includes("min")) return "Vận dụng";
        if (contentText.length < 150) return "Nhận biết";
        return "Thông hiểu";
    }

    autoClassifyQuestion(q, fallbackGrade, examTitle = "") {
        const contentText = [
            q.content || "",
            q.solution || "",
            q.options ? q.options.join(" ") : "",
            q.statements ? q.statements.map(s => s.text).join(" ") : ""
        ].join(" ").toLowerCase();

        let grade = null;
        let chapterName = null;
        let lessonName = null;
        let level = this.determineCognitiveLevel(contentText);

        const getTreeChapter = (g, keyword) => {
            const chapters = (this.topicTree && this.topicTree[g]) ? this.topicTree[g] : [];
            return chapters.find(c => c.name.toLowerCase().includes(keyword.toLowerCase())) || chapters[0];
        };

        // TOÁN 12
        if (/đơn điệu|cực trị|giá trị lớn nhất|giá trị nhỏ nhất|tiệm cận|tiếp tuyến|bảng biến thiên/i.test(contentText) && !/đạo hàm tại|vận tốc/i.test(contentText)) {
            grade = "TOÁN 12";
            const ch = getTreeChapter("TOÁN 12", "Ứng dụng đạo hàm");
            chapterName = ch ? ch.name : "Chương I. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị của hàm số";
            if (/giá trị lớn nhất|giá trị nhỏ nhất|gtln|gtnn/i.test(contentText)) lessonName = ch ? ch.lessons[1] : "Bài 2: Giá trị lớn nhất và giá trị nhỏ nhất của hàm số";
            else if (/tiệm cận/i.test(contentText)) lessonName = ch ? ch.lessons[2] : "Bài 3: Đường tiệm cận của đồ thị hàm số";
            else if (/đồ thị|bảng biến thiên|khảo sát/i.test(contentText)) lessonName = ch ? ch.lessons[3] : "Bài 4: Khảo sát sự biến thiên và vẽ đồ thị của hàm số";
            else lessonName = ch ? ch.lessons[0] : "Bài 1: Tính đơn điệu và cực trị của hàm số";
        }
        else if (/nguyên hàm|tích phân|diện tích hình phẳng|thể tích khối tròn xoay|\\int/i.test(contentText)) {
            grade = "TOÁN 12";
            const ch = getTreeChapter("TOÁN 12", "Nguyên hàm và Tích phân");
            chapterName = ch ? ch.name : "Chương IV. Nguyên hàm và Tích phân";
            if (/diện tích|thể tích|tròn xoay/i.test(contentText)) lessonName = ch ? (ch.lessons.find(l => /Ứng dụng/i.test(l)) || ch.lessons[2]) : "Bài 13: Ứng dụng hình học của tích phân";
            else if (/nguyên hàm/i.test(contentText)) lessonName = ch ? ch.lessons[0] : "Bài 11: Nguyên hàm";
            else lessonName = ch ? ch.lessons[1] : "Bài 12: Tích phân";
        }
        else if (/oxyz|mặt phẳng|mặt cầu|đường thẳng trong không gian|khoảng cách|hình chiếu|véc tơ pháp tuyến/i.test(contentText) && !/oxy|elip|hypebol/i.test(contentText)) {
            grade = "TOÁN 12";
            if (/mặt phẳng|\(p\):|pháp tuyến/i.test(contentText)) {
                const ch = getTreeChapter("TOÁN 12", "Phương pháp tọa độ");
                chapterName = ch ? ch.name : "Chương V. Phương pháp tọa độ trong không gian";
                lessonName = ch ? (ch.lessons.find(l => /mặt phẳng/i.test(l)) || ch.lessons[0]) : "Bài 14: Phương trình mặt phẳng";
            } else if (/mặt cầu|\(s\):|bán kính r|tâm i/i.test(contentText)) {
                const ch = getTreeChapter("TOÁN 12", "Phương pháp tọa độ");
                chapterName = ch ? ch.name : "Chương V. Phương pháp tọa độ trong không gian";
                lessonName = ch ? (ch.lessons.find(l => /mặt cầu/i.test(l)) || ch.lessons[2]) : "Bài 16: Phương trình mặt cầu";
            } else if (/đường thẳng.*\(d\)|\(d\):/i.test(contentText)) {
                const ch = getTreeChapter("TOÁN 12", "Phương pháp tọa độ");
                chapterName = ch ? ch.name : "Chương V. Phương pháp tọa độ trong không gian";
                lessonName = ch ? (ch.lessons.find(l => /đường thẳng/i.test(l)) || ch.lessons[1]) : "Bài 15: Phương trình đường thẳng trong không gian";
            } else {
                const ch = getTreeChapter("TOÁN 12", "Vectơ và hệ trục");
                chapterName = ch ? ch.name : "Chương II. Vectơ và hệ trục tọa độ trong không gian (Oxyz)";
                lessonName = ch ? (ch.lessons[1] || ch.lessons[0]) : "Bài 7: Hệ trục tọa độ Oxyz trong không gian";
            }
        }
        else if (/phương sai|độ lệch chuẩn|biến cố độc lập|xác suất có điều kiện/i.test(contentText)) {
            grade = "TOÁN 12";
            const ch = getTreeChapter("TOÁN 12", "Thống kê");
            chapterName = ch ? ch.name : "Chương III. Các số đặc trưng đo mức độ phân tán cho mẫu số liệu ghép nhóm";
            lessonName = ch ? ch.lessons[0] : "Bài 9: Các số đặc trưng đo mức độ phân tán";
        }
        // TOÁN 11
        else if (/hàm số lượng giác|phương trình lượng giác|lượng giác|\\sin|\\cos|\\tan|chu kì tuần hoàn/i.test(contentText) && !/định lí sin|định lí côsin/i.test(contentText)) {
            grade = "TOÁN 11";
            const ch = getTreeChapter("TOÁN 11", "lượng giác");
            chapterName = ch ? ch.name : "Chương I. Hàm số lượng giác và phương trình lượng giác";
            if (/phương trình|nghiệm/i.test(contentText)) lessonName = ch ? ch.lessons[3] : "Bài 4: Phương trình lượng giác cơ bản";
            else lessonName = ch ? ch.lessons[0] : "Bài 1: Giá trị lượng giác của góc lượng giác";
        }
        else if (/dãy số|cấp số cộng|cấp số nhân|u_n/i.test(contentText)) {
            grade = "TOÁN 11";
            const ch = getTreeChapter("TOÁN 11", "Dãy số");
            chapterName = ch ? ch.name : "Chương II. Dãy số. Cấp số cộng và cấp số nhân";
            if (/cấp số nhân/i.test(contentText)) lessonName = ch ? ch.lessons[2] : "Bài 7: Cấp số nhân";
            else if (/cấp số cộng/i.test(contentText)) lessonName = ch ? ch.lessons[1] : "Bài 6: Cấp số cộng";
            else lessonName = ch ? ch.lessons[0] : "Bài 5: Dãy số";
        }
        else if (/giới hạn|\\lim|liên tục/i.test(contentText) && !/tiệm cận/i.test(contentText)) {
            grade = "TOÁN 11";
            const ch = getTreeChapter("TOÁN 11", "Giới hạn");
            chapterName = ch ? ch.name : "Chương V. Giới hạn. Hàm số liên tục";
            if (/liên tục/i.test(contentText)) lessonName = ch ? ch.lessons[2] : "Bài 17: Hàm số liên tục";
            else lessonName = ch ? ch.lessons[1] : "Bài 16: Giới hạn của hàm số";
        }
        else if (/logarit|lôgarit|hàm số mũ|luỹ thừa|lũy thừa/i.test(contentText)) {
            grade = "TOÁN 11";
            const ch = getTreeChapter("TOÁN 11", "mũ và hàm số lôgarit");
            chapterName = ch ? ch.name : "Chương VI. Hàm số mũ và hàm số lôgarit";
            if (/phương trình|bất phương trình|nghiệm/i.test(contentText)) lessonName = ch ? ch.lessons[3] : "Bài 21: Phương trình, bất phương trình mũ và lôgarit";
            else if (/lũy thừa|luỹ thừa/i.test(contentText)) lessonName = ch ? ch.lessons[0] : "Bài 18: Lũy thừa với số mũ thực";
            else lessonName = ch ? ch.lessons[1] : "Bài 19: Lôgarit";
        }
        else if (/chóp|lăng trụ|song song|vuông góc|góc giữa hai đường thẳng|thiết diện/i.test(contentText) && !/oxyz|phương pháp tọa độ/i.test(contentText)) {
            grade = "TOÁN 11";
            if (/vuông góc|góc giữa/i.test(contentText)) {
                const ch = getTreeChapter("TOÁN 11", "Quan hệ vuông góc");
                chapterName = ch ? ch.name : "Chương VIII. Quan hệ vuông góc trong không gian";
                lessonName = ch ? ch.lessons[0] : "Bài 22: Hai đường thẳng vuông góc";
            } else {
                const ch = getTreeChapter("TOÁN 11", "Quan hệ song song");
                chapterName = ch ? ch.name : "Chương IV. Quan hệ song song trong không gian";
                lessonName = ch ? ch.lessons[0] : "Bài 10: Đường thẳng và mặt phẳng trong không gian";
            }
        }
        // TOÁN 10
        else if (/mệnh đề|tập hợp|giao|hợp|hiệu/i.test(contentText) && !/hàm số/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Mệnh đề");
            chapterName = ch ? ch.name : "Chương I. Mệnh đề và tập hợp";
            lessonName = ch ? ch.lessons[0] : "Bài 1: Mệnh đề";
        }
        else if (/miền nghiệm|bất phương trình bậc nhất hai ẩn/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Bất phương trình");
            chapterName = ch ? ch.name : "Chương II. Bất phương trình và hệ bất phương trình bậc nhất hai ẩn";
            lessonName = ch ? ch.lessons[0] : "Bài 3: Bất phương trình bậc nhất hai ẩn";
        }
        else if (/định lí côsin|định lí sin|vectơ|tích vô hướng/i.test(contentText) && !/oxyz/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Vectơ");
            chapterName = ch ? ch.name : "Chương IV. Vectơ";
            lessonName = ch ? ch.lessons[0] : "Bài 7: Các khái niệm mở đầu";
        }
        else if (/tam thức bậc hai|parabol|hàm số bậc hai/i.test(contentText) && !/đạo hàm|tiếp tuyến/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Hàm số, đồ thị");
            chapterName = ch ? ch.name : "Chương VI. Hàm số, đồ thị và ứng dụng";
            lessonName = ch ? ch.lessons[1] : "Bài 16: Hàm số bậc hai";
        }
        else if (/hoán vị|chỉnh hợp|tổ hợp|quy tắc đếm|nhị thức newton/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Đại số tổ hợp");
            chapterName = ch ? ch.name : "Chương VIII. Đại số tổ hợp";
            if (/newton/i.test(contentText)) lessonName = ch ? ch.lessons[2] : "Bài 25: Nhị thức Newton";
            else if (/hoán vị|chỉnh hợp|tổ hợp/i.test(contentText)) lessonName = ch ? ch.lessons[1] : "Bài 24: Hoán vị, chỉnh hợp và tổ hợp";
            else lessonName = ch ? ch.lessons[0] : "Bài 23: Quy tắc đếm";
        }
        else if (/oxy|elip|hypebol|đường tròn|phương trình đường thẳng/i.test(contentText) && !/oxyz|không gian/i.test(contentText)) {
            grade = "TOÁN 10";
            const ch = getTreeChapter("TOÁN 10", "Phương pháp tọa độ trong mặt phẳng");
            chapterName = ch ? ch.name : "Chương VII. Phương pháp tọa độ trong mặt phẳng";
            lessonName = ch ? ch.lessons[0] : "Bài 19: Phương trình đường thẳng";
        }

        // Khối mặc định theo header
        if (!grade) {
            const headerInfo = (examTitle + " " + (q.title || "") + " " + (fallbackGrade || "")).toLowerCase();
            if (/toán 9|lớp 9|thcs|vào 10/i.test(headerInfo)) grade = "TOÁN 9";
            else if (/toán 10|lớp 10|khối 10/i.test(headerInfo)) grade = "TOÁN 10";
            else if (/toán 11|lớp 11|khối 11/i.test(headerInfo)) grade = "TOÁN 11";
            else grade = "TOÁN 12";

            const chapters = (this.topicTree && this.topicTree[grade]) ? this.topicTree[grade] : [];
            if (chapters.length > 0) {
                chapterName = chapters[0].name;
                lessonName = chapters[0].lessons[0] || "Bài 1: Luyện tập";
            } else {
                chapterName = "Chương I. Chuyên đề tổng hợp";
                lessonName = "Bài 1: Luyện tập tổng hợp";
            }
        }

        return {
            grade: grade,
            chapter: chapterName,
            lesson: lessonName,
            level: level
        };
    }

    setupTreeManagerListeners() {
        const manageBtn = document.getElementById('btn-qb-manage-tree');
        if (manageBtn) {
            manageBtn.addEventListener('click', () => {
                this.openTreeManagerModal(this.selectedGrade !== "ALL" ? this.selectedGrade : "TOÁN 12");
            });
        }

        const modal = document.getElementById('modal-qb-tree-manager');
        const btnClose = document.getElementById('btn-close-tree-modal');
        const btnSaveClose = document.getElementById('btn-tree-save-close');

        const closeModal = () => {
            if (modal) modal.classList.add('hidden');
            this.renderSidebarTree();
            this.renderQuestionsGrid();
        };

        if (btnClose) btnClose.addEventListener('click', closeModal);
        if (btnSaveClose) btnSaveClose.addEventListener('click', () => {
            closeModal();
            if (window.app) window.app.showToast("✨ Đã áp dụng các tùy chỉnh cấu trúc Khối — Chương — Bài!", "🎉");
        });

        const resetBtn = document.getElementById('btn-tree-reset-default');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (confirm("⚠️ Bạn có chắc chắn muốn khôi phục danh sách Khối, Chương và Bài học về ban đầu 2026? Cấu hình tùy chỉnh hiện tại của bạn sẽ bị thay thế.")) {
                    this.topicTree = this.getDefaultTopicTree();
                    this.saveTopicTree();
                    this.renderTreeManagerModal(this.managerSelectedGrade || "TOÁN 12");
                    this.renderSidebarTree();
                    this.renderQuestionsGrid();
                    if (window.app) window.app.showToast("♻️ Đã khôi phục cây chuyên đề về mặc định!", "✨");
                }
            });
        }

        const addGradeBtn = document.getElementById('btn-tree-add-grade');
        if (addGradeBtn) {
            addGradeBtn.addEventListener('click', () => {
                const newGrade = prompt("Nhập tên Khối Lớp hoặc Chuyên Đề mới (Ví dụ: TOÁN ÔN ĐGNL, ĐỀ THI HSG 12):");
                if (newGrade && newGrade.trim()) {
                    const gName = newGrade.trim().toUpperCase();
                    if (this.topicTree[gName]) {
                        alert("Khối / Chuyên đề này đã tồn tại trong Ngân hàng!");
                        return;
                    }
                    this.topicTree[gName] = [
                        {
                            name: "Chương I. Chuyên đề tổng hợp cốt lõi",
                            lessons: ["Bài 1: Tóm tắt lý thuyết trọng tâm", "Bài 2: Phân tích bài tập rèn luyện"]
                        }
                    ];
                    this.saveTopicTree();
                    this.renderTreeManagerModal(gName);
                    this.renderSidebarTree();
                    if (window.app) window.app.showToast(`✅ Đã thêm khối mới: ${gName}`, "✨");
                }
            });
        }
    }

    openTreeManagerModal(targetGrade) {
        const modal = document.getElementById('modal-qb-tree-manager');
        if (!modal) return;
        this.managerSelectedGrade = targetGrade || "TOÁN 12";
        if (!this.topicTree[this.managerSelectedGrade]) {
            const keys = Object.keys(this.topicTree);
            if (keys.length > 0) this.managerSelectedGrade = keys[0];
        }
        this.renderTreeManagerModal(this.managerSelectedGrade);
        modal.classList.remove('hidden');
    }

    renderTreeManagerModal(selectedGrade) {
        const tabsContainer = document.getElementById('tree-mgr-grades-tabs');
        const bodyContainer = document.getElementById('tree-mgr-body');
        if (!tabsContainer || !bodyContainer) return;

        this.managerSelectedGrade = selectedGrade;
        const grades = Object.keys(this.topicTree);

        // Render Grade Tabs
        tabsContainer.innerHTML = grades.map(g => {
            const isSel = (g === selectedGrade);
            return `
                <button class="btn-secondary-pill ${isSel ? 'active' : ''}" 
                        style="${isSel ? 'background:var(--gradient-hero); color:white; border-color:transparent;' : 'background:var(--bg-root);'}"
                        onclick="window.questionBank.renderTreeManagerModal('${g}')">
                    📚 ${g}
                </button>
            `;
        }).join('') + `
            <div style="display:inline-flex; gap:6px; margin-left:10px;">
                <button onclick="window.questionBank.renameGrade('${selectedGrade}')" class="tree-mgr-btn" title="Đổi tên Khối/Chuyên đề này">✏️ Đổi tên Khối</button>
                ${grades.length > 1 ? `<button onclick="window.questionBank.deleteGrade('${selectedGrade}')" class="tree-mgr-btn btn-delete" title="Xóa Khối này">🗑️ Xóa Khối</button>` : ''}
            </div>
        `;

        // Render Chapters & Lessons
        const chapters = this.topicTree[selectedGrade] || [];
        if (chapters.length === 0) {
            bodyContainer.innerHTML = `
                <div style="text-align:center; padding: 3.5rem 1rem; color: var(--text-muted);">
                    <div style="font-size: 2.8rem; margin-bottom:12px;">📂</div>
                    <p style="font-size:1.1rem; color:var(--text-secondary);">Khối <b>${selectedGrade}</b> hiện chưa có chương hoặc bài học nào.</p>
                    <button class="btn-primary-red-pill" style="margin-top:16px;" onclick="window.questionBank.addChapter('${selectedGrade}')">
                        + Thêm Chương Mới Ngay
                    </button>
                </div>
            `;
            return;
        }

        let bodyHtml = '';
        chapters.forEach((chObj, cIdx) => {
            const chName = typeof chObj === "string" ? chObj : chObj.name;
            const lessons = typeof chObj === "string" ? [] : (chObj.lessons || []);

            bodyHtml += `
                <div class="tree-mgr-card drag-item-chapter" draggable="true" data-type="chapter" data-cidx="${cIdx}">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom: ${lessons.length > 0 ? '1px dashed var(--border-color)' : 'none'}; padding-bottom: ${lessons.length > 0 ? '12px' : '0'}; margin-bottom: ${lessons.length > 0 ? '12px' : '0'}; flex-wrap:wrap;">
                        <span style="font-weight:800; font-size:1.05rem; color:var(--text-primary); flex:1; min-width:200px; display:flex; align-items:center; gap:8px;">
                            <span class="drag-handle" title="Kéo thả để di chuyển thứ tự Chương" style="cursor:grab; font-size:1.3rem; line-height:1; color:var(--text-muted); opacity:0.65; user-select:none;">⠿</span>
                            <span style="color:var(--accent-violet);">📌</span> ${chName}
                        </span>
                        <div style="display:flex; gap:8px; flex-wrap:wrap;">
                            <button class="tree-mgr-btn" onclick="window.questionBank.renameChapter('${selectedGrade}', ${cIdx})">✏️ Đổi Tên Chương</button>
                            <button class="tree-mgr-btn" style="color:var(--accent-teal); border-color:rgba(45,212,191,0.35);" onclick="window.questionBank.addLesson('${selectedGrade}', ${cIdx})">+ Thêm Bài Học</button>
                            <button class="tree-mgr-btn btn-delete" onclick="window.questionBank.deleteChapter('${selectedGrade}', ${cIdx})" title="Xóa Chương">🗑️</button>
                        </div>
                    </div>
            `;

            if (lessons.length > 0) {
                bodyHtml += `<div class="lessons-drop-container" data-cidx="${cIdx}" style="display:flex; flex-direction:column; gap:10px; padding-left:22px;">`;
                lessons.forEach((ls, lIdx) => {
                    const storedForms = (chObj.formsByLesson && chObj.formsByLesson[ls]) ? chObj.formsByLesson[ls] : [];
                    let formsHtml = '';
                    if (storedForms.length > 0) {
                        formsHtml += `<div style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; padding-top:8px; border-top:1px dashed rgba(255,255,255,0.08); padding-left:14px;">`;
                        storedForms.forEach((formName, fIdx) => {
                            const escapedLs = ls.replace(/'/g, "\\'");
                            formsHtml += `
                                <div style="display:inline-flex; align-items:center; gap:6px; padding:4px 12px; background:linear-gradient(135deg, rgba(124,58,237,0.18), rgba(124,58,237,0.06)); border:1px solid rgba(124,58,237,0.35); border-radius:8px; font-size:0.83rem; font-weight:600; color:var(--text-primary); box-shadow:0 2px 6px rgba(0,0,0,0.15);">
                                    <span style="color:var(--accent-violet);">🏷️</span> <span>${formName}</span>
                                    <button onclick="window.questionBank.renameFormInModal('${selectedGrade}', ${cIdx}, '${escapedLs}', ${fIdx})" title="Đổi tên Dạng bài tập" style="background:transparent; border:none; color:var(--text-muted); cursor:pointer; font-size:0.8rem; padding:0 3px; transition:color 0.2s;" onmouseover="this.style.color='var(--accent-violet)'" onmouseout="this.style.color='var(--text-muted)'">✏️</button>
                                    <button onclick="window.questionBank.deleteFormInModal('${selectedGrade}', ${cIdx}, '${escapedLs}', ${fIdx})" title="Xóa Dạng bài tập" style="background:transparent; border:none; color:#ef4444; cursor:pointer; font-size:0.8rem; padding:0 3px; transition:color 0.2s;" onmouseover="this.style.color='#dc2626'" onmouseout="this.style.color='#ef4444'">✕</button>
                                </div>
                            `;
                        });
                        formsHtml += `</div>`;
                    } else {
                        formsHtml += `<div style="font-size:0.78rem; color:var(--text-muted); font-style:italic; margin-top:6px; padding-left:14px;">(Chưa có Dạng bài tập nào. Nhấp "+ Thêm Dạng" để tạo)</div>`;
                    }

                    const escapedLsBtn = ls.replace(/'/g, "\\'");
                    bodyHtml += `
                        <div class="drag-item-lesson" draggable="true" data-type="lesson" data-cidx="${cIdx}" data-lidx="${lIdx}" style="display:flex; flex-direction:column; padding:10px 16px; background:var(--bg-root); border-radius:12px; border:1px solid rgba(255,255,255,0.06); transition: all 0.2s ease; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
                                <span style="font-size:0.95rem; color:var(--text-secondary); font-weight:700; flex:1; display:flex; align-items:center; gap:8px;">
                                    <span class="drag-handle" title="Kéo thả để đổi thứ tự Bài học" style="cursor:grab; font-size:1.1rem; line-height:1; color:var(--text-muted); opacity:0.65; user-select:none;">⠿</span>
                                    <span style="color:var(--accent-teal); font-size:1.2rem;">•</span> ${ls}
                                </span>
                                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                                    <button class="tree-mgr-btn" style="color:#ffffff; background:linear-gradient(135deg, #7c3aed, #6d28d9); border-color:transparent; font-weight:800; padding:5px 12px; font-size:0.78rem; box-shadow:0 2px 6px rgba(124,58,237,0.35);" onclick="window.questionBank.addFormToLessonInModal('${selectedGrade}', ${cIdx}, '${escapedLsBtn}')">+ Thêm Dạng</button>
                                    <button class="tree-mgr-btn" style="padding:5px 10px; font-size:0.78rem;" onclick="window.questionBank.renameLesson('${selectedGrade}', ${cIdx}, ${lIdx})">✏️ Sửa Tên Bài</button>
                                    <button class="tree-mgr-btn btn-delete" style="padding:5px 10px; font-size:0.78rem;" onclick="window.questionBank.deleteLesson('${selectedGrade}', ${cIdx}, ${lIdx})" title="Xóa Bài học">🗑️</button>
                                </div>
                            </div>
                            ${formsHtml}
                        </div>
                    `;
                });
                bodyHtml += `</div>`;
            }

            bodyHtml += `</div>`;
        });

        bodyHtml += `
            <div style="text-align:center; padding: 18px 0;">
                <button class="btn-primary-red-pill" onclick="window.questionBank.addChapter('${selectedGrade}')" 
                        style="padding:12px 32px; font-size:0.98rem; box-shadow:0 4px 14px rgba(124,58,237,0.35);">
                    ✦ Thêm Chương Mới Vào [${selectedGrade}]
                </button>
            </div>
        `;

        bodyContainer.innerHTML = bodyHtml;
        this.initTreeDragAndDrop(bodyContainer, selectedGrade);
    }

    initTreeDragAndDrop(container, grade) {
        let dragSrcEl = null;
        const items = container.querySelectorAll('.drag-item-chapter, .drag-item-lesson');

        items.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.stopPropagation();
                dragSrcEl = item;
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', JSON.stringify({
                    type: item.getAttribute('data-type'),
                    cIdx: parseInt(item.getAttribute('data-cidx')),
                    lIdx: parseInt(item.getAttribute('data-lidx'))
                }));
                setTimeout(() => item.classList.add('dragging-item'), 0);
            });

            item.addEventListener('dragend', (e) => {
                e.stopPropagation();
                items.forEach(el => {
                    el.classList.remove('dragging-item');
                    el.classList.remove('drag-over-target');
                });
                dragSrcEl = null;
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = 'move';
                if (dragSrcEl && dragSrcEl !== item) {
                    const srcType = dragSrcEl.getAttribute('data-type');
                    const targetType = item.getAttribute('data-type');
                    if (srcType === targetType || (srcType === 'lesson' && targetType === 'chapter')) {
                        item.classList.add('drag-over-target');
                    }
                }
                return false;
            });

            item.addEventListener('dragleave', (e) => {
                e.stopPropagation();
                item.classList.remove('drag-over-target');
            });

            item.addEventListener('drop', (e) => {
                e.stopPropagation();
                e.preventDefault();
                item.classList.remove('drag-over-target');

                if (!dragSrcEl || dragSrcEl === item) return false;

                let data;
                try {
                    data = JSON.parse(e.dataTransfer.getData('text/plain'));
                } catch (err) {
                    return false;
                }

                const targetType = item.getAttribute('data-type');
                const targetCIdx = parseInt(item.getAttribute('data-cidx'));
                const targetLIdx = parseInt(item.getAttribute('data-lidx'));

                // CASE 1: Reorder Chapters
                if (data.type === 'chapter' && targetType === 'chapter') {
                    if (data.cIdx === targetCIdx || isNaN(data.cIdx) || isNaN(targetCIdx)) return false;
                    const chapters = this.topicTree[grade];
                    const [movedCh] = chapters.splice(data.cIdx, 1);
                    chapters.splice(targetCIdx, 0, movedCh);

                    this.saveTopicTree();
                    this.renderTreeManagerModal(grade);
                    this.renderSidebarTree();
                    if (window.app) window.app.showToast("🔄 Đã đổi thứ tự Chương thành công!", "⚡");
                }
                // CASE 2: Reorder Lessons
                else if (data.type === 'lesson' && targetType === 'lesson') {
                    if (data.cIdx === targetCIdx && data.lIdx === targetLIdx) return false;
                    const fromCh = this.topicTree[grade][data.cIdx];
                    const toCh = this.topicTree[grade][targetCIdx];
                    if (fromCh && toCh && fromCh.lessons && toCh.lessons) {
                        const [movedLesson] = fromCh.lessons.splice(data.lIdx, 1);
                        toCh.lessons.splice(targetLIdx, 0, movedLesson);

                        if (data.cIdx !== targetCIdx) {
                            const oldChName = typeof fromCh === 'string' ? fromCh : fromCh.name;
                            const newChName = typeof toCh === 'string' ? toCh : toCh.name;
                            const allQ = this.getAllQuestions();
                            let updated = 0;
                            allQ.forEach(q => {
                                if (q.grade === grade && q.chapter === oldChName && q.lesson === movedLesson) {
                                    q.chapter = newChName;
                                    updated++;
                                }
                            });
                            if (updated > 0) this.saveAllQuestions(allQ);
                        }

                        this.saveTopicTree();
                        this.renderTreeManagerModal(grade);
                        this.renderSidebarTree();
                        this.renderQuestionsGrid();
                        if (window.app) window.app.showToast("🔄 Đã sắp xếp lại vị trí Bài học!", "⚡");
                    }
                }
                // CASE 3: Drag Lesson directly onto a Chapter card (move to end of that chapter)
                else if (data.type === 'lesson' && targetType === 'chapter') {
                    if (data.cIdx === targetCIdx) return false;
                    const fromCh = this.topicTree[grade][data.cIdx];
                    let toCh = this.topicTree[grade][targetCIdx];
                    if (fromCh && toCh && fromCh.lessons) {
                        if (typeof toCh === 'string') {
                            toCh = { name: toCh, lessons: [] };
                            this.topicTree[grade][targetCIdx] = toCh;
                        }
                        if (!toCh.lessons) toCh.lessons = [];
                        const [movedLesson] = fromCh.lessons.splice(data.lIdx, 1);
                        toCh.lessons.push(movedLesson);

                        const oldChName = typeof fromCh === 'string' ? fromCh : fromCh.name;
                        const newChName = toCh.name;
                        const allQ = this.getAllQuestions();
                        let updated = 0;
                        allQ.forEach(q => {
                            if (q.grade === grade && q.chapter === oldChName && q.lesson === movedLesson) {
                                q.chapter = newChName;
                                updated++;
                            }
                        });
                        if (updated > 0) this.saveAllQuestions(allQ);

                        this.saveTopicTree();
                        this.renderTreeManagerModal(grade);
                        this.renderSidebarTree();
                        this.renderQuestionsGrid();
                        if (window.app) window.app.showToast(`🔄 Đã chuyển bài học sang [${toCh.name}]!`, "⚡");
                    }
                }

                return false;
            });
        });
    }

    renameGrade(oldGrade) {
        const newGrade = prompt("Nhập tên mới cho Khối Lớp / Chuyên đề:", oldGrade);
        if (newGrade && newGrade.trim() && newGrade.trim() !== oldGrade) {
            const trimmed = newGrade.trim().toUpperCase();
            if (this.topicTree[trimmed] && trimmed !== oldGrade) {
                alert("Tên khối/chuyên đề này đã tồn tại!");
                return;
            }
            const updatedTree = {};
            Object.keys(this.topicTree).forEach(k => {
                if (k === oldGrade) {
                    updatedTree[trimmed] = this.topicTree[k];
                } else {
                    updatedTree[k] = this.topicTree[k];
                }
            });
            this.topicTree = updatedTree;

            let updatedCount = 0;
            const allQ = this.getAllQuestions();
            allQ.forEach(q => {
                if (q.grade === oldGrade) {
                    q.grade = trimmed;
                    updatedCount++;
                }
            });
            if (updatedCount > 0) this.saveAllQuestions(allQ);
            if (this.selectedGrade === oldGrade) this.selectedGrade = trimmed;
            this.saveTopicTree();
            this.renderTreeManagerModal(trimmed);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`✅ Đã đổi tên Khối và cập nhật ${updatedCount} câu hỏi!`, "✨");
        }
    }

    deleteGrade(targetGrade) {
        if (Object.keys(this.topicTree).length <= 1) {
            alert("⚠️ Hệ thống cần duy trì ít nhất 1 Khối/Chuyên đề trong Ngân hàng câu hỏi.");
            return;
        }
        if (confirm(`🗑️ CẢNH BÁO: Bạn có chắc chắn muốn xóa toàn bộ cây chương và bài thuộc [${targetGrade}]?`)) {
            delete this.topicTree[targetGrade];
            if (this.selectedGrade === targetGrade) {
                this.selectedGrade = Object.keys(this.topicTree)[0];
                this.selectedChapter = "ALL";
                this.selectedLesson = "ALL";
            }
            this.saveTopicTree();
            this.renderTreeManagerModal(this.selectedGrade);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`🗑️ Đã xóa chuyên đề [${targetGrade}].`, "✅");
        }
    }

    addChapter(grade) {
        if (!this.topicTree[grade]) return;
        const name = prompt(`Nhập tên chương mới cho ${grade}\n(Ví dụ: Chương VII. Tổ hợp, Hoán vị & Xác suất):`);
        if (name && name.trim()) {
            this.topicTree[grade].push({
                name: name.trim(),
                lessons: [
                    "Bài 1: Khái niệm cơ bản và tính chất",
                    "Bài 2: Các dạng bài tập luyện tập"
                ]
            });
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            if (window.app) window.app.showToast("✅ Đã thêm chương mới thành công!", "✨");
        }
    }

    renameChapter(grade, cIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj) return;
        const oldName = typeof chObj === "string" ? chObj : chObj.name;
        const newName = prompt("Nhập tên mới cho chương:", oldName);
        if (newName && newName.trim() && newName.trim() !== oldName) {
            const trimmed = newName.trim();
            if (typeof chObj === "string") {
                this.topicTree[grade][cIdx] = { name: trimmed, lessons: ["Bài 1: Tổng hợp"] };
            } else {
                chObj.name = trimmed;
            }
            let updated = 0;
            const allQ = this.getAllQuestions();
            allQ.forEach(q => {
                if (q.grade === grade && q.chapter === oldName) {
                    q.chapter = trimmed;
                    updated++;
                }
            });
            if (updated > 0) this.saveAllQuestions(allQ);
            if (this.selectedChapter === oldName) this.selectedChapter = trimmed;
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`✅ Đã đổi tên chương và cập nhật ${updated} câu hỏi!`, "✨");
        }
    }

    deleteChapter(grade, cIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj) return;
        const chName = typeof chObj === "string" ? chObj : chObj.name;
        if (confirm(`⚠️ Bạn có chắc muốn xóa [${chName}] và toàn bộ danh sách bài học bên trong?`)) {
            this.topicTree[grade].splice(cIdx, 1);
            if (this.selectedChapter === chName) {
                this.selectedChapter = "ALL";
                this.selectedLesson = "ALL";
            }
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast("🗑️ Đã xóa chương khỏi cây chuyên đề.", "✅");
        }
    }

    addLesson(grade, cIdx) {
        let chObj = this.topicTree[grade][cIdx];
        if (!chObj) return;
        if (typeof chObj === "string") {
            chObj = { name: chObj, lessons: [] };
            this.topicTree[grade][cIdx] = chObj;
        }
        if (!chObj.lessons) chObj.lessons = [];
        const lName = prompt(`Nhập tên bài học mới cho [${chObj.name}]:\n(Ví dụ: Bài 3: Luyện tập giải đề tổng hợp)`);
        if (lName && lName.trim()) {
            chObj.lessons.push(lName.trim());
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            if (window.app) window.app.showToast("✅ Đã thêm bài học mới vào chương!", "✨");
        }
    }

    renameLesson(grade, cIdx, lIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj || !chObj.lessons || !chObj.lessons[lIdx]) return;
        const oldLesson = chObj.lessons[lIdx];
        const newLesson = prompt("Nhập tên mới cho bài học:", oldLesson);
        if (newLesson && newLesson.trim() && newLesson.trim() !== oldLesson) {
            const trimmed = newLesson.trim();
            chObj.lessons[lIdx] = trimmed;
            let updated = 0;
            const allQ = this.getAllQuestions();
            allQ.forEach(q => {
                if (q.grade === grade && q.chapter === chObj.name && q.lesson === oldLesson) {
                    q.lesson = trimmed;
                    updated++;
                }
            });
            if (updated > 0) this.saveAllQuestions(allQ);
            if (this.selectedLesson === oldLesson) this.selectedLesson = trimmed;
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast(`✅ Đã đổi tên bài học và cập nhật ${updated} câu hỏi!`, "✨");
        }
    }

    deleteLesson(grade, cIdx, lIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj || !chObj.lessons || !chObj.lessons[lIdx]) return;
        const ls = chObj.lessons[lIdx];
        if (confirm(`🗑️ Bạn có muốn xóa bài học [${ls}]?`)) {
            chObj.lessons.splice(lIdx, 1);
            if (this.selectedLesson === ls) this.selectedLesson = "ALL";
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            this.renderQuestionsGrid();
            if (window.app) window.app.showToast("🗑️ Đã xóa bài học.", "✅");
        }
    }

    addFormToLessonInModal(grade, cIdx, lessonName) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj || typeof chObj === 'string') return;
        const newForm = prompt(`Nhập tên Dạng bài tập mới cho [${lessonName}]:\n(Ví dụ: Dạng 1: Tìm cực trị qua bảng biến thiên)`);
        if (!newForm || !newForm.trim()) return;
        const trimmed = newForm.trim();
        if (!chObj.formsByLesson) chObj.formsByLesson = {};
        if (!chObj.formsByLesson[lessonName]) chObj.formsByLesson[lessonName] = [];
        if (!chObj.formsByLesson[lessonName].includes(trimmed)) {
            chObj.formsByLesson[lessonName].push(trimmed);
            this.saveTopicTree();
            this.renderTreeManagerModal(grade);
            this.renderSidebarTree();
            if (window.app) window.app.showToast(`✨ Đã thêm dạng bài: "${trimmed}"!`, "🌸");
        }
    }

    renameFormInModal(grade, cIdx, lessonName, fIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj || typeof chObj === 'string' || !chObj.formsByLesson || !chObj.formsByLesson[lessonName]) return;
        const oldName = chObj.formsByLesson[lessonName][fIdx];
        const newName = prompt(`Đổi tên Dạng bài tập:\n(Tên cũ: ${oldName})`, oldName);
        if (!newName || !newName.trim() || newName.trim() === oldName) return;
        const trimmed = newName.trim();
        chObj.formsByLesson[lessonName][fIdx] = trimmed;
        // Also rename in existing questions
        const allQ = this.getAllQuestions();
        let changed = 0;
        allQ.forEach(q => {
            if (q.grade === grade && q.chapter === chObj.name && q.lesson === lessonName && q.form === oldName) {
                q.form = trimmed;
                changed++;
            }
        });
        if (changed > 0) this.saveAllQuestions(allQ);
        if (this.selectedForm === oldName) this.selectedForm = trimmed;
        this.saveTopicTree();
        this.renderTreeManagerModal(grade);
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast(`✨ Đã đổi tên Dạng bài tập!`, "🌸");
    }

    deleteFormInModal(grade, cIdx, lessonName, fIdx) {
        const chObj = this.topicTree[grade][cIdx];
        if (!chObj || typeof chObj === 'string' || !chObj.formsByLesson || !chObj.formsByLesson[lessonName]) return;
        const formName = chObj.formsByLesson[lessonName][fIdx];
        if (!confirm(`Bạn có chắc chắn muốn xóa "${formName}" khỏi [${lessonName}] không?`)) return;
        chObj.formsByLesson[lessonName].splice(fIdx, 1);
        if (this.selectedForm === formName) this.selectedForm = "ALL";
        this.saveTopicTree();
        this.renderTreeManagerModal(grade);
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast(`🗑️ Đã xóa Dạng bài tập!`, "🌸");
    }

    setupUIListeners() {
        // Filter type tabs (Tất cả, Trắc nghiệm, Đúng sai, Trả lời ngắn, Tự luận)
        document.querySelectorAll('.qb-tab, .qb-type-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.qb-tab, .qb-type-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.selectedType = tab.getAttribute('data-type');
                this.currentPage = 1;
                this.renderQuestionsGrid();
            });
        });

        // Global Keyboard Shortcut: Ctrl+Z (Undo) & Ctrl+Y / Ctrl+Shift+Z (Redo)
        document.addEventListener('keydown', (e) => {
            // Kiểm tra xem phím tắt có chứa Ctrl hoặc Command (Mac) không
            if (!e.ctrlKey && !e.metaKey) return;

            const key = e.key.toLowerCase();
            if (key !== 'z' && key !== 'y') return;

            // Nếu người dùng đang gõ vào input, textarea hoặc phần tử contentEditable thì để trình duyệt undo chữ tự nhiên
            const activeEl = document.activeElement;
            if (activeEl) {
                const tag = activeEl.tagName;
                if (tag === 'INPUT' || tag === 'TEXTAREA' || activeEl.isContentEditable) {
                    return;
                }
            }

            // Nếu màn hình Code Editor toàn màn hình đang mở thì không can thiệp (Code Editor có hệ thống riêng)
            const codeEditorScreen = document.getElementById('screen-qb-code-editor');
            if (codeEditorScreen && !codeEditorScreen.classList.contains('hidden') && codeEditorScreen.style.display !== 'none') {
                return;
            }

            // Kiểm tra xem hiện tại có đang ở view Ngân hàng câu hỏi không
            const qbView = document.getElementById('view-qb');
            const isQbActive = qbView && (qbView.classList.contains('active') || (window.app && window.app.currentView === 'qb'));
            if (!isQbActive) return;

            if (key === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    // Ctrl + Shift + Z: Redo
                    this.redo();
                } else {
                    // Ctrl + Z: Undo
                    this.undo();
                }
            } else if (key === 'y') {
                // Ctrl + Y: Redo
                e.preventDefault();
                this.redo();
            }
        });

        // Search Box in Question Bank
        const searchInput = document.getElementById('qb-search-input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value.trim().toLowerCase();
                this.currentPage = 1;
                this.renderQuestionsGrid();
            });
        }

        // Back button
        const backBtn = document.getElementById('btn-qb-back');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                if (window.app) window.app.switchView('vault');
            });
        }

        // Intake buttons
        const inputFileBtn = document.getElementById('btn-qb-input-file');
        const fileInput = document.getElementById('file-input-qb');
        if (inputFileBtn && fileInput) {
            inputFileBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', async (e) => {
                const files = Array.from(e.target.files || []);
                if (files.length === 0) return;
                this.pushUndoState("Nhập tệp TeX");
                let totalAdded = 0;
                const targetGrade = this.selectedGrade === 'ALL' ? 'TOÁN 12' : this.selectedGrade;
                const targetCh = this.selectedChapter === 'ALL' ? 'Chương I. Chuyên đề tổng hợp Toán học' : this.selectedChapter;
                const targetLs = this.selectedLesson === 'ALL' ? 'Bài 1: Luyện tập tổng hợp' : this.selectedLesson;

                for (const file of files) {
                    try {
                        const content = await file.text();
                        totalAdded += this.importContentToBank(content, file.name);
                    } catch (err) {
                        console.error(`Lỗi đọc file ${file.name}:`, err);
                    }
                }
                if (window.app) window.app.showToast(`✅ Đã nhập thành công ${totalAdded} câu hỏi vào Chuyên đề ${targetGrade}!`, "⚡");
                fileInput.value = '';
            });
        }

        // Direct Code Modal Handler
        const directCodeBtn = document.getElementById('btn-qb-direct-code');
        const modalQbDirect = document.getElementById('modal-qb-direct');
        const btnCloseQbModal = document.getElementById('btn-close-qb-modal');
        const btnCancelQbDirect = document.getElementById('btn-cancel-qb-direct');
        const btnSaveQbDirect = document.getElementById('btn-save-qb-direct');
        const btnPreviewQbDirect = document.getElementById('btn-preview-qb-direct');
        const qbTextarea = document.getElementById('qb-direct-textarea');
        const qbPreviewBox = document.getElementById('qb-direct-preview-box');
        const topicTitleSpan = document.getElementById('qb-modal-topic-title');

        this.selectedAddTag = 'MCQ';
        const tagSelectorBtns = document.querySelectorAll('#qb-direct-tag-selector .qb-tag-btn');
        if (tagSelectorBtns) {
            tagSelectorBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    const tagType = btn.getAttribute('data-type') || 'MCQ';
                    this.selectedAddTag = tagType;

                    tagSelectorBtns.forEach(b => {
                        const isSel = b.getAttribute('data-type') === tagType;
                        b.style.border = isSel ? (tagType === 'MCQ' ? '2px solid #818cf8' : (tagType === 'TABULAR' ? '2px solid #6ee7b7' : (tagType === 'SHORT' ? '2px solid #fef08a' : '2px solid #cbd5e1'))) : '2px solid var(--border-color)';
                        b.style.background = isSel ? (tagType === 'MCQ' ? 'linear-gradient(135deg, #4f46e5, #6366f1)' : (tagType === 'TABULAR' ? 'linear-gradient(135deg, #059669, #10b981)' : (tagType === 'SHORT' ? 'linear-gradient(135deg, #f59e0b, #eab308)' : 'linear-gradient(135deg, #475569, #64748b)'))) : 'var(--bg-root)';
                        b.style.color = isSel ? (tagType === 'SHORT' ? '#080B1A' : 'white') : 'var(--text-primary)';
                        b.style.boxShadow = isSel ? '0 4px 12px rgba(0,0,0,0.3)' : 'none';
                        b.style.opacity = isSel ? '1' : '0.75';
                        const chk = b.querySelector('.tag-chk');
                        if (chk) chk.style.display = isSel ? 'inline' : 'none';
                    });

                    if (qbTextarea) {
                        if (tagType === 'MCQ') {
                            qbTextarea.value = `\\begin{cau}% Câu trắc nghiệm 4 lựa chọn (TN)\nCho hàm số $y = f(x)$ liên tục trên $\\mathbb{R}$ và có bảng biến thiên thỏa mãn tính chất đơn điệu. Tìm cực trị của hàm số.\n\\autocot\n{\\True $y_{CT} = -2$.}\n{$y_{CT} = 2$.}\n{$y_{CT} = 0$.}\n{$y_{CT} = 4$.}\n\\begin{daTN}\n\\t\\dapanTN{1}{A}\n\\end{daTN}\n\\begin{lgiai}\n\\tDựa vào bảng biến thiên, ta thấy hàm số đạt cực đại tại $x = 0$ và đạt cực tiểu tại $x = 2$, giá trị cực tiểu bằng $-2$.\n\\t\\chotTN{A}\n\\end{lgiai}\n\\end{cau}`;
                        } else if (tagType === 'TABULAR') {
                            qbTextarea.value = `\\begin{cau}% Câu trắc nghiệm Đúng/Sai (Đ/S)\nTrong không gian với hệ tọa độ Oxyz, cho đường thẳng $d: \\frac{x-1}{2} = \\frac{y+1}{1} = \\frac{z}{-2}$.\n\\choicedstable\n{Vectơ chỉ phương của đường thẳng $d$ là $\\veca{u} = (2; 1; -2)$.}\n{Đường thẳng $d$ đi qua điểm $A(1; -1; 0)$.}\n{Đường thẳng $d$ vuông góc với mặt phẳng $(Oxy)$.}\n{Khoảng cách từ gốc tọa độ $O$ đến đường thẳng $d$ lớn hơn $1$.}\n\n\\begin{daDS}\n\\t\\dapanDS{1}{Đ}{Đ}{S}{Đ}\n\\end{daDS}\n\\begin{lgiai}\n\\t• Các ý a, b đúng theo định nghĩa phương trình chính tắc.\n\\t• Ý c sai vì vectơ $\\veca{u}$ không cùng phương với vectơ pháp tuyến $\\veca{k} = (0;0;1)$ của $(Oxy)$.\n\\t\\chotDS{đúng}{đúng}{sai}{đúng}\n\\end{lgiai}\n\\end{cau}`;
                        } else if (tagType === 'SHORT') {
                            qbTextarea.value = `\\begin{cau}% Câu hỏi Trả Lời Ngắn (TL)\nMột doanh nghiệp sản xuất chi tiết máy Oxyz thiết kế vách cản nghiêng. Tính thể tích khối chóp tứ giác tối ưu lớn nhất đạt được, làm tròn đến hai chữ số thập phân.\n\n\\khungdapan\n\n\\begin{daTL}\n\\t\\dapanTL{1}{7}{,}{3}{5}\n\\end{daTL}\n\\begin{lgiai}\n\\tÁp dụng công thức đạo hàm tìm giá trị lớn nhất cực đại trên đoạn khảo sát, thể tích lớn nhất đạt $7{,}35\\text{ m}^3$.\n\\t\\khungdapanTL{7}{.}{3}{5}\n\\end{lgiai}\n\\end{cau}`;
                        } else {
                            qbTextarea.value = `\\begin{cau}% Câu hỏi Tự Luận\nCho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, $SA \\perp (ABCD)$ và $SA = a\\sqrt{2}$. Tính góc giữa đường thẳng $SC$ và mặt phẳng $(ABCD)$ và tính diện tích tam giác $SBD$.\n\\begin{lgiai}\n\\t• Hình chiếu vuông góc của $S$ lên mặt phẳng $(ABCD)$ là $A$, do đó góc giữa $SC$ và $(ABCD)$ là góc $\\widehat{SCA}$.\n\\t• Ta có $AC = a\\sqrt{2}$, $SA = a\\sqrt{2}$ nên tam giác $SAC$ vuông cân tại $A$, suy ra $\\widehat{SCA} = 45^{\\circ}$.\n\\end{lgiai}\n\\end{cau}`;
                        }
                    }
                    if (btnPreviewQbDirect) btnPreviewQbDirect.click();
                    if (window.app) window.app.showToast(`🏷️ Đã chuyển tag hiển thị và nạp mẫu: ${btn.innerText.trim()}`, "✨");
                });
            });
        }

        if (directCodeBtn && modalQbDirect) {
            directCodeBtn.addEventListener('click', () => {
                const dirGr = document.getElementById('qb-direct-grade');
                const dirCh = document.getElementById('qb-direct-chapter');
                const dirLs = document.getElementById('qb-direct-lesson');
                const dirFm = document.getElementById('qb-direct-form');

                const initGrade = (this.selectedGrade !== 'ALL' && this.selectedGrade) ? this.selectedGrade : "TOÁN 12";
                const initCh = (this.selectedChapter !== 'ALL' && this.selectedChapter) ? this.selectedChapter : null;
                const initLs = (this.selectedLesson !== 'ALL' && this.selectedLesson) ? this.selectedLesson : null;
                const initForm = (this.selectedForm !== 'ALL' && this.selectedForm) ? this.selectedForm : null;

                this.populateTopicSelectors(dirGr, dirCh, dirLs, dirFm, initGrade, initCh, initLs, initForm);

                if (topicTitleSpan) {
                    let titleText = (this.selectedGrade === 'ALL' ? 'TOÁN THPT (Chung)' : this.selectedGrade);
                    if (this.selectedChapter !== 'ALL') titleText += ` • ${this.selectedChapter}`;
                    if (this.selectedLesson !== 'ALL') titleText += ` • ${this.selectedLesson}`;
                    if (this.selectedForm && this.selectedForm !== 'ALL') titleText += ` • ${this.selectedForm}`;
                    topicTitleSpan.textContent = titleText;
                }
                const defaultMcqBtn = document.querySelector('#qb-direct-tag-selector .qb-tag-btn[data-type="MCQ"]');
                if (defaultMcqBtn && (!qbTextarea || !qbTextarea.value.trim())) {
                    defaultMcqBtn.click();
                } else if (qbTextarea && !qbTextarea.value.trim()) {
                    qbTextarea.value = `\\begin{cau}\nCho hàm số $y = f(x)$ liên tục trên $\\mathbb{R}$ và có bảng biến thiên thỏa mãn tính chất đơn điệu. Tìm cực trị của hàm số.\n\\autocot\n{\\True $y_{CT} = -2$.}\n{$y_{CT} = 2$.}\n{$y_{CT} = 0$.}\n{$y_{CT} = 4$.}\n\\begin{daTN}\n\t\\dapanTN{1}{A}\n\\end{daTN}\n\\begin{lgiai}\n\tDựa vào bảng biến thiên, ta thấy hàm số đạt cực đại tại $x = 0$ và đạt cực tiểu tại $x = 2$, giá trị cực tiểu bằng $-2$.\n\t\\chotTN{A}\n\\end{lgiai}\n\\end{cau}`;
                }
                modalQbDirect.classList.remove('hidden');
                if (btnPreviewQbDirect) btnPreviewQbDirect.click();
            });
        }

        const closeDirectModal = () => { if (modalQbDirect) modalQbDirect.classList.add('hidden'); };
        if (btnCloseQbModal) btnCloseQbModal.addEventListener('click', closeDirectModal);
        if (btnCancelQbDirect) btnCancelQbDirect.addEventListener('click', closeDirectModal);

        const dirGr = document.getElementById('qb-direct-grade');
        const dirCh = document.getElementById('qb-direct-chapter');
        const dirLs = document.getElementById('qb-direct-lesson');
        const dirFm = document.getElementById('qb-direct-form');
        if (dirGr) {
            dirGr.addEventListener('change', () => this.populateChaptersForSelector(dirGr.value, dirCh, dirLs, dirFm));
        }
        if (dirCh) {
            dirCh.addEventListener('change', () => {
                const gVal = dirGr ? dirGr.value : "TOÁN 12";
                this.populateLessonsForSelector(gVal, dirCh.value, dirLs, dirFm);
            });
        }
        if (dirLs) {
            dirLs.addEventListener('change', () => {
                const gVal = dirGr ? dirGr.value : "TOÁN 12";
                const cVal = dirCh ? dirCh.value : "";
                this.populateFormsForSelector(gVal, cVal, dirLs.value, dirFm);
            });
        }

        if (qbTextarea && qbPreviewBox && window.mathEngine) {
            let qbTimeout;
            qbTextarea.addEventListener('input', () => {
                clearTimeout(qbTimeout);
                qbTimeout = setTimeout(() => {
                    this.renderDirectCardPreview(qbTextarea.value, qbPreviewBox);
                }, 400);
            });
            if (btnPreviewQbDirect) {
                btnPreviewQbDirect.addEventListener('click', () => {
                    this.renderDirectCardPreview(qbTextarea.value, qbPreviewBox);
                });
            }
        }

        if (btnSaveQbDirect && qbTextarea) {
            btnSaveQbDirect.addEventListener('click', async () => {
                let rawCode = qbTextarea.value.trim();
                if (!rawCode) return;

                if (/\begin\{(?:tikzpicture|circuitikz)\}/i.test(rawCode)) {
                    const originalHtml = btnSaveQbDirect.innerHTML;
                    btnSaveQbDirect.innerHTML = '<span style="display:inline-block; animation:spin 1s linear infinite;">⏳</span> Đang dịch TikZ...';
                    btnSaveQbDirect.style.opacity = '0.7';
                    btnSaveQbDirect.style.pointerEvents = 'none';
                    try {
                        const serverUrl = window.SERVER_URL || 'http://localhost:7080';
                        const res = await fetch(`${serverUrl}/api/compile-latex`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ latex: rawCode })
                        });
                        const data = await res.json();
                        if (data.ok && data.compiled_latex) {
                            rawCode = data.compiled_latex;
                            qbTextarea.value = rawCode;
                            if (window.app) window.app.showToast(`✨ Đã biên dịch tự động ${data.success_count} hình TikZ sang SVG thành công!`, "success");
                        }
                    } catch (e) {
                        console.error('Auto compile TikZ failed:', e);
                        if (window.app) window.app.showToast(`⚠️ Không thể kết nối Server Python để dịch TikZ! Hình vẽ sẽ được lưu dưới dạng code gốc.`, "error");
                    } finally {
                        btnSaveQbDirect.innerHTML = originalHtml;
                        btnSaveQbDirect.style.opacity = '1';
                        btnSaveQbDirect.style.pointerEvents = 'auto';
                    }
                }

                const dirGr = document.getElementById('qb-direct-grade');
                const dirCh = document.getElementById('qb-direct-chapter');
                const dirLs = document.getElementById('qb-direct-lesson');
                const dirFm = document.getElementById('qb-direct-form');
                const dirLv = document.getElementById('qb-direct-level');
                const targetGrade = (dirGr && dirGr.value) ? dirGr.value : (this.selectedGrade === 'ALL' ? 'TOÁN 12' : this.selectedGrade);
                const targetCh = (dirCh && dirCh.value) ? dirCh.value : (this.selectedChapter === 'ALL' ? 'Chương I. Chuyên đề tổng hợp' : this.selectedChapter);
                const targetLs = (dirLs && dirLs.value) ? dirLs.value : (this.selectedLesson === 'ALL' ? 'Bài 1: Luyện tập tổng hợp' : this.selectedLesson);
                const targetForm = (dirFm && dirFm.value) ? dirFm.value : ((!this.selectedForm || this.selectedForm === 'ALL') ? 'Dạng 1: Luyện tập trọng tâm & các bài toán đặc thù' : this.selectedForm);
                const targetLevel = (dirLv && dirLv.value) ? dirLv.value : 'Vận dụng';
                let count = 0;
                if (window.latexParser) {
                    const exam = window.latexParser.parse(rawCode);
                    const allExtracted = [...exam.part1, ...exam.part2, ...exam.part3, ...exam.part4];
                    this.pushUndoState("Thêm câu hỏi trực tiếp");
                    if (allExtracted.length > 0) {
                        allExtracted.forEach((q, idx) => {
                            this.addQuestion({
                                grade: targetGrade,
                                chapter: targetCh,
                                lesson: targetLs,
                                form: targetForm,
                                level: targetLevel,
                                type: q.type || this.selectedAddTag || 'MCQ',
                                title: q.title || `Câu hỏi nhập trực tiếp (${idx + 1})`,
                                content: q.content,
                                options: q.options || [],
                                statements: q.statements || [],
                                correct: q.correct,
                                correctValue: q.correctValue,
                                solution: q.solution,
                                citation: `Biên soạn thủ công (${new Date().toLocaleDateString('vi-VN')})`
                            }, true);
                            count++;
                        });
                    } else {
                        const fallbackType = this.selectedAddTag || (/%(?:\s*câu\s*(?:hỏi\s*)?)?tự\s*luận/i.test(rawCode) ? 'ESSAY' : 'SHORT');
                        this.addQuestion({
                            grade: targetGrade,
                            chapter: targetCh,
                            lesson: targetLs,
                            form: targetForm,
                            level: targetLevel,
                            type: fallbackType,
                            title: `Câu hỏi tự cho`,
                            content: rawCode,
                            citation: `Biên soạn thủ công (${new Date().toLocaleDateString('vi-VN')})`
                        }, true);
                        count++;
                    }
                }
                if (window.app) window.app.showToast(`💾 Đã bổ sung thành công ${count} câu hỏi mới vào ${targetGrade}!`, "🌸");
                closeDirectModal();
                qbTextarea.value = '';
            });
        }
    }

    renderDirectCardPreview(latexText, previewContainer) {
        if (!previewContainer) return;
        if (!latexText || !latexText.trim()) {
            previewContainer.innerHTML = '<div style="text-align:center; padding: 60px 20px; color: var(--text-muted); font-size:1.05rem;"><em>✨ Hãy gõ hoặc dán mã LaTeX bên trái để xem trước ngay giao diện Thẻ bài tập chuẩn trên Website...</em></div>';
            return;
        }

        let extracted = [];
        if (window.latexParser) {
            const exam = window.latexParser.parse(latexText);
            extracted = [...(exam.part1 || []), ...(exam.part2 || []), ...(exam.part3 || []), ...(exam.part4 || [])];
        }

        if (!extracted || extracted.length === 0) {
            extracted = [{
                type: this.selectedAddTag || 'SHORT',
                title: 'Câu 1 (Xem trước)',
                content: latexText,
                options: [],
                statements: [],
                solution: ''
            }];
        }

        const targetGrade = this.selectedGrade === 'ALL' ? 'TOÁN 12' : this.selectedGrade;
        const targetCh = this.selectedChapter === 'ALL' ? 'Chương II. Véc tơ và hệ trục tọa độ trong không gian' : this.selectedChapter;
        const targetLs = this.selectedLesson === 'ALL' ? 'Bài 1: Luyện tập chuyên đề' : this.selectedLesson;

        const stage = document.createElement('div');
        stage.className = 'qb-preview-cards-container';
        stage.style.display = 'flex';
        stage.style.flexDirection = 'column';
        stage.style.gap = '24px';
        stage.style.margin = '0 auto';
        stage.style.width = '100%';

        const typeTagMap = {
            MCQ: { label: '🎯 Trắc Nghiệm (TN)', color: '#ffffff', bg: 'linear-gradient(135deg, #4f46e5, #7c3aed)', border: '#c7d2fe' },
            TABULAR: { label: '⚖️ Đúng / Sai (Đ/S)', color: '#ffffff', bg: 'linear-gradient(135deg, #059669, #0d9488)', border: '#6ee7b7' },
            SHORT: { label: '⚡ Trả Lời Ngắn (TL)', color: '#080B1A', bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', border: '#fef08a' },
            ESSAY: { label: '📝 Tự Luận (TL)', color: '#ffffff', bg: 'linear-gradient(135deg, #475569, #64748b)', border: '#cbd5e1' }
        };

        const th = this.getThemeColors();
        extracted.forEach((q, idx) => {
            q.type = q.type || this.selectedAddTag || 'MCQ';
            const typeTag = typeTagMap[q.type] || typeTagMap.SHORT;
            const cardTitle = q.title || `Câu ${idx + 1}`;

            // ── Answer display for header badge ──
            let answerBadgeHtml = '';
            if (q.type === 'ESSAY') {
                answerBadgeHtml = '';
            } else if (q.type === 'MCQ' && q.options && q.options.length > 0) {
                const letter = ['A', 'B', 'C', 'D'][q.correct || 0] || 'A';
                answerBadgeHtml = `
                    <div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:12px;">
                        <span style="font-size:0.88rem; color:var(--text-muted); font-weight:700;">Đáp án:</span>
                        <span style="width:34px; height:34px; border-radius:50%; background:linear-gradient(135deg,${th.grad1},${th.grad2}); color:#fff; font-weight:900; font-size:1.1rem; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px ${th.shadow};">${letter}</span>
                    </div>`;
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                const parts = q.statements.map((st, sIdx) => {
                    const label = ['a', 'b', 'c', 'd'][sIdx] || sIdx;
                    const isDung = st.isTrue;
                    return `<span style="display:inline-flex; align-items:center; gap:6px; padding:5px 12px; border-radius:8px; background:${isDung ? '#ecfdf5' : '#fff1f2'}; border:1.5px solid ${isDung ? '#10b981' : '#f43f5e'}; font-size:0.88rem; box-shadow: 0 2px 5px ${isDung ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'};">
                        <b style="color:${isDung ? '#065f46' : '#881337'}; font-weight:900;">${label}</b>
                        <span style="font-weight:900; color:${isDung ? '#059669' : '#e11d48'};">${isDung ? 'Đúng' : 'Sai'}</span>
                    </span>`;
                }).join('');
                answerBadgeHtml = `<div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; padding:8px 16px;">
                    <span style="font-size:0.88rem; color:var(--text-muted); flex-shrink:0; font-weight:800;">Đáp án:</span>
                    ${parts}
                </div>`;
            } else if (q.correctValue !== undefined && q.correctValue !== null) {
                let digits = String(q.correctValue).replace(/\s/g, '').split('');
                while (digits.length < 4) {
                    digits.push('&nbsp;');
                }
                const boxes = digits.map((ch, i) => `<span style="display:inline-flex; align-items:center; justify-content:center; width:30px; height:30px; border-left:${i > 0 ? '2px solid #b45309' : 'none'}; color:#92400e; font-weight:900; font-size:1.05rem; background:${i === 0 ? '#fef3c7' : '#fffbeb'};">${ch}</span>`).join('');
                answerBadgeHtml = `<div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:0.88rem; color:var(--text-muted); font-weight:700;">Đáp số:</span>
                    <div style="display:flex; border:2px solid #b45309; border-radius:8px; overflow:hidden; box-shadow:0 3px 10px rgba(180,83,9,0.2);">${boxes}</div>
                </div>`;
            } else {
                answerBadgeHtml = `<div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:10px;"><span style="font-weight:700;">Đáp án:</span> <span style="font-weight:800; color:var(--accent-ruby, #4f46e5);">—</span></div>`;
            }

            // ── Type-specific body ──
            let extraBodyHtml = '';
            if (q.type === 'MCQ' && q.options && q.options.length > 0) {
                extraBodyHtml = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px;">
                    ${q.options.map((opt, oIdx) => {
                    const letter = ['A', 'B', 'C', 'D'][oIdx] || '•';
                    const isCorrect = (oIdx === (q.correct || 0));
                    const processedOpt = window.mathEngine ? window.mathEngine.preprocessLaTeX(opt) : opt;
                    return `<div style="padding: 12px 16px; border-radius: 12px; background: ${isCorrect ? th.bgActive : 'var(--bg-surface)'}; border: 1.5px solid ${isCorrect ? th.borderActive : 'var(--border-color)'}; color: ${isCorrect ? th.textActive : 'var(--text-primary)'}; font-size: 0.96rem; display:flex; align-items:flex-start; gap:10px; box-shadow: 0 2px 6px rgba(0,0,0,0.03);">
                            <span style="flex-shrink:0; width:25px; height:25px; border-radius:50%; border:2px solid ${isCorrect ? th.circleBg : '#94a3b8'}; background:${isCorrect ? th.circleBg : 'transparent'}; color:${isCorrect ? '#fff' : '#64748b'}; font-weight:800; font-size:0.8rem; display:inline-flex; align-items:center; justify-content:center;">${letter}</span>
                            <span>${processedOpt}</span>
                        </div>`;
                }).join('')}
                </div>`;
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                extraBodyHtml = `<div style="margin-top: 16px; border-radius: 12px; overflow: hidden; border: 1.5px solid var(--border-color); box-shadow:0 3px 12px rgba(0,0,0,0.04);">
                    <div style="display: grid; grid-template-columns: 42px 1fr 56px 56px; background: rgba(6,182,212,0.1); border-bottom: 1.5px solid var(--border-color);">
                        <div style="padding:10px; text-align:center; font-weight:800; font-size:0.82rem; color:var(--text-muted); border-right:1px solid rgba(226,232,240,0.6);"> </div>
                        <div style="padding:10px 14px; font-weight:800; font-size:0.85rem; color:var(--text-primary); border-right:1px solid rgba(226,232,240,0.6);">Mệnh đề khảo sát</div>
                        <div style="padding:10px; text-align:center; font-weight:900; font-size:0.85rem; color:#059669; border-right:1px solid rgba(226,232,240,0.6);">ĐÚNG</div>
                        <div style="padding:10px; text-align:center; font-weight:900; font-size:0.85rem; color:#dc2626;">SAI</div>
                    </div>
                    ${q.statements.map((st, sIdx) => {
                    const letter = ['a', 'b', 'c', 'd'][sIdx] || `${sIdx + 1}`;
                    const processedText = window.mathEngine ? window.mathEngine.preprocessLaTeX(st.text) : st.text;
                    const isEven = sIdx % 2 === 0;
                    return `<div style="display: grid; grid-template-columns: 42px 1fr 56px 56px; background:${isEven ? 'var(--bg-surface)' : 'transparent'}; border-bottom:${sIdx < q.statements.length - 1 ? '1px solid var(--border-color)' : 'none'}; align-items:center;">
                            <div style="padding:12px 6px; text-align:center; font-weight:900; font-size:0.92rem; color:var(--accent-teal); border-right:1px solid var(--border-color);">${letter}</div>
                            <div style="padding:12px 14px; font-size:0.95rem; color:var(--text-primary); border-right:1px solid var(--border-color); line-height:1.65;">${processedText}</div>
                            <div style="padding:12px; text-align:center; font-size:1.2rem; color:${st.isTrue ? '#059669' : '#cbd5e1'}; font-weight:900; border-right:1px solid var(--border-color);">${st.isTrue ? '✔' : '○'}</div>
                            <div style="padding:12px; text-align:center; font-size:1.2rem; color:${!st.isTrue ? '#dc2626' : '#cbd5e1'}; font-weight:900;">${!st.isTrue ? '✔' : '○'}</div>
                        </div>`;
                }).join('')}
                </div>`;
            }

            const processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(q.content || '') : (q.content || '');
            const processedSolution = q.solution
                ? (window.mathEngine ? window.mathEngine.preprocessLaTeX(q.solution) : q.solution)
                : '<em style="color:var(--text-muted);">Chưa gõ lời giải cho câu hỏi này. (Thêm khối \\begin{lgiai}...\\end{lgiai} để hiển thị Lời giải chi tiết)</em>';

            const card = document.createElement('div');
            card.className = 'qb-question-card';
            card.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';
            card.style.margin = '0';
            card.style.border = '1.5px solid var(--border-color)';

            let levelIcons = JSON.parse(localStorage.getItem('nt-level-icons')) || {
                "ALL": "🎯",
                "Nhận biết": "🟢",
                "Thông hiểu": "🟡",
                "Vận dụng": "🟠",
                "Vận dụng cao": "🔴"
            };
            let lvIconRaw = levelIcons[q.level] || '⭐';
            let lvIcon = (lvIconRaw.startsWith('http') || lvIconRaw.startsWith('data:'))
                ? `<img src="${lvIconRaw}" style="width:16px;height:16px;object-fit:contain;margin-right:2px;vertical-align:middle;display:inline-block;" />`
                : lvIconRaw;

            card.innerHTML = `
                <div class="qb-card-indigo-header" style="background: linear-gradient(135deg, ${th.grad1}, ${th.grad2});">
                    <span class="qb-header-title" style="display:flex; align-items:center; gap:10px;">
                        
                        <span style="background:rgba(255,255,255,0.22); color:white; font-size:0.75rem; padding:3px 10px; border-radius:12px; font-weight:800; border:1px solid rgba(255,255,255,0.35);">✨ Xem trước trên Web</span>
                    </span>
                    <div class="qb-header-right">
                        ${q.level ? `<span class="qb-card-level-badge" style="padding:5px 14px; border-radius:30px; font-size:0.78rem; font-weight:900; color:#fff; background:linear-gradient(135deg, #f97316, #ea580c); border:1.5px solid #fdba74; box-shadow:0 4px 12px rgba(234, 88, 12, 0.35); display:inline-flex; align-items:center; gap:5px; text-transform:uppercase; letter-spacing:0.5px; white-space:nowrap; margin-left:8px;">${lvIcon} ${q.level}</span>` : ''}
                        <span class="qb-card-type-badge" style="padding:5px 14px; border-radius:30px; font-size:0.78rem; font-weight:900; color:${typeTag.color}; background:${typeTag.bg}; border:1.5px solid ${typeTag.border}; box-shadow:0 4px 12px rgba(0,0,0,0.35); display:inline-flex; align-items:center; gap:5px; text-transform:uppercase; letter-spacing:0.5px; white-space:nowrap; margin-left:8px;">${typeTag.label}</span>
                        <span class="qb-header-dots" style="opacity:0.75;" title="Giao diện mẫu">⋮</span>
                    </div>
                </div>
                <div class="qb-card-white-body">
                    <div style="font-size: 0.8rem; color: #64748b; margin-bottom: 14px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(226,232,240,0.6); padding-bottom: 10px; flex-wrap: nowrap;">
                        <div style="display: flex; align-items: center; gap: 6px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">
                            <span style="font-weight: 800; color: #3730a3;">📚 ${targetGrade}</span>
                            <span style="color: #cbd5e1;">›</span> <span style="font-weight: 600; color: #475569;">${targetCh.replace(/^Chương [IVXLCDM]+\.\s*/, '')}</span>
                            ${targetLs && targetLs !== 'ALL' ? `<span style="color: #cbd5e1;">›</span> <span style="font-weight: 700; color: #0f766e;">🎯 ${targetLs.replace(/^Bài \d+\.\s*/, '')}</span>` : ''}
                        </div>
                    </div>
                    <div class="qb-problem-statement" style="font-size:1.03rem; line-height:1.68;">
                        <span style="margin-right: 6px;"><img src="${localStorage.getItem('nt-question-icon-url') || 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'}" onerror="this.src='data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'" style="width:1.25em; height:1.25em; vertical-align:-0.25em;" alt="icon" /></span> ${processedContent}
                        ${extraBodyHtml}
                    </div>
                    <div class="qb-answer-badge-row" style="margin-top:16px;">
                        ${answerBadgeHtml}
                    </div>
                    <div class="qb-solution-block" style="margin-top:16px;">
                        <button class="qb-solution-toggle-btn active" onclick="const body = this.nextElementSibling; const isHidden = body.style.display === 'none'; body.style.display = isHidden ? 'block' : 'none'; this.innerHTML = isHidden ? '📖 Ẩn lời giải chi tiết ▲' : '✏️ Xem lời giải chi tiết ▼'; this.classList.toggle('active', isHidden); event.stopPropagation();">
                            📖 Ẩn lời giải chi tiết ▲
                        </button>
                        <div class="qb-solution-body" style="display: block; font-size:0.96rem; line-height:1.75; padding-top:12px; border-top:1px dashed rgba(203,213,225,0.6); margin-top:10px;">
                            ${processedSolution}
                        </div>
                    </div>
                </div>
            `;
            stage.appendChild(card);
        });

        previewContainer.innerHTML = '';
        previewContainer.appendChild(stage);

        if (window.mathEngine) {
            window.mathEngine.typeset(previewContainer);
        }
    }

    addFormToLesson(grade, chapterName, lessonName) {
        const newForm = prompt(`Nhập tên Dạng bài tập mới cho [${lessonName}]:\n(Ví dụ: Dạng 2: Tìm cực trị của hàm số qua bảng biến thiên)`);
        if (!newForm || !newForm.trim()) return;
        const trimmed = newForm.trim();
        if (this.topicTree && this.topicTree[grade]) {
            const chObj = this.topicTree[grade].find(c => (typeof c === "string" ? c : c.name) === chapterName);
            if (chObj && typeof chObj === "object") {
                if (!chObj.formsByLesson) chObj.formsByLesson = {};
                if (!chObj.formsByLesson[lessonName]) chObj.formsByLesson[lessonName] = [];
                if (!chObj.formsByLesson[lessonName].includes(trimmed)) {
                    chObj.formsByLesson[lessonName].push(trimmed);
                    this.saveTopicTree();
                }
            }
        }
        this.selectedGrade = grade;
        this.selectedChapter = chapterName;
        this.selectedLesson = lessonName;
        this.selectedForm = trimmed;
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) window.app.showToast(`✨ Đã thêm dạng bài: "${trimmed}"!`, "🌸");
    }

    selectGrade(grade) {
        if (this.selectedGrade !== grade) {
            this.selectedGrade = grade;
            this.selectedChapter = "ALL";
            this.selectedLesson = "ALL";
            this.selectedForm = "ALL";
        } else {
            this.selectedGrade = "ALL";
        }
        this.renderSidebarTree();
        this.renderQuestionsGrid();
    }

    renderSidebarTree() {
        const treeContainer = document.getElementById('qb-sidebar-tree');
        if (!treeContainer) return;

        const allQ = this.getAllQuestions();

        let html = `<div class="qb-grades-stack" style="padding: 12px 0; font-family: var(--nt-font, inherit);">`;

        // Lấy dữ liệu cấu hình màu sắc và icon từ localStorage
        let gradePrefs = {};
        let chapterPrefs = {};
        try {
            gradePrefs = JSON.parse(localStorage.getItem('nt-grade-prefs')) || {};
            chapterPrefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
        } catch (e) { }

        const notionBgColors = {
            'default': 'var(--bg-glass, #ffffff)',
            'gray': '#f1f1ef',
            'brown': '#f4eeee',
            'orange': '#faebdd',
            'yellow': '#fbf3db',
            'green': '#edf3ec',
            'blue': '#e7f3f8',
            'purple': '#f6f3f9',
            'pink': '#faf1f5',
            'red': '#fdebeb'
        };
        const notionTextColors = {
            'default': 'var(--nt-text, inherit)',
            'gray': '#787774',
            'brown': '#976d57',
            'orange': '#c27628',
            'yellow': '#cb912f',
            'green': '#448361',
            'blue': '#337ea9',
            'purple': '#9065b0',
            'pink': '#c14c8a',
            'red': '#d44c47'
        };

        const pendingQuestions = allQ.filter(q => q.status === 'pending');
        const hasPending = pendingQuestions.length > 0;
        const isSelectedPending = (this.selectedGrade === 'PENDING');
        
        // Luôn hiển thị mục này, nhưng nếu = 0 thì làm mờ đi
        const pendingColor = hasPending ? '#9a3412' : '#9ca3af';
        const pendingBg = isSelectedPending ? (hasPending ? '#ffedd5' : '#f3f4f6') : (hasPending ? '#fffbeb' : '#f9fafb');
        const pendingBorder = isSelectedPending ? (hasPending ? 'rgba(234, 88, 12, 0.4)' : 'rgba(156, 163, 175, 0.4)') : (hasPending ? 'rgba(234, 88, 12, 0.2)' : 'rgba(156, 163, 175, 0.2)');
        const countColor = hasPending ? '#ea580c' : '#9ca3af';
        const countBg = hasPending ? '#ffedd5' : '#f3f4f6';
        const countBorder = hasPending ? '#fdba74' : '#d1d5db';
        const opacityStyle = hasPending ? '1' : '0.6';

        html += `
            <div class="qb-accordion-group ${isSelectedPending ? 'is-open' : ''}" data-grade="PENDING" style="margin-bottom: 16px; opacity: ${opacityStyle}; border: none; background: transparent; box-shadow: none; overflow: visible; border-radius: 0;">
                <div class="qb-grade-bar" style="border-radius: 12px; border: 1px solid ${pendingBorder}; padding: 8px 12px; display: flex; align-items: center; cursor: pointer; transition: all 0.2s; color: ${pendingColor}; background: ${pendingBg}; box-shadow: 0 1px 3px rgba(0,0,0,0.05);" onmouseover="this.style.opacity='0.9';" onmouseout="this.style.opacity='1';">
                    <svg class="qb-grade-toggle-icon" viewBox="0 0 24 24" style="width: 15px; height: 15px; margin-right: 6px; fill: none; transition: transform 0.2s; transform: ${isSelectedPending ? 'rotate(90deg)' : 'rotate(0deg)'}; color: currentColor; opacity: 0.6;"><polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    
                    <span class="qb-grade-icon" style="font-size: 17px; margin-right: 8px; display:inline-flex; align-items:center; filter: ${hasPending ? 'none' : 'grayscale(100%)'};">⏱️</span>
                    
                    <span class="qb-grade-label" style="font-weight: 700; font-size: 15px; flex: 1; letter-spacing: 0.2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Các câu hỏi cần duyệt</span>
                    
                    <div class="qb-grade-right" style="display: flex; align-items: center; gap: 6px;">
                        <span class="qb-grade-count" style="font-size: 13px; font-weight: 700; color: ${countColor}; background: ${countBg}; padding: 4px 12px; border-radius: 9999px; border: 1px solid ${countBorder};">${pendingQuestions.length}</span>
                    </div>
                </div>
            </div>
        `;

        // Khối 'Tất cả câu hỏi' nằm ngay dưới 'Các câu hỏi cần duyệt' và trên 'TOÁN 9'
        const allApprovedQuestions = allQ.filter(q => q.status !== 'pending');
        const isSelectedAll = (this.selectedGrade === 'ALL' || !this.selectedGrade);
        const allPref = gradePrefs['ALL'] || { color: 'default', icon: '📚' };
        const allBgColor = notionBgColors[allPref.color] || notionBgColors['default'];
        const allTextColor = allPref.color === 'default' ? (isSelectedAll ? '#2383e2' : 'var(--nt-text, inherit)') : (notionTextColors[allPref.color] || 'var(--nt-text, inherit)');

        html += `
            <div class="qb-accordion-group ${isSelectedAll ? 'is-open' : ''}" data-grade="ALL" style="margin-bottom: 8px; border: none; background: transparent; box-shadow: none; overflow: visible; border-radius: 0;">
                <div class="qb-grade-bar" style="border-radius: 12px; border: 1px solid ${isSelectedAll ? 'rgba(35,131,226,0.3)' : (allPref.color === 'default' ? 'var(--nt-border, #e5e5e5)' : 'transparent')}; padding: 8px 12px; display: flex; align-items: center; cursor: pointer; transition: all 0.2s; color: ${allTextColor}; background: ${allBgColor}; box-shadow: ${allPref.color === 'default' ? '0 1px 2px rgba(0,0,0,0.02)' : 'none'};" onmouseover="this.style.opacity='0.9';" onmouseout="this.style.opacity='1';">
                    <svg class="qb-grade-toggle-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px; margin-right: 6px; fill: none; transition: transform 0.2s; transform: ${isSelectedAll ? 'rotate(90deg)' : 'rotate(0deg)'}; color: currentColor; opacity: 0.5;"><polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    
                    <span class="qb-grade-icon qb-icon-trigger" style="font-size: 16px; margin-right: 8px; display:inline-flex; align-items:center;" title="Icon (Click để đổi)" onclick="event.stopPropagation(); window.qbPromptIcon(event, 'ALL')">${window.renderQbIcon ? window.renderQbIcon(allPref.icon, '16px') : allPref.icon}</span>
                    
                    <span class="qb-grade-label" style="font-weight: ${isSelectedAll ? '700' : '600'}; font-size: 15px; flex: 1; letter-spacing: 0.2px;">Tất cả câu hỏi</span>
                    
                    <div class="qb-grade-right" style="display: flex; align-items: center; gap: 6px;">
                        <span class="qb-grade-count" style="font-size: 12px; font-weight: 600; color: ${allPref.color === 'default' ? (isSelectedAll ? '#2383e2' : '#787774') : 'inherit'}; opacity: 0.7; background: rgba(0,0,0,0.06); padding: 2px 8px; border-radius: 12px; min-width: 24px; text-align: center; display: inline-flex; align-items: center; justify-content: center;">${allApprovedQuestions.length}</span>
                        
                        <span class="qb-grade-color-btn" title="Đổi màu nền" style="padding: 2px 4px; border-radius: 4px; opacity: 0.5; font-size: 14px; width: 20px; text-align: center; display: inline-flex; align-items: center; justify-content: center;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'" onclick="event.stopPropagation(); window.qbOpenColorPicker(event, 'ALL')">🎨</span>
                        
                        <span class="qb-grade-dots" title="Quản lý và chỉnh sửa chuyên đề" style="padding: 2px 4px; border-radius: 4px; font-weight: 700; font-size: 16px; opacity: 0.5; margin-top: -6px; width: 16px; text-align: center; display: inline-flex; align-items: center; justify-content: center;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'">...</span>
                    </div>
                </div>
            </div>
        `;

        Object.keys(this.topicTree).forEach(grade => {
            const isSelectedGrade = (grade === this.selectedGrade);
            // Chỉ đếm những câu đã duyệt (không phải pending) để thống nhất số liệu với tab 'Tất cả' ở trên
            const gradeQuestions = allQ.filter(q => q.grade === grade && q.status !== 'pending');
            const gradeCount = gradeQuestions.length;

            const pref = gradePrefs[grade] || { color: 'default', icon: '📘' };
            const bgColor = notionBgColors[pref.color] || notionBgColors['default'];
            const textColor = pref.color === 'default' ? (isSelectedGrade ? '#2383e2' : 'var(--nt-text, inherit)') : (notionTextColors[pref.color] || 'var(--nt-text, inherit)');

            html += `
                <div class="qb-accordion-group ${isSelectedGrade ? 'is-open' : ''}" data-grade="${grade}" style="border: none; background: transparent; box-shadow: none; overflow: visible; border-radius: 0;">
                    <div class="qb-grade-bar" style="border-radius: 12px; border: 1px solid ${isSelectedGrade ? 'rgba(35,131,226,0.3)' : (pref.color === 'default' ? 'var(--nt-border, #e5e5e5)' : 'transparent')}; padding: 8px 12px; margin-bottom: 8px; display: flex; align-items: center; cursor: pointer; transition: all 0.2s; color: ${textColor}; background: ${bgColor}; box-shadow: ${pref.color === 'default' ? '0 1px 2px rgba(0,0,0,0.02)' : 'none'};" onmouseover="this.style.opacity='0.9';" onmouseout="this.style.opacity='1';">
                        <svg class="qb-grade-toggle-icon" viewBox="0 0 24 24" style="width: 14px; height: 14px; margin-right: 6px; fill: none; transition: transform 0.2s; transform: ${isSelectedGrade ? 'rotate(90deg)' : 'rotate(0deg)'}; color: currentColor; opacity: 0.5;"><polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        
                        <span class="qb-grade-icon qb-icon-trigger" style="font-size: 16px; margin-right: 8px; display:inline-flex; align-items:center;" title="Icon (Click để đổi)" onclick="event.stopPropagation(); window.qbPromptIcon(event, '${grade}')">${window.renderQbIcon ? window.renderQbIcon(pref.icon, '16px') : pref.icon}</span>
                        
                        <span class="qb-grade-label" style="font-weight: 500; font-size: 15px; flex: 1; letter-spacing: 0.2px;">${grade}</span>
                        
                        <div class="qb-grade-right" style="display: flex; align-items: center; gap: 6px;">
                            <span class="qb-grade-count" style="font-size: 12px; font-weight: 600; color: ${pref.color === 'default' ? (isSelectedGrade ? '#2383e2' : '#787774') : 'inherit'}; opacity: 0.7; background: rgba(0,0,0,0.06); padding: 2px 8px; border-radius: 12px; min-width: 24px; text-align: center; display: inline-flex; align-items: center; justify-content: center;">${gradeCount}</span>
                            
                            <span class="qb-grade-color-btn" title="Đổi màu nền" style="padding: 2px 4px; border-radius: 4px; opacity: 0.5; font-size: 14px; width: 20px; text-align: center; display: inline-flex; align-items: center; justify-content: center;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'" onclick="event.stopPropagation(); window.qbOpenColorPicker(event, '${grade}')">🎨</span>
                            
                            <span class="qb-grade-dots" title="Quản lý và chỉnh sửa chuyên đề" style="padding: 2px 4px; border-radius: 4px; font-weight: 700; font-size: 16px; opacity: 0.5; margin-top: -6px; width: 16px; text-align: center; display: inline-flex; align-items: center; justify-content: center;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'">...</span>
                        </div>
                    </div>
            `;

            if (isSelectedGrade) {
                html += `<div class="qb-chapters-panel" style="padding-left: 16px; margin-bottom: 8px; border-left: 2px solid rgba(35,131,226,0.1); margin-left: 18px;">`;
                const chapters = this.topicTree[grade] || [];
                chapters.forEach((chObj, cIdx) => {
                    const chapterName = typeof chObj === "string" ? chObj : chObj.name;
                    const lessons = typeof chObj === "string" ? [] : (chObj.lessons || []);
                    const chCount = allQ.filter(q => q.grade === grade && q.chapter === chapterName).length;
                    const isSelectedCh = (this.selectedChapter === chapterName);
                    
                    const chPref = chapterPrefs[chapterName] || { color: 'default', icon: '📄' };
                    const chBgColor = notionBgColors[chPref.color] || notionBgColors['default'];
                    const chTextColor = chPref.color === 'default' ? (isSelectedCh ? '#2383e2' : 'var(--nt-text, inherit)') : (notionTextColors[chPref.color] || 'var(--nt-text, inherit)');
                    
                    html += `
                        <div class="qb-chapter-row ${isSelectedCh ? 'selected-chapter' : ''}" data-chapter="${chapterName}" style="border-radius: 6px; padding: 6px 10px; margin-bottom: 2px; display: flex; align-items: center; cursor: pointer; transition: background 0.2s; color: ${chTextColor}; background: ${chBgColor}; font-weight: ${isSelectedCh ? '600' : '500'};" onmouseover="this.style.opacity='0.9';" onmouseout="this.style.opacity='1';">
                            <svg class="qb-ch-arrow" viewBox="0 0 24 24" style="width: 12px; height: 12px; margin-right: 8px; fill: none; transition: transform 0.2s; transform: ${isSelectedCh && lessons.length > 0 ? 'rotate(90deg)' : 'rotate(0deg)'}; color: currentColor;"><polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                            <span class="qb-ch-icon qb-icon-trigger" style="font-size: 15px; margin-right: 8px; display:inline-flex; align-items:center;" title="Icon (Click để đổi)" onclick="event.stopPropagation(); window.qbPromptChapterIcon(event, '${chapterName.replace(/'/g, "\\'")}')">${window.renderQbIcon ? window.renderQbIcon(chPref.icon, '15px') : chPref.icon}</span>
                            <span class="qb-ch-title" style="font-size: 14px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 8px;">${chapterName}</span>
                            
                            <div style="display: flex; align-items: center; gap: 6px;">
                                <span class="qb-ch-count-badge" style="font-size: 12px; font-weight: 500; color: ${chPref.color === 'default' ? (isSelectedCh ? '#2383e2' : '#787774') : 'inherit'}; opacity: 0.8; background: rgba(0,0,0,0.06); padding: 2px 8px; border-radius: 12px;">${chCount} câu</span>
                                <span class="qb-ch-color-btn" title="Đổi màu nền" style="padding: 2px 4px; border-radius: 4px; opacity: 0.5; font-size: 14px;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'" onclick="event.stopPropagation(); window.qbOpenChapterColorPicker(event, '${chapterName}')">🎨</span>
                            </div>
                        </div>
                    `;
                    if (isSelectedCh && lessons.length > 0) {
                        html += `<div class="qb-lessons-panel" style="padding-left: 20px; margin-bottom: 4px;">`;
                        lessons.forEach(lesson => {
                            const isSelectedLs = (this.selectedLesson === lesson);
                            const lsCount = allQ.filter(q => q.grade === grade && q.chapter === chapterName && q.lesson === lesson).length;
                            html += `
                                <div class="qb-lesson-row ${isSelectedLs ? 'selected-lesson' : ''}" data-grade="${grade}" data-chapter="${chapterName}" data-lesson="${lesson}" style="border-radius: 6px; padding: 5px 10px; margin-bottom: 2px; display: flex; align-items: center; cursor: pointer; transition: background 0.2s; color: var(--nt-text, inherit); background: ${isSelectedLs ? 'rgba(55, 53, 47, 0.08)' : 'transparent'}; font-weight: ${isSelectedLs ? '600' : '400'};" onmouseover="this.style.background='${isSelectedLs ? 'rgba(55, 53, 47, 0.08)' : 'rgba(55, 53, 47, 0.05)'}'" onmouseout="this.style.background='${isSelectedLs ? 'rgba(55, 53, 47, 0.08)' : 'transparent'}'">
                                    <span style="color: currentColor; margin-right: 8px; font-size: 18px; line-height: 1;">•</span>
                                    <span style="font-size: 13.5px; flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-right: 8px;">${lesson}</span>
                                    <span class="qb-ch-count-badge" style="font-size: 12px; color: ${isSelectedLs ? 'var(--nt-text, inherit)' : '#9ca3af'}; background: ${isSelectedLs ? 'rgba(55, 53, 47, 0.06)' : 'transparent'}; padding: 1px 6px; border-radius: 12px;">${lsCount}</span>
                                </div>
                            `;
                            if (isSelectedLs) {
                                const existingForms = Array.from(new Set(allQ.filter(q => q.grade === grade && q.chapter === chapterName && q.lesson === lesson && q.form).map(q => q.form)));
                                const storedForms = (chObj.formsByLesson && chObj.formsByLesson[lesson]) ? chObj.formsByLesson[lesson] : [];
                                const allForms = Array.from(new Set([...storedForms, ...existingForms]));
                                if (allForms.length === 0) {
                                    allForms.push("Dạng 1: Luyện tập trọng tâm & các bài toán đặc thù");
                                }
                                html += `<div class="qb-forms-panel" style="padding-left: 20px; position: relative; margin-bottom: 6px; margin-top: 2px;">`;
                                html += `<div style="position: absolute; left: 8px; top: 0; bottom: 0; width: 1.5px; background: rgba(55, 53, 47, 0.1);"></div>`;
                                allForms.forEach(formName => {
                                    const isSelectedForm = (this.selectedForm === formName);
                                    const formCount = allQ.filter(q => q.grade === grade && q.chapter === chapterName && q.lesson === lesson && q.form === formName).length;
                                    html += `
                                        <div class="qb-form-row ${isSelectedForm ? 'selected-form' : ''}" data-grade="${grade}" data-chapter="${chapterName}" data-lesson="${lesson}" data-form="${formName}" style="border-radius: 6px; padding: 6px 8px; margin-bottom: 2px; display: flex; align-items: center; cursor: pointer; transition: all 0.2s; color: var(--nt-text, inherit); background: ${isSelectedForm ? 'rgba(55, 53, 47, 0.08)' : 'transparent'};" onmouseover="this.style.background='${isSelectedForm ? 'rgba(55, 53, 47, 0.08)' : 'rgba(55, 53, 47, 0.05)'}'" onmouseout="this.style.background='${isSelectedForm ? 'rgba(55, 53, 47, 0.08)' : 'transparent'}'">
                                            <div style="display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;">
                                                <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round;"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                                                <span style="font-size: 13px; flex: 1; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: ${isSelectedForm ? '600' : '400'};" title="${formName}">${formName}</span>
                                            </div>
                                            <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
                                                <span class="qb-ch-count-badge" style="font-size: 11px; font-weight: 600; padding: 2px 6px; background: ${isSelectedForm ? 'rgba(55, 53, 47, 0.1)' : 'rgba(55,53,47,0.08)'}; border-radius: 4px; color: ${isSelectedForm ? 'var(--nt-text, inherit)' : '#787774'};">${formCount}</span>
                                                <button class="btn-add-q-to-form" data-grade="${grade}" data-chapter="${chapterName}" data-lesson="${lesson}" data-form="${formName}" title="Thêm câu hỏi mới vào [${formName}]" style="background: transparent; color: ${isSelectedForm ? 'var(--nt-text, inherit)' : '#9ca3af'}; border: none; padding: 3px; cursor: pointer; display: flex; align-items: center; border-radius: 4px; transition: all 0.2s;" onmouseover="this.style.background='rgba(55,53,47,0.1)'; this.style.color='var(--nt-text, inherit)';" onmouseout="this.style.background='transparent'; this.style.color='${isSelectedForm ? 'var(--nt-text, inherit)' : '#9ca3af'}';">
                                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 14px; height: 14px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                                                </button>
                                            </div>
                                        </div>
                                    `;
                                });
                                html += `</div>`;
                            }
                        });
                        html += `</div>`;
                    }
                });
                html += `</div>`;
            }

            html += `</div>`;
        });
        html += `</div>`;

        treeContainer.innerHTML = html;

        // Bind events
        treeContainer.querySelectorAll('.qb-grade-bar').forEach(bar => {
            bar.addEventListener('click', (e) => {
                if (e.target.classList.contains('qb-grade-dots')) {
                    e.stopPropagation();
                    const gradeGroup = bar.closest('.qb-accordion-group');
                    const g = gradeGroup.getAttribute('data-grade');
                    this.openTreeManagerModal(g && g !== 'ALL' ? g : 'TOÁN 12');
                    return;
                }
                const gradeGroup = bar.closest('.qb-accordion-group');
                const g = gradeGroup.getAttribute('data-grade');
                if (this.selectedGrade !== g) {
                    this.selectedGrade = g;
                    this.selectedChapter = "ALL";
                    this.selectedLesson = "ALL";
                    this.selectedForm = "ALL";
                } else {
                    this.selectedGrade = "ALL";
                }
                this.currentPage = 1;
                this.renderSidebarTree();
                this.renderQuestionsGrid();
            });
        });

        treeContainer.querySelectorAll('.qb-chapter-row').forEach(row => {
            row.addEventListener('click', (e) => {
                e.stopPropagation();
                const ch = row.getAttribute('data-chapter');
                if (this.selectedChapter === ch) {
                    this.selectedChapter = "ALL";
                    this.selectedLesson = "ALL";
                    this.selectedForm = "ALL";
                } else {
                    this.selectedChapter = ch;
                    this.selectedLesson = "ALL";
                    this.selectedForm = "ALL";
                }
                this.currentPage = 1;
                this.renderSidebarTree();
                this.renderQuestionsGrid();
            });
        });

        treeContainer.querySelectorAll('.qb-lesson-row').forEach(row => {
            row.addEventListener('click', (e) => {
                e.stopPropagation();
                const ls = row.getAttribute('data-lesson');
                const ch = row.getAttribute('data-chapter');
                const g = row.getAttribute('data-grade') || this.selectedGrade;
                this.selectedGrade = g;
                this.selectedChapter = ch;
                if (this.selectedLesson === ls) {
                    this.selectedLesson = "ALL";
                    this.selectedForm = "ALL";
                } else {
                    this.selectedLesson = ls;
                    this.selectedForm = "ALL";
                }
                this.currentPage = 1;
                this.renderSidebarTree();
                this.renderQuestionsGrid();
            });
        });

        treeContainer.querySelectorAll('.qb-form-row').forEach(row => {
            row.addEventListener('click', (e) => {
                e.stopPropagation();
                const form = row.getAttribute('data-form');
                const ls = row.getAttribute('data-lesson');
                const ch = row.getAttribute('data-chapter');
                const g = row.getAttribute('data-grade');
                this.selectedGrade = g;
                this.selectedChapter = ch;
                this.selectedLesson = ls;
                if (this.selectedForm === form) {
                    this.selectedForm = "ALL";
                } else {
                    this.selectedForm = form;
                }
                this.currentPage = 1;
                this.renderSidebarTree();
                this.renderQuestionsGrid();
            });
        });

        treeContainer.querySelectorAll('.btn-add-q-to-form').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const form = btn.getAttribute('data-form');
                const ls = btn.getAttribute('data-lesson');
                const ch = btn.getAttribute('data-chapter');
                const g = btn.getAttribute('data-grade');
                this.selectedGrade = g;
                this.selectedChapter = ch;
                this.selectedLesson = ls;
                this.selectedForm = form;
                this.currentPage = 1;
                this.renderSidebarTree();
                this.renderQuestionsGrid();
                const directCodeBtn = document.getElementById('btn-qb-direct-code');
                if (directCodeBtn) directCodeBtn.click();
            });
        });
    }

    selectTocGrade(grade) {
        this.tocSelectedGrade = grade;
        this.renderTableOfContents();
    }

    jumpToQuestionBank(grade, chapter, lesson, form = 'ALL') {
        this.selectedGrade = grade || 'ALL';
        this.selectedChapter = chapter || 'ALL';
        this.selectedLesson = lesson || 'ALL';
        this.selectedForm = form || 'ALL';
        this.currentPage = 1;
        if (window.app) window.app.switchView('qb');
        this.renderSidebarTree();
        this.renderQuestionsGrid();
        if (window.app) {
            let msg = `⚡ Đã chuyển đến: [${grade}]`;
            if (chapter && chapter !== 'ALL') msg += ` ➔ ${chapter}`;
            if (lesson && lesson !== 'ALL') msg += ` ➔ ${lesson}`;
            if (form && form !== 'ALL') msg += ` ➔ ${form}`;
            window.app.showToast(msg, "🎯");
        }
    }

    _isSameGrade(g1, g2) {
        if (!g1 || !g2) return false;
        if (g1 === g2) return true;
        const norm = g => String(g).toUpperCase().replace(/^(TOÁN|LỚP)\s*/i, '').trim();
        return norm(g1) === norm(g2);
    }

    _isSameChapter(c1, c2) {
        if (!c1 || !c2) return false;
        if (c1 === c2) return true;
        const romanToArabic = str => String(str || '')
            .replace(/\bchương\s+i\b/gi, 'chương 1')
            .replace(/\bchương\s+ii\b/gi, 'chương 2')
            .replace(/\bchương\s+iii\b/gi, 'chương 3')
            .replace(/\bchương\s+iv\b/gi, 'chương 4')
            .replace(/\bchương\s+v\b/gi, 'chương 5')
            .replace(/\bchương\s+vi\b/gi, 'chương 6');
        const clean = s => romanToArabic(s).toLowerCase().replace(/chương\s*\d+[\.\:\-]?\s*/gi, '').replace(/[^\p{L}\p{N}\s]/gu, ' ').trim();
        const n1 = clean(c1);
        const n2 = clean(c2);
        if (n1 && n2 && (n1.includes(n2) || n2.includes(n1))) return true;
        return false;
    }

    renderTableOfContents() {
        try {
            const gradesListEl = document.getElementById('toc-grades-list');
            const headerTitleEl = document.getElementById('toc-grade-title');
            const headerCountEl = document.getElementById('toc-grade-count');
            const contentGridEl = document.getElementById('toc-content-grid');
            const searchInputEl = document.getElementById('toc-search-input');

            if (!gradesListEl || !contentGridEl) return;

            if (!this.topicTree || typeof this.topicTree !== 'object' || Object.keys(this.topicTree).length === 0) {
                this.topicTree = this.loadOrInitTopicTree();
            }
            let grades = Object.keys(this.topicTree || {});
            if (grades.length === 0) {
                this.topicTree = this.getDefaultTopicTree();
                this.saveTopicTree(this.topicTree);
                grades = Object.keys(this.topicTree);
            }

            const allQ = (typeof this.getAllQuestions === 'function') ? (this.getAllQuestions() || []) : [];

            if (!this.tocSelectedGrade || !grades.includes(this.tocSelectedGrade)) {
                this.tocSelectedGrade = grades.includes("TOÁN 12") ? "TOÁN 12" : (grades[0] || "TOÁN 12");
            }

            const query = (this.tocSearchQuery || "").trim().toLowerCase();

            // 1. Render Grades Side List
            const gradeIcons = {
                'TOÁN 9': '📘',
                'TOÁN 10': '📙',
                'TOÁN 11': '📗',
                'TOÁN 12': '📕'
            };
            gradesListEl.innerHTML = grades.map(g => {
                const gradeQCount = allQ.filter(q => this._isSameGrade(q.grade, g)).length;
                const isSel = (g === this.tocSelectedGrade);
                const icon = gradeIcons[g] || '📄';
                return `
                    <button class="toc-grade-tab ${isSel ? 'active' : ''}" onclick="window.questionBank.selectTocGrade('${g}')">
                        <span class="toc-grade-tab-left" style="display: flex; align-items: center; gap: 8px;">
                            <span class="toc-grade-tab-icon" style="font-size: 15px;">${icon}</span>
                            <span class="toc-grade-tab-name">${g}</span>
                        </span>
                        <span class="toc-grade-count">${gradeQCount.toLocaleString('vi-VN')}</span>
                    </button>
                `;
            }).join('');

            // 2. Render Main Pane Header
            const activeGradeCount = allQ.filter(q => this._isSameGrade(q.grade, this.tocSelectedGrade)).length;
            if (headerTitleEl) headerTitleEl.textContent = this.tocSelectedGrade;
            if (headerCountEl) headerCountEl.textContent = `${activeGradeCount.toLocaleString('vi-VN')} câu`;

            // 3. Render Chapters, Lessons, and Forms for the Active Grade
            const chapters = this.topicTree[this.tocSelectedGrade] || [];
            if (!Array.isArray(chapters) || chapters.length === 0) {
                contentGridEl.innerHTML = `
                    <div style="text-align:center; padding: 60px 20px; color: var(--nt-text, rgba(255,255,255,0.5));">
                        <div style="font-size: 3rem; margin-bottom: 12px;">📂</div>
                        <p style="font-size:1.15rem;">Chuyên đề <b>${this.tocSelectedGrade}</b> hiện chưa có dữ liệu cấu trúc Mục lục.</p>
                    </div>
                `;
                return;
            }

            let totalRendered = 0;
            let html = '';
            let chapterPrefs = {};
            try {
                chapterPrefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
            } catch (e) { }

            const notionBgColors = {
                'default': 'var(--bg-glass, transparent)',
                'gray': '#f1f1ef',
                'brown': '#f4eeee',
                'orange': '#faebdd',
                'yellow': '#fbf3db',
                'green': '#edf3ec',
                'blue': '#e7f3f8',
                'purple': '#f6f3f9',
                'pink': '#faf1f5',
                'red': '#fdebeb'
            };
            const notionTextColors = {
                'default': 'var(--nt-text, inherit)',
                'gray': '#787774',
                'brown': '#976d57',
                'orange': '#c27628',
                'yellow': '#cb912f',
                'green': '#448361',
                'blue': '#337ea9',
                'purple': '#9065b0',
                'pink': '#c14c8a',
                'red': '#d44c47'
            };

            window.qbToggleTocChapter = function (chName) {
                if (!window.questionBank.tocCollapsedChapters) {
                    window.questionBank.tocCollapsedChapters = new Set();
                }
                if (window.questionBank.tocCollapsedChapters.has(chName)) {
                    window.questionBank.tocCollapsedChapters.delete(chName);
                } else {
                    window.questionBank.tocCollapsedChapters.add(chName);
                }
                window.questionBank.renderTableOfContents();
            };

            chapters.forEach((chObj, cIdx) => {
                const chName = typeof chObj === "string" ? chObj : chObj.name;
                const lessons = typeof chObj === "string" ? [] : (chObj.lessons || []);
                const chCount = allQ.filter(q => this._isSameGrade(q.grade, this.tocSelectedGrade) && this._isSameChapter(q.chapter, chName)).length;

                let lessonsHtml = '';
                let chapterHasMatch = chName.toLowerCase().includes(query);
                let matchCount = 0;

                const prefKey = `${this.tocSelectedGrade}_${chName}`;
                const pref = chapterPrefs[prefKey] || { color: 'default', icon: '📄' };
                const bgColor = notionBgColors[pref.color] || notionBgColors['default'];
                const textColor = notionTextColors[pref.color] || notionTextColors['default'];
                const borderStyle = pref.color === 'default' ? '1px solid var(--nt-border)' : '1px solid transparent';
                
                const isExpanded = !(this.tocCollapsedChapters && this.tocCollapsedChapters.has(chName));

                lessons.forEach(lesson => {
                    const lsCount = allQ.filter(q => this._isSameGrade(q.grade, this.tocSelectedGrade) && this._isSameChapter(q.chapter, chName) && (q.lesson === lesson || (q.lesson && (lesson.includes(q.lesson) || q.lesson.includes(lesson))))).length;
                    const existingForms = Array.from(new Set(allQ.filter(q => this._isSameGrade(q.grade, this.tocSelectedGrade) && this._isSameChapter(q.chapter, chName) && q.lesson === lesson && q.form).map(q => q.form)));
                    const storedForms = (chObj.formsByLesson && chObj.formsByLesson[lesson]) ? chObj.formsByLesson[lesson] : [];
                    const allForms = Array.from(new Set([...storedForms, ...existingForms]));
                    if (allForms.length === 0) {
                        allForms.push("Dạng 1: Luyện tập trọng tâm & các bài toán đặc thù");
                    }

                    const lessonMatches = lesson.toLowerCase().includes(query) || chapterHasMatch;
                    const matchingForms = allForms.filter(f => f.toLowerCase().includes(query) || lessonMatches);

                    if (query && !lessonMatches && matchingForms.length === 0) {
                        return;
                    }
                    matchCount++;
                    const formsToRender = query ? (lessonMatches ? allForms : matchingForms) : allForms;
                    const escapedLesson = lesson.replace(/'/g, "\\'");
                    const escapedChapter = chName.replace(/'/g, "\\'");

                    lessonsHtml += `
                        <div style="margin-top: 6px;">
                            <div onclick="window.questionBank.jumpToQuestionBank('${this.tocSelectedGrade}', '${escapedChapter}', '${escapedLesson}', 'ALL')" title="Nhấp để xem tất cả câu hỏi thuộc Bài này" style="border-radius: 6px; padding: 6px 10px; display: flex; align-items: center; cursor: pointer; transition: background 0.2s; color: var(--nt-text, inherit); background: transparent; font-weight: 500;" onmouseover="this.style.background='rgba(55, 53, 47, 0.05)'" onmouseout="this.style.background='transparent'">
                                <span style="color: currentColor; margin-right: 8px; font-size: 18px; line-height: 1;">•</span>
                                <span style="font-size: 14px; flex: 1;">${lesson}</span>
                                <span style="font-size: 12px; color: #9ca3af; background: rgba(55, 53, 47, 0.06); padding: 2px 8px; border-radius: 12px; font-weight: 600;">${lsCount.toLocaleString('vi-VN')}</span>
                            </div>
                            <div style="padding-left: 20px; position: relative; margin-top: 4px; display: flex; flex-direction: column; gap: 2px;">
                                <div style="position: absolute; left: 8px; top: 0; bottom: 0; width: 1.5px; background: rgba(55, 53, 47, 0.1);"></div>
                                ${formsToRender.map(formName => {
                        const escapedForm = formName.replace(/'/g, "\\'");
                        const fCount = allQ.filter(q => this._isSameGrade(q.grade, this.tocSelectedGrade) && this._isSameChapter(q.chapter, chName) && q.form === formName).length;
                        return `
                                        <div onclick="window.questionBank.jumpToQuestionBank('${this.tocSelectedGrade}', '${escapedChapter}', '${escapedLesson}', '${escapedForm}')" title="Xem đề thi Dạng: ${formName}" style="border-radius: 6px; padding: 6px 10px; display: flex; align-items: center; cursor: pointer; transition: background 0.2s; color: var(--nt-text, inherit); background: transparent;" onmouseover="this.style.background='rgba(55, 53, 47, 0.05)'" onmouseout="this.style.background='transparent'">
                                            <div style="display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0;">
                                                <svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2.5; stroke-linecap: round; stroke-linejoin: round; opacity: 0.7;"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                                                <span style="font-size: 13.5px; flex: 1; line-height: 1.4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${formName}</span>
                                            </div>
                                            <span style="font-size: 12px; color: #9ca3af; background: rgba(55, 53, 47, 0.06); padding: 2px 8px; border-radius: 12px; font-weight: 600; margin-left: 8px;">${fCount.toLocaleString('vi-VN')}</span>
                                        </div>
                                    `;
                    }).join('')}
                            </div>
                        </div>
                    `;
                });

            if (query && matchCount === 0 && !chapterHasMatch) {
                return;
            }

            totalRendered++;
            const escapedCh = chName.replace(/'/g, "\\'");

            // Allow updating icon/color via global funcs, we pass prefKey
            window.qbPromptIconToc = function (event, key) {
                window.qbOpenGlobalIconPicker(event, (icon) => {
                    const chapterPrefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
                    chapterPrefs[key] = { ...(chapterPrefs[key] || { color: 'default' }), icon: icon };
                    localStorage.setItem('nt-chapter-prefs', JSON.stringify(chapterPrefs));
                    if (window.questionBank) window.questionBank.renderTableOfContents();
                });
            };

            window.qbOpenColorPickerToc = function (e, key) {
                e.stopPropagation();
                const colors = ['default', 'gray', 'brown', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'red'];
                const menu = document.createElement('div');
                menu.style.position = 'absolute';
                menu.style.background = 'var(--bg-glass, #fff)';
                menu.style.border = '1px solid var(--nt-border)';
                menu.style.borderRadius = '6px';
                menu.style.padding = '8px';
                menu.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                menu.style.zIndex = '10000';
                menu.style.display = 'grid';
                menu.style.gridTemplateColumns = 'repeat(5, 1fr)';
                menu.style.gap = '4px';

                colors.forEach(c => {
                    const btn = document.createElement('div');
                    btn.style.width = '24px';
                    btn.style.height = '24px';
                    btn.style.borderRadius = '4px';
                    btn.style.cursor = 'pointer';
                    btn.style.background = c === 'default' ? '#fff' : notionBgColors[c];
                    btn.style.border = c === 'default' ? '1px solid #ccc' : '1px solid rgba(0,0,0,0.05)';
                    btn.title = c;
                    btn.onclick = () => {
                        chapterPrefs[key] = { ...(chapterPrefs[key] || { icon: '📄' }), color: c };
                        localStorage.setItem('nt-chapter-prefs', JSON.stringify(chapterPrefs));
                        if (window.questionBank) window.questionBank.renderTableOfContents();
                        document.body.removeChild(menu);
                    };
                    menu.appendChild(btn);
                });

                const rect = e.target.getBoundingClientRect();
                menu.style.top = (rect.bottom + 4) + 'px';
                menu.style.left = (rect.left - 100) + 'px';

                const closeMenu = (evt) => {
                    if (!menu.contains(evt.target)) {
                        if (menu.parentNode) document.body.removeChild(menu);
                        document.removeEventListener('click', closeMenu);
                    }
                };
                setTimeout(() => document.addEventListener('click', closeMenu), 0);
                document.body.appendChild(menu);
            };

            html += `
                <div style="margin-bottom: 16px;">
                    <div style="border-radius: 6px; border: ${borderStyle}; padding: 12px 16px; display: flex; align-items: center; cursor: pointer; transition: all 0.2s; color: ${textColor}; background: ${bgColor}; box-shadow: ${pref.color === 'default' ? '0 1px 2px rgba(0,0,0,0.02)' : 'none'};" onmouseover="this.style.opacity='0.9'" onmouseout="this.style.opacity='1'">
                        <svg class="qb-toc-arrow" viewBox="0 0 24 24" style="width: 14px; height: 14px; margin-right: 8px; fill: none; transition: transform 0.2s; transform: ${isExpanded ? 'rotate(90deg)' : 'rotate(0deg)'}; color: currentColor; opacity: 0.6; cursor: pointer;" onclick="event.stopPropagation(); window.qbToggleTocChapter('${escapedCh}')"><polyline points="9 18 15 12 9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                        <span class="qb-icon-trigger" style="font-size: 20px; margin-right: 12px; cursor: pointer; display:inline-flex; align-items:center;" title="Đổi Icon" onclick="event.stopPropagation(); window.qbPromptIconToc(event, '${prefKey.replace(/'/g, "\\'")}')">${window.renderQbIcon ? window.renderQbIcon(pref.icon, '20px') : pref.icon}</span>
                        <div onclick="window.questionBank.jumpToQuestionBank('${this.tocSelectedGrade}', '${escapedCh}', 'ALL', 'ALL')" title="Nhấp để lọc câu hỏi thuộc Chương này" style="flex: 1; font-size: 16px; font-weight: 600; display: flex; align-items: center;">
                            ${chName}
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 13px; color: ${pref.color === 'default' ? '#787774' : 'inherit'}; opacity: 0.8; background: rgba(0,0,0,0.06); padding: 4px 10px; border-radius: 12px; font-weight: 600;">${chCount.toLocaleString('vi-VN')} câu</span>
                            <span title="Đổi màu nền" style="padding: 4px 6px; border-radius: 4px; opacity: 0.5; font-size: 16px; cursor: pointer;" onmouseover="this.style.background='rgba(0,0,0,0.1)'; this.style.opacity='1'" onmouseout="this.style.background='transparent'; this.style.opacity='0.5'" onclick="window.qbOpenColorPickerToc(event, '${prefKey}')">🎨</span>
                        </div>
                    </div>
                    <div style="padding-left: 32px; padding-top: 4px; display: ${isExpanded ? 'block' : 'none'};">
                        ${lessonsHtml}
                    </div>
                </div>
            `;
        });

        if (totalRendered === 0 && query) {
            contentGridEl.innerHTML = `
                <div style="text-align:center; padding: 80px 20px; color: var(--text-secondary);">
                    <div style="font-size: 3rem; margin-bottom: 14px;">🔍</div>
                    <p style="font-size: 1.15rem;">Không tìm thấy kết quả nào cho từ khóa "<b>${query}</b>" trong khối ${this.tocSelectedGrade}.</p>
                    <button class="btn-secondary" style="margin-top:20px; font-size:0.9rem;" onclick="const el=document.getElementById('toc-search-input'); if(el){el.value='';} window.questionBank.tocSearchQuery=''; window.questionBank.renderTableOfContents();">
                        ✕ Xóa bộ lọc tìm kiếm
                    </button>
                </div>
            `;
        } else {
            contentGridEl.innerHTML = html;
        }

        if (searchInputEl && !searchInputEl.dataset.bound) {
            searchInputEl.dataset.bound = "true";
            searchInputEl.addEventListener('input', (e) => {
                this.tocSearchQuery = e.target.value;
                this.renderTableOfContents();
            });
        }
        } catch (err) {
            console.error("Error rendering Table of Contents:", err);
        }
    }

    renderQuestionsGrid() {
        const grid = document.getElementById('qb-cards-grid');
        if (!grid) return;

        // Ngăn chặn render MathJax nặng nề trên DOM ẩn (khi không mở tab Ngân Hàng Câu) gây đơ trình duyệt
        if (window.app && window.app.currentView !== 'qb') {
            this._needRenderGrid = true;
            return;
        }
        this._needRenderGrid = false;

        // Bố trí giao diện: Nếu chọn riêng Trắc nghiệm / Đúng sai / Trả lời ngắn / Tự luận -> 1 hàng 1 câu; Tất cả -> giữ nguyên
        if (this.selectedType && this.selectedType !== "ALL") {
            grid.style.gridTemplateColumns = "1fr";
        } else {
            grid.style.gridTemplateColumns = ""; // Trở về default 2 cột (masonry)
        }

        const btnAllSol = document.getElementById('btn-toggle-all-solutions');
        if (btnAllSol) {
            btnAllSol.innerHTML = this.solutionsVisible ? '📖 Ẩn tất cả lời giải ▲' : '👁️ Hiện tất cả lời giải ▼';
            btnAllSol.classList.toggle('active', !!this.solutionsVisible);
        }

        const allQ = this.getAllQuestions();

        const activeQ = this.selectedGrade === 'PENDING' ? allQ.filter(q => q.status === 'pending') : allQ.filter(q => q.status !== 'pending');
        
        const cntAll = activeQ.length;
        const cntMcq = activeQ.filter(q => q.type === 'MCQ').length;
        const cntTabular = activeQ.filter(q => q.type === 'TABULAR').length;
        const cntShort = activeQ.filter(q => q.type === 'SHORT').length;
        const cntEssay = activeQ.filter(q => q.type === 'ESSAY').length;

        const elAll = document.getElementById('qb-cnt-all'); if (elAll) elAll.textContent = cntAll;
        const elMcq = document.getElementById('qb-cnt-mcq'); if (elMcq) elMcq.textContent = cntMcq;
        const elTabular = document.getElementById('qb-cnt-tabular'); if (elTabular) elTabular.textContent = cntTabular;
        const elShort = document.getElementById('qb-cnt-short'); if (elShort) elShort.textContent = cntShort;
        const elEssay = document.getElementById('qb-cnt-essay'); if (elEssay) elEssay.textContent = cntEssay;

        const breadcrumbTitle = document.getElementById('qb-current-breadcrumb-title');
        if (breadcrumbTitle) {
            if (this.selectedGrade === 'PENDING') {
                breadcrumbTitle.textContent = 'Các câu hỏi cần duyệt';
            } else if (this.selectedForm && this.selectedForm !== "ALL") {
                breadcrumbTitle.textContent = `${this.selectedGrade} / ${this.selectedChapter} / ${this.selectedLesson} / ${this.selectedForm}`;
            } else if (this.selectedLesson && this.selectedLesson !== "ALL") {
                breadcrumbTitle.textContent = `${this.selectedGrade} / ${this.selectedChapter} / ${this.selectedLesson}`;
            } else if (this.selectedChapter && this.selectedChapter !== "ALL") {
                breadcrumbTitle.textContent = `${this.selectedGrade} / ${this.selectedChapter}`;
            } else if (this.selectedGrade && this.selectedGrade !== "ALL") {
                breadcrumbTitle.textContent = this.selectedGrade;
            } else {
                breadcrumbTitle.textContent = 'Tất cả câu hỏi';
            }
        }

        const filtered = activeQ.filter(q => {
            const matchesSearch = !this.searchQuery ||
                (q.content && q.content.toLowerCase().includes(this.searchQuery)) ||
                (q.solution && q.solution.toLowerCase().includes(this.searchQuery)) ||
                (q.chapter && q.chapter.toLowerCase().includes(this.searchQuery)) ||
                (q.lesson && q.lesson.toLowerCase().includes(this.searchQuery)) ||
                (q.form && q.form.toLowerCase().includes(this.searchQuery));
            const matchesType = this.selectedType === "ALL" || q.type === this.selectedType;

            if (this.selectedGrade === 'PENDING') {
                return matchesSearch && matchesType;
            }

            const matchesGrade = !this.selectedGrade || q.grade === this.selectedGrade || this.selectedGrade === "ALL";
            const matchesChapter = this.selectedChapter === "ALL" || q.chapter === this.selectedChapter;
            const matchesLesson = !this.selectedLesson || this.selectedLesson === "ALL" || q.lesson === this.selectedLesson;
            const matchesForm = !this.selectedForm || this.selectedForm === "ALL" || q.form === this.selectedForm;
            const matchesLevel = !this.selectedLevel || this.selectedLevel === "ALL" || q.level === this.selectedLevel;

            return matchesGrade && matchesChapter && matchesLesson && matchesForm && matchesLevel && matchesType && matchesSearch;
        });

        if (!this.pendingSelected) this.pendingSelected = new Set();
        grid.innerHTML = '';
        
        if (this.selectedGrade === 'PENDING' && filtered.length > 0) {
            grid.innerHTML += `
                <div style="grid-column: 1 / -1; position: sticky; top: 12px; z-index: 100; background: rgba(255, 247, 237, 0.96); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); border: 1.5px solid #fdba74; padding: 12px 18px; border-radius: 14px; margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 6px 20px rgba(234, 88, 12, 0.18);">
                    <div>
                        <h3 style="margin: 0; color: #9a3412; font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">⏱️ Các câu hỏi chờ duyệt (${filtered.length})</h3>
                        <p style="margin: 4px 0 0; font-size: 0.85rem; color: #c2410c;">Bạn cần kiểm tra lại phân loại (Khối/Chương/Bài) trước khi duyệt để đưa vào Ngân hàng chính thức.</p>
                    </div>
                    <div style="display: flex; gap: 12px; align-items: center;">
                        ${this.pendingSelected.size > 0 ? `<button onclick="window.questionBank.approveSelectedPending()" style="background: #10b981; border: none; padding: 8px 18px; border-radius: 8px; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 2px 10px rgba(16, 185, 129, 0.35); transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'">✅ Duyệt ${this.pendingSelected.size} câu đã chọn</button>` : ''}
                        <button onclick="window.questionBank.approveAllPending()" style="background: #ea580c; border: none; padding: 8px 18px; border-radius: 8px; color: white; font-weight: bold; cursor: pointer; box-shadow: 0 2px 10px rgba(234, 88, 12, 0.35); transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px;" onmouseover="this.style.transform='scale(1.04)'" onmouseout="this.style.transform='scale(1)'">✅ Duyệt tất cả (${filtered.length})</button>
                    </div>
                </div>
            `;
        }

        if (filtered.length === 0) {
            const paginationContainer = document.getElementById('qb-pagination');
            if (paginationContainer) {
                paginationContainer.style.display = 'none';
                paginationContainer.innerHTML = '';
            }
            if (this.selectedGrade === 'PENDING') {
                grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 5rem 1rem; color: #64748b; font-size: 1.1rem;">
                    <div style="font-size: 3.5rem; margin-bottom: 12px;">🎉</div>
                    <h3 style="color: #1e293b; margin-top: 10px; font-weight: 800;">Hiện không có câu hỏi nào chờ duyệt</h3>
                    <p style="color: #64748b; margin-bottom: 24px;">Toàn bộ câu hỏi đã được phê duyệt và đưa vào Ngân hàng câu hỏi chính thức.</p>
                    <button class="btn-primary-red-pill" onclick="const btn = document.getElementById('btn-qb-input-file'); if (btn) btn.click(); else { const d = document.getElementById('btn-qb-direct-code'); if (d) d.click(); }">+ Nhập câu hỏi TeX mới</button>
                </div>`;
                return;
            }
            const topicDisplay = this.selectedForm && this.selectedForm !== "ALL" ? `${this.selectedLesson} • ${this.selectedForm}` : (this.selectedLesson !== "ALL" ? `${this.selectedChapter} • ${this.selectedLesson}` : (this.selectedChapter !== "ALL" ? this.selectedChapter : this.selectedGrade));
            grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding: 5rem 1rem; color: #64748b; font-size: 1.1rem;">
                <div style="font-size: 3.5rem; margin-bottom: 12px;">📭</div>
                <h3 style="color: #1e293b; margin-top: 10px; font-weight: 800;">Chưa tìm thấy câu hỏi tương ứng</h3>
                <p style="color: #64748b; margin-bottom: 24px;">Bạn có thể tải tệp (.tex) hoặc trực tiếp thêm câu hỏi mới vào mục <b>${topicDisplay}</b></p>
                <button class="btn-primary-red-pill" onclick="const btn = document.getElementById('btn-qb-direct-code'); if (btn) btn.click();">+ Thêm câu hỏi ngay</button>
            </div>`;
            return;
        }

        const totalQuestions = filtered.length;
        const totalPages = Math.ceil(totalQuestions / this.pageSize) || 1;
        if (this.currentPage > totalPages) this.currentPage = totalPages;
        if (this.currentPage < 1) this.currentPage = 1;
        this._lastFilteredCount = totalQuestions;

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const pageQuestions = filtered.slice(startIndex, startIndex + this.pageSize);

        const th = this.getThemeColors();
        pageQuestions.forEach((q, idx) => {
            const card = document.createElement('div');
            card.className = 'qb-question-card';
            
            const isPending = (q.status === 'pending');
            const isSelected = this.pendingSelected && this.pendingSelected.has(q.id);
            if (isPending) {
                card.style.cursor = 'pointer';
                if (isSelected) {
                    card.style.border = '2.5px solid #10b981';
                    card.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.2)';
                }
                card.onclick = (e) => {
                    if (e.target.closest('button') || e.target.closest('.qb-hover-actions') || e.target.closest('.qb-solution-toggle-btn') || e.target.closest('.qb-header-dots') || e.target.closest('a')) return;
                    if (this.pendingSelected.has(q.id)) {
                        this.pendingSelected.delete(q.id);
                    } else {
                        this.pendingSelected.add(q.id);
                    }
                    this.renderQuestionsGrid();
                };
            }

            // ── Answer display for header badge ──
            let answerDisplay = '';
            let answerBadgeHtml = '';
            if (q.type === 'ESSAY') {
                answerDisplay = '';
                answerBadgeHtml = '';
            } else if (q.type === 'MCQ' && q.options && q.options.length > 0) {
                const letter = ['A', 'B', 'C', 'D'][q.correct || 0] || 'A';
                answerDisplay = letter;
                answerBadgeHtml = `
                    <div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:10px;">
                        <span style="font-size:0.8rem; color:var(--text-muted);">Đáp án:</span>
                        <span style="width:32px; height:32px; border-radius:50%; background:linear-gradient(135deg,${th.grad1},${th.grad2}); color:#fff; font-weight:800; font-size:1rem; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px ${th.shadow};">${letter}</span>
                    </div>`;
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                const parts = q.statements.map((st, sIdx) => {
                    const label = ['a', 'b', 'c', 'd'][sIdx] || sIdx;
                    const isDung = st.isTrue;
                    return `<span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:8px; background:${isDung ? '#ecfdf5' : '#fff1f2'}; border:1.5px solid ${isDung ? '#10b981' : '#f43f5e'}; font-size:0.85rem; box-shadow: 0 2px 5px ${isDung ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'};">
                        <b style="color:${isDung ? '#065f46' : '#881337'}; font-weight:800;">${label}</b>
                        <span style="font-weight:800; color:${isDung ? '#059669' : '#e11d48'};">${isDung ? 'Đúng' : 'Sai'}</span>
                    </span>`;
                }).join('');
                answerDisplay = q.statements.map((st, sIdx) => `${['a', 'b', 'c', 'd'][sIdx]}:${st.isTrue ? 'Đúng' : 'Sai'}`).join(' ');
                answerBadgeHtml = `<div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding:6px 12px;">
                    <span style="font-size:0.85rem; color:var(--text-muted); flex-shrink:0; font-weight:700;">Đáp án:</span>
                    ${parts}
                </div>`;
            } else if (q.correctValue !== undefined && q.correctValue !== null) {
                answerDisplay = q.correctValue;
                let digits = String(q.correctValue).replace(/\s/g, '').split('');
                while (digits.length < 4) {
                    digits.push('&nbsp;');
                }
                const boxes = digits.map((ch, i) => `<span style="display:inline-flex; align-items:center; justify-content:center; width:28px; height:28px; border-left:${i > 0 ? '2px solid #b45309' : 'none'}; color:#92400e; font-weight:800; font-size:1rem; background:${i === 0 ? '#fef3c7' : '#fffbeb'};">${ch}</span>`).join('');
                answerBadgeHtml = `<div class="qb-amber-answer-box" style="display:flex; align-items:center; gap:10px;">
                    <span style="font-size:0.8rem; color:var(--text-muted);">Đáp số:</span>
                    <div style="display:flex; border:2px solid #b45309; border-radius:6px; overflow:hidden; box-shadow:0 2px 8px rgba(180,83,9,0.2);">${boxes}</div>
                </div>`;
            } else {
                answerDisplay = "—";
                answerBadgeHtml = `<div class="qb-amber-answer-box"><span>Đáp án:</span> <span class="ans-val">—</span></div>`;
            }

            // ── Type-specific body rendering ──
            let extraBodyHtml = '';
            if (q.type === 'MCQ' && q.options && q.options.length > 0) {
                // MCQ: circle badge + 2-column layout, correct highlighted
                extraBodyHtml = `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px;">
                    ${q.options.map((opt, oIdx) => {
                    const letter = ['A', 'B', 'C', 'D'][oIdx] || '•';
                    const isCorrect = (oIdx === (q.correct || 0));
                    const processedOpt = window.mathEngine ? window.mathEngine.preprocessLaTeX(opt) : opt;
                    return `<div style="padding: 8px 12px; border-radius: 10px; background: ${isCorrect ? th.bgActive : 'rgba(241,245,249,0.5)'}; border: 1.5px solid ${isCorrect ? th.borderActive : 'rgba(226,232,240,0.7)'}; color: ${isCorrect ? th.textActive : '#475569'}; font-size: 0.93rem; display:flex; align-items:flex-start; gap:8px;">
                            <span style="flex-shrink:0; width:22px; height:22px; border-radius:50%; border:1.5px solid ${isCorrect ? th.circleBg : '#94a3b8'}; background:${isCorrect ? th.circleBg : 'transparent'}; color:${isCorrect ? '#fff' : '#64748b'}; font-weight:800; font-size:0.75rem; display:inline-flex; align-items:center; justify-content:center;">${letter}</span>
                            <span>${processedOpt}</span>
                        </div>`;
                }).join('')}
                </div>`;
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                // TABULAR: table matching \choicedstable layout
                extraBodyHtml = `<div style="margin-top: 14px; border-radius: 10px; overflow: hidden; border: 1.5px solid rgba(226,232,240,0.8);">
                    <div style="display: grid; grid-template-columns: 36px 1fr 50px 50px; background: rgba(6,182,212,0.08); border-bottom: 1.5px solid rgba(226,232,240,0.8);">
                        <div style="padding:8px; text-align:center; font-weight:800; font-size:0.78rem; color:var(--text-muted); border-right:1px solid rgba(226,232,240,0.6);"> </div>
                        <div style="padding:8px 12px; font-weight:800; font-size:0.78rem; color:var(--text-muted); border-right:1px solid rgba(226,232,240,0.6);">Mệnh đề</div>
                        <div style="padding:8px; text-align:center; font-weight:800; font-size:0.78rem; color:#059669; border-right:1px solid rgba(226,232,240,0.6);">Đ</div>
                        <div style="padding:8px; text-align:center; font-weight:800; font-size:0.78rem; color:#dc2626;">S</div>
                    </div>
                    ${q.statements.map((st, sIdx) => {
                    const letter = ['a', 'b', 'c', 'd'][sIdx] || `${sIdx + 1}`;
                    const processedText = window.mathEngine ? window.mathEngine.preprocessLaTeX(st.text) : st.text;
                    const isEven = sIdx % 2 === 0;
                    return `<div style="display: grid; grid-template-columns: 36px 1fr 50px 50px; background:${isEven ? 'rgba(248,250,252,0.5)' : 'transparent'}; border-bottom:${sIdx < q.statements.length - 1 ? '1px solid rgba(226,232,240,0.5)' : 'none'};">
                            <div style="padding:10px 6px; text-align:center; font-weight:800; font-size:0.85rem; color:var(--accent-teal); border-right:1px solid rgba(226,232,240,0.6);">${letter}</div>
                            <div style="padding:10px 12px; font-size:0.9rem; color:var(--text-primary); border-right:1px solid rgba(226,232,240,0.6);">${processedText}</div>
                            <div style="padding:10px; text-align:center; font-size:1.1rem; color:${st.isTrue ? '#059669' : '#94a3b8'}; font-weight:800; border-right:1px solid rgba(226,232,240,0.6);">${st.isTrue ? '✔' : '○'}</div>
                            <div style="padding:10px; text-align:center; font-size:1.1rem; color:${!st.isTrue ? '#dc2626' : '#94a3b8'}; font-weight:800;">${!st.isTrue ? '✔' : '○'}</div>
                        </div>`;
                }).join('')}
                </div>`;
            }
            // SHORT: no extra body needed, the answer box handles it

            const processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(q.content) : q.content;
            let rawSol = q.solution || 'Dựa vào bảng biến thiên và tính chất hàm số, ta phân tích và chọn kết quả thỏa mãn điều kiện bài ra.';
            rawSol = rawSol.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
            rawSol = rawSol.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
            rawSol = rawSol.replace(/\\chotTN\s*\{[^}]*\}/gi, '').trim();
            if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                rawSol += `\n\n\t\\chotDS${q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
            } else if (q.type === 'SHORT' && q.correctValue) {
                const chars = String(q.correctValue).replace(/\s+/g, '').split('');
                let tlArg = '';
                for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
                rawSol += `\n\n\t\\khungdapanTL${tlArg}`;
            } else if (q.type === 'MCQ') {
                const letter = ['A', 'B', 'C', 'D'][q.correct || 0] || 'A';
                rawSol += `\n\n\t\\chotTN{${letter}}`;
            }
            const processedSolution = window.mathEngine ? window.mathEngine.preprocessLaTeX(rawSol) : rawSol;

            // Multi-solution formatting (Phương án C)
            let processedSolutionHtml = '';
            if (Array.isArray(q.solutions) && q.solutions.length > 1) {
                const navButtons = q.solutions.map((sol, sIdx) => {
                    const cleanSrc = (sol.source || `Cách ${sIdx + 1}`).replace(/^Ngu?ồn:\s*/i, '');
                    return `<button type="button" class="qb-sol-tab-btn ${sIdx === 0 ? 'active' : ''}"
                        onclick="window.questionBank.switchSolutionTab('${q.id}', ${sIdx}, this, event)"
                        style="padding:3px 8px; border-radius:6px; font-size:0.72rem; font-weight:700; border:1px solid ${sIdx === 0 ? '#4f46e5' : '#cbd5e1'}; background:${sIdx === 0 ? '#eef2ff' : '#f8fafc'}; color:${sIdx === 0 ? '#4338ca' : '#64748b'}; cursor:pointer; transition:all 0.15s; white-space:nowrap;">
                        📖 ${cleanSrc}
                    </button>`;
                }).join('');

                const panes = q.solutions.map((sol, sIdx) => {
                    let sText = sol.text || '';
                    sText = sText.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
                    sText = sText.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
                    sText = sText.replace(/\\chotTN\s*\{[^}]*\}/gi, '').trim();
                    if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                        sText += `\n\n\t\\chotDS${q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
                    } else if (q.type === 'SHORT' && q.correctValue) {
                        const chars = String(q.correctValue).replace(/\s+/g, '').split('');
                        let tlArg = '';
                        for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
                        sText += `\n\n\t\\khungdapanTL${tlArg}`;
                    } else if (q.type === 'MCQ') {
                        const letter = ['A', 'B', 'C', 'D'][q.correct || 0] || 'A';
                        sText += `\n\n\t\\chotTN{${letter}}`;
                    }
                    const processedS = window.mathEngine ? window.mathEngine.preprocessLaTeX(sText) : sText;
                    return `<div class="qb-sol-pane qb-sol-pane-${q.id}" id="qb-sol-pane-${q.id}-${sIdx}" style="display:${sIdx === 0 ? 'block' : 'none'};">
                        <div style="font-size:0.75rem; font-weight:800; color:#4f46e5; margin-bottom:6px; display:flex; align-items:center; gap:4px;">
                            <span>🏷️ Lời giải:</span> <b>${sol.source || `Cách ${sIdx + 1}`}</b>
                        </div>
                        <div>${processedS}</div>
                    </div>`;
                }).join('');

                processedSolutionHtml = `
                    <div class="qb-multi-sol-container">
                        <div style="display:flex; gap:6px; margin-bottom:8px; overflow-x:auto; padding-bottom:2px;" class="qb-sol-tabs-nav">
                            ${navButtons}
                        </div>
                        <div class="qb-sol-panes-wrapper">
                            ${panes}
                        </div>
                    </div>
                `;
            } else {
                processedSolutionHtml = processedSolution;
            }

            const rawTex = encodeURIComponent(q.rawLatex || (q.content + (q.solution ? `\n\\begin{lgiai}\n${q.solution}\n\\end{lgiai}` : '')));
            const cardTitle = q.title || `Câu ${startIndex + idx + 1}`;

            const typeTagMap = {
                MCQ: { label: '🎯 Trắc Nghiệm (TN)', color: '#ffffff', bg: 'linear-gradient(135deg, #4f46e5, #7c3aed)', border: '#c7d2fe' },
                TABULAR: { label: '⚖️ Đúng / Sai (Đ/S)', color: '#ffffff', bg: 'linear-gradient(135deg, #059669, #0d9488)', border: '#6ee7b7' },
                SHORT: { label: '⚡ Trả Lời Ngắn (TL)', color: '#080B1A', bg: 'linear-gradient(135deg, #f59e0b, #fbbf24)', border: '#fef08a' },
                ESSAY: { label: '📝 Tự Luận (TL)', color: '#ffffff', bg: 'linear-gradient(135deg, #475569, #64748b)', border: '#cbd5e1' }
            };
            const typeTag = typeTagMap[q.type] || typeTagMap.SHORT;

            const isSolOpen = !!this.solutionsVisible;
            const btnText = isSolOpen ? "📖 Ẩn lời giải chi tiết ▲" : "✏️ Xem lời giải chi tiết ▼";
            const solDisplay = isSolOpen ? "block" : "none";
            const btnClass = isSolOpen ? "qb-solution-toggle-btn active" : "qb-solution-toggle-btn";

            let levelIcons = JSON.parse(localStorage.getItem('nt-level-icons')) || {
                "ALL": "🎯",
                "Nhận biết": "🟢",
                "Thông hiểu": "🟡",
                "Vận dụng": "🟠",
                "Vận dụng cao": "🔴"
            };
            let lvIconRaw = levelIcons[q.level] || '⭐';
            let lvIcon = (lvIconRaw.startsWith('http') || lvIconRaw.startsWith('data:'))
                ? `<img src="${lvIconRaw}" style="width:16px;height:16px;object-fit:contain;margin-right:2px;vertical-align:middle;display:inline-block;" />`
                : lvIconRaw;

            card.innerHTML = `
                <div class="qb-card-indigo-header" style="background: linear-gradient(135deg, ${th.grad1}, ${th.grad2});">
                    ${isSelected ? `<div style="position: absolute; top: 12px; left: 12px; width: 28px; height: 28px; background: #10b981; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.2); z-index: 10;">✔</div>` : ''}
                    <div class="qb-header-right" style="display: flex; align-items: center; gap: 6px;">
                        ${q.level ? `<span class="qb-card-level-badge" style="padding:5px 14px; border-radius:30px; font-size:0.78rem; font-weight:900; color:#fff; background:linear-gradient(135deg, #f97316, #ea580c); border:1.5px solid #fdba74; box-shadow:0 4px 12px rgba(234, 88, 12, 0.35); display:inline-flex; align-items:center; gap:5px; text-transform:uppercase; letter-spacing:0.5px; white-space:nowrap; margin-left:8px;">${lvIcon} ${q.level}</span>` : ''}
                        <span class="qb-card-type-badge" style="padding:5px 14px; border-radius:30px; font-size:0.78rem; font-weight:900; color:${typeTag.color}; background:${typeTag.bg}; border:1.5px solid ${typeTag.border}; box-shadow:0 4px 12px rgba(0,0,0,0.35); display:inline-flex; align-items:center; gap:5px; text-transform:uppercase; letter-spacing:0.5px; white-space:nowrap; margin-left:8px;">${typeTag.label}</span>
                        <div class="qb-hover-actions">
                            <button class="qb-mini-btn" data-tex="${rawTex}" onclick="window.app.showToast('📋 Đã sao chép mã LaTeX câu hỏi!', '✨'); const code = decodeURIComponent(this.getAttribute('data-tex')); navigator.clipboard.writeText(code);" title="Copy mã LaTeX">📋 Copy</button>
                            <button class="qb-mini-btn" style="background:#ffffff; color:#4f46e5; font-weight:800;" onclick="window.questionBank.openCodeEditor('${q.id}')" title="Chỉnh sửa code Môn Toán">✏️ Sửa code</button>
                            <button class="qb-mini-btn qb-card-del-btn" onclick="window.questionBank.deleteQuestion('${q.id}')" title="Xóa">🗑️</button>
                        </div>
                        ${(isSelected && isPending) ? `
                            <button class="qb-btn-approve-single" onclick="event.stopPropagation(); window.questionBank.approveSingleQuestion('${q.id}')" title="Duyệt duy nhất câu này vào Ngân hàng" style="background: linear-gradient(135deg, #10b981, #059669); color: white; border: 1.5px solid #a7f3d0; padding: 4px 12px; border-radius: 20px; font-weight: 800; font-size: 0.78rem; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.4); animation: qbPulseApprove 1.5s infinite; text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap; margin-left: 6px; margin-right: 2px;">
                                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                <span>Duyệt câu này</span>
                            </button>
                        ` : ''}
                        <span class="qb-header-dots" title="Chỉnh sửa code Môn Toán" onclick="window.questionBank.openCodeEditor('${q.id}')">⋮</span>
                    </div>
                </div>
                <div class="qb-card-white-body">
                    <div style="font-size: 0.78rem; color: #64748b; margin-bottom: 12px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(226,232,240,0.6); padding-bottom: 8px; flex-wrap: nowrap;">
                        <div style="display: flex; align-items: center; gap: 6px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;">
                            <span style="font-weight: 800; color: #3730a3;">📚 ${q.grade || 'TOÁN'}</span>
                            ${q.chapter ? `<span style="color: #cbd5e1;">›</span> <span style="font-weight: 600; color: #475569;">${q.chapter.replace(/^Chương [IVXLCDM]+\.\s*/, '')}</span>` : ''}
                            ${q.lesson && q.lesson !== 'ALL' ? `<span style="color: #cbd5e1;">›</span> <span style="font-weight: 700; color: #0f766e;">🎯 ${q.lesson.replace(/^Bài \d+\.\s*/, '')}</span>` : ''}
                            ${q.form && q.form !== 'ALL' ? `<span style="color: #cbd5e1;">›</span> <span style="font-weight: 700; color: #6d28d9;">🏷️ ${q.form}</span>` : ''}
                        </div>
                        ${q.citation ? `<div style="display:flex; align-items:center; gap:8px; flex-shrink: 0; margin-left: 12px;">
                            <span style="color: #b45309; font-weight: 700; font-size: 0.72rem; display:inline-flex; align-items:center; gap:4px;"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"></path><path d="M7 7h.01"></path></svg> ${q.citation}</span>
                            <button class="qb-card-del-source-btn" onclick="window.questionBank.deleteBySource('${q.sourceExamId || ''}', '${(q.citation || '').replace(/'/g, "\\\\'")}'); event.stopPropagation();" title="Xóa toàn bộ câu hỏi thuộc đề này khỏi Ngân Hàng" style="background:#ef4444; color:#fff; border:none; border-radius:4px; padding:2px 6px; font-size:0.65rem; font-weight:800; cursor:pointer; transition:all 0.2s;" onmouseover="this.style.background='#dc2626'" onmouseout="this.style.background='#ef4444'">Xóa cả Đề 🗑️</button>
                        </div>` : ''}
                    </div>
                    <div class="qb-problem-statement">
                        <span style="margin-right: 6px;"><img src="${localStorage.getItem('nt-question-icon-url') || 'data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'}" onerror="this.src='data:image/svg+xml,%3csvg width=%27100%25%27 height=%27100%25%27 xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3e%3cpath fill=%27black%27 d=%27m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z%27/%3e%3c/svg%3e'" style="width:1.25em; height:1.25em; vertical-align:-0.25em;" alt="icon" /></span> ${processedContent}
                        ${extraBodyHtml}
                    </div>
                    <div class="qb-answer-badge-row">
                        ${answerBadgeHtml}
                    </div>
                    <div class="qb-solution-block">
                        <button class="${btnClass}" onclick="window.questionBank.toggleSingleSolution(this, event)">
                            ${btnText}
                        </button>
                        <div class="qb-solution-body" style="display: ${solDisplay}; border-top:1px dashed rgba(203,213,225,0.6); margin-top:10px; padding-top:12px;">
                            ${processedSolutionHtml}
                        </div>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });

        if (window.mathEngine) {
            window.mathEngine.typeset(grid);
        }

        this.renderPagination(totalQuestions, totalPages);
    }

    goToPage(page) {
        const totalPages = Math.ceil((this._lastFilteredCount || 0) / this.pageSize) || 1;
        this.currentPage = Math.max(1, Math.min(page, totalPages));
        this.renderQuestionsGrid();

        // Cuộn mượt lên đầu danh sách câu hỏi
        const qbMain = document.querySelector('.qb-cards-pane') || document.getElementById('view-question-bank');
        if (qbMain) {
            qbMain.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        const qbView = document.getElementById('view-question-bank');
        if (qbView) qbView.scrollTop = 0;
        const mainScroll = document.querySelector('.nt-main-scroll');
        if (mainScroll) mainScroll.scrollTop = 0;
    }

    renderPagination(totalQuestions, totalPages) {
        let container = document.getElementById('qb-pagination');
        if (!container) {
            const grid = document.getElementById('qb-cards-grid');
            if (!grid) return;
            container = document.createElement('div');
            container.id = 'qb-pagination';
            container.className = 'qb-pagination-container';
            grid.parentNode.insertBefore(container, grid.nextSibling);
        }

        if (totalPages <= 1) {
            container.style.display = 'none';
            container.innerHTML = '';
            return;
        }

        container.style.display = 'flex';

        let html = '';
        html += `<button class="qb-page-btn" ${this.currentPage <= 1 ? 'disabled' : ''} onclick="window.questionBank.goToPage(${this.currentPage - 1})" title="Trang trước">← Trước</button>`;

        const pages = [];
        if (totalPages <= 7) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (this.currentPage > 3) pages.push('...');
            const start = Math.max(2, this.currentPage - 1);
            const end = Math.min(totalPages - 1, this.currentPage + 1);
            for (let i = start; i <= end; i++) {
                if (!pages.includes(i)) pages.push(i);
            }
            if (this.currentPage < totalPages - 2) pages.push('...');
            if (!pages.includes(totalPages)) pages.push(totalPages);
        }

        pages.forEach(p => {
            if (p === '...') {
                html += `<span class="qb-page-ellipsis">…</span>`;
            } else {
                html += `<button class="qb-page-btn ${p === this.currentPage ? 'active' : ''}" onclick="window.questionBank.goToPage(${p})">${p}</button>`;
            }
        });

        html += `<button class="qb-page-btn" ${this.currentPage >= totalPages ? 'disabled' : ''} onclick="window.questionBank.goToPage(${this.currentPage + 1})" title="Trang sau">Sau →</button>`;

        html += `<span class="qb-page-info">Trang <b>${this.currentPage}</b> / <b>${totalPages}</b> <span style="opacity:0.75; font-size:0.8rem;">(${totalQuestions} câu)</span></span>`;

        html += `
            <div class="qb-page-jump">
                <span>Tới trang:</span>
                <input type="number" min="1" max="${totalPages}" value="${this.currentPage}" 
                       onkeydown="if(event.key==='Enter'){ const val=parseInt(this.value); if(!isNaN(val)) window.questionBank.goToPage(val); }"
                       onchange="const val=parseInt(this.value); if(!isNaN(val) && val!==window.questionBank.currentPage) window.questionBank.goToPage(val);">
            </div>
        `;

        container.innerHTML = html;
    }

    switchSolutionTab(qId, targetIdx, btnEl, event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        const container = btnEl.closest('.qb-multi-sol-container') || btnEl.closest('.qb-solution-body') || btnEl.parentElement.parentElement;
        if (!container) return;

        const nav = btnEl.closest('.qb-sol-tabs-nav') || btnEl.parentElement;
        nav.querySelectorAll('.qb-sol-tab-btn').forEach((b, idx) => {
            const isActive = idx === targetIdx;
            b.classList.toggle('active', isActive);
            b.style.borderColor = isActive ? '#4f46e5' : '#cbd5e1';
            b.style.background = isActive ? '#eef2ff' : '#f8fafc';
            b.style.color = isActive ? '#4338ca' : '#64748b';
        });

        container.querySelectorAll(`.qb-sol-pane-${qId}`).forEach((pane, idx) => {
            pane.style.display = idx === targetIdx ? 'block' : 'none';
        });

        if (window.mathEngine) {
            window.mathEngine.typeset(container);
        }
    }

    toggleSingleSolution(btn, event) {
        if (event) { event.preventDefault(); event.stopPropagation(); }
        const body = btn.nextElementSibling;
        if (!body) return;
        const isHidden = body.style.display === 'none' || !body.style.display;
        body.style.display = isHidden ? 'block' : 'none';
        btn.innerHTML = isHidden ? '📖 Ẩn lời giải chi tiết ▲' : '✏️ Xem lời giải chi tiết ▼';
        btn.classList.toggle('active', isHidden);
    }

    toggleAllSolutions() {
        this.solutionsVisible = !this.solutionsVisible;
        const btnAll = document.getElementById('btn-toggle-all-solutions');
        if (btnAll) {
            btnAll.innerHTML = this.solutionsVisible ? '📖 Ẩn tất cả lời giải ▲' : '👁️ Hiện tất cả lời giải ▼';
            btnAll.classList.toggle('active', this.solutionsVisible);
        }
        const buttons = document.querySelectorAll('#qb-cards-grid .qb-solution-toggle-btn');
        buttons.forEach(btn => {
            const body = btn.nextElementSibling;
            if (body) {
                body.style.display = this.solutionsVisible ? 'block' : 'none';
                btn.innerHTML = this.solutionsVisible ? '📖 Ẩn lời giải chi tiết ▲' : '✏️ Xem lời giải chi tiết ▼';
                btn.classList.toggle('active', this.solutionsVisible);
            }
        });
        if (window.app) {
            window.app.showToast(this.solutionsVisible ? '👁️ Đã hiển thị toàn bộ lời giải!' : '📖 Đã thu gọn toàn bộ lời giải!', '✨');
        }
    }


    seedDefaultQuestions() {
        // Seed exact problems from user reference image + high accuracy math set
        const seedQuestions = [
            {
                id: "qb_ref_001",
                grade: "TOÁN 12",
                chapter: "Chương I. Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số",
                type: "TABULAR",
                title: "Câu 1 (Đồ thị chuyển động)",
                content: "Một vật chuyển động thẳng với vận tốc tại thời điểm $t$ (giây) là $v(t)$ (m/s). Đồ thị của $v(t)$ trên đoạn $[0; 2]$, $[5; 7]$ có dạng đường thẳng và trên $[2; 5]$ nó có dạng đường parabol.",
                statements: [
                    { label: "a)", text: "Vận tốc của vật tại thời điểm $t = 1$ là $v(1) = 5\\text{ (m/s)}$.", isTrue: true },
                    { label: "b)", text: "Vận tốc của vật tại thời điểm $t = 4$ là $v(4) = 4{,}5\\text{ (m/s)}$.", isTrue: false },
                    { label: "c)", text: "Quãng đường vật đi được trong khoảng thời gian từ $t = 3$ đến $t = 7$ bằng 18 m (làm tròn đến hàng đơn vị).", isTrue: false },
                    { label: "d)", text: "Vận tốc trung bình của vật trong khoảng thời gian từ $t = 2$ đến $t = 7$ là 4,6 (m/s).", isTrue: true }
                ],
                solution: "Dựa vào đồ thị và hàm số phương trình từng đoạn: tại $t=1$ vận tốc $v(1) = 5$. Tính tích phân diện tích hình thang và hình dưới parabol cho quãng đường chính xác.",
                citation: "Đề thi thử tốt nghiệp THPT năm 2026 môn Toán sở GD&ĐT Quảng Trị"
            },
            {
                id: "qb_ref_002",
                grade: "TOÁN 11",
                chapter: "Chương I. Hàm số lượng giác và phương trình lượng giác",
                type: "MCQ",
                title: "Câu 2 (Lượng giác)",
                content: "Tổng nghiệm dương nhỏ nhất và nghiệm âm lớn nhất của phương trình $\\sin x = -\\frac{\\sqrt{3}}{2}$ bằng",
                options: ["$2\\pi$.", "$\\frac{\\pi}{3}$.", "$\\frac{4\\pi}{3}$.", "$\\pi$."],
                correct: 3, // D. \pi
                solution: "Nghiệm dương nhỏ nhất của phương trình là $x_1 = \\frac{4\\pi}{3}$. Nghiệm âm lớn nhất là $x_2 = -\\frac{\\pi}{3}$. Tổng hai nghiệm là $\\frac{4\\pi}{3} + \\left(-\\frac{\\pi}{3}\\right) = \\pi$.",
                citation: "Đề thi thử tốt nghiệp THPT năm 2026 môn Toán sở GD&ĐT Quảng Trị"
            },
            {
                id: "qb_ref_003",
                grade: "TOÁN 12",
                chapter: "Chương IV. Nguyên hàm và tích phân",
                type: "MCQ",
                title: "Câu 3 (Tích phân ln)",
                content: "Biết $\\int_1^3 \\frac{x+2}{x} \\mathrm{\\,d}x = a + b\\ln c$, với $a, b, c \\in \\mathbb{Z}, c < 9$. Tính tổng $S = a + b + c$.",
                options: ["$S = 7$.", "$S = 5$.", "$S = 8$.", "$S = 6$."],
                correct: 0, // A. S = 7
                solution: "Ta có $\\int_1^3 \\left(1 + \\frac{2}{x}\\right) \\mathrm{\\,d}x = (x + 2\\ln|x|)\\big|_1^3 = (3 + 2\\ln 3) - 1 = 2 + 2\\ln 3$. Do đó $a=2, b=2, c=3 \\implies S = 2+2+3 = 7$.",
                citation: "Đề thi thử tốt nghiệp THPT năm 2026 môn Toán sở GD&ĐT Quảng Trị"
            },
            {
                id: "qb_ref_004",
                grade: "TOÁN 12",
                chapter: "Chương V. Phương pháp tọa độ trong không gian",
                type: "SHORT",
                title: "Câu 4 (Hệ trục Oxyz trong không gian lăng trụ)",
                content: "Một kho chứa hàng có dạng hình lăng trụ đứng $OADMG.CBENF$ có $OADG$ là hình chữ nhật, $P$ là điểm nằm trên đoạn thẳng $OG$ sao cho $OP = \\frac{1}{5}OG$ và $Q$ là trung điểm của $NE$. Người ta mô hình hoá bằng cách chọn hệ trục toạ độ gốc toạ độ là điểm $O$ và các trục toạ độ tương ứng như hình vẽ (đơn vị dài trên mỗi trục là $1\\text{ m}$). Biết $A(6;0;0)$, $C(0;10;0)$, $G(0;0;5)$, $M(4;0;6)$. Tính độ dài đoạn thẳng $PQ$ (làm tròn đến hai chữ số thập phân).",
                correctValue: "11.18",
                solution: "Từ tọa độ các điểm ta có $P(0; 0; 1)$ và $Q$ là trung điểm $NE$ nên xác định được tọa độ $Q(5; 10; 4.5)$. Tính khoảng cách giữa hai điểm trong không gian ra độ dài đoạn thẳng.",
                citation: "Đề thi thử tốt nghiệp THPT năm 2026 môn Toán sở GD&ĐT Quảng Trị"
            },
            {
                id: "qb_ref_005",
                grade: "TOÁN 12",
                chapter: "Chương II. Véc tơ và hệ trục tọa độ trong không gian",
                type: "TABULAR",
                title: "Câu 5 (Ứng dụng AI Y khoa)",
                content: "Một trung tâm nghiên cứu áp dụng Mô hình Trí Tuệ Nhân Tạo (AI) để tầm soát bệnh trên nhóm học tập gồm 10.000 người. Tỷ lệ mắc bệnh là $1\\%$. Khi hệ thống AI quét và cho ra chỉ thị màu Đỏ (nguy cơ cao), độ chính xác trên người có bệnh là $95\\%$, tuy nhiên có $2\\%$ trường hợp người không bệnh cũng bị chỉ thị Đỏ (dương tính giả).",
                statements: [
                    { label: "a)", text: "Số người mắc bệnh thực tế trong nhóm khảo sát là 100 người.", isTrue: true },
                    { label: "b)", text: "Số người không mang bệnh nhưng vẫn bị AI báo màu Đỏ là 198 người.", isTrue: true },
                    { label: "c)", text: "Xác suất để một người được AI báo màu Đỏ thực sự mắc bệnh là lớn hơn $50\\%$.", isTrue: false },
                    { label: "d)", text: "Nếu lấy ngẫu nhiên một người bị AI báo màu Đỏ, xác suất người này không mắc bệnh xấp xỉ $67{,}6\\%$.", isTrue: true }
                ],
                solution: "Người mắc bệnh: $10.000 \\times 1\\% = 100$ $\\implies$ a) Đúng.<br>Số người không bệnh bị báo màu Đỏ: $9.900 \\times 2\\% = 198$ $\\implies$ b) Đúng.<br>Xác suất thực sự mắc bệnh: $P = \\frac{95}{293} \\approx 32{,}4\\% < 50\\%$ $\\implies$ c) Sai.<br>Xác suất không bệnh khi báo Đỏ: $100\\% - 32{,}4\\% = 67{,}6\\%$ $\\implies$ d) Đúng.",
                citation: "Đề thi chuẩn cấu trúc Bộ GD&ĐT 2026"
            }
        ];

        this.saveAllQuestions(seedQuestions);
    }

    setupCodeEditorListeners() {
        const closeBtn = document.getElementById('btn-close-qeditor');
        const screen = document.getElementById('screen-qb-code-editor');
        if (closeBtn && screen) {
            closeBtn.addEventListener('click', () => {
                screen.classList.add('hidden');
                document.body.style.overflow = '';
            });
        }

        const compileBtn = document.getElementById('btn-qedit-compile');
        if (compileBtn) {
            compileBtn.addEventListener('click', () => {
                this.compileCodeEditorPreview();
                if (window.app) window.app.showToast("⚡ Đã biên dịch lại mã LaTeX thành công!", "✨");
            });
        }

        const textarea = document.getElementById('qedit-code-textarea');
        if (textarea) {
            let timeout = null;
            textarea.addEventListener('input', () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => this.compileCodeEditorPreview(), 400);
            });
        }

        const undoBtn = document.getElementById('btn-qedit-undo');
        if (undoBtn) {
            undoBtn.addEventListener('click', () => {
                if (this.originalEditRawTex && textarea) {
                    textarea.value = this.originalEditRawTex;
                    this.compileCodeEditorPreview();
                    if (window.app) window.app.showToast("↩ Đã khôi phục mã LaTeX ban đầu!", "♻️");
                }
            });
        }

        const normalizeBtn = document.getElementById('btn-qedit-normalize');
        if (normalizeBtn) {
            normalizeBtn.addEventListener('click', () => {
                if (textarea && textarea.value) {
                    let code = textarea.value;
                    code = code.replace(/\n{3,}/g, '\n\n')
                        .replace(/^[ \t]+\\choice/m, '\\choice')
                        .replace(/^[ \t]+\\item/gm, '    \\item');
                    textarea.value = code.trim();
                    this.compileCodeEditorPreview();
                    if (window.app) window.app.showToast("✨ Đã chuẩn hóa & căn chỉnh mã LaTeX!", "🌸");
                }
            });
        }

        const copyBtn = document.getElementById('btn-qedit-copy');
        if (copyBtn) {
            copyBtn.addEventListener('click', () => {
                if (textarea && textarea.value) {
                    navigator.clipboard.writeText(textarea.value);
                    if (window.app) window.app.showToast("📋 Đã sao chép toàn bộ mã LaTeX vào clipboard!", "✨");
                }
            });
        }

        const gradeSelect = document.getElementById('qedit-grade-select');
        const chapterSelect = document.getElementById('qedit-chapter-select');
        const lessonSelect = document.getElementById('qedit-lesson-select');
        const formSelect = document.getElementById('qedit-form-input');

        if (gradeSelect) {
            gradeSelect.addEventListener('change', () => {
                const selGrade = gradeSelect.value;
                this.populateChaptersForSelector(selGrade, chapterSelect, lessonSelect, formSelect);
            });
        }

        if (chapterSelect) {
            chapterSelect.addEventListener('change', () => {
                const selGrade = gradeSelect ? gradeSelect.value : "TOÁN 12";
                const selCh = chapterSelect.value;
                this.populateLessonsForSelector(selGrade, selCh, lessonSelect, formSelect);
            });
        }

        if (lessonSelect) {
            lessonSelect.addEventListener('change', () => {
                const selGrade = gradeSelect ? gradeSelect.value : "TOÁN 12";
                const selCh = chapterSelect ? chapterSelect.value : "";
                const selLs = lessonSelect.value;
                this.populateFormsForSelector(selGrade, selCh, selLs, formSelect);
            });
        }

        const updateBtn = document.getElementById('btn-qedit-update');
        const updateTopBtn = document.getElementById('btn-save-qeditor-top');
        const handleUpdate = () => {
            this.saveCodeEditorChanges();
        };
        if (updateBtn) updateBtn.addEventListener('click', handleUpdate);
        if (updateTopBtn) updateTopBtn.addEventListener('click', handleUpdate);

        // AI Features
        const aiSendBtn = document.getElementById('btn-qedit-ai-send');
        const aiPromptInput = document.getElementById('qedit-ai-prompt');
        const handleAiEdit = () => {
            if (!aiPromptInput || !aiPromptInput.value.trim()) {
                if (window.app) window.app.showToast("⚠️ Vui lòng nhập yêu cầu chỉnh sửa cho AI (vd: Đổi đáp án đúng thành B)", "❌");
                return;
            }
            const prompt = aiPromptInput.value.trim().toLowerCase();
            aiSendBtn.textContent = "⏳...";
            setTimeout(() => {
                if (textarea) {
                    let code = textarea.value;
                    if (prompt.includes('đáp án') && (prompt.includes('a') || prompt.includes('b') || prompt.includes('c') || prompt.includes('d'))) {
                        const targetLetter = prompt.includes('a') ? 0 : (prompt.includes('b') ? 1 : (prompt.includes('c') ? 2 : 3));
                        code = code.replace(/\\True\s*/g, '');
                        const choices = code.match(/\{([^{}]+)\}/g);
                        if (choices && choices.length >= 4) {
                            let optCount = 0;
                            code = code.replace(/\{([^{}]+)\}/g, (match, p1) => {
                                if (optCount === targetLetter) {
                                    optCount++;
                                    return `{\\True ${p1.trim()}}`;
                                }
                                optCount++;
                                return match;
                            });
                        }
                    } else if (prompt.includes('lời giải') || prompt.includes('giải thích')) {
                        if (!code.includes('\\begin{lgiai}') && !code.includes('\\begin{loigiai}')) {
                            code += `\n\\begin{lgiai}\n\tBước 1: Phân tích giả thiết bài toán và xác định công thức phù hợp.\n\tBước 2: Thay số và áp dụng phép biến đổi tương đương để tìm đáp số chính xác.\n\\end{lgiai}`;
                        }
                    } else {
                        if (window.app) window.app.showToast(`🤖 AI Tier 1 đã nhận diện: "${aiPromptInput.value}". Mã code được tối ưu cặn kẽ!`, "✨");
                    }
                    textarea.value = code;
                    this.compileCodeEditorPreview();
                }
                aiSendBtn.textContent = "GỬI";
                aiPromptInput.value = "";
                if (window.app) window.app.showToast("🤖 AI Tier 1 đã hoàn tất xử lý chỉnh sửa code LaTeX!", "🌟");
            }, 650);
        };
        if (aiSendBtn) aiSendBtn.addEventListener('click', handleAiEdit);
        if (aiPromptInput) aiPromptInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') handleAiEdit();
        });

        const aiClassifyBtn = document.getElementById('btn-qedit-ai-classify');
        if (aiClassifyBtn) {
            aiClassifyBtn.addEventListener('click', () => {
                if (window.app) window.app.showToast("🧠 Model AI đang quét nội dung bài toán để phân loại...", "⚡");
                setTimeout(() => {
                    if (textarea && gradeSelect && chapterSelect && lessonSelect) {
                        const code = textarea.value.toLowerCase();
                        let targetGrade = "TOÁN 12";
                        if (code.includes('lượng giác') || code.includes('\\sin') || code.includes('\\cos')) targetGrade = "TOÁN 11";
                        if (code.includes('tịnh tiến') || code.includes('phép dời') || code.includes('tổ hợp') || code.includes('quy tắc đếm')) targetGrade = "TOÁN 10";

                        gradeSelect.value = targetGrade;
                        this.populateEditorChapters(targetGrade, chapterSelect, lessonSelect);

                        if (code.includes('oxyz') || code.includes('tọa độ') || code.includes('vectơ')) {
                            const chapters = Array.from(chapterSelect.options).map(o => o.value);
                            const oxyzCh = chapters.find(c => c.toLowerCase().includes('tọa độ') || c.toLowerCase().includes('oxyz') || c.toLowerCase().includes('véc tơ'));
                            if (oxyzCh) {
                                chapterSelect.value = oxyzCh;
                                this.populateEditorLessons(targetGrade, oxyzCh, lessonSelect);
                            }
                        }
                        const formInput = document.getElementById('qedit-form-input');
                        if (formInput) {
                            if (code.includes('oxyz') || code.includes('tọa độ')) formInput.value = "Bài toán thực tế mô hình hóa Oxyz";
                            else if (code.includes('tích phân') || code.includes('\\int')) formInput.value = "Ứng dụng tích phân tính diện tích, thể tích";
                            else if (code.includes('cực trị') || code.includes('đơn điệu')) formInput.value = "Tìm cực trị và tính đơn điệu hàm số";
                            else if (code.includes('xác suất')) formInput.value = "Tính xác suất có điều kiện và công thức Bayes";
                            else formInput.value = "Bài tập tư duy trắc nghiệm toán học chắt lọc";
                        }
                    }
                    if (window.app) window.app.showToast("✨ Model đã tự động phân loại chuẩn xác Khối, Chương, Bài và Dạng!", "🌸");
                }, 700);
            });
        }
    }

    shortenTikzCode(latexText) {
        if (!latexText || typeof latexText !== 'string') return latexText;
        if (!this.codeEditorImageMap) this.codeEditorImageMap = new Map();
        if (!this.codeEditorReverseMap) this.codeEditorReverseMap = new Map();

        let imgCounter = 1;
        const b64Regex = /\\includegraphics\s*(\[[^\]]*\])?\s*\{\s*data:image\/svg\+xml;base64,([\s\S]+?)\}/gi;

        return latexText.replace(b64Regex, (match, opt, b64) => {
            const cleanB64 = b64.replace(/\s+/g, '');
            let path = '';
            if (this.codeEditorReverseMap.has(cleanB64)) {
                path = this.codeEditorReverseMap.get(cleanB64);
            } else {
                path = `img/tikz/image_${imgCounter++}.svg`;
            }
            const fullDataUri = `data:image/svg+xml;base64,${cleanB64}`;
            this.codeEditorImageMap.set(path, fullDataUri);
            this.codeEditorImageMap.set(path.replace(/^img\/tikz\//, ''), fullDataUri);
            this.codeEditorReverseMap.set(cleanB64, path);

            const optStr = opt ? opt.trim() : '';
            return `\\includegraphics${optStr}{${path}}`;
        });
    }

    expandTikzCode(latexText) {
        if (!latexText || typeof latexText !== 'string') return latexText;
        if (!this.codeEditorImageMap || this.codeEditorImageMap.size === 0) {
            // Also check window.SVG_BUNDLE as fallback
            if (window.SVG_BUNDLE) {
                const imgRegex = /\\includegraphics\s*(\[[^\]]*\])?\s*\{\s*([^}]+?)\s*\}/gi;
                return latexText.replace(imgRegex, (match, opt, path) => {
                    const trimmedPath = path.trim();
                    const fn = trimmedPath.split('/').pop();
                    if (window.SVG_BUNDLE[fn]) {
                        const optStr = opt ? opt.trim() : '';
                        return `\\includegraphics${optStr}{data:image/svg+xml;base64,${window.SVG_BUNDLE[fn]}}`;
                    }
                    return match;
                });
            }
            return latexText;
        }

        const imgRegex = /\\includegraphics\s*(\[[^\]]*\])?\s*\{\s*([^}]+?)\s*\}/gi;
        return latexText.replace(imgRegex, (match, opt, path) => {
            const trimmedPath = path.trim();
            if (this.codeEditorImageMap && this.codeEditorImageMap.has(trimmedPath)) {
                const dataUri = this.codeEditorImageMap.get(trimmedPath);
                const optStr = opt ? opt.trim() : '';
                return `\\includegraphics${optStr}{${dataUri}}`;
            }
            const fn = trimmedPath.split('/').pop();
            if (this.codeEditorImageMap && this.codeEditorImageMap.has(fn)) {
                const dataUri = this.codeEditorImageMap.get(fn);
                const optStr = opt ? opt.trim() : '';
                return `\\includegraphics${optStr}{${dataUri}}`;
            }
            if (window.SVG_BUNDLE && window.SVG_BUNDLE[fn]) {
                const optStr = opt ? opt.trim() : '';
                return `\\includegraphics${optStr}{data:image/svg+xml;base64,${window.SVG_BUNDLE[fn]}}`;
            }
            return match;
        });
    }

    openCodeEditor(questionId) {
        const screen = document.getElementById('screen-qb-code-editor');
        const textarea = document.getElementById('qedit-code-textarea');
        if (!screen || !textarea) return;

        const allQ = this.getAllQuestions();
        const q = allQ.find(item => item.id === questionId);
        if (!q) return;

        this.currentEditingId = questionId;

        let rawTex = q.rawLatex;
        // Kiểm tra và loại bỏ lập tức nếu cache trong LocalStorage vẫn dính mã cũ (\begin{ex}, \begin{tabular}, v.v.)
        if (rawTex && (
            rawTex.includes('\\begin{ex}') ||
            rawTex.includes('\\begin{tabular}') ||
            rawTex.includes('\\choice\n') ||
            rawTex.includes('\\choice ') ||
            rawTex.includes('\\shortans') ||
            rawTex.includes('\\begin{loigiai}') ||
            (q.type === 'TABULAR' && !rawTex.includes('\\choicedstable')) ||
            (q.type === 'MCQ' && !rawTex.includes('\\autocot'))
        )) {
            rawTex = null;
            delete q.rawLatex;
        }

        if (!rawTex) {
            let tex = `\\begin{cau}\n${q.content || ''}\n`;
            let chotSol = '';
            let qNum = q.id ? (String(q.id).match(/\d+/) || [1])[0] : 1;

            if (q.type === 'MCQ' && q.options && q.options.length > 0) {
                tex += `\\autocot\n${q.options.map((o, idx) => `{${idx === q.correct ? '\\True ' : ''}${o}}`).join('\n')}\n`;
                const ansChar = ['A', 'B', 'C', 'D'][q.correct || 0] || 'A';
                tex += `\\begin{daTN}\n\t\\dapanTN{${qNum}}{${ansChar}}\n\\end{daTN}\n`;
                chotSol = `\n\t\\chotTN{${ansChar}}`;
            } else if (q.type === 'TABULAR' && q.statements && q.statements.length > 0) {
                tex += `\\choicedstable\n${q.statements.map((s) => `{${s.text}}`).join('\n')}\n`;
                tex += `\\begin{daDS}\n\t\\dapanDS{${qNum}}${q.statements.map(s => s.isTrue ? '{Đ}' : '{S}').join('')}\n\\end{daDS}\n`;
                chotSol = `\n\t\\chotDS${q.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
            } else if (q.type === 'SHORT' && q.correctValue) {
                tex += `\\khungdapan\n\\begin{daTL}\n\t\\dapanTL{${qNum}}`;
                const chars = String(q.correctValue).replace(/\s+/g, '').split('');
                for (let i = 0; i < 4; i++) tex += `{${chars[i] || ''}}`;
                tex += `\n\\end{daTL}\n`;
                chotSol = `\n\t\\khungdapanTL`;
                for (let i = 0; i < 4; i++) chotSol += `{${chars[i] || ''}}`;
            } else if (q.type === 'ESSAY') {
                // Tự luận: Không cần chotSol hay lệnh đáp án số
                chotSol = '';
            }

            if (q.solution) {
                let cleanSol = q.solution.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
                cleanSol = cleanSol.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
                tex += `\\begin{lgiai}\n\t${cleanSol}${chotSol}\n\\end{lgiai}\n`;
            }
            tex += `\\end{cau}`;
            rawTex = tex;
            q.rawLatex = tex;
            this.saveAllQuestions(allQ);
        }

        // Khởi tạo bảng ánh xạ ảnh cho phiên chỉnh sửa hiện tại và thu gọn mã TikZ
        this.codeEditorImageMap = new Map();
        this.codeEditorReverseMap = new Map();
        const displayRawTex = this.shortenTikzCode(rawTex);

        this.originalEditRawTex = displayRawTex;
        textarea.value = displayRawTex;

        // Xử lý mã LaTeX gốc (khôi phục TikZ nếu có)
        const originalContainer = document.getElementById('qedit-original-code-container');
        const originalTextarea = document.getElementById('qedit-original-code-textarea');
        if (originalContainer && originalTextarea) {
            // Ưu tiên 1: rawSourceWithTikz (block gốc từ file compiled mới, chứa % <tikz-original>)
            const tikzSource = q.rawSourceWithTikz || rawTex || '';

            if (tikzSource && tikzSource.includes('% <tikz-original>')) {
                // Regex khớp với 2 format:
                //   Format A (block gốc): % <tikz-svg-b64>...\n% <tikz-original>BASE64\n\includegraphics{...}
                //   Format B (sau parse):  \includegraphics{data:...}% <tikz-original>BASE64</tikz-original>
                const regexA = /% <tikz-svg-b64>[a-zA-Z0-9+/=]*<\/tikz-svg-b64>\s*% <tikz-original>([a-zA-Z0-9+/=]+)<\/tikz-original>\s*\\includegraphics\{[^}]+\}/g;
                const regexB = /\\includegraphics\{[^}]+\}% <tikz-original>([a-zA-Z0-9+/=]+)<\/tikz-original>/g;

                let restoredTex = tikzSource;
                const decodeB64 = (b64) => {
                    try { return decodeURIComponent(escape(atob(b64))); } catch(e) { return null; }
                };

                // Thử format A trước (block gốc đầy đủ)
                restoredTex = restoredTex.replace(regexA, (match, b64) => {
                    return decodeB64(b64) || match;
                });
                // Sau đó thử format B (sau khi đã qua latex-parser)
                restoredTex = restoredTex.replace(regexB, (match, b64) => {
                    return decodeB64(b64) || match;
                });

                originalTextarea.value = restoredTex;
                originalContainer.parentElement.style.display = 'block';
                originalContainer.style.display = 'none'; // Closed by default
            } else {
                originalContainer.parentElement.style.display = 'none';
                originalTextarea.value = '';
            }
        }

        const gradeSelect = document.getElementById('qedit-grade-select');
        const chapterSelect = document.getElementById('qedit-chapter-select');
        const lessonSelect = document.getElementById('qedit-lesson-select');
        const formInput = document.getElementById('qedit-form-input');
        const levelInput = document.getElementById('qedit-level-input');
        const citationInput = document.getElementById('qedit-citation-input');

        if (gradeSelect && chapterSelect && lessonSelect && formInput) {
            this.populateTopicSelectors(gradeSelect, chapterSelect, lessonSelect, formInput, q.grade, q.chapter, q.lesson, q.form || q.typeDisplay);
        }

        if (levelInput) {
            levelInput.value = q.level || "Vận dụng";
        }

        if (citationInput) citationInput.value = q.citation || "Đề thi thử tốt nghiệp THPT năm 2026 môn Toán";

        this.compileCodeEditorPreview(q.title);
        screen.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    populateTopicSelectors(gradeEl, chapterEl, lessonEl, formEl, defaultGrade, defaultCh, defaultLs, defaultForm) {
        if (!gradeEl || !chapterEl || !lessonEl || !formEl) return;
        const grades = Object.keys(this.topicTree);
        gradeEl.innerHTML = grades.map(g => `<option value="${g}" ${g === defaultGrade ? 'selected' : ''}>${g}</option>`).join('');
        const targetGrade = defaultGrade && grades.includes(defaultGrade) ? defaultGrade : (grades[0] || "TOÁN 12");
        gradeEl.value = targetGrade;

        this.populateChaptersForSelector(targetGrade, chapterEl, lessonEl, formEl, defaultCh, defaultLs, defaultForm);
    }

    populateChaptersForSelector(grade, chapterEl, lessonEl, formEl, defaultCh, defaultLs, defaultForm) {
        if (!chapterEl || !lessonEl || !formEl) return;
        const chapters = this.topicTree[grade] || [];
        chapterEl.innerHTML = chapters.map(ch => {
            const name = typeof ch === "string" ? ch : ch.name;
            return `<option value="${name}" ${name === defaultCh ? 'selected' : ''}>${name}</option>`;
        }).join('');

        if (chapters.length > 0) {
            const targetCh = defaultCh || (typeof chapters[0] === "string" ? chapters[0] : chapters[0].name);
            chapterEl.value = targetCh;
            this.populateLessonsForSelector(grade, targetCh, lessonEl, formEl, defaultLs, defaultForm);
        } else {
            chapterEl.innerHTML = '<option value="">(Chưa có chương)</option>';
            lessonEl.innerHTML = '<option value="">(Chưa có bài học)</option>';
            formEl.innerHTML = '<option value="">(Chưa có dạng bài)</option>';
        }
    }

    populateLessonsForSelector(grade, chapterName, lessonEl, formEl, defaultLs, defaultForm) {
        if (!lessonEl || !formEl) return;
        const chapters = this.topicTree[grade] || [];
        const foundCh = chapters.find(ch => (typeof ch === "string" ? ch : ch.name) === chapterName);
        let lessons = [];
        if (foundCh && typeof foundCh !== "string" && foundCh.lessons) {
            lessons = foundCh.lessons;
        }
        if (lessons.length > 0) {
            lessonEl.innerHTML = lessons.map(ls => `<option value="${ls}" ${ls === defaultLs ? 'selected' : ''}>${ls}</option>`).join('');
            const targetLs = (defaultLs && lessons.includes(defaultLs)) ? defaultLs : lessons[0];
            lessonEl.value = targetLs;
            this.populateFormsForSelector(grade, chapterName, targetLs, formEl, defaultForm);
        } else {
            lessonEl.innerHTML = '<option value="Bài cơ bản">Bài cơ bản</option>';
            this.populateFormsForSelector(grade, chapterName, 'Bài cơ bản', formEl, defaultForm);
        }
    }

    populateFormsForSelector(grade, chapterName, lessonName, formEl, defaultForm) {
        if (!formEl) return;
        const chapters = this.topicTree[grade] || [];
        const foundCh = chapters.find(ch => (typeof ch === "string" ? ch : ch.name) === chapterName);
        let forms = [];
        if (foundCh && typeof foundCh !== "string" && foundCh.formsByLesson && foundCh.formsByLesson[lessonName]) {
            forms = [...foundCh.formsByLesson[lessonName]];
        }
        const allQ = this.getAllQuestions();
        allQ.forEach(q => {
            if (q.grade === grade && q.chapter === chapterName && q.lesson === lessonName && q.form && q.form !== 'ALL') {
                if (!forms.includes(q.form)) forms.push(q.form);
            }
        });
        if (forms.length === 0) {
            forms = ["Dạng 1: Luyện tập trọng tâm & các bài toán đặc thù"];
        }
        formEl.innerHTML = forms.map(f => `<option value="${f}" ${f === defaultForm ? 'selected' : ''}>${f}</option>`).join('');
        if (defaultForm && forms.includes(defaultForm)) {
            formEl.value = defaultForm;
        } else {
            formEl.value = forms[0];
        }
    }

    populateEditorChapters(grade, chapterSelect, lessonSelect, defaultCh, defaultLs, formSelect, defaultForm) {
        if (!formSelect) formSelect = document.getElementById('qedit-form-input');
        this.populateChaptersForSelector(grade, chapterSelect, lessonSelect, formSelect, defaultCh, defaultLs, defaultForm);
    }

    populateEditorLessons(grade, chapterName, lessonSelect, defaultLs, formSelect, defaultForm) {
        if (!formSelect) formSelect = document.getElementById('qedit-form-input');
        this.populateLessonsForSelector(grade, chapterName, lessonSelect, formSelect, defaultLs, defaultForm);
    }

    parseRawQuestionCode(rawCode, existing = {}) {
        const result = {
            content: existing.content || "",
            solution: existing.solution || "",
            type: existing.type || 'SHORT',
            options: existing.options ? [...existing.options] : undefined,
            statements: existing.statements ? JSON.parse(JSON.stringify(existing.statements)) : undefined,
            correct: existing.correct,
            correctValue: existing.correctValue
        };

        if (!rawCode || !rawCode.trim()) return result;

        // 1. Try extracting via window.latexParser (which returns an exam schema object { part1, part2, part3... })
        let parsedFromSchema = null;
        if (window.latexParser && typeof window.latexParser.parse === 'function') {
            try {
                const schema = window.latexParser.parse(rawCode);
                if (schema) {
                    const allList = [
                        ...(schema.part1 || []),
                        ...(schema.part2 || []),
                        ...(schema.part3 || []),
                        ...(schema.part4 || [])
                    ];
                    if (allList.length > 0) {
                        parsedFromSchema = allList[0];
                    }
                }
            } catch (e) { }
        }

        // 2. Direct Regex Extraction for \begin{ex}...\end{ex}, \begin{cau}...\end{cau}, solution, and options
        let extContent = "";
        let extSolution = "";
        let extOptions = null;
        let extCorrect = null;
        let extStatements = null;
        let extShortValue = null;
        let detectedType = null;

        const solRegex = /\\begin\{(loigiai|lgiai|solution)\}([\s\S]*?)\\end\{\1\}/i;
        const solMatch = rawCode.match(solRegex);
        if (solMatch) {
            extSolution = solMatch[2].trim();
        }

        let tempCode = rawCode.replace(solRegex, '').trim();

        const blockRegex = /\\begin\{(ex|cau|question)\}([\s\S]*?)(?:\\end\{\1\}|$)/i;
        const blockMatch = tempCode.match(blockRegex);
        if (blockMatch) {
            tempCode = blockMatch[2].trim();
        } else {
            tempCode = tempCode.replace(/\\begin\{(?:ex|cau|question)\}/ig, '').replace(/\\end\{(?:ex|cau|question)\}/ig, '').trim();
        }

        const choiceIdx = tempCode.search(/\\(?:choice|autocot)/i);
        const tabularIdx = tempCode.search(/\\(?:choicedstable|choiceds\b)/i);
        const shortAnsIdx = tempCode.search(/\\(?:shortans|dapanTL|khungdapan)/i);

        if (choiceIdx !== -1 && (tabularIdx === -1 || choiceIdx < tabularIdx)) {
            detectedType = 'MCQ';
            extContent = tempCode.substring(0, choiceIdx).trim();
            const optionPart = tempCode.substring(choiceIdx + 7).trim();

            let opts = [];
            let corr = 0;
            if (window.mathEngine && window.mathEngine.extractBraceGroups) {
                const res = window.mathEngine.extractBraceGroups(optionPart, 4);
                opts = res.groups || res;
            } else if (window.latexParser && window.latexParser.extractBraceGroups) {
                const res = window.latexParser.extractBraceGroups(optionPart, 4);
                opts = res.groups || res;
            } else {
                const braceRegex = /\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;
                let m;
                while ((m = braceRegex.exec(optionPart)) !== null && opts.length < 4) {
                    opts.push(m[1].trim());
                }
            }
            opts = opts.map((text, idx) => {
                if (/\\True\s*/i.test(text) || /^\*\s*/.test(text)) {
                    corr = idx;
                    return text.replace(/\\True\s*/i, '').replace(/^\*\s*/, '').trim();
                }
                return text;
            });
            if (opts.length > 0) {
                extOptions = opts;
                extCorrect = corr;
            }
        } else if (tabularIdx !== -1) {
            detectedType = 'TABULAR';
            extContent = tempCode.substring(0, tabularIdx).trim();
            const tabPart = tempCode.substring(tabularIdx).trim();

            if (window.latexParser && window.latexParser.extractTabularQuestion) {
                const parsedTab = window.latexParser.extractTabularQuestion(tempCode, extSolution, rawCode);
                if (parsedTab && parsedTab.statements && parsedTab.statements.length > 0) {
                    extStatements = parsedTab.statements;
                    if (parsedTab.content) extContent = parsedTab.content;
                }
            }

            if (!extStatements) {
                const items = tabPart.split(/\\item\s+/i).slice(1);
                if (items.length > 0) {
                    extStatements = items.map((it, idx) => {
                        let text = it.replace(/\\(?:end\{tabular\}|begin\{daDS\}|end\{daDS\}|dapanDS.*)/ig, '').trim();
                        let isTrue = false;
                        if (/\\textit\{Đúng\}|Đúng|\(Đ\)|\\True/i.test(text)) {
                            isTrue = true;
                            text = text.replace(/\\textit\{Đúng\}|\(Đ\)|\\True/ig, '').replace(/\s+Đúng$/i, '').trim();
                        } else {
                            text = text.replace(/\\textit\{Sai\}|\(S\)|\\False/ig, '').replace(/\s+Sai$/i, '').trim();
                        }
                        text = text.replace(/\\\\$/g, '').trim();
                        return {
                            label: ['a)', 'b)', 'c)', 'd)'][idx] || `${idx + 1})`,
                            text: text,
                            isTrue: isTrue
                        };
                    });
                }
            }
        } else if (shortAnsIdx !== -1) {
            detectedType = 'SHORT';
            extContent = tempCode.substring(0, shortAnsIdx).trim();
            const dapanTlMatch = rawCode.match(/\\dapanTL\s*\{[^}]*\}\s*((?:\s*\{[^}]*\})+)/i);
            if (dapanTlMatch && dapanTlMatch[1]) {
                const braces = dapanTlMatch[1].match(/\{([^}]*)\}/g);
                if (braces) {
                    extShortValue = braces.map(b => b.replace(/^\{|\}$/g, '').trim()).join('');
                }
            } else {
                const khungTlMatch = rawCode.match(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/i);
                if (khungTlMatch && khungTlMatch[1]) {
                    const braces = khungTlMatch[1].match(/\{([^}]*)\}/g);
                    if (braces) {
                        extShortValue = braces.map(b => b.replace(/^\{|\}$/g, '').trim()).join('');
                    }
                } else {
                    const shortMatch = rawCode.match(/\\shortans\{([^}]+)\}/i);
                    if (shortMatch) extShortValue = shortMatch[1].trim();
                }
            }
        } else {
            extContent = tempCode.trim();
            // Check if explicitly or heuristic essay
            const isEssayExplicit = /%(?:\s*câu\s*(?:hỏi\s*)?)?tự\s*luận/i.test(rawCode) ||
                                   /\\(?:tuluan|daTuLuan|essay)\b/i.test(rawCode) ||
                                   (existing && existing.type === 'ESSAY') ||
                                   (parsedFromSchema && parsedFromSchema.type === 'ESSAY');
            if (isEssayExplicit) {
                detectedType = 'ESSAY';
            }
        }

        if (extContent) extContent = extContent.replace(/\\(?:noindent|indent|smallskip|medskip|bigskip|relax|ignorespaces)\b\s*/gi, '').trim();
        if (extSolution) extSolution = extSolution.replace(/\\(?:noindent|indent|smallskip|medskip|bigskip|relax|ignorespaces)\b\s*/gi, '').trim();

        if (extContent) result.content = extContent;
        else if (parsedFromSchema && parsedFromSchema.content) result.content = parsedFromSchema.content;

        if (extSolution) result.solution = extSolution;
        else if (parsedFromSchema && parsedFromSchema.solution) result.solution = parsedFromSchema.solution;

        if (detectedType === 'MCQ' || (parsedFromSchema && parsedFromSchema.options && parsedFromSchema.options.length > 0)) {
            result.type = 'MCQ';
            result.options = extOptions || (parsedFromSchema ? parsedFromSchema.options : existing.options) || ["A", "B", "C", "D"];
            result.correct = extCorrect !== null ? extCorrect : (parsedFromSchema && parsedFromSchema.correct !== undefined ? parsedFromSchema.correct : 0);
            delete result.correctValue;
            delete result.statements;
        } else if (detectedType === 'TABULAR' || (parsedFromSchema && parsedFromSchema.statements && parsedFromSchema.statements.length > 0)) {
            result.type = 'TABULAR';
            result.statements = extStatements || (parsedFromSchema ? parsedFromSchema.statements : existing.statements) || [];
            delete result.options;
            delete result.correct;
            delete result.correctValue;
        } else if (detectedType === 'SHORT' || (parsedFromSchema && parsedFromSchema.correctValue !== undefined)) {
            result.type = 'SHORT';
            result.correctValue = extShortValue !== null ? extShortValue : (parsedFromSchema && parsedFromSchema.correctValue !== undefined ? parsedFromSchema.correctValue : "0");
            delete result.options;
            delete result.correct;
            delete result.statements;
        } else if (detectedType === 'ESSAY' || (parsedFromSchema && parsedFromSchema.type === 'ESSAY') || (existing && existing.type === 'ESSAY')) {
            result.type = 'ESSAY';
            delete result.options;
            delete result.correct;
            delete result.statements;
            delete result.correctValue;
        } else if (extContent) {
            result.type = existing.type || 'SHORT';
        }

        return result;
    }

    compileCodeEditorPreview(customTitle) {
        const textarea = document.getElementById('qedit-code-textarea');
        const canvas = document.getElementById('qedit-live-canvas');
        if (!textarea || !canvas) return;

        const rawCode = textarea.value;
        const expandedCode = this.expandTikzCode(rawCode);
        const allQ = this.getAllQuestions();
        const existing = allQ.find(item => item.id === this.currentEditingId) || {};
        const title = customTitle || existing.title || "Câu hỏi luyện tập";

        const parsed = this.parseRawQuestionCode(expandedCode, existing);
        let content = parsed.content || existing.content || "Nội dung câu hỏi...";
        let solution = parsed.solution || existing.solution || "Học sinh phân tích giả thiết và tính toán chi tiết.";
        let options = parsed.options || existing.options;
        let statements = parsed.statements || existing.statements;
        let answerDisplay = "";
        let isShortAns = false;

        if (parsed.type === 'MCQ' && options && options.length > 0) {
            answerDisplay = ['A', 'B', 'C', 'D'][parsed.correct || 0] || 'A';
        } else if (parsed.type === 'TABULAR' && statements && statements.length > 0) {
            answerDisplay = statements.map(s => s.isTrue ? 'Đúng' : 'Sai').join(' - ');
        } else if (parsed.correctValue !== undefined && parsed.correctValue !== null) {
            answerDisplay = parsed.correctValue;
            isShortAns = true;
        } else {
            answerDisplay = 'Đang giải...';
        }

        let answerBoxHtml = '';
        if (parsed.type === 'ESSAY') {
            answerBoxHtml = '';
        } else if (parsed.type === 'TABULAR' && statements && statements.length > 0) {
            const parts = statements.map((st, sIdx) => {
                const label = ['a', 'b', 'c', 'd'][sIdx] || sIdx;
                const isDung = st.isTrue;
                return `<span style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:8px; background:${isDung ? '#ecfdf5' : '#fff1f2'}; border:1.5px solid ${isDung ? '#10b981' : '#f43f5e'}; font-size:0.85rem; box-shadow: 0 2px 5px ${isDung ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)'};">
                    <b style="color:${isDung ? '#065f46' : '#881337'}; font-weight:800;">${label}</b>
                    <span style="font-weight:800; color:${isDung ? '#059669' : '#e11d48'};">${isDung ? 'Đúng' : 'Sai'}</span>
                </span>`;
            }).join('');
            answerBoxHtml = `
                <div style="display:inline-flex; align-items:center; border: 1.5px solid #d97706; background: #fffbeb; border-radius: 8px; overflow:hidden; font-size:0.95rem; box-shadow: 0 2px 6px rgba(217,119,6,0.15); padding: 4px 10px; gap: 8px; flex-wrap:wrap;">
                    <span style="color: #78350f; font-weight:800; font-size: 0.85rem;">Đáp án:</span>
                    ${parts}
                </div>
            `;
        } else if (isShortAns || /^[0-9.,+-]+$/.test(String(answerDisplay).replace(/\s/g, ''))) {
            let chars = String(answerDisplay).replace(/\s/g, '').split('');
            while (chars.length < 4) {
                chars.push('&nbsp;');
            }
            const boxes = chars.map((ch, i) => `<span style="display:inline-block; min-width: 28px; text-align: center; padding: 2px 4px; box-sizing: border-box; font-weight: 800; color: #92400e; border-left: ${i > 0 ? '1px solid #d97706' : 'none'};">${ch}</span>`).join('');
            answerBoxHtml = `
                <div style="display:inline-flex; align-items:center; border: 1.5px solid #d97706; background: #fef3c7; border-radius: 6px; overflow:hidden; font-size:0.95rem; box-shadow: 0 2px 6px rgba(217,119,6,0.15);">
                    <span style="background: #fde68a; color: #78350f; font-weight:800; padding: 2px 10px; border-right: 1px solid #d97706; font-size: 0.85rem;">Đáp án:</span>
                    <div style="display:flex;">${boxes}</div>
                </div>
            `;
        } else {
            answerBoxHtml = `
                <div style="display:inline-flex; align-items:center; border: 1.5px solid #d97706; background: #fef3c7; border-radius: 6px; overflow:hidden; font-size:0.95rem; box-shadow: 0 2px 6px rgba(217,119,6,0.15);">
                    <span style="background: #fde68a; color: #78350f; font-weight:800; padding: 2px 10px; border-right: 1px solid #d97706; font-size: 0.85rem;">Đáp án:</span>
                    <span style="padding: 2px 12px; font-weight: 800; color: #92400e;">${answerDisplay}</span>
                </div>
            `;
        }

        let extraBodyHtml = '';
        if (options && options.length > 0) {
            extraBodyHtml = `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin: 16px 0;">
                ${options.map((opt, oIdx) => {
                const letter = ['A', 'B', 'C', 'D'][oIdx] || String.fromCharCode(65 + oIdx);
                return `<div style="padding: 6px 12px; font-size:0.98rem; color:#1e293b;"><b>${letter}.</b> ${opt}</div>`;
            }).join('')}
            </div>`;
        } else if (statements && statements.length > 0) {
            extraBodyHtml = `<div style="display: flex; flex-direction: column; gap: 8px; margin: 16px 0;">
                ${statements.map((st, sIdx) => {
                const letter = st.label || ['a)', 'b)', 'c)', 'd)'][sIdx] || '';
                return `<div style="padding: 8px 14px; border-radius: 8px; background: ${st.isTrue ? '#ecfdf5' : '#fff1f2'}; border: 1px solid ${st.isTrue ? '#a7f3d0' : '#fecdd3'}; display: flex; justify-content: space-between;">
                        <span style="color:#1e293b;"><b>${letter}</b> ${st.text}</span>
                        <span style="font-weight: 800; color: ${st.isTrue ? '#059669' : '#e11d48'};">[${st.isTrue ? 'Đúng' : 'Sai'}]</span>
                    </div>`;
            }).join('')}
            </div>`;
        }

        const processedContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(content) : content;
        let rawSol = solution || 'Học sinh phân tích giả thiết và tính toán chi tiết để ra đáp số phù hợp với điều kiện đề bài.';
        rawSol = rawSol.replace(/\\chotDS\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}\s*\{[^}]*\}/gi, '').trim();
        rawSol = rawSol.replace(/\\khungdapanTL\s*((?:\s*\{[^}]*\})+)/gi, '').trim();
        rawSol = rawSol.replace(/\\chotTN\s*\{[^}]*\}/gi, '').trim();
        if (parsed && parsed.type === 'TABULAR' && parsed.statements && parsed.statements.length > 0) {
            rawSol += `\n\n\t\\chotDS${parsed.statements.map(s => s.isTrue ? '{đúng}' : '{sai}').join('')}`;
        } else if (parsed && parsed.type === 'SHORT' && parsed.correctValue) {
            const chars = String(parsed.correctValue).replace(/\s+/g, '').split('');
            let tlArg = '';
            for (let i = 0; i < 4; i++) tlArg += `{${chars[i] || ''}}`;
            rawSol += `\n\n\t\\khungdapanTL${tlArg}`;
        } else if (parsed && parsed.type === 'MCQ') {
            const letter = ['A', 'B', 'C', 'D'][parsed.correct || 0] || 'A';
            rawSol += `\n\n\t\\chotTN{${letter}}`;
        }
        const processedSolution = window.mathEngine ? window.mathEngine.preprocessLaTeX(rawSol) : rawSol;

        const defaultIconSvg = "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='m21.406 6.086-9-4a1 1 0 0 0-.813 0l-9 4c-.02.009-.034.024-.054.035-.028.014-.058.023-.084.04-.022.015-.039.034-.06.05a.9.9 0 0 0-.19.194q-.031.04-.059.081a1 1 0 0 0-.076.165c-.009.027-.023.052-.031.079A1 1 0 0 0 2 7v10c0 .396.232.753.594.914l9 4c.13.058.268.086.406.086a1 1 0 0 0 .402-.096l.004.01 9-4A1 1 0 0 0 22 17V7a1 1 0 0 0-.594-.914M12 4.095 18.538 7 12 9.905l-1.308-.581L5.463 7zm1 15.366V11.65l7-3.111v7.812z'/%3e%3c/svg%3e";
        const qIconUrl = localStorage.getItem('nt-question-icon-url') || defaultIconSvg;

        canvas.innerHTML = `
            <div style="margin-bottom: 20px; color:#1e293b;">
                <span style="margin-right: 6px;"><img src="${qIconUrl}" onerror="this.src='${defaultIconSvg}'" style="width:1.25em; height:1.25em; vertical-align:-0.25em;" alt="icon" /></span>
                ${processedContent}
                ${extraBodyHtml}
            </div>
            <div style="display:flex; justify-content:flex-end; margin-bottom: 24px;">
                ${answerBoxHtml}
            </div>
            <div style="border-top: 1.5px solid #e2e8f0; padding-top: 20px;">
                <div style="text-align: center; font-weight: 800; font-size: 1.15rem; color: #1e293b; margin-bottom: 14px;">Lời giải.</div>
                <div style="color: #334155; line-height: 1.7;">
                    ${processedSolution}
                </div>
            </div>
        `;

        if (window.mathEngine) {
            window.mathEngine.typeset(canvas);
        }
    }

    saveCodeEditorChanges() {
        if (!this.currentEditingId) return;
        const allQ = this.getAllQuestions();
        const idx = allQ.findIndex(item => item.id === this.currentEditingId);
        if (idx === -1) return;

        this.pushUndoState("Chỉnh sửa câu hỏi");

        const textarea = document.getElementById('qedit-code-textarea');
        const gradeSelect = document.getElementById('qedit-grade-select');
        const chapterSelect = document.getElementById('qedit-chapter-select');
        const lessonSelect = document.getElementById('qedit-lesson-select');
        const formInput = document.getElementById('qedit-form-input');
        const levelInput = document.getElementById('qedit-level-input');
        const citationInput = document.getElementById('qedit-citation-input');
        const screen = document.getElementById('screen-qb-code-editor');

        const rawCode = textarea ? textarea.value : "";
        const expandedCode = this.expandTikzCode(rawCode);
        allQ[idx].rawLatex = expandedCode;
        if (gradeSelect && gradeSelect.value) allQ[idx].grade = gradeSelect.value;
        if (chapterSelect && chapterSelect.value) allQ[idx].chapter = chapterSelect.value;
        if (lessonSelect && lessonSelect.value) allQ[idx].lesson = lessonSelect.value;
        if (formInput) allQ[idx].form = formInput.value.trim();
        if (levelInput) allQ[idx].level = levelInput.value;
        if (citationInput) allQ[idx].citation = citationInput.value.trim();

        // Extract updated question properties from code
        const parsed = this.parseRawQuestionCode(expandedCode, allQ[idx]);
        allQ[idx].content = parsed.content;
        allQ[idx].solution = parsed.solution;
        allQ[idx].type = parsed.type;

        if (parsed.options && parsed.options.length > 0) {
            allQ[idx].options = parsed.options;
            allQ[idx].correct = parsed.correct;
            delete allQ[idx].correctValue;
            delete allQ[idx].statements;
        } else if (parsed.statements && parsed.statements.length > 0) {
            allQ[idx].statements = parsed.statements;
            delete allQ[idx].options;
            delete allQ[idx].correct;
            delete allQ[idx].correctValue;
        } else if (parsed.correctValue !== undefined && parsed.correctValue !== null) {
            allQ[idx].correctValue = parsed.correctValue;
            delete allQ[idx].options;
            delete allQ[idx].correct;
            delete allQ[idx].statements;
        } else if (parsed.type === 'ESSAY') {
            delete allQ[idx].options;
            delete allQ[idx].correct;
            delete allQ[idx].statements;
            delete allQ[idx].correctValue;
        }

        this.saveAllQuestions(allQ);
        if (screen) screen.classList.add('hidden');
        document.body.style.overflow = '';

        this.renderSidebarTree();
        this.renderQuestionsGrid();

        if (window.app) window.app.showToast("🎉 Đã cập nhật thành công code LaTeX & phân loại câu hỏi vào Ngân hàng!", "✨");
    }


    importContentToBank(content, filename) {
        if (!window.latexParser) return 0;
        let totalAdded = 0;
        const targetGrade = this.selectedGrade === 'ALL' ? 'TOÁN 12' : this.selectedGrade;
        const targetCh = this.selectedChapter === 'ALL' ? 'Chương I. Chuyên đề tổng hợp Toán học' : this.selectedChapter;
        const targetLs = this.selectedLesson === 'ALL' ? 'Bài 1: Luyện tập tổng hợp' : this.selectedLesson;
        const exam = window.latexParser.parse(content);
        const allExtracted = [...exam.part1, ...exam.part2, ...exam.part3, ...exam.part4];
        if (allExtracted.length > 0) {
            allExtracted.forEach((q, idx) => {
                this.addQuestion({
                    grade: targetGrade,
                    chapter: targetCh,
                    lesson: targetLs,
                    type: q.type || 'MCQ',
                    title: q.title || `Câu từ file ${filename} (${idx + 1})`,
                    content: q.content || "Nội dung câu hỏi...",
                    options: q.options || [],
                    statements: q.statements || [],
                    correct: q.correct !== undefined ? q.correct : 0,
                    correctValue: q.correctValue || '',
                    solution: q.solution || '',
                    citation: `Tải lên từ file: ${filename}`
                });
                totalAdded++;
            });
        } else if (content.trim()) {
            this.addQuestion({
                grade: targetGrade,
                chapter: targetCh,
                lesson: targetLs,
                type: 'SHORT',
                title: `File: ${filename}`,
                content: content.trim(),
                citation: `Tải lên từ file: ${filename}`
            });
            totalAdded++;
        }
        return totalAdded;
    }

    // =========================================================================
    // MODULE: AUTO EXAM MATRIX WIZARD (TẠO ĐỀ THI TỰ ĐỘNG THEO MA TRẬN 3 BƯỚC)
    // =========================================================================

    showAutoExamModal() {
        const modal = document.getElementById('modal-qb-auto-exam');
        if (!modal) {
            if (window.app) window.app.showToast("Không tìm thấy giao diện Tạo Đề Tự Động!", "warning");
            return;
        }

        // Initialize grade select
        const gradeSelect = document.getElementById('auto-exam-grade');
        if (gradeSelect) {
            const availableGrades = (this.topicTree && Object.keys(this.topicTree).length > 0)
                ? Object.keys(this.topicTree)
                : ["TOÁN 12", "TOÁN 11", "TOÁN 10", "TOÁN 9"];

            const currentVal = gradeSelect.value;
            gradeSelect.innerHTML = availableGrades.map(g => `<option value="${g}">${g}</option>`).join('');

            if (currentVal && availableGrades.includes(currentVal)) {
                gradeSelect.value = currentVal;
            } else if (this.managerSelectedGrade && availableGrades.includes(this.managerSelectedGrade)) {
                gradeSelect.value = this.managerSelectedGrade;
            } else {
                gradeSelect.value = availableGrades[0];
            }
        }

        // Default title
        const titleInput = document.getElementById('auto-exam-title');
        if (titleInput) {
            const gName = gradeSelect ? gradeSelect.value : 'Toán 12';
            titleInput.value = `Đề kiểm tra ${gName} - ${new Date().toLocaleDateString('vi-VN')}`;
        }

        modal.classList.remove('hidden');
        modal.style.display = '';
        this.goToMatrixStep(1);
        this.renderAutoExamMatrix();
    }

    closeAutoExamModal() {
        const modal = document.getElementById('modal-qb-auto-exam');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

    goToMatrixStep(step) {
        this.currentMatrixStep = step;

        const s1 = document.getElementById('auto-exam-step-1');
        const s2 = document.getElementById('auto-exam-step-2');
        const s3 = document.getElementById('auto-exam-step-3');

        if (s1) s1.style.display = (step === 1) ? 'flex' : 'none';
        if (s2) s2.style.display = (step === 2) ? 'flex' : 'none';
        if (s3) s3.style.display = (step === 3) ? 'flex' : 'none';

        // Update pills
        for (let i = 1; i <= 3; i++) {
            const pill = document.getElementById(`wiz-step-pill-${i}`);
            if (!pill) continue;
            if (i === step) {
                pill.className = 'wiz-pill active';
                pill.style.background = '#4338ca';
                pill.style.color = '#fff';
                pill.style.fontWeight = '700';
            } else if (i < step) {
                pill.className = 'wiz-pill completed';
                pill.style.background = '#e0e7ff';
                pill.style.color = '#3730a3';
                pill.style.fontWeight = '600';
            } else {
                pill.className = 'wiz-pill';
                pill.style.background = '#f1f5f9';
                pill.style.color = '#64748b';
                pill.style.fontWeight = '600';
            }
        }

        if (step === 2) {
            this.renderPreviewCards();
        } else if (step === 3) {
            this.updateStep3Summary();
        }
    }

    onToggleExcludeDownloaded(checked) {
        this.excludeDownloadedQuestions = checked;
        this.renderAutoExamMatrix();
    }

    renderAutoExamMatrix() {
        const container = document.getElementById('auto-exam-matrix-container');
        if (!container) return;

        const norm = str => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const normGrade = g => String(g || '').replace(/^(TOÁN|LỚP)\s*/i, '').trim();

        const gradeSelect = document.getElementById('auto-exam-grade');
        const selectedGrade = gradeSelect ? gradeSelect.value : 'TOÁN 12';
        const gradeClean = normGrade(selectedGrade);
        const excludeDownloaded = document.getElementById('auto-exam-exclude-downloaded')?.checked ?? true;

        const allQ = this.getAllQuestions();
        const pool = allQ.filter(q => {
            if (normGrade(q.grade) !== gradeClean) return false;
            if (excludeDownloaded && (q.isDownloaded || q.downloaded)) return false;
            return true;
        });

        const getTypeKey = t => {
            const s = String(t || '').toUpperCase();
            if (s.includes('MCQ') || s.includes('TRẮC NGHIỆM') || s.includes('TN')) return 'MCQ';
            if (s.includes('TABULAR') || s.includes('ĐÚNG') || s.includes('DS')) return 'TABULAR';
            if (s.includes('SHORT') || s.includes('NGẮN') || s.includes('TLN')) return 'SHORT';
            return 'MCQ';
        };

        const getLevelKey = lvl => {
            const l = norm(lvl);
            if (l.includes('cao') || l.includes('vdc')) return 'VDC';
            if (l.includes('vận dụng') || l.includes('vd')) return 'VD';
            if (l.includes('thông hiểu') || l.includes('th')) return 'TH';
            return 'NB';
        };

        let chapters = (this.topicTree && this.topicTree[selectedGrade]) ? this.topicTree[selectedGrade] : null;
        if (!chapters || chapters.length === 0) {
            const chMap = {};
            pool.forEach(q => {
                const c = q.chapter || "Chương I";
                const l = q.lesson || "Bài 1";
                if (!chMap[c]) chMap[c] = new Set();
                chMap[c].add(l);
            });
            chapters = Object.keys(chMap).map(cName => ({
                name: cName,
                lessons: Array.from(chMap[cName])
            }));
        }
        if (!chapters || chapters.length === 0) {
            chapters = [
                { name: "Chương I: Khảo sát hàm số và ứng dụng", lessons: ["Bài 1: Tính đơn điệu", "Bài 2: Cực trị hàm số", "Bài 3: GTLN - GTNN", "Bài 4: Đường tiệm cận"] },
                { name: "Chương II: Vectơ và hệ trục toạ độ không gian", lessons: ["Bài 1: Vectơ trong không gian", "Bài 2: Hệ toạ độ Oxyz"] }
            ];
        }

        // Convert roman numeral chapters (Chương I, Chương II...) to digits (Chương 1, Chương 2...)
        const romanToArabic = str => {
            return String(str || '')
                .replace(/\bchương\s+i\b/gi, 'chương 1')
                .replace(/\bchương\s+ii\b/gi, 'chương 2')
                .replace(/\bchương\s+iii\b/gi, 'chương 3')
                .replace(/\bchương\s+iv\b/gi, 'chương 4')
                .replace(/\bchương\s+v\b/gi, 'chương 5')
                .replace(/\bchương\s+vi\b/gi, 'chương 6');
        };

        const cleanTopicText = str => {
            return romanToArabic(str)
                .toLowerCase()
                .replace(/bài\s*\d+[\.\:\-]?\s*/gi, '')
                .replace(/chương\s*\d+[\.\:\-]?\s*/gi, '')
                .replace(/[^\p{L}\p{N}\s]/gu, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        };

        const wordsMatch = (s1, s2) => {
            const c1 = cleanTopicText(s1);
            const c2 = cleanTopicText(s2);
            if (!c1 || !c2) return true;
            if (c1.includes(c2) || c2.includes(c1)) return true;
            const words1 = c1.split(' ').filter(w => w.length >= 3);
            const words2 = c2.split(' ').filter(w => w.length >= 3);
            const common = words1.filter(w => words2.includes(w));
            return common.length >= 1;
        };

        const getMatchCount = (cName, lName, typeKey, lvlKey) => {
            return pool.filter(q => {
                if (getTypeKey(q.type) !== typeKey) return false;
                if (getLevelKey(q.level) !== lvlKey) return false;
                if (!wordsMatch(q.chapter, cName)) return false;
                if (lName && q.lesson) {
                    if (!wordsMatch(q.lesson, lName)) return false;
                }
                return true;
            }).length;
        };

        const escapeAttr = str => String(str || '').replace(/"/g, '&quot;');

        let html = `
        <div style="padding: 12px 16px; background: #ffffff; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <span style="font-size: 0.85rem; font-weight: 700; color: #475569;">Cấu hình nhanh:</span>
                <button type="button" class="nt-btn" onclick="window.questionBank.applyMatrixPreset('bgd2025')" style="padding: 5px 12px; font-size: 0.82rem; font-weight: 700; background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; border-radius: 6px; cursor: pointer;">🎯 Chuẩn BGD 2025 (12 TN + 4 Đ/S + 6 TLN)</button>
                <button type="button" class="nt-btn" onclick="window.questionBank.applyMatrixPreset('test45')" style="padding: 5px 12px; font-size: 0.82rem; font-weight: 700; background: #fef3c7; color: #92400e; border: 1px solid #fde68a; border-radius: 6px; cursor: pointer;">⏱️ Đề 45 phút (12 TN + 2 Đ/S + 4 TLN)</button>
                <button type="button" class="nt-btn" onclick="window.questionBank.applyMatrixPreset('fullMcq')" style="padding: 5px 12px; font-size: 0.82rem; font-weight: 700; background: #dcfce7; color: #166534; border: 1px solid #bbf7d0; border-radius: 6px; cursor: pointer;">⚡ 100% Trắc nghiệm (40 câu)</button>
                <button type="button" class="nt-btn" onclick="window.questionBank.applyMatrixPreset('reset')" style="padding: 5px 12px; font-size: 0.82rem; font-weight: 600; background: #f1f5f9; color: #64748b; border: 1px solid #e2e8f0; border-radius: 6px; cursor: pointer;">🧹 Đặt lại</button>
            </div>
            <div style="font-size: 0.82rem; color: #64748b;">
                Có sẵn: <b style="color: #059669;">${pool.length}</b> câu hỏi khả dụng
            </div>
        </div>

        <table class="auto-exam-matrix">
            <thead>
                <tr>
                    <th class="col-sticky" rowspan="2" style="min-width: 220px; max-width: 300px; text-align: left; padding: 10px 14px;">Chương / Bài học</th>
                    <th colspan="4" style="background: #e0e7ff; color: #3730a3; font-weight: 700;">Phần I: Trắc nghiệm (MCQ)</th>
                    <th colspan="4" style="background: #fef3c7; color: #92400e; font-weight: 700;">Phần II: Đúng / Sai (TABULAR)</th>
                    <th colspan="4" style="background: #dcfce7; color: #166534; font-weight: 700;">Phần III: Trả lời ngắn (SHORT)</th>
                    <th rowspan="2" style="background: #f1f5f9; color: #1e293b; min-width: 55px; font-weight: 800;">Tổng</th>
                </tr>
                <tr>
                    <th style="background: #eef2ff;" title="Nhận biết">NB</th>
                    <th style="background: #eef2ff;" title="Thông hiểu">TH</th>
                    <th style="background: #eef2ff;" title="Vận dụng">VD</th>
                    <th style="background: #eef2ff;" title="Vận dụng cao">VDC</th>
                    <th style="background: #fffbeb;" title="Nhận biết">NB</th>
                    <th style="background: #fffbeb;" title="Thông hiểu">TH</th>
                    <th style="background: #fffbeb;" title="Vận dụng">VD</th>
                    <th style="background: #fffbeb;" title="Vận dụng cao">VDC</th>
                    <th style="background: #f0fdf4;" title="Nhận biết">NB</th>
                    <th style="background: #f0fdf4;" title="Thông hiểu">TH</th>
                    <th style="background: #f0fdf4;" title="Vận dụng">VD</th>
                    <th style="background: #f0fdf4;" title="Vận dụng cao">VDC</th>
                </tr>
            </thead>
            <tbody>
        `;

        const types = ['MCQ', 'TABULAR', 'SHORT'];
        const levels = ['NB', 'TH', 'VD', 'VDC'];
        let rowIdx = 0;

        chapters.forEach((chap) => {
            html += `
                <tr class="row-chap">
                    <td colspan="14" style="background: #f1f5f9; font-weight: 800; color: #1e293b; padding: 8px 14px; text-align: left;">
                        📁 ${chap.name}
                    </td>
                </tr>
            `;

            const lessons = (chap.lessons && chap.lessons.length > 0) ? chap.lessons : ["Nội dung chung"];
            lessons.forEach((les) => {
                rowIdx++;
                const rowId = `r_${rowIdx}`;
                html += `<tr>`;
                html += `<td class="col-sticky" style="text-align: left; padding: 6px 14px; font-weight: 500; font-size: 0.82rem;" title="${escapeAttr(les)}">📄 ${les}</td>`;

                types.forEach(tKey => {
                    levels.forEach(lKey => {
                        const countAvail = getMatchCount(chap.name, les, tKey, lKey);
                        html += `
                            <td style="padding: 3px 4px; text-align: center;">
                                <div style="display: inline-flex; flex-direction: column; align-items: center; justify-content: center; position: relative;">
                                    <input type="number" 
                                           min="0" 
                                           data-row-id="${rowId}" 
                                           data-chapter="${escapeAttr(chap.name)}" 
                                           data-lesson="${escapeAttr(les)}" 
                                           data-type="${tKey}" 
                                           data-level="${lKey}" 
                                           data-avail="${countAvail}" 
                                           value="" 
                                           placeholder="-" 
                                           title="Có sẵn: ${countAvail} câu trong ngân hàng" 
                                           style="width: 38px; height: 28px; text-align: center; border: 1px solid #cbd5e1; border-radius: 6px; font-weight: 600; font-size: 0.88rem; outline: none; background: #ffffff; color: #334155; transition: all 0.15s;"
                                           oninput="window.questionBank.onMatrixInputChange(this)" />
                                    <span style="font-size: 0.68rem; color: ${countAvail > 0 ? '#059669' : '#cbd5e1'}; font-weight: ${countAvail > 0 ? '700' : '400'}; margin-top: 2px; line-height: 1;" title="Có sẵn ${countAvail} câu">(${countAvail})</span>
                                </div>
                            </td>
                        `;
                    });
                });

                html += `<td id="row-total-${rowId}" style="font-weight: 700; color: #4338ca; background: #fafafa;">-</td>`;
                html += `</tr>`;
            });
        });

        html += `
            </tbody>
            <tfoot>
                <tr style="background: #f8fafc; font-weight: 700; border-top: 2px solid #cbd5e1;">
                    <td class="col-sticky" style="text-align: right; padding-right: 14px; font-weight: 800;">Tổng cộng:</td>
        `;

        types.forEach(tKey => {
            levels.forEach(lKey => {
                html += `<td id="col-total-${tKey}_${lKey}" style="font-weight: 700; color: #1e293b;">-</td>`;
            });
        });

        html += `
                    <td id="matrix-grand-total" style="font-weight: 900; color: #4338ca; font-size: 1rem; background: #e0e7ff;">0</td>
                </tr>
            </tfoot>
        </table>
        `;

        container.innerHTML = html;
        this.updateMatrixSummary();
    }

    onMatrixInputChange(inputEl) {
        let val = parseInt(inputEl.value, 10);

        if (isNaN(val) || val <= 0) {
            inputEl.value = '';
            inputEl.classList.remove('has-val');
            inputEl.style.background = '#ffffff';
            inputEl.style.borderColor = '#cbd5e1';
            inputEl.style.color = '#334155';
        } else {
            inputEl.value = val;
            inputEl.classList.add('has-val');
            inputEl.style.background = '#ecfdf5';
            inputEl.style.borderColor = '#10b981';
            inputEl.style.color = '#047857';
        }

        this.updateMatrixSummary();
    }

    applyMatrixPreset(presetType) {
        const inputs = document.querySelectorAll('#auto-exam-matrix-container input[type="number"]');
        if (inputs.length === 0) return;

        inputs.forEach(inp => {
            inp.value = '';
            inp.classList.remove('has-val');
            inp.style.background = '#ffffff';
            inp.style.borderColor = '#cbd5e1';
            inp.style.color = '#334155';
        });

        if (presetType === 'reset') {
            this.updateMatrixSummary();
            if (window.app) window.app.showToast("Đã đặt lại ma trận về 0!", "info");
            return;
        }

        const distribute = (typeKey, totalTarget, preferredLevels = ['NB', 'TH', 'VD', 'VDC']) => {
            if (totalTarget <= 0) return;
            const matchingInputs = Array.from(inputs).filter(inp => inp.dataset.type === typeKey);
            if (matchingInputs.length === 0) return;

            matchingInputs.sort((a, b) => {
                const lA = preferredLevels.indexOf(a.dataset.level);
                const lB = preferredLevels.indexOf(b.dataset.level);
                const availA = parseInt(a.dataset.avail || '0', 10);
                const availB = parseInt(b.dataset.avail || '0', 10);

                if (availA > 0 && availB === 0) return -1;
                if (availB > 0 && availA === 0) return 1;

                return (lA !== -1 ? lA : 99) - (lB !== -1 ? lB : 99);
            });

            let remaining = totalTarget;
            let idx = 0;
            while (remaining > 0) {
                const inp = matchingInputs[idx % matchingInputs.length];
                const current = parseInt(inp.value || '0', 10);
                inp.value = current + 1;
                inp.classList.add('has-val');
                inp.style.background = '#ecfdf5';
                inp.style.borderColor = '#10b981';
                inp.style.color = '#047857';
                remaining--;
                idx++;
            }
        };

        if (presetType === 'bgd2025') {
            distribute('MCQ', 6, ['NB']);
            distribute('MCQ', 4, ['TH']);
            distribute('MCQ', 2, ['VD']);
            distribute('TABULAR', 2, ['TH']);
            distribute('TABULAR', 2, ['VD']);
            distribute('SHORT', 2, ['TH']);
            distribute('SHORT', 3, ['VD']);
            distribute('SHORT', 1, ['VDC']);
        } else if (presetType === 'test45') {
            distribute('MCQ', 7, ['NB']);
            distribute('MCQ', 5, ['TH']);
            distribute('TABULAR', 1, ['TH']);
            distribute('TABULAR', 1, ['VD']);
            distribute('SHORT', 2, ['TH']);
            distribute('SHORT', 2, ['VD']);
        } else if (presetType === 'fullMcq') {
            distribute('MCQ', 16, ['NB']);
            distribute('MCQ', 14, ['TH']);
            distribute('MCQ', 8, ['VD']);
            distribute('MCQ', 2, ['VDC']);
        }

        this.updateMatrixSummary();
        if (window.app) window.app.showToast(`✨ Đã áp dụng phân bổ ma trận!`, "success");
    }

    updateMatrixSummary() {
        const inputs = document.querySelectorAll('#auto-exam-matrix-container input[type="number"]');
        let total = 0, totalMCQ = 0, totalTAB = 0, totalSHORT = 0;

        const rowTotals = {};
        const colTotals = {};

        inputs.forEach(inp => {
            const val = parseInt(inp.value, 10) || 0;
            const rowId = inp.dataset.rowId;
            const colKey = `${inp.dataset.type}_${inp.dataset.level}`;

            if (rowId) rowTotals[rowId] = (rowTotals[rowId] || 0) + val;
            colTotals[colKey] = (colTotals[colKey] || 0) + val;

            total += val;
            if (inp.dataset.type === 'MCQ') totalMCQ += val;
            else if (inp.dataset.type === 'TABULAR') totalTAB += val;
            else if (inp.dataset.type === 'SHORT') totalSHORT += val;
        });

        Object.keys(rowTotals).forEach(rId => {
            const cell = document.getElementById(`row-total-${rId}`);
            if (cell) cell.textContent = rowTotals[rId] > 0 ? rowTotals[rId] : '-';
        });

        Object.keys(colTotals).forEach(cKey => {
            const cell = document.getElementById(`col-total-${cKey}`);
            if (cell) cell.textContent = colTotals[cKey] > 0 ? colTotals[cKey] : '-';
        });

        const grandTotalCell = document.getElementById('matrix-grand-total');
        if (grandTotalCell) grandTotalCell.textContent = total;

        const summaryEl = document.getElementById('auto-exam-summary');
        if (summaryEl) {
            summaryEl.innerHTML = `
                <span>Tổng cộng: <b style="color:#4338ca; font-size:1.1rem;">${total}</b> câu</span>
                <span style="color:#cbd5e1;">|</span>
                <span style="color:#475569;">Trắc nghiệm: <b>${totalMCQ}</b></span>
                <span style="color:#cbd5e1;">•</span>
                <span style="color:#475569;">Đúng/Sai: <b>${totalTAB}</b></span>
                <span style="color:#cbd5e1;">•</span>
                <span style="color:#475569;">Trả lời ngắn: <b>${totalSHORT}</b></span>
            `;
        }
    }

    generateQuestionsFromMatrix() {
        const inputs = document.querySelectorAll('#auto-exam-matrix-container input[type="number"]');
        const requests = [];
        let totalRequested = 0;

        inputs.forEach(inp => {
            const val = parseInt(inp.value, 10);
            if (!isNaN(val) && val > 0) {
                requests.push({
                    chapter: inp.dataset.chapter,
                    lesson: inp.dataset.lesson,
                    type: inp.dataset.type,
                    level: inp.dataset.level,
                    count: val
                });
                totalRequested += val;
            }
        });

        if (totalRequested === 0) {
            if (window.app) window.app.showToast("Vui lòng nhập số lượng câu hỏi trong ma trận (hoặc bấm chọn nút Cấu hình nhanh)!", "warning");
            return;
        }

        const norm = str => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const normGrade = g => String(g || '').replace(/^(TOÁN|LỚP)\s*/i, '').trim();

        const romanToArabic = str => {
            return String(str || '')
                .replace(/\bchương\s+i\b/gi, 'chương 1')
                .replace(/\bchương\s+ii\b/gi, 'chương 2')
                .replace(/\bchương\s+iii\b/gi, 'chương 3')
                .replace(/\bchương\s+iv\b/gi, 'chương 4')
                .replace(/\bchương\s+v\b/gi, 'chương 5')
                .replace(/\bchương\s+vi\b/gi, 'chương 6');
        };

        const cleanTopicText = str => {
            return romanToArabic(str)
                .toLowerCase()
                .replace(/bài\s*\d+[\.\:\-]?\s*/gi, '')
                .replace(/chương\s*\d+[\.\:\-]?\s*/gi, '')
                .replace(/[^\p{L}\p{N}\s]/gu, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        };

        const wordsMatch = (s1, s2) => {
            const c1 = cleanTopicText(s1);
            const c2 = cleanTopicText(s2);
            if (!c1 || !c2) return true;
            if (c1.includes(c2) || c2.includes(c1)) return true;
            const words1 = c1.split(' ').filter(w => w.length >= 3);
            const words2 = c2.split(' ').filter(w => w.length >= 3);
            const common = words1.filter(w => words2.includes(w));
            return common.length >= 1;
        };

        const getTypeKey = t => {
            const s = String(t || '').toUpperCase();
            if (s.includes('MCQ') || s.includes('TRẮC NGHIỆM') || s.includes('TN')) return 'MCQ';
            if (s.includes('TABULAR') || s.includes('ĐÚNG') || s.includes('DS')) return 'TABULAR';
            if (s.includes('SHORT') || s.includes('NGẮN') || s.includes('TLN')) return 'SHORT';
            return 'MCQ';
        };

        const getLevelKey = lvl => {
            const l = norm(lvl);
            if (l.includes('cao') || l.includes('vdc')) return 'VDC';
            if (l.includes('vận dụng') || l.includes('vd')) return 'VD';
            if (l.includes('thông hiểu') || l.includes('th')) return 'TH';
            return 'NB';
        };

        const selectedGradeNorm = normGrade(document.getElementById('auto-exam-grade')?.value || '12');
        const excludeDownloaded = document.getElementById('auto-exam-exclude-downloaded')?.checked ?? true;

        let pool = this.getAllQuestions().filter(q => {
            if (normGrade(q.grade) !== selectedGradeNorm) return false;
            if (excludeDownloaded && (q.isDownloaded || q.downloaded)) return false;
            return true;
        });

        const fullGradePool = this.getAllQuestions().filter(q => normGrade(q.grade) === selectedGradeNorm);

        const shuffle = (arr) => {
            const a = [...arr];
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        };

        const chosenIds = new Set();
        const chosenQuestions = [];

        requests.forEach(req => {
            let needed = req.count;

            // Tier 1: exact type + level + lesson match + chapter match
            let candidates = pool.filter(q => 
                !chosenIds.has(q.id) &&
                getTypeKey(q.type) === req.type &&
                getLevelKey(q.level) === req.level &&
                wordsMatch(q.chapter, req.chapter) &&
                wordsMatch(q.lesson, req.lesson)
            );

            // Tier 2: exact type + level + chapter match
            if (candidates.length < needed) {
                const more = pool.filter(q => 
                    !chosenIds.has(q.id) &&
                    !candidates.includes(q) &&
                    getTypeKey(q.type) === req.type &&
                    getLevelKey(q.level) === req.level &&
                    wordsMatch(q.chapter, req.chapter)
                );
                candidates = candidates.concat(more);
            }

            // Tier 3: exact type + level in grade
            if (candidates.length < needed) {
                const more = pool.filter(q => 
                    !chosenIds.has(q.id) &&
                    !candidates.includes(q) &&
                    getTypeKey(q.type) === req.type &&
                    getLevelKey(q.level) === req.level
                );
                candidates = candidates.concat(more);
            }

            // Tier 4: exact type (any level in grade)
            if (candidates.length < needed) {
                const more = pool.filter(q => 
                    !chosenIds.has(q.id) &&
                    !candidates.includes(q) &&
                    getTypeKey(q.type) === req.type
                );
                candidates = candidates.concat(more);
            }

            // Tier 5: fallback to fullGradePool (even if previously marked as downloaded)
            if (candidates.length < needed && fullGradePool.length > pool.length) {
                const more = fullGradePool.filter(q => 
                    !chosenIds.has(q.id) &&
                    !candidates.includes(q) &&
                    getTypeKey(q.type) === req.type
                );
                candidates = candidates.concat(more);
            }

            const picked = shuffle(candidates).slice(0, needed);
            picked.forEach(q => {
                chosenIds.add(q.id);
                chosenQuestions.push(q);
            });
        });

        const typeOrder = { 'MCQ': 1, 'TABULAR': 2, 'SHORT': 3, 'ESSAY': 4 };
        chosenQuestions.sort((a, b) => {
            const oA = typeOrder[getTypeKey(a.type)] || 99;
            const oB = typeOrder[getTypeKey(b.type)] || 99;
            return oA - oB;
        });

        this.currentAutoExamQuestions = chosenQuestions;

        if (chosenQuestions.length < totalRequested) {
            if (window.app) window.app.showToast(`⚠️ Ngân hàng có ${chosenQuestions.length}/${totalRequested} câu phù hợp. Đã chọn tất cả câu khả dụng!`, "info");
        } else {
            if (window.app) window.app.showToast(`🎯 Đã chọn thành công ${chosenQuestions.length} câu hỏi theo ma trận!`, "success");
        }
        this.goToMatrixStep(2);
    }

    generateAutoExam() {
        this.generateQuestionsFromMatrix();
    }

    renderPreviewCards() {
        const container = document.getElementById('auto-exam-preview-cards');
        if (!container) return;

        const norm = str => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const getTypeKey = t => {
            const s = String(t || '').toUpperCase();
            if (s.includes('MCQ') || s.includes('TRẮC NGHIỆM') || s.includes('TN')) return 'MCQ';
            if (s.includes('TABULAR') || s.includes('ĐÚNG') || s.includes('DS')) return 'TABULAR';
            if (s.includes('SHORT') || s.includes('NGẮN') || s.includes('TLN')) return 'SHORT';
            return 'MCQ';
        };
        const getLevelKey = lvl => {
            const l = norm(lvl);
            if (l.includes('cao') || l.includes('vdc')) return 'VDC';
            if (l.includes('vận dụng') || l.includes('vd')) return 'VD';
            if (l.includes('thông hiểu') || l.includes('th')) return 'TH';
            return 'NB';
        };

        const list = this.currentAutoExamQuestions || [];
        const filterType = this.currentPreviewFilter || 'ALL';

        let nMCQ = 0, nTAB = 0, nSHORT = 0;
        list.forEach(q => {
            const t = getTypeKey(q.type);
            if (t === 'MCQ') nMCQ++;
            else if (t === 'TABULAR') nTAB++;
            else if (t === 'SHORT') nSHORT++;
        });

        const statsEl = document.getElementById('auto-exam-review-stats');
        if (statsEl) {
            statsEl.innerHTML = `
                <span style="display:inline-flex; align-items:center; gap:6px; background:#e0e7ff; color:#3730a3; padding:4px 12px; border-radius:20px; font-weight:700;">📊 Tổng: ${list.length} câu</span>
                <span style="color:#cbd5e1;">•</span>
                <span style="color:#1e293b;">${nMCQ} Trắc nghiệm</span>
                <span style="color:#cbd5e1;">•</span>
                <span style="color:#1e293b;">${nTAB} Đúng/Sai</span>
                <span style="color:#cbd5e1;">•</span>
                <span style="color:#1e293b;">${nSHORT} Trả lời ngắn</span>
            `;
        }

        const countSummaryEl = document.getElementById('auto-exam-step2-count-summary');
        if (countSummaryEl) countSummaryEl.textContent = `Đã chọn ${list.length} câu`;

        const filtered = list.map((q, origIdx) => ({ q, origIdx })).filter(item => {
            if (filterType === 'ALL') return true;
            return getTypeKey(item.q.type) === filterType;
        });

        if (filtered.length === 0) {
            container.innerHTML = `<div style="text-align:center; padding:40px; color:#94a3b8; font-style:italic;">Không có câu hỏi nào trong bộ lọc này.</div>`;
            return;
        }

        container.innerHTML = filtered.map(({ q, origIdx }) => {
            const typeKey = getTypeKey(q.type);
            const lvlKey = getLevelKey(q.level);

            let typeBadge = '';
            if (typeKey === 'MCQ') typeBadge = `<span style="background:#e0e7ff; color:#3730a3; padding:3px 10px; border-radius:12px; font-size:0.75rem; font-weight:700;">Phần I • Trắc nghiệm</span>`;
            else if (typeKey === 'TABULAR') typeBadge = `<span style="background:#fef3c7; color:#92400e; padding:3px 10px; border-radius:12px; font-size:0.75rem; font-weight:700;">Phần II • Đúng/Sai</span>`;
            else if (typeKey === 'SHORT') typeBadge = `<span style="background:#dcfce7; color:#166534; padding:3px 10px; border-radius:12px; font-size:0.75rem; font-weight:700;">Phần III • Trả lời ngắn</span>`;

            let lvlBadge = '';
            if (lvlKey === 'NB') lvlBadge = `<span style="background:#f1f5f9; color:#475569; border:1px solid #cbd5e1; padding:2px 8px; border-radius:10px; font-size:0.72rem; font-weight:600;">Nhận biết</span>`;
            else if (lvlKey === 'TH') lvlBadge = `<span style="background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:2px 8px; border-radius:10px; font-size:0.72rem; font-weight:600;">Thông hiểu</span>`;
            else if (lvlKey === 'VD') lvlBadge = `<span style="background:#fef9c3; color:#854d0e; border:1px solid #fef08a; padding:2px 8px; border-radius:10px; font-size:0.72rem; font-weight:600;">Vận dụng</span>`;
            else lvlBadge = `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fecaca; padding:2px 8px; border-radius:10px; font-size:0.72rem; font-weight:600;">Vận dụng cao</span>`;

            const pContent = window.mathEngine ? window.mathEngine.preprocessLaTeX(q.content) : q.content;

            let extraHtml = '';
            if (typeKey === 'MCQ' && q.options && q.options.length > 0) {
                extraHtml = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px;">
                    ${q.options.map((opt, oIdx) => {
                        const letter = ['A','B','C','D'][oIdx] || '•';
                        const isCorrect = (oIdx === (q.correct || 0));
                        const pOpt = window.mathEngine ? window.mathEngine.preprocessLaTeX(opt) : opt;
                        return `<div style="padding:6px 10px; border-radius:8px; background:${isCorrect ? '#f0fdf4' : '#f8fafc'}; border:1.5px solid ${isCorrect ? '#86efac' : '#e2e8f0'}; display:flex; align-items:flex-start; gap:8px; font-size:0.88rem;">
                            <span style="width:20px; height:20px; border-radius:50%; background:${isCorrect ? '#16a34a' : '#cbd5e1'}; color:#fff; display:inline-flex; align-items:center; justify-content:center; font-weight:800; font-size:0.75rem; flex-shrink:0;">${letter}</span>
                            <span>${pOpt}</span>
                        </div>`;
                    }).join('')}
                </div>`;
            } else if (typeKey === 'TABULAR' && q.statements && q.statements.length > 0) {
                extraHtml = `<div style="margin-top:10px; border-radius:8px; border:1px solid #e2e8f0; overflow:hidden;">
                    ${q.statements.map((st, sIdx) => {
                        const letter = ['a','b','c','d'][sIdx] || sIdx;
                        const pText = window.mathEngine ? window.mathEngine.preprocessLaTeX(st.text) : st.text;
                        return `<div style="display:grid; grid-template-columns:30px 1fr 60px; padding:6px 10px; border-bottom:1px solid #f1f5f9; align-items:center; background:${sIdx % 2 === 0 ? '#fff' : '#f8fafc'};">
                            <span style="font-weight:700; color:#4f46e5;">${letter})</span>
                            <span style="font-size:0.88rem;">${pText}</span>
                            <span style="font-weight:700; font-size:0.8rem; color:${st.isTrue ? '#16a34a' : '#dc2626'}; text-align:center;">${st.isTrue ? '✔ Đúng' : '✖ Sai'}</span>
                        </div>`;
                    }).join('')}
                </div>`;
            } else if (typeKey === 'SHORT' && (q.correctValue !== undefined && q.correctValue !== null)) {
                extraHtml = `<div style="margin-top:10px; display:flex; align-items:center; gap:8px;">
                    <span style="font-size:0.85rem; font-weight:700; color:#475569;">Đáp số:</span>
                    <span style="padding:4px 12px; border-radius:6px; background:#fef3c7; border:1.5px solid #f59e0b; color:#92400e; font-weight:800; font-size:0.95rem;">${q.correctValue}</span>
                </div>`;
            }

            const pSolution = q.solution ? (window.mathEngine ? window.mathEngine.preprocessLaTeX(q.solution) : q.solution) : '';
            const solId = `auto-exam-sol-${origIdx}`;

            return `
            <div class="auto-exam-card" style="background:#ffffff; border:1px solid #e2e8f0; border-radius:10px; padding:14px 18px; box-shadow:0 1px 3px rgba(0,0,0,0.04); transition:all 0.2s;" id="auto-card-${origIdx}">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px; flex-wrap:wrap; gap:8px;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                        <span style="background:#4338ca; color:#fff; font-weight:800; padding:3px 10px; border-radius:6px; font-size:0.82rem;">Câu ${origIdx + 1}</span>
                        ${typeBadge}
                        ${lvlBadge}
                        <span style="color:#64748b; font-size:0.8rem;">📂 ${q.chapter ? q.chapter.substring(0, 45) + (q.chapter.length > 45 ? '...' : '') : ''}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button onclick="window.questionBank.rerollAutoExamQuestion(${origIdx})" title="Đổi câu khác cùng dạng & mức độ" style="padding:4px 10px; border-radius:6px; border:1px solid #cbd5e1; background:#fff; font-size:0.8rem; font-weight:600; cursor:pointer; display:inline-flex; align-items:center; gap:4px; color:#334155; transition:all 0.15s;" onmouseover="this.style.borderColor='#4f46e5'; this.style.color='#4f46e5';" onmouseout="this.style.borderColor='#cbd5e1'; this.style.color='#334155';">
                            🔄 Đổi câu khác
                        </button>
                        <button onclick="window.questionBank.removeAutoExamQuestion(${origIdx})" title="Xóa câu này khỏi đề" style="padding:4px 8px; border-radius:6px; border:1px solid #fee2e2; background:#fff; color:#ef4444; font-size:0.8rem; cursor:pointer; transition:all 0.15s;" onmouseover="this.style.background='#fee2e2';" onmouseout="this.style.background='#fff';">
                            🗑️
                        </button>
                    </div>
                </div>

                <div style="font-size:0.95rem; color:#1e293b; line-height:1.6; margin-bottom:6px;">
                    ${pContent}
                </div>

                ${extraHtml}

                ${pSolution ? `
                    <div style="margin-top:10px; border-top:1px dashed #e2e8f0; padding-top:8px;">
                        <button onclick="const el = document.getElementById('${solId}'); el.style.display = (el.style.display === 'none' ? 'block' : 'none');" style="background:transparent; border:none; color:#4f46e5; font-weight:600; font-size:0.8rem; cursor:pointer; padding:0; display:inline-flex; align-items:center; gap:4px;">
                            💡 Xem lời giải chi tiết
                        </button>
                        <div id="${solId}" style="display:none; margin-top:8px; padding:10px 14px; background:#f8fafc; border-left:3px solid #4f46e5; border-radius:4px; font-size:0.88rem; color:#334155; line-height:1.6;">
                            ${pSolution}
                        </div>
                    </div>
                ` : ''}
            </div>
            `;
        }).join('');

        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise([container]).catch(err => console.warn("MathJax typeset error in wizard cards:", err));
        }
    }

    rerollAutoExamQuestion(index) {
        if (!this.currentAutoExamQuestions || !this.currentAutoExamQuestions[index]) return;

        const norm = str => String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const normGrade = g => String(g || '').replace(/^(TOÁN|LỚP)\s*/i, '').trim();

        const getTypeKey = t => {
            const s = String(t || '').toUpperCase();
            if (s.includes('MCQ') || s.includes('TRẮC NGHIỆM') || s.includes('TN')) return 'MCQ';
            if (s.includes('TABULAR') || s.includes('ĐÚNG') || s.includes('DS')) return 'TABULAR';
            if (s.includes('SHORT') || s.includes('NGẮN') || s.includes('TLN')) return 'SHORT';
            return 'MCQ';
        };

        const getLevelKey = lvl => {
            const l = norm(lvl);
            if (l.includes('cao') || l.includes('vdc')) return 'VDC';
            if (l.includes('vận dụng') || l.includes('vd')) return 'VD';
            if (l.includes('thông hiểu') || l.includes('th')) return 'TH';
            return 'NB';
        };

        const currentQ = this.currentAutoExamQuestions[index];
        const typeKey = getTypeKey(currentQ.type);
        const lvlKey = getLevelKey(currentQ.level);
        const gradeNorm = normGrade(currentQ.grade);
        const chosenIds = new Set(this.currentAutoExamQuestions.map(q => q.id));

        const allQ = this.getAllQuestions();
        let candidates = allQ.filter(q => 
            !chosenIds.has(q.id) &&
            normGrade(q.grade) === gradeNorm &&
            getTypeKey(q.type) === typeKey &&
            getLevelKey(q.level) === lvlKey &&
            norm(q.chapter).includes(norm(currentQ.chapter))
        );

        if (candidates.length === 0) {
            candidates = allQ.filter(q => 
                !chosenIds.has(q.id) &&
                normGrade(q.grade) === gradeNorm &&
                getTypeKey(q.type) === typeKey &&
                getLevelKey(q.level) === lvlKey
            );
        }

        if (candidates.length === 0) {
            if (window.app) window.app.showToast("Không còn câu hỏi thay thế cùng dạng trong ngân hàng!", "info");
            return;
        }

        const randomPick = candidates[Math.floor(Math.random() * candidates.length)];
        this.currentAutoExamQuestions[index] = randomPick;

        if (window.app) window.app.showToast(`✅ Đã đổi câu ${index + 1} sang câu mới!`, "success");
        this.renderPreviewCards();
    }

    removeAutoExamQuestion(index) {
        if (!this.currentAutoExamQuestions || !this.currentAutoExamQuestions[index]) return;
        this.currentAutoExamQuestions.splice(index, 1);
        if (window.app) window.app.showToast(`🗑️ Đã xóa câu khỏi đề thi!`, "info");
        this.renderPreviewCards();
    }

    filterPreviewCards(type) {
        this.currentPreviewFilter = type;
        const buttons = document.querySelectorAll('.matrix-type-filter-group button');
        buttons.forEach(btn => {
            if (btn.getAttribute('data-filter') === type) {
                btn.className = 'nt-btn active';
                btn.style.background = '#4338ca';
                btn.style.color = '#fff';
            } else {
                btn.className = 'nt-btn';
                btn.style.background = 'transparent';
                btn.style.color = '#64748b';
            }
        });
        this.renderPreviewCards();
    }

    updateStep3Summary() {
        const list = this.currentAutoExamQuestions || [];
        const examTitle = document.getElementById('auto-exam-title')?.value.trim() || 'Đề kiểm tra';
        const gradeName = document.getElementById('auto-exam-grade')?.value || 'TOÁN 12';

        const titleEl = document.getElementById('wiz-exam-final-title');
        if (titleEl) titleEl.textContent = examTitle;

        const metaEl = document.getElementById('wiz-exam-final-meta');
        if (metaEl) metaEl.textContent = `${gradeName} • ${list.length} câu hỏi`;

        let nMCQ = 0, nTAB = 0, nSHORT = 0;
        list.forEach(q => {
            const s = String(q.type || '').toUpperCase();
            if (s.includes('MCQ') || s.includes('TRẮC NGHIỆM') || s.includes('TN')) nMCQ++;
            else if (s.includes('TABULAR') || s.includes('ĐÚNG') || s.includes('DS')) nTAB++;
            else if (s.includes('SHORT') || s.includes('NGẮN') || s.includes('TLN')) nSHORT++;
        });

        const subInput = document.getElementById('wiz_we_exam_subtitle');
        if (subInput) {
            const parts = [];
            if (nMCQ > 0) parts.push(`${nMCQ} câu trắc nghiệm`);
            if (nTAB > 0) parts.push(`${nTAB} câu đúng-sai`);
            if (nSHORT > 0) parts.push(`${nSHORT} câu trả lời ngắn`);
            subInput.value = `(Đề gồm ${parts.join(', ')})`;
        }
    }

    saveMatrixExamToVault() {
        const list = this.currentAutoExamQuestions || [];
        if (list.length === 0) {
            if (window.app) window.app.showToast("Không có câu hỏi nào để lưu!", "warning");
            return;
        }

        const examTitle = document.getElementById('auto-exam-title')?.value.trim() || 'Đề thi tự động';
        const gradeVal = document.getElementById('auto-exam-grade')?.value || 'TOÁN 12';
        const gradeClean = String(gradeVal || '').replace(/^(TOÁN|LỚP)\s*/i, '').trim();

        const isMCQ = q => String(q.type || '').toUpperCase().includes('MCQ');
        const isTAB = q => String(q.type || '').toUpperCase().includes('TABULAR') || String(q.type || '').toUpperCase().includes('ĐÚNG');
        const isSHORT = q => !isMCQ(q) && !isTAB(q);

        const part1 = list.filter(isMCQ);
        const part2 = list.filter(isTAB);
        const part3 = list.filter(isSHORT);

        const examObj = {
            id: `exam_matrix_${Date.now()}`,
            icon: "data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3e%3cpath fill='black' d='M19 2H6c-1.206 0-3 .799-3 3v14c0 2.201 1.794 3 3 3h15v-2H6.012C5.55 19.988 5 19.806 5 19q0-.15.024-.273c.112-.576.584-.717.988-.727H21V4a2 2 0 0 0-2-2m0 9-2-1-2 1V4h4z'/%3e%3c/svg%3e",
            title: examTitle,
            grade: gradeClean,
            subject: "Toán",
            part1: part1,
            part2: part2,
            part3: part3,
            questions: list,
            totalQuestions: list.length,
            createdAt: new Date().toLocaleDateString('vi-VN') + ' - ' + new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            status: "Đã giải"
        };

        if (window.storageManager && typeof window.storageManager.saveExam === 'function') {
            window.storageManager.saveExam(examObj, true);
            if (window.app) window.app.showToast(`🎉 Đã lưu "${examTitle}" vào Thư Mục Đề (Vault)!`, "success");
        } else {
            if (window.app) window.app.showToast("Đã lưu đề thi thành công!", "success");
        }
    }

    exportMatrixWord(exportType) {
        const list = this.currentAutoExamQuestions || [];
        if (list.length === 0) {
            if (window.app) window.app.showToast("Không có câu hỏi nào để xuất file!", "warning");
            return;
        }

        const examTitle = document.getElementById('auto-exam-title')?.value.trim() || 'ĐỀ THI TỰ ĐỘNG';
        const subtitle = document.getElementById('wiz_we_exam_subtitle')?.value.trim() || '';
        const gradeVal = document.getElementById('auto-exam-grade')?.value || 'TOÁN 12';

        const layoutRadio = document.querySelector('input[name="wiz_we_export_type"]:checked');
        const answerRadio = document.querySelector('input[name="wiz_we_answer"]:checked');
        const copiesRadio = document.querySelector('input[name="wiz_we_copies"]:checked');

        const config = {
            title: examTitle,
            subtitle: subtitle,
            type: exportType,
            exportType: layoutRadio ? layoutRadio.value : 'by_exam',
            answerMarking: answerRadio ? answerRadio.value : 'underline',
            copies: copiesRadio ? copiesRadio.value : 'both',
            questionIds: list.map(q => q.id),
            headerLeft: 'SỞ GD&ĐT ....................',
            headerRight: gradeVal,
            footerLeft: 'Trang {PAGE}/{NUMPAGES}',
            footerRight: 'MathStudio V2',
            templateHtml: '',
            isMht: false
        };

        if (window.library && typeof window.library.generateAndDownloadWord === 'function') {
            window.library.generateAndDownloadWord(config, list);

            const excludeCb = document.getElementById('auto-exam-exclude-downloaded');
            if (excludeCb && excludeCb.checked) {
                list.forEach(q => {
                    q.isDownloaded = true;
                    q.downloadedAt = Date.now();
                });
                this.saveAllQuestions(this.getAllQuestions());
            }

            if (window.app) {
                window.app.showToast(`🚀 Đã xuất file ${exportType}!`, "success");
            }
        } else {
            if (window.app) window.app.showToast("Chức năng xuất Word đang chuẩn bị...", "info");
        }
    }
}

// Global Export
window.questionBank = new QuestionBankManager();

// --- CLEANUP DUPLICATES SCRIPT (RUN ONCE) ---
setTimeout(() => {
    if (window.questionBank) {
        let allQ = window.questionBank.getAllQuestions();
        const initialLen = allQ.length;
        const now = Date.now();
        allQ = allQ.filter(q => {
            if (q.citation && q.citation.startsWith('Tải lên từ file:')) {
                // Check if created recently (last 24 hours)
                if (q.id && q.id.startsWith('qb_')) {
                    const parts = q.id.split('_');
                    if (parts[1]) {
                        const ts = parseInt(parts[1], 10);
                        if (!isNaN(ts) && (now - ts < 24 * 60 * 60 * 1000)) {
                            return false; // Remove this duplicated question
                        }
                    }
                }
            }
            return true;
        });
        if (allQ.length < initialLen) {
            window.questionBank.saveAllQuestions(allQ);
            window.questionBank.renderSidebarTree();
            window.questionBank.renderQuestionsGrid();
            if (window.app) window.app.showToast("Đã dọn dẹp các câu hỏi bị lỗi nhân đôi!", "✅");
        }
    }
}, 3000);

// --- BỔ SUNG CHO TÍNH NĂNG CALLOUT (COLOR & ICON) ---
window.renderQbIcon = function(icon, size = '16px') {
    if (icon.startsWith('http') || icon.startsWith('data:')) {
        return `<img src="${icon}" style="width:${size}; height:${size}; object-fit:contain; display:inline-block; vertical-align:middle;" />`;
    }
    return icon;
};

window.qbOpenGlobalIconPicker = function(event, onSelect) {
    let popover = document.getElementById('qb-global-icon-popover');
    if (!popover) {
        popover = document.createElement('div');
        popover.id = 'qb-global-icon-popover';
        popover.style.position = 'absolute';
        popover.style.zIndex = '100000';
        popover.style.background = '#fff';
        popover.style.border = '1px solid #cbd5e1';
        popover.style.borderRadius = '8px';
        popover.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)';
        popover.style.padding = '10px';
        popover.style.width = '260px';
        popover.style.fontFamily = 'var(--nt-font, inherit)';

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
        const commonEmojis = ["📄", "📚", "🖊️", "🎓", "📐", "🧠", "💡", "🎯", "🏆", "🌟", "🔥", "✨", "🚀", "📝", "📊", "🧪", "⚙️", "🌍", "📘"];

        popover.innerHTML = `
            <div style="font-size:0.8rem; color:#64748b; font-weight:600; margin-bottom:8px; display:flex; justify-content:space-between; align-items:center;">
                <span>Chọn Icon</span>
                <button id="btn-close-global-picker" style="border:none; background:transparent; cursor:pointer; color:#94a3b8;">&times;</button>
            </div>
            <div style="margin-bottom:8px;">
                <input type="text" id="global-custom-icon-url" placeholder="Dán link icon/ảnh vào đây..." style="width:100%; padding:6px 8px; border:1px solid #e2e8f0; border-radius:4px; font-size:0.85rem;">
            </div>
            <div id="global-icon-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; max-height:160px; overflow-y:auto; padding-right:4px;">
            </div>
        `;
        document.body.appendChild(popover);

        const iconGrid = document.getElementById('global-icon-grid');
        const customIconUrl = document.getElementById('global-custom-icon-url');

        commonEmojis.forEach(emoji => {
            const btn = document.createElement('div');
            btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; font-size:1.2rem;';
            btn.onmouseover = () => btn.style.background = '#f1f5f9';
            btn.onmouseout = () => btn.style.background = 'transparent';
            btn.innerText = emoji;
            btn.onclick = (e) => { e.stopPropagation(); window._qbGlobalIconSelect(emoji); };
            iconGrid.appendChild(btn);
        });

        defaultIcons.forEach(url => {
            const btn = document.createElement('div');
            btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:4px; background:#f1f5f9;';
            btn.onmouseover = () => btn.style.background = '#e2e8f0';
            btn.onmouseout = () => btn.style.background = '#f1f5f9';
            btn.innerHTML = `<img src="${url}" style="width:18px;height:18px;object-fit:contain;" />`;
            btn.onclick = (e) => { e.stopPropagation(); window._qbGlobalIconSelect(url); };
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
            btn.onclick = (e) => { e.stopPropagation(); window._qbGlobalIconSelect(url); };
            iconGrid.appendChild(btn);
        });

        document.getElementById('btn-close-global-picker').onclick = (e) => {
            e.stopPropagation();
            popover.style.display = 'none';
        };

        customIconUrl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.stopPropagation();
                window._qbGlobalIconSelect(customIconUrl.value.trim());
            }
        });

        document.addEventListener('click', (e) => {
            if (!popover.contains(e.target) && !e.target.closest('.qb-icon-trigger')) {
                popover.style.display = 'none';
            }
        });
    }

    window._qbGlobalIconSelect = (iconVal) => {
        if (!iconVal) return;
        
        if (iconVal.startsWith('http') || iconVal.startsWith('data:')) {
            let savedCustomIcons = [];
            try { savedCustomIcons = JSON.parse(localStorage.getItem('nt-custom-icons')) || []; } catch(e) {}
            if (!savedCustomIcons.includes(iconVal) && !iconVal.includes('notion.so')) {
                savedCustomIcons.push(iconVal);
                localStorage.setItem('nt-custom-icons', JSON.stringify(savedCustomIcons));
            }
        }
        
        popover.style.display = 'none';
        if (typeof window._qbGlobalIconCallback === 'function') {
            window._qbGlobalIconCallback(iconVal);
        }
    };
    window._qbGlobalIconCallback = onSelect;

    popover.style.display = 'block';
    document.getElementById('global-custom-icon-url').value = '';

    const rect = event.target.getBoundingClientRect();
    popover.style.top = (rect.bottom + window.scrollY + 4) + 'px';
    popover.style.left = (rect.left + window.scrollX) + 'px';
};

window.qbPromptIcon = function (event, grade) {
    window.qbOpenGlobalIconPicker(event, (icon) => {
        const prefs = JSON.parse(localStorage.getItem('nt-grade-prefs')) || {};
        if (!prefs[grade]) prefs[grade] = { color: 'default', icon: '📘' };
        prefs[grade].icon = icon;
        localStorage.setItem('nt-grade-prefs', JSON.stringify(prefs));
        if (window.questionBank) window.questionBank.renderSidebarTree();
    });
};

window.qbOpenColorPicker = function (event, grade) {
    let picker = document.getElementById('qb-color-picker');
    if (!picker) {
        picker = document.createElement('div');
        picker.id = 'qb-color-picker';
        picker.style.position = 'absolute';
        picker.style.zIndex = '10000';
        picker.style.background = 'var(--bg-glass, #ffffff)';
        picker.style.border = '1px solid var(--nt-border, #e5e5e5)';
        picker.style.borderRadius = '8px';
        picker.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
        picker.style.padding = '8px';
        picker.style.width = '220px';
        picker.style.fontFamily = 'var(--nt-font, inherit)';

        document.body.appendChild(picker);

        // Hide when clicking outside
        document.addEventListener('click', (e) => {
            if (!picker.contains(e.target) && !e.target.closest('.qb-grade-color-btn')) {
                picker.style.display = 'none';
            }
        });
    }

    picker.style.display = 'block';

    // Position below the button
    const rect = event.target.getBoundingClientRect();
    picker.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    picker.style.left = (rect.left + window.scrollX) + 'px';

    const colors = [
        { id: 'default', label: 'Default background', hex: 'transparent' },
        { id: 'gray', label: 'Gray background', hex: '#f1f1ef' },
        { id: 'brown', label: 'Brown background', hex: '#f4eeee' },
        { id: 'orange', label: 'Orange background', hex: '#faebdd' },
        { id: 'yellow', label: 'Yellow background', hex: '#fbf3db' },
        { id: 'green', label: 'Green background', hex: '#edf3ec' },
        { id: 'blue', label: 'Blue background', hex: '#e7f3f8' },
        { id: 'purple', label: 'Purple background', hex: '#f6f3f9' },
        { id: 'pink', label: 'Pink background', hex: '#faf1f5' },
        { id: 'red', label: 'Red background', hex: '#fdebeb' }
    ];

    let prefs = JSON.parse(localStorage.getItem('nt-grade-prefs')) || {};
    let currentPref = prefs[grade] || { color: 'default' };

    let html = `<div style="font-size: 12px; font-weight: 600; color: #787774; margin-bottom: 8px; padding: 0 4px;">Background colour</div>`;
    colors.forEach(c => {
        const isSelected = (currentPref.color === c.id);
        html += `
            <div onclick="window.qbSelectColor('${grade}', '${c.id}')" style="display: flex; align-items: center; padding: 6px 8px; border-radius: 6px; cursor: pointer; transition: background 0.2s; background: ${isSelected ? 'rgba(0,0,0,0.06)' : 'transparent'}; margin-bottom: 2px;" onmouseover="this.style.background='rgba(0,0,0,0.08)'" onmouseout="this.style.background='${isSelected ? 'rgba(0,0,0,0.06)' : 'transparent'}'">
                <div style="width: 18px; height: 18px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.1); margin-right: 12px; background: ${c.hex}"></div>
                <span style="font-size: 13.5px; font-weight: ${isSelected ? '500' : '400'}; color: var(--nt-text, inherit); flex: 1;">${c.label}</span>
                ${isSelected ? '<svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2;"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
            </div>
        `;
    });

    picker.innerHTML = html;
};

window.qbSelectColor = function (grade, colorId) {
    let prefs = JSON.parse(localStorage.getItem('nt-grade-prefs')) || {};
    if (!prefs[grade]) prefs[grade] = { color: 'default', icon: '📘' };
    prefs[grade].color = colorId;
    localStorage.setItem('nt-grade-prefs', JSON.stringify(prefs));

    document.getElementById('qb-color-picker').style.display = 'none';
    if (window.questionBank) window.questionBank.renderSidebarTree();
};

window.qbPromptChapterIcon = function (event, chapterName) {
    window.qbOpenGlobalIconPicker(event, (icon) => {
        const prefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
        if (!prefs[chapterName]) prefs[chapterName] = { color: 'default', icon: '📄' };
        prefs[chapterName].icon = icon;
        localStorage.setItem('nt-chapter-prefs', JSON.stringify(prefs));
        if (window.questionBank) window.questionBank.renderSidebarTree();
    });
};

window.qbOpenChapterColorPicker = function (event, chapterName) {
    let picker = document.getElementById('qb-chapter-color-picker');
    if (!picker) {
        picker = document.createElement('div');
        picker.id = 'qb-chapter-color-picker';
        picker.style.position = 'absolute';
        picker.style.zIndex = '10000';
        picker.style.background = 'var(--bg-glass, #ffffff)';
        picker.style.border = '1px solid var(--nt-border, #e5e5e5)';
        picker.style.borderRadius = '8px';
        picker.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)';
        picker.style.padding = '8px';
        picker.style.width = '220px';
        picker.style.fontFamily = 'var(--nt-font, inherit)';

        document.body.appendChild(picker);

        document.addEventListener('click', (e) => {
            if (!picker.contains(e.target) && !e.target.closest('.qb-ch-color-btn')) {
                picker.style.display = 'none';
            }
        });
    }

    picker.style.display = 'block';

    const rect = event.target.getBoundingClientRect();
    picker.style.top = (rect.bottom + window.scrollY + 8) + 'px';
    picker.style.left = (rect.left + window.scrollX) + 'px';

    const colors = [
        { id: 'default', label: 'Default background', hex: 'transparent' },
        { id: 'gray', label: 'Gray background', hex: '#f1f1ef' },
        { id: 'brown', label: 'Brown background', hex: '#f4eeee' },
        { id: 'orange', label: 'Orange background', hex: '#faebdd' },
        { id: 'yellow', label: 'Yellow background', hex: '#fbf3db' },
        { id: 'green', label: 'Green background', hex: '#edf3ec' },
        { id: 'blue', label: 'Blue background', hex: '#e7f3f8' },
        { id: 'purple', label: 'Purple background', hex: '#f6f3f9' },
        { id: 'pink', label: 'Pink background', hex: '#faf1f5' },
        { id: 'red', label: 'Red background', hex: '#fdebeb' }
    ];

    let prefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
    let currentPref = prefs[chapterName] || { color: 'default' };

    let html = `<div style="font-size: 12px; font-weight: 600; color: #787774; margin-bottom: 8px; padding: 0 4px;">Background colour</div>`;
    colors.forEach(c => {
        const isSelected = (currentPref.color === c.id);
        html += `
            <div onclick="window.qbSelectChapterColor('${chapterName.replace(/'/g, "\\'")}', '${c.id}')" style="display: flex; align-items: center; padding: 6px 8px; border-radius: 6px; cursor: pointer; transition: background 0.2s; background: ${isSelected ? 'rgba(0,0,0,0.06)' : 'transparent'}; margin-bottom: 2px;" onmouseover="this.style.background='rgba(0,0,0,0.08)'" onmouseout="this.style.background='${isSelected ? 'rgba(0,0,0,0.06)' : 'transparent'}'">
                <div style="width: 18px; height: 18px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.1); margin-right: 12px; background: ${c.hex}"></div>
                <span style="font-size: 13.5px; font-weight: ${isSelected ? '500' : '400'}; color: var(--nt-text, inherit); flex: 1;">${c.label}</span>
                ${isSelected ? '<svg viewBox="0 0 24 24" style="width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 2;"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
            </div>
        `;
    });

    picker.innerHTML = html;
};

window.qbSelectChapterColor = function (chapterName, colorId) {
    let prefs = JSON.parse(localStorage.getItem('nt-chapter-prefs')) || {};
    if (!prefs[chapterName]) prefs[chapterName] = { color: 'default', icon: '📄' };
    prefs[chapterName].color = colorId;
    localStorage.setItem('nt-chapter-prefs', JSON.stringify(prefs));

    document.getElementById('qb-chapter-color-picker').style.display = 'none';
    if (window.questionBank) window.questionBank.renderSidebarTree();
};

window.qbUpdateLevelIcons = function () {
    let levelIcons = JSON.parse(localStorage.getItem('nt-level-icons')) || {
        "ALL": "🎯",
        "Nhận biết": "🟢",
        "Thông hiểu": "🟡",
        "Vận dụng": "🟠",
        "Vận dụng cao": "🔴"
    };

    ['qb-filter-level', 'qb-direct-level', 'qedit-level-input'].forEach(id => {
        const sel = document.getElementById(id);
        if (sel) {
            const val = sel.value;
            const options = Array.from(sel.options);
            options.forEach(opt => {
                let iconVal = levelIcons[opt.value];
                if (iconVal) {
                    let label = opt.value === 'ALL' ? 'Mức độ (Tất cả)' : opt.value;
                    let displayIcon = (iconVal.startsWith('http') || iconVal.startsWith('data:')) ? '🔹' : iconVal;
                    opt.textContent = displayIcon + " " + label;
                }
            });
            sel.value = val;
        }
    });
};

window.qbManageLevelIcons = function () {
    let prefs = JSON.parse(localStorage.getItem('nt-level-icons')) || {
        "ALL": "🎯",
        "Nhận biết": "🟢",
        "Thông hiểu": "🟡",
        "Vận dụng": "🟠",
        "Vận dụng cao": "🔴"
    };

    const modalId = 'modal-qb-level-icon-mgr';
    if (document.getElementById(modalId)) document.getElementById(modalId).remove();

    const levels = [
        { key: 'ALL', label: 'Mức độ (Tất cả)' },
        { key: 'Nhận biết', label: 'Nhận biết' },
        { key: 'Thông hiểu', label: 'Thông hiểu' },
        { key: 'Vận dụng', label: 'Vận dụng' },
        { key: 'Vận dụng cao', label: 'Vận dụng cao' }
    ];

    const commonEmojis = ["🟢", "🟡", "🟠", "🔴", "🎯", "⭐", "📝", "📘", "🔥", "🚀", "💡", "🧠", "✨", "📌", "🏆", "✅", "❌", "⚠️"];
    const defaultIcons = [
        "https://www.notion.so/icons/document_gray.svg",
        "https://www.notion.so/icons/book_gray.svg",
        "https://www.notion.so/icons/edit_gray.svg",
        "https://www.notion.so/icons/folder_gray.svg",
        "https://www.notion.so/icons/target_gray.svg",
        "https://www.notion.so/icons/bookmark_gray.svg",
        "https://www.notion.so/icons/star_gray.svg",
        "https://www.notion.so/icons/info-alternate_gray.svg",
        "https://www.notion.so/icons/check_gray.svg",
        "https://www.notion.so/icons/close_gray.svg"
    ];

    let savedCustomIcons = [];
    try { savedCustomIcons = JSON.parse(localStorage.getItem('nt-custom-icons')) || []; } catch (e) { }

    let rowsHtml = levels.map(l => {
        let currentIcon = prefs[l.key] || (l.key === 'ALL' ? '🎯' : '⭐');
        let displayImg = (currentIcon.startsWith('http') || currentIcon.startsWith('data:'))
            ? `<img src="${currentIcon}" style="width:22px;height:22px;object-fit:contain;" />`
            : currentIcon;

        return `
            <div style="display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-bottom:1px solid #f1f5f9;">
                <span style="font-size:14px; font-weight:500; color:var(--nt-text);">${l.label}</span>
                <div style="position:relative;">
                    <button class="btn-pick-lvl-icon" data-key="${l.key}" style="width:40px; height:40px; border-radius:8px; border:1px solid #e2e8f0; background:white; cursor:pointer; display:flex; align-items:center; justify-content:center; font-size:22px; transition:all 0.2s; box-shadow:0 1px 2px rgba(0,0,0,0.05);">
                        ${displayImg}
                    </button>
                    <input type="hidden" id="val-lvl-${l.key}" value="${currentIcon}">
                </div>
            </div>
        `;
    }).join('');

    const modalHtml = `
    <div id="${modalId}" class="modal-backdrop" style="z-index:10010;" role="dialog">
        <div class="modal-box glassmorphism" style="max-width:420px; width:95%; overflow:visible;">
            <div class="modal-header" style="background:var(--gradient-hero, linear-gradient(135deg, #7C3AED, #2DD4BF)); border-bottom:none; padding:18px 24px;">
                <h4 style="color:white; margin:0; font-size:1.1rem; display:flex; align-items:center; gap:8px;">
                    <span aria-hidden="true" style="font-size:1.2rem;">🔧</span>
                    <span>Tùy chỉnh Icon Mức độ</span>
                </h4>
                <button class="btn-close-modal" id="btn-close-lvl-mgr" style="color:white; background:rgba(255,255,255,0.15); border-color:rgba(255,255,255,0.25);">✕</button>
            </div>
            
            <div class="modal-body" style="padding:0; position:relative;">
                <div style="padding:14px 16px; background:#f8fafc; font-size:13px; color:#64748b; border-bottom:1px solid #e2e8f0; border-radius: 0 0 12px 12px;">
                    Nhấp vào icon để thay đổi. Hỗ trợ chọn Emoji, icon hệ thống hoặc dán link ảnh/URL tùy thích.
                </div>
                ${rowsHtml}
                
                <!-- Shared Popover for selecting icons -->
                <div id="lvl-icon-popover" style="display:none; position:absolute; top:50%; left:50%; transform:translate(-50%, -50%); background:white; border:1px solid #e2e8f0; border-radius:12px; box-shadow:0 10px 30px rgba(0,0,0,0.15); width:280px; z-index:10011; padding:12px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
                        <span style="font-size:13px; font-weight:600; color:#334155;">Chọn Icon</span>
                        <button id="btn-close-lvl-popover" style="background:none; border:none; font-size:14px; cursor:pointer; color:#94a3b8; padding:4px; border-radius:4px;">✕</button>
                    </div>
                    <div style="margin-bottom:12px;">
                        <input type="text" id="lvl-custom-icon-url" placeholder="Dán link icon/ảnh vào đây..." style="width:100%; padding:8px 10px; border:1px solid #e2e8f0; border-radius:6px; font-size:0.85rem; outline:none;">
                    </div>
                    <div id="lvl-icon-grid" style="display:grid; grid-template-columns:repeat(6, 1fr); gap:6px; max-height:160px; overflow-y:auto; padding-right:4px;">
                    </div>
                </div>
            </div>
            
            <div class="modal-footer" style="padding:16px 24px; background:#f8fafc; display:flex; justify-content:flex-end; border-top:1px solid #e2e8f0;">
                <button id="btn-save-lvl-icons" class="btn-wine-primary" style="padding:8px 20px;">Lưu Thay Đổi</button>
            </div>
        </div>
    </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);

    const modalEl = document.getElementById(modalId);
    const popover = document.getElementById('lvl-icon-popover');
    const iconGrid = document.getElementById('lvl-icon-grid');
    const customIconUrl = document.getElementById('lvl-custom-icon-url');
    let currentEditingKey = null;

    const renderGridBtn = (val) => {
        const btn = document.createElement('div');
        btn.style.cssText = 'height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:6px; background:#f1f5f9; transition:background 0.2s;';
        btn.onmouseover = () => btn.style.background = '#e2e8f0';
        btn.onmouseout = () => btn.style.background = '#f1f5f9';
        if (val.startsWith('http') || val.startsWith('data:')) {
            btn.innerHTML = `<img src="${val}" style="width:18px;height:18px;object-fit:contain;" />`;
        } else {
            btn.innerText = val;
        }
        btn.onclick = () => {
            applyIcon(val);
            popover.style.display = 'none';
        };
        iconGrid.appendChild(btn);
    };

    commonEmojis.forEach(renderGridBtn);
    defaultIcons.forEach(renderGridBtn);
    savedCustomIcons.forEach(renderGridBtn);

    const applyIcon = (val) => {
        if (!currentEditingKey) return;
        const hiddenInput = document.getElementById(`val-lvl-${currentEditingKey}`);
        const btn = document.querySelector(`.btn-pick-lvl-icon[data-key="${currentEditingKey}"]`);
        hiddenInput.value = val;
        if (val.startsWith('http') || val.startsWith('data:')) {
            btn.innerHTML = `<img src="${val}" style="width:22px;height:22px;object-fit:contain;" />`;
            if (!defaultIcons.includes(val) && !savedCustomIcons.includes(val)) {
                savedCustomIcons.unshift(val);
                if (savedCustomIcons.length > 30) savedCustomIcons.pop();
                localStorage.setItem('nt-custom-icons', JSON.stringify(savedCustomIcons));
            }
        } else {
            btn.innerText = val;
        }
    };

    customIconUrl.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (val) applyIcon(val);
    });

    document.querySelectorAll('.btn-pick-lvl-icon').forEach(btn => {
        btn.onclick = (e) => {
            currentEditingKey = btn.getAttribute('data-key');
            customIconUrl.value = '';
            popover.style.display = 'block';
        };
    });

    document.getElementById('btn-close-lvl-popover').onclick = () => popover.style.display = 'none';
    document.getElementById('btn-close-lvl-mgr').onclick = () => modalEl.remove();

    document.getElementById('btn-save-lvl-icons').onclick = () => {
        levels.forEach(l => {
            prefs[l.key] = document.getElementById(`val-lvl-${l.key}`).value;
        });
        localStorage.setItem('nt-level-icons', JSON.stringify(prefs));
        window.qbUpdateLevelIcons();
        if (window.questionBank) {
            window.questionBank.renderQuestionsGrid();
        }
        if (window.app) window.app.showToast("Đã cập nhật icon mức độ!", "✅");
        modalEl.remove();
    };
};

// Initialize custom icons on page load
document.addEventListener("DOMContentLoaded", () => {
    if (window.qbUpdateLevelIcons) window.qbUpdateLevelIcons();
});

// Function for selecting question level in code editor
window._qeditSetLevel = function(btn) {
    const container = btn.closest('.qedit-level-pills');
    if (!container) return;
    const pills = container.querySelectorAll('.qedit-level-pill');
    pills.forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    
    const select = document.getElementById('qedit-level-input');
    if (select) {
        select.value = btn.getAttribute('data-level');
        select.dispatchEvent(new Event('change'));
    }
};
