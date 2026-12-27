// js/auth.js
// MathStudio Firebase Authentication & User Management

// ===========================================================================
// MA TRẬN CÁC GÓI NỘI DUNG (CONTENT PACKAGES MATRIX)
// Dùng để Boss cấp quyền truy cập đề cho từng tài khoản User
// ===========================================================================
const CONTENT_PACKAGES = {
    // -----------------------------------------------------------------------
    // TRỤC 1: ĐỀ THI THỬ TN THPT (Theo Niên khoá × Nguồn)
    // -----------------------------------------------------------------------
    thpt: {
        label: 'Đề Thi Thử TN THPT',
        icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M21 10h-2V4h1V2H4v2h1v6H3a1 1 0 0 0-1 1v9h20v-9a1 1 0 0 0-1-1m-7 8v-4h-4v4H7V4h10v14z"/><path d="M9 6h2v2H9zm4 0h2v2h-2zm-4 4h2v2H9zm4 0h2v2h-2z"/></svg>`,
        color: '#9c27b0',
        bgColor: 'rgba(156,39,176,0.08)',
        years: [
            { key: '2425', label: '2024 – 2025' },
            { key: '2526', label: '2025 – 2026' },
            { key: '2426', label: '2024 – 2026 (Combo 2 Năm)' },
        ],
        sources: [
            { key: 'TRUONG', label: 'Đề Trường', desc: 'Đề do từng trường tự biên soạn' },
            { key: 'SO',     label: 'Đề Sở',    desc: 'Đề do Sở GD&ĐT biên soạn cho tỉnh/thành phố' },
            { key: 'COMBO', label: 'Trường & Sở (Combo)', desc: 'Gồm trọn cả đề Trường lẫn Sở của niên khoá' },
        ],
        // pkgId = THPT_{year}_{source}
        makePkgId: (yearKey, sourceKey) => `THPT_${yearKey}_${sourceKey}`,
    },

    // -----------------------------------------------------------------------
    // TRỤC 2: ĐỀ KIỂM TRA ĐỊNH KỲ (Theo Niên khoá × Kỳ × Khối lớp)
    // -----------------------------------------------------------------------
    kt: {
        label: 'Đề Kiểm Tra Định Kỳ',
        icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>`,
        color: '#2383e2',
        bgColor: 'rgba(35,131,226,0.08)',
        years: [
            { key: '2425', label: '2024 – 2025' },
            { key: '2526', label: '2025 – 2026' },
            { key: '2426', label: '2024 – 2026 (Combo 2 Năm)' },
        ],
        periods: [
            { key: 'GK1', label: 'Giữa Kì 1' },
            { key: 'CK1', label: 'Cuối Kì 1' },
            { key: 'GK2', label: 'Giữa Kì 2' },
            { key: 'CK2', label: 'Cuối Kì 2' },
        ],
        grades: [
            { key: 'T10',  label: 'Toán 10' },
            { key: 'T11',  label: 'Toán 11' },
            { key: 'T12',  label: 'Toán 12' },
            { key: 'ALL',  label: 'Trọn 3 lớp (10+11+12)' },
        ],
        // pkgId = KT_{year}_{period}_{grade}
        makePkgId: (yearKey, periodKey, gradeKey) => `KT_${yearKey}_${periodKey}_${gradeKey}`,
    },

    // -----------------------------------------------------------------------
    // GÓI ĐẶC BIỆT (Super VIP)
    // -----------------------------------------------------------------------
    vip: {
        label: 'Gói Đặc Biệt',
        icon: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
        color: '#e67e22',
        bgColor: 'rgba(230,126,34,0.08)',
        packages: [
            { key: 'SUPER_VIP_ALL', label: 'Toàn quyền — Mọi đề mọi năm', desc: 'Truy cập không giới hạn toàn bộ kho đề thi' },
        ],
    },
};

const firebaseConfig = {
  apiKey: "AIzaSyB9SX7FAyVWbbDv0Hq2jyMWBijDqWnGTTQ",
  authDomain: "tkhoa-s-mathstudio.firebaseapp.com",
  projectId: "tkhoa-s-mathstudio",
  storageBucket: "tkhoa-s-mathstudio.firebasestorage.app",
  messagingSenderId: "336657593598",
  appId: "1:336657593598:web:355eacb7a4ffdf461ba1af",
  measurementId: "G-5G4RXBXKCQ"
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();
const db = firebase.firestore();
window.auth = auth;
window.db = db;

class AuthManager {
    constructor() {
        window.authManager = this;
        this.currentUser = null;
        this.userRole = 'user'; // 'user' or 'admin'
        this.isLoginMode = true;
        this.initUI();
        this.listenAuth();
    }

    initUI() {
        this.authContainer = document.getElementById('auth-container');
        this.appContainer = document.getElementById('app-container');
        this.title = document.getElementById('auth-title');
        this.subtitle = document.getElementById('auth-subtitle');
        this.extraRow = document.querySelector('.auth-extra-row');
        this.divider = document.querySelector('.auth-divider');
        this.socialRow = document.querySelector('.auth-social-row');
        this.emailInput = document.getElementById('auth-email');
        this.passwordInput = document.getElementById('auth-password');
        this.submitBtn = document.getElementById('btn-auth-submit');
        this.switchText = document.getElementById('auth-switch-text');
        this.switchBtn = document.getElementById('auth-switch-btn');
        this.errorMsg = document.getElementById('auth-error');
        
        this.passwordConfirmInput = document.getElementById('auth-password-confirm');
        this.fullnameInput = document.getElementById('auth-fullname');
        this.phoneInput = document.getElementById('auth-phone');
        this.schoolInput = document.getElementById('auth-school');
        this.classInput = document.getElementById('auth-class');
        this.dobD = document.getElementById('auth-dob-d');
        this.dobM = document.getElementById('auth-dob-m');
        this.dobY = document.getElementById('auth-dob-y');
        
        this.registerOnlyElements = document.querySelectorAll('.register-only');
        this.pwdGrid = document.getElementById('auth-pwd-grid');
        this.googleBtn = document.getElementById('btn-auth-google');
        this.googleText = document.getElementById('auth-google-text');
        
        if (!this.authContainer) return;

        if (this.switchBtn) {
            this.switchBtn.addEventListener('click', () => {
                this.isLoginMode = !this.isLoginMode;
                this.updateUI();
            });
        }

        if (this.submitBtn) {
            this.submitBtn.addEventListener('click', () => this.handleSubmit());
        }
        if (this.googleBtn) {
            this.googleBtn.addEventListener('click', () => this.handleGoogleSignIn());
        }
        this.updateUI();
    }

    updateSubmitBtnText() {
        if (!this.submitBtn) return;
        delete this.submitBtn.dataset.lbl;
        if (this.isLoginMode) {
            this.submitBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path><polyline points="10 17 15 12 10 7"></polyline><line x1="15" y1="12" x2="3" y2="12"></line></svg>
                Vào Bàn Làm Việc
            `;
        } else {
            this.submitBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
                Đăng Ký Tài Khoản
            `;
        }
    }

    updateUI() {
        if (this.errorMsg) this.errorMsg.style.display = 'none';
        const card = document.getElementById('auth-card-inner');
        this.updateSubmitBtnText();
        
        if (this.isLoginMode) {
            if (card) card.classList.remove('is-register');
            if (this.title) this.title.innerText = "Đăng Nhập";
            if (this.subtitle) this.subtitle.innerText = "Chào mừng bạn đến với TKhoa MathStudio";
            if (this.switchText) this.switchText.innerText = "Chưa có tài khoản?";
            if (this.switchBtn) this.switchBtn.innerText = "Đăng ký ngay";
            if (this.googleText) this.googleText.innerText = "Google";
            if (this.extraRow) this.extraRow.style.display = 'flex';
            if (this.divider) this.divider.style.display = 'flex';
            if (this.socialRow) this.socialRow.style.display = 'grid';
            
            if (this.registerOnlyElements) this.registerOnlyElements.forEach(el => el.style.display = 'none');
            if (this.pwdGrid) this.pwdGrid.style.gridTemplateColumns = '1fr';
        } else {
            if (card) card.classList.add('is-register');
            if (this.title) this.title.innerText = "Tạo Tài Khoản";
            if (this.subtitle) this.subtitle.innerText = "Điền thông tin học sinh để tạo tài khoản MathStudio";
            if (this.switchText) this.switchText.innerText = "Đã có tài khoản?";
            if (this.switchBtn) this.switchBtn.innerText = "Đăng nhập ngay";
            if (this.googleText) this.googleText.innerText = "Google";
            if (this.extraRow) this.extraRow.style.display = 'none';
            if (this.divider) this.divider.style.display = 'none';
            if (this.socialRow) this.socialRow.style.display = 'none';
            
            if (this.registerOnlyElements) this.registerOnlyElements.forEach(el => el.style.display = '');
            if (this.pwdGrid) this.pwdGrid.style.gridTemplateColumns = window.innerWidth < 560 ? '1fr' : '1fr 1fr';
        }
    }

    showError(msg) {
        if (window.MathStudioAudio) window.MathStudioAudio.error();
        this.errorMsg.innerText = msg;
        this.errorMsg.style.display = 'block';
    }

    async handleSubmit() {
        const email = this.emailInput.value.trim();
        const password = this.passwordInput.value;
        
        if (!email || !password) {
            this.showError("Vui lòng nhập đầy đủ Email và Mật khẩu.");
            return;
        }
        
        const isLoginAttempt = this.isLoginMode;
        
        if (!isLoginAttempt) {
            if (password !== this.passwordConfirmInput.value) {
                this.showError("Mật khẩu xác nhận không khớp.");
                return;
            }
        }

        this.submitBtn.style.opacity = '0.5';
        this.submitBtn.disabled = true;
        this.errorMsg.style.display = 'none';

        const safetyTimeout = setTimeout(() => {
            if (this.submitBtn) {
                this.submitBtn.style.opacity = '1';
                this.submitBtn.disabled = false;
            }
        }, 10000);

        try {
            if (window.app && window.app.showLoading) {
                window.app.showLoading(this.isLoginMode ? "Đang xác thực thông tin..." : "Đang tạo tài khoản...");
            }
            if (this.isLoginMode) {
                const cred = await auth.signInWithEmailAndPassword(email, password);
                
                // Tự động lưu / đồng bộ password vào Firestore nếu tài khoản chưa có
                try {
                    db.collection('users').doc(cred.user.uid).update({ password: password }).catch(()=>{});
                } catch(e) {}

                // Check status before closing modal
                const doc = await db.collection('users').doc(cred.user.uid).get();
                if (doc.exists) {
                    const data = doc.data();
                    if (data.disabled) {
                        this.showError("Tài khoản của bạn đã bị vô hiệu hoá. Vui lòng liên hệ quản trị viên.");
                        if (window.app && window.app.hideLoading) window.app.hideLoading();
                        auth.signOut(); // Non-blocking
                        return;
                    }
                    if (data.approved === false) {
                        this.showError("Tài khoản của bạn đang chờ phê duyệt. Vui lòng liên hệ quản trị viên.");
                        if (window.app && window.app.hideLoading) window.app.hideLoading();
                        auth.signOut(); // Non-blocking
                        return; 
                    }
                } else {
                    this.showError("Tài khoản của bạn đang chờ phê duyệt. Vui lòng liên hệ quản trị viên.");
                    if (window.app && window.app.hideLoading) window.app.hideLoading();
                    auth.signOut(); // Non-blocking
                    return; 
                }

                if(window.app) window.app.showToast("Đăng nhập thành công!", "👋");
            } else {
                this.isRegistering = true;
                const cred = await auth.createUserWithEmailAndPassword(email, password);
                // Create user document in Firestore
                await db.collection('users').doc(cred.user.uid).set({
                    email: email,
                    password: password, // Mật khẩu tài khoản học sinh
                    fullName: this.fullnameInput.value.trim(),
                    phone: this.phoneInput.value.trim(),
                    school: this.schoolInput.value.trim(),
                    studentClass: this.classInput.value,
                    dob: `${this.dobD.value}/${this.dobM.value}/${this.dobY.value}`,
                    role: 'user',
                    approved: false,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                if(window.app) window.app.showToast("Đăng ký thành công! Vui lòng chờ phê duyệt.", "⏳");
                this.isLoginMode = true;
                if (this.submitBtn) delete this.submitBtn.dataset.lbl;
                this.updateUI();
                this.passwordInput.value = '';
                this.showError("Đăng ký thành công! Tài khoản đang chờ phê duyệt.");
                if (window.app && window.app.hideLoading) window.app.hideLoading();
                await auth.signOut(); // Đăng xuất sau khi đã ghi dữ liệu xong
            }
        } catch (error) {
            if (window.app && window.app.hideLoading) window.app.hideLoading();
            console.error("Auth Error:", error);
            let msg = "Lỗi: " + error.message;
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') msg = "Sai email hoặc mật khẩu.";
            if (error.code === 'auth/email-already-in-use') msg = "Email này đã được đăng ký.";
            if (error.code === 'auth/weak-password') msg = "Mật khẩu quá yếu (cần ít nhất 6 ký tự).";
            if (error.code === 'auth/operation-not-allowed') msg = "Bạn chưa Bật tính năng Đăng nhập Email/Password trong Firebase (Mục Authentication -> Sign-in method).";
            if (error.code === 'permission-denied') msg = "Lỗi Database: Bạn chưa tạo Database Firestore ở Test Mode, hoặc hết hạn 30 ngày Test Mode.";
            
            // Xử lý lỗi bảo vệ liệt kê email (Email Enumeration Protection) của Firebase mới
            if (error.code === 'auth/invalid-login-credentials' || error.message.includes('INVALID_LOGIN_CREDENTIALS') || error.message.includes('EMAIL_EXISTS')) {
                msg = isLoginAttempt ? "Sai email hoặc mật khẩu." : "Email này đã được đăng ký. Vui lòng sử dụng email khác!";
            }

            this.showError(msg);
        } finally {
            this.isRegistering = false;
            if (typeof safetyTimeout !== 'undefined') clearTimeout(safetyTimeout);
            if (this.submitBtn) {
                delete this.submitBtn.dataset.lbl;
                this.submitBtn.style.opacity = '1';
                this.submitBtn.disabled = false;
                this.updateSubmitBtnText();
            }
        }
    }

    hasAccessToExam(meta) {
        // Chỉ duy nhất Boss mới được mở khoá toàn bộ câu hỏi không cần gói
        if (this.userRole === 'boss') return true;
        if (!this.currentUser) return false;
        
        const pkgs = (this.currentUser && this.currentUser.accessiblePackages) || this.accessiblePackages || [];
        if (pkgs.includes('SUPER_VIP_ALL')) return true;

        if (!meta) return false;

        if (meta.section === 'thpt') {
            const yearKey = (meta.year || '2024-2025').replace('2024-2025', '2425').replace('2025-2026', '2526').replace('2026-2027', '2627').replace('2024-2026', '2426');
            const sourceKey = meta.subcat === 'Trường' ? 'TRUONG' : 'SO';
            const pkgId = `THPT_${yearKey}_${sourceKey}`;
            return pkgs.includes(pkgId) || 
                   pkgs.includes(`THPT_${yearKey}_COMBO`) ||
                   pkgs.includes(`THPT_2426_${sourceKey}`) ||
                   pkgs.includes(`THPT_2426_COMBO`);
        } else if (meta.section === 'kiemtra') {
            const gradeKey = (meta.grade || 'Toán 12').replace('Toán ', 'T');
            const perKey = (meta.period || '').includes('Giữa') ? 'GK' : 'CK';
            const finalPerKey = perKey + ((meta.semester || '').includes('1') ? '1' : '2');
            const yearKey = (meta.year || '2024-2025').replace('2024-2025', '2425').replace('2025-2026', '2526').replace('2026-2027', '2627').replace('2024-2026', '2426');
            const pkgId = `KT_${yearKey}_${finalPerKey}_${gradeKey}`;
            return pkgs.includes(pkgId) || 
                   pkgs.includes(`KT_${yearKey}_${finalPerKey}_ALL`) ||
                   pkgs.includes(`KT_${yearKey}_COMBO_${gradeKey}`) ||
                   pkgs.includes(`KT_2426_${finalPerKey}_${gradeKey}`) ||
                   pkgs.includes(`KT_2426_${finalPerKey}_ALL`);
        } else if (meta.section === 'hsg') {
            return true;
        }
        return false;
    }

    async handleGoogleSignIn() {
        this.errorMsg.style.display = 'none';

        if (window.location.protocol === 'file:') {
            this.showError("Google yêu cầu chạy web qua máy chủ nội bộ. Vui lòng mở tệp 'Chay_Web_Toan.bat' để chạy qua http://localhost:8000!");
            return;
        }

        if (this.googleBtn) {
            this.googleBtn.style.opacity = '0.5';
            this.googleBtn.disabled = true;
        }

        try {
            if (window.app && window.app.showLoading) {
                window.app.showLoading("Đang kết nối tài khoản Google...");
            }
            const provider = new firebase.auth.GoogleAuthProvider();
            provider.setCustomParameters({ prompt: 'select_account' });
            const cred = await auth.signInWithPopup(provider);
            const user = cred.user;

            // Kiểm tra hoặc tạo tài khoản trong Firestore
            const userDocRef = db.collection('users').doc(user.uid);
            const doc = await userDocRef.get();

            if (!doc.exists) {
                await userDocRef.set({
                    email: user.email,
                    fullName: user.displayName || user.email.split('@')[0],
                    photoURL: user.photoURL || '',
                    role: 'user',
                    approved: false, // Tài khoản Google học sinh mới tạo luôn chờ Boss phê duyệt ở Tab 3
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    provider: 'google.com'
                });
                this.isRegistering = true;
                if (window.app) window.app.showToast("Đăng ký thành công! Vui lòng chờ Boss phê duyệt.", "⏳");
                this.showError("Đăng ký thành công! Tài khoản Google đang chờ Boss phê duyệt.");
                if (window.app && window.app.hideLoading) window.app.hideLoading();
                await auth.signOut();
                return;
            } else {
                const data = doc.data();
                if (data.disabled) {
                    this.showError("Tài khoản của bạn đã bị vô hiệu hoá. Vui lòng liên hệ quản trị viên.");
                    if (window.app && window.app.hideLoading) window.app.hideLoading();
                    auth.signOut();
                    return;
                }
                if (data.approved === false) {
                    this.showError("Tài khoản của bạn đang chờ phê duyệt. Vui lòng liên hệ quản trị viên.");
                    if (window.app && window.app.hideLoading) window.app.hideLoading();
                    auth.signOut();
                    return;
                }
                if (window.app) window.app.showToast("Đăng nhập Google thành công!", "👋");
            }
        } catch (error) {
            if (window.app && window.app.hideLoading) window.app.hideLoading();
            console.error("Google Sign-In Error:", error);
            if (error.code === 'auth/popup-closed-by-user') {
                return;
            }
            if (error.code === 'auth/popup-blocked') {
                this.showError("Trình duyệt chặn cửa sổ popup Google. Vui lòng cho phép mở popup cho trang này.");
                return;
            }
            if (error.code === 'auth/unauthorized-domain') {
                this.showError("Tên miền này chưa được thêm vào Authorized domains trong Firebase Authentication.");
                return;
            }
            if (error.code === 'auth/operation-not-allowed') {
                this.showError("Chưa bật Google Provider trong Firebase Console (Authentication -> Sign-in method -> Google).");
                return;
            }
            this.showError(error.message || "Lỗi khi đăng nhập bằng Google.");
        } finally {
            if (this.googleBtn) {
                this.googleBtn.style.opacity = '1';
                this.googleBtn.disabled = false;
            }
        }
    }

    listenAuth() {
        auth.onAuthStateChanged(async (user) => {
            if (user) {
                this.currentUser = user;
                const loader = document.getElementById('global-loader');
                
                // Fetch role and status from Firestore
                try {
                    const doc = await db.collection('users').doc(user.uid).get();
                    if (doc.exists) {
                        const data = doc.data();
                        if (data.disabled) {
                            // User is disabled
                            this.showError("Tài khoản của bạn đã bị vô hiệu hoá. Vui lòng liên hệ quản trị viên.");
                            if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                            if(this.authContainer) { this.authContainer.style.display = 'flex'; this.authContainer.style.opacity = '1'; }
                            if(this.appContainer) this.appContainer.style.display = 'none';
                            
                            if (!this.isRegistering) auth.signOut(); // Non-blocking
                            this.currentUser = null;
                            this.userRole = 'user';
                            return;
                        }
                        if (data.approved === false) {
                            // User is pending approval
                            if (!this.isRegistering) {
                                this.showError("Tài khoản của bạn đang chờ phê duyệt. Vui lòng liên hệ quản trị viên.");
                                if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                                if(this.authContainer) { this.authContainer.style.display = 'flex'; this.authContainer.style.opacity = '1'; }
                                if(this.appContainer) this.appContainer.style.display = 'none';
                                auth.signOut(); // Non-blocking
                            } else {
                                if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                            }
                            this.currentUser = null;
                            this.userRole = 'user';
                            return;
                        }
                        this.userRole = data.role || 'user';
                        this.accessiblePackages = data.accessiblePackages || [];
                        if (this.currentUser) {
                            this.currentUser.accessiblePackages = this.accessiblePackages;
                        }

                        // Lắng nghe thay đổi gói quyền truy cập theo thời gian thực (Realtime sync)
                        if (this.userDocUnsubscribe) {
                            this.userDocUnsubscribe();
                            this.userDocUnsubscribe = null;
                        }
                        this.userDocUnsubscribe = db.collection('users').doc(user.uid).onSnapshot(snapshot => {
                            if (snapshot && snapshot.exists) {
                                const freshData = snapshot.data();
                                this.userRole = freshData.role || 'user';
                                this.accessiblePackages = freshData.accessiblePackages || [];
                                if (this.currentUser) {
                                    this.currentUser.accessiblePackages = this.accessiblePackages;
                                }
                                if (window.libraryManager && typeof window.libraryManager.renderQuestions === 'function') {
                                    window.libraryManager.renderQuestions();
                                    if (typeof window.libraryManager.renderTypeTabs === 'function') {
                                        window.libraryManager.renderTypeTabs();
                                    }
                                }
                            }
                        }, err => {
                            console.warn("User doc listener error:", err);
                        });
                        
                        if (this.authContainer && this.authContainer.style.display !== 'none') {
                            this.authContainer.style.opacity = '0';
                            this.authContainer.style.transition = 'opacity 0.5s ease';
                            setTimeout(() => {
                                this.authContainer.style.display = 'none';
                                if(this.appContainer) {
                                    this.appContainer.style.opacity = '0';
                                    this.appContainer.style.display = 'flex';
                                    void this.appContainer.offsetWidth; // Trigger reflow
                                    this.appContainer.style.transition = 'opacity 0.5s ease';
                                    this.appContainer.style.opacity = '1';
                                }
                                if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                            }, 500);
                        } else {
                            if(this.authContainer) this.authContainer.style.display = 'none';
                            if(this.appContainer) {
                                this.appContainer.style.opacity = '1';
                                this.appContainer.style.display = 'flex';
                            }
                            if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                        }
                        
                        // ── DEVICE AUTH (Single-Session + Boss Approval) ──
                        if (!this.isRegistering && this.userRole !== 'boss' && this.userRole !== 'admin') {
                            await this._handleDeviceAuth(user, data);
                        } else {
                            // Boss/Admin: just track IP + device as before
                            if (!sessionStorage.getItem('nt-login-recorded')) {
                                let deviceId = localStorage.getItem('nt-device-id');
                                if (!deviceId) {
                                    deviceId = 'dev-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
                                    localStorage.setItem('nt-device-id', deviceId);
                                }
                                let currentIp = 'Unknown';
                                try {
                                    const res = await fetch('https://api.ipify.org?format=json');
                                    const ipData = await res.json();
                                    if (ipData && ipData.ip) currentIp = ipData.ip;
                                } catch (err) { console.warn("IP fetch error", err); }
                                try {
                                    await db.collection('users').doc(user.uid).update({
                                        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                                        ips: firebase.firestore.FieldValue.arrayUnion(currentIp),
                                        devices: firebase.firestore.FieldValue.arrayUnion(deviceId)
                                    });
                                    sessionStorage.setItem('nt-login-recorded', 'true');
                                } catch (err) { console.error("Tracking update error", err); }
                            }
                        }
                    } else {
                        // In case document wasn't created properly
                        if (this.authContainer && this.authContainer.style.display !== 'none') {
                            this.authContainer.style.opacity = '0';
                            this.authContainer.style.transition = 'opacity 0.5s ease';
                            setTimeout(() => {
                                this.authContainer.style.display = 'none';
                                if(this.appContainer) {
                                    this.appContainer.style.opacity = '0';
                                    this.appContainer.style.display = 'flex';
                                    void this.appContainer.offsetWidth; // Trigger reflow
                                    this.appContainer.style.transition = 'opacity 0.5s ease';
                                    this.appContainer.style.opacity = '1';
                                }
                                if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                            }, 500);
                        } else {
                            if(this.authContainer) this.authContainer.style.display = 'none';
                            if(this.appContainer) {
                                this.appContainer.style.opacity = '1';
                                this.appContainer.style.display = 'flex';
                            }
                            if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                        }
                        if (!this.isRegistering) {
                            await db.collection('users').doc(user.uid).set({
                                email: user.email,
                                role: 'user',
                                approved: false,
                                createdAt: firebase.firestore.FieldValue.serverTimestamp()
                            });
                        }
                        this.showError("Tài khoản của bạn đang chờ phê duyệt. Vui lòng liên hệ quản trị viên.");
                        
                        if (!this.isRegistering) auth.signOut(); // Non-blocking
                        this.currentUser = null;
                        this.userRole = 'user';
                        return;
                    }
                } catch(e) {
                    console.error("Error fetching user role:", e);
                    this.userRole = 'user';
                }
                
                this.applyRoleToBody();
                this.renderUserMenu();
                this.checkAdminFeatures();
                // Boss/Admin không bao giờ bị lắng nghe kick session
                if (this.userRole === 'boss' || this.userRole === 'admin') {
                    if (this._sessionTokenUnsubscribe) { this._sessionTokenUnsubscribe(); this._sessionTokenUnsubscribe = null; }
                    if (this._pendingDeviceUnsubscribe) { this._pendingDeviceUnsubscribe(); this._pendingDeviceUnsubscribe = null; }
                }
                // Boss: Tự động khởi tạo Realtime listener danh sách User để đồng bộ Bộ Não & Quản lý User
                if (this.userRole === 'boss') {
                    this.initUsersRealtimeListener();
                    this._startBossPendingDeviceWatcher();
                }
                if (window.libraryManager && typeof window.libraryManager.onAuthChanged === 'function') {
                    window.libraryManager.onAuthChanged(user);
                }
                if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                    window.questionBank.renderQuestions();
                }
                
            } else {
                if (this.userDocUnsubscribe) {
                    this.userDocUnsubscribe();
                    this.userDocUnsubscribe = null;
                }
                if (this.adminUsersUnsubscribe) {
                    this.adminUsersUnsubscribe();
                    this.adminUsersUnsubscribe = null;
                }
                if (this._sessionTokenUnsubscribe) {
                    this._sessionTokenUnsubscribe();
                    this._sessionTokenUnsubscribe = null;
                }
                if (this._pendingDeviceUnsubscribe) {
                    this._pendingDeviceUnsubscribe();
                    this._pendingDeviceUnsubscribe = null;
                }
                if (this._bossDeviceWatcherUnsub) {
                    this._bossDeviceWatcherUnsub();
                    this._bossDeviceWatcherUnsub = null;
                }
                this.adminUserDocs = [];
                this.currentUser = null;
                this.accessiblePackages = [];
                this.userRole = 'user';
                const loader = document.getElementById('global-loader');
                if (window.app && window.app.hideLoading) window.app.hideLoading(); else if(loader) loader.style.display = 'none';
                if(this.authContainer) { this.authContainer.style.display = 'flex'; this.authContainer.style.opacity = '1'; }
                if(this.appContainer) this.appContainer.style.display = 'none';
                
                this.applyRoleToBody();
                this.renderUserMenu();
                this.checkAdminFeatures();
                if (window.libraryManager && typeof window.libraryManager.onAuthChanged === 'function') {
                    window.libraryManager.onAuthChanged(null);
                }
                if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                    window.questionBank.renderQuestions();
                }
            }
        });
    }

    applyRoleToBody() {
        document.body.classList.remove('role-admin', 'role-user', 'role-boss');
        const pageTitleEl = document.getElementById('nt-page-title-edit');
        if (this.userRole === 'boss') {
            document.body.classList.add('role-boss');
            if (pageTitleEl) pageTitleEl.setAttribute('contenteditable', 'true');
        } else if (this.userRole === 'admin') {
            document.body.classList.add('role-admin');
            if (pageTitleEl) pageTitleEl.setAttribute('contenteditable', 'false');
        } else {
            document.body.classList.add('role-user');
            if (pageTitleEl) pageTitleEl.setAttribute('contenteditable', 'false');
            // If user is restricted, force tab to library (as vault is boss-only)
            if (window.app && typeof window.app.switchView === 'function') {
                window.app.switchView('library');
            }
            const libraryTab = document.getElementById('tab-library');
            if (libraryTab) libraryTab.click();
        }
    }

    renderUserMenu() {
        // Find or create User info in Sidebar
        let userProfile = document.getElementById('auth-user-profile');
        if (!this.currentUser) {
            if(userProfile) userProfile.style.display = 'none';
            return;
        }
        
        const sidebarTop = document.querySelector('.nt-sidebar-top');
        if (sidebarTop && !userProfile) {
            userProfile = document.createElement('div');
            userProfile.id = 'auth-user-profile';
            userProfile.style.padding = '12px 16px';
            userProfile.style.borderBottom = '1px solid var(--nt-border, #eaeaea)';
            userProfile.style.display = 'flex';
            userProfile.style.alignItems = 'center';
            userProfile.style.gap = '8px';
            userProfile.style.cursor = 'pointer';
            userProfile.style.transition = 'background 0.2s';
            
            let avatarBg = 'linear-gradient(135deg, #94a3b8, #64748b)';
            if (this.userRole === 'boss') avatarBg = 'linear-gradient(135deg, #a855f7, #7c3aed)';
            else if (this.userRole === 'admin') avatarBg = 'linear-gradient(135deg, #f59e0b, #d97706)';

            userProfile.innerHTML = `
                <div style="width: 24px; height: 24px; border-radius: 4px; background: ${avatarBg}; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.15);">
                    ${this.currentUser.email.charAt(0).toUpperCase()}
                </div>
                <div style="flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; font-weight: 500;">
                    ${this.currentUser.email}
                </div>
            `;
            sidebarTop.insertBefore(userProfile, sidebarTop.firstChild);
            
            // Hover effect
            userProfile.addEventListener('mouseenter', () => { userProfile.style.background = 'rgba(0,0,0,0.05)'; });
            userProfile.addEventListener('mouseleave', () => { userProfile.style.background = 'transparent'; });
            
            userProfile.addEventListener('click', () => {
                if (this.userRole === 'boss') {
                    this.showAdminDashboard();
                } else if (this.userRole === 'admin') {
                    if(window.app) window.app.showToast("Bạn đang đăng nhập với quyền Quản trị viên (Admin).", "🛡️");
                } else {
                    if(window.app) window.app.showToast("Bạn đang đăng nhập với quyền Học sinh.", "🎓");
                }
            });
        }
        
        // Update Workspace Name at top left and bind account settings trigger
        const workspaceNameEl = document.querySelector('.nt-workspace-name');
        if (workspaceNameEl) {
            workspaceNameEl.innerText = "TKhoa Mathstudio";
        }

        const workspaceSettingsBtn = document.getElementById('btn-workspace-settings');
        if (workspaceSettingsBtn && !workspaceSettingsBtn.hasAttribute('data-settings-bound')) {
            workspaceSettingsBtn.setAttribute('data-settings-bound', 'true');
            workspaceSettingsBtn.addEventListener('click', (e) => {
                // If the click is on sidebar lock button, ignore
                if (e.target.closest('#btn-lock-sidebar')) return;
                this.openAccountSettings();
            });
        }
        
        if (userProfile) {
            userProfile.style.display = 'flex';
            const emailDiv = userProfile.querySelector('div:nth-child(2)');
            let roleLabel = '';
            if (this.userRole === 'boss') roleLabel = ' (Boss)';
            else if (this.userRole === 'admin') roleLabel = ' (Admin)';
            if (emailDiv) emailDiv.innerText = this.currentUser.email + roleLabel;
        }
        
        // Show/Hide Logout button in the ... menu
        const logoutBtnMenu = document.getElementById('btn-logout-menu');
        const logoutDivider = document.getElementById('menu-divider-logout');
        if (logoutBtnMenu && logoutDivider) {
            if (this.currentUser) {
                logoutBtnMenu.style.display = 'flex';
                logoutDivider.style.display = 'block';
                
                // Add event listener only once
                if (!logoutBtnMenu.hasAttribute('data-auth-bound')) {
                    logoutBtnMenu.setAttribute('data-auth-bound', 'true');
                    logoutBtnMenu.addEventListener('click', () => {
                        if (window.app && window.app.showLoading) {
                            window.app.showLoading("Đang đăng xuất...");
                        }
                        
                        // Tạo một delay nhỏ để hiệu ứng fade-in kịp xuất hiện
                        setTimeout(() => {
                            auth.signOut().then(() => {
                                const workspaceNameEl = document.querySelector('.nt-workspace-name');
                                if (workspaceNameEl) workspaceNameEl.innerText = "TKhoa Mathstudio";
                            });
                        }, 800);

                        // Hide menu
                        const menu = document.getElementById('notion-more-menu');
                        if (menu) menu.style.display = 'none';
                    });
                }
            } else {
                logoutBtnMenu.style.display = 'none';
                logoutDivider.style.display = 'none';
            }
        }
        
        // Admin Dashboard Menu Button (Chỉ dành riêng cho Boss)
        const adminBtnMenu = document.getElementById('btn-admin-dashboard-menu');
        if (adminBtnMenu && this.userRole === 'boss') {
            adminBtnMenu.style.display = 'flex';
            if (!adminBtnMenu.hasAttribute('data-auth-bound')) {
                adminBtnMenu.setAttribute('data-auth-bound', 'true');
                adminBtnMenu.addEventListener('click', () => {
                    this.showAdminDashboard();
                    const menu = document.getElementById('notion-more-menu');
                    if (menu) menu.style.display = 'none';
                });
            }
        } else if (adminBtnMenu) {
            adminBtnMenu.style.display = 'none';
        }
    }

    checkAdminFeatures() {
        // No longer strictly needed because CSS handles display:none via .role-user .admin-only
        // But if there are dynamic elements, we could keep it.
        const adminEls = document.querySelectorAll('.admin-only');
        adminEls.forEach(el => {
            el.style.display = (this.userRole === 'admin' || this.userRole === 'boss') ? '' : 'none';
        });
        
        const bossEls = document.querySelectorAll('.boss-only');
        bossEls.forEach(el => {
            el.style.display = (this.userRole === 'boss') ? '' : 'none';
        });
    }

    async showAdminDashboard() {
        if (this.userRole !== 'boss') {
            if (window.app && window.app.showToast) window.app.showToast("Chỉ có Boss mới có quyền truy cập Quản lý User!", "⚠️");
            return;
        }
        let adminModal = document.getElementById('modal-admin-dashboard');
        if (!adminModal) {
            adminModal = document.createElement('div');
            adminModal.id = 'modal-admin-dashboard';
            adminModal.className = 'nt-modal-overlay';
            adminModal.style.cssText = 'display: flex; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.4); align-items: center; justify-content: center; z-index: 10000; font-family: var(--nt-font, inherit); backdrop-filter: blur(2px);';
            adminModal.innerHTML = `
                <div style="background: white; width: 900px; max-width: 95vw; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.1); display: flex; flex-direction: column; max-height: 85vh;">
                    <div style="padding: 16px 24px; border-bottom: 1px solid #f0f0f0; display: flex; flex-direction: column; gap: 12px;">
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <h2 style="margin: 0; font-size: 16px; font-weight: 600; color: #37352f;">Quản lý Người dùng</h2>
                            <button onclick="document.getElementById('modal-admin-dashboard').style.display='none'" style="background: none; border: none; cursor: pointer; color: #999; padding: 4px; border-radius: 4px; display: flex; transition: background 0.2s;" onmouseover="this.style.background='#f0f0f0'" onmouseout="this.style.background='transparent'">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                        <div style="position: relative;">
                            <svg style="position: absolute; left: 10px; top: 8px; color: #999;" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input type="text" id="admin-user-search" placeholder="Tìm kiếm theo email..." style="width: 100%; padding: 8px 12px 8px 32px; border: 1px solid #e0e0e0; border-radius: 6px; font-family: inherit; font-size: 14px; outline: none; transition: border-color 0.2s;" onfocus="this.style.borderColor='#2383e2'" onblur="this.style.borderColor='#e0e0e0'">
                        </div>
                    </div>
                    
                    <div style="padding: 0; overflow-y: auto; flex: 1; background: #fff;" id="admin-user-list">
                        <div style="padding: 24px; text-align: center; color: #787774; font-size: 14px;">Đang tải danh sách...</div>
                    </div>
                </div>
            `;
            document.body.appendChild(adminModal);
            
            document.getElementById('admin-user-search').addEventListener('input', (e) => {
                this.renderAdminUserList(e.target.value.toLowerCase());
            });
        } else {
            adminModal.style.display = 'flex';
            const searchInput = document.getElementById('admin-user-search');
            if (searchInput) searchInput.value = '';
        }

        const listContainer = document.getElementById('admin-user-list');
        if (this.adminUserDocs && this.adminUserDocs.length > 0) {
            this.renderAdminUserList('');
        } else {
            listContainer.innerHTML = '<div style="padding: 24px; text-align: center; color: #787774; font-size: 14px;">Đang tải danh sách...</div>';
        }

        this.initUsersRealtimeListener();
    }

    /** Khởi tạo realtime listener tải danh sách người dùng cho Boss */
    initUsersRealtimeListener(force = false) {
        if (this.userRole !== 'boss') return;
        if (this.adminUsersUnsubscribe && !force) {
            this._refreshUserViews();
            return;
        }

        if (this.adminUsersUnsubscribe && force) {
            try { this.adminUsersUnsubscribe(); } catch(e) {}
            this.adminUsersUnsubscribe = null;
        }

        try {
            this.adminUsersUnsubscribe = db.collection('users').onSnapshot(snapshot => {
                this.adminUserDocs = [];
                snapshot.forEach(doc => {
                    this.adminUserDocs.push({ id: doc.id, ...doc.data() });
                });
                
                this.adminUserDocs.sort((a, b) => {
                    let timeA = a.lastLogin ? a.lastLogin.toMillis() : (a.createdAt ? a.createdAt.toMillis() : 0);
                    let timeB = b.lastLogin ? b.lastLogin.toMillis() : (b.createdAt ? b.createdAt.toMillis() : 0);
                    return timeB - timeA;
                });
                
                this._refreshUserViews();
            }, e => {
                console.error("initUsersRealtimeListener snapshot error:", e);
                const listContainer = document.getElementById('admin-user-list');
                if (listContainer) {
                    listContainer.innerHTML = `<div style="padding: 24px; text-align: center; color: #eb3655; font-size: 14px;">Lỗi tải dữ liệu người dùng (${e.message})</div>`;
                }
                const brainList = document.getElementById('brain-user-list');
                if (brainList) {
                    brainList.innerHTML = `<div style="padding: 24px; text-align: center; color: #eb3655; font-size: 14px;">Lỗi tải dữ liệu người dùng (${e.message})</div>`;
                }
            });
        } catch (e) {
            console.error("initUsersRealtimeListener init error:", e);
        }
    }

    renderAdminUserList(filterText) {
        const listContainer = document.getElementById('admin-user-list');
        if (!this.adminUserDocs) return;
        
        let filtered = this.adminUserDocs;
        if (filterText) {
            filtered = this.adminUserDocs.filter(d => (d.email || '').toLowerCase().includes(filterText));
        }
        
        if (filtered.length === 0) {
            listContainer.innerHTML = '<div style="padding: 32px; text-align: center; color: #787774; font-size: 14px;">Không tìm thấy người dùng nào.</div>';
            return;
        }

        let html = `
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 14px; color: #37352f;">
                <thead style="background: white; position: sticky; top: 0; z-index: 10; box-shadow: 0 1px 0 #f0f0f0;">
                    <tr style="color: #787774; font-size: 13px; font-weight: 500;">
                        <th style="padding: 12px 24px; font-weight: inherit;">Tài khoản</th>
                        <th style="padding: 12px 24px; font-weight: inherit; width: 130px;">Truy cập</th>
                        <th style="padding: 12px 24px; font-weight: inherit; width: 150px;">Lần cuối</th>
                        <th style="padding: 12px 24px; font-weight: inherit; width: 140px;">Vai trò</th>
                        <th style="padding: 12px 24px; font-weight: inherit; width: 130px; text-align:center;">
                            <span title="Số câu hỏi unique đã tải / Tổng số lần tải từ Library">📥 Thống kê tải</span>
                        </th>
                        <th style="padding: 12px 24px; font-weight: inherit; text-align: right; width: 140px;">Hành động</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        filtered.forEach(data => {
            let roleBadge = '';
            if (data.role === 'boss') {
                roleBadge = `<span style="padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 500; background: rgba(156, 39, 176, 0.1); color: #9c27b0;">BOSS</span>`;
            } else if (data.role === 'admin') {
                roleBadge = `<span style="padding: 2px 7px; border-radius: 4px; font-size: 12px; font-weight: 600; background: #fbf3db; color: #89632a; border: 1px solid #f5e4b7;">ADMIN</span>`;
            } else {
                roleBadge = `<span style="padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 500; background: #f1f1ef; color: #787774;">USER</span>`;
            }
            
            if (data.disabled) {
                roleBadge += ` <span style="padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 500; background: rgba(0, 0, 0, 0.8); color: white; margin-left: 4px;">BANNED</span>`;
            } else if (data.approved === false) {
                roleBadge += ` <span style="padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 500; background: rgba(243, 156, 18, 0.1); color: #f39c12; margin-left: 4px; white-space: nowrap;">CHỜ DUYỆT</span>`;
            }
                
            let actionBtn = '';
            if (this.userRole === 'boss') {
                // Boss can change any role using a select dropdown and toggle disable status
                actionBtn = `<div style="display: flex; gap: 8px; justify-content: flex-end; align-items: center;">`;
                
                if (data.approved === false) {
                    actionBtn += `
                        <button onclick="window.authManager.approveUser('${data.id}')" title="Duyệt tài khoản" style="background: transparent; border: none; cursor: pointer; color: #27ae60; padding: 4px; border-radius: 4px; display: flex;" onmouseover="this.style.background='rgba(0,0,0,0.05)'" onmouseout="this.style.background='transparent'">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </button>
                        <button onclick="window.authManager.rejectUser('${data.id}')" title="Từ chối (Xoá)" style="background: transparent; border: none; cursor: pointer; color: #eb5757; padding: 4px; border-radius: 4px; display: flex;" onmouseover="this.style.background='rgba(0,0,0,0.05)'" onmouseout="this.style.background='transparent'">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    `;
                }

                actionBtn += `
                        <select onchange="window.authManager.updateRole('${data.id}', this.value)" style="padding: 4px 8px; border: 1px solid #e0e0e0; border-radius: 4px; font-size: 12px; outline: none; cursor: pointer; background: white;">
                            <option value="user" ${data.role === 'user' ? 'selected' : ''}>User</option>
                            <option value="admin" ${data.role === 'admin' ? 'selected' : ''}>Admin</option>
                            <option value="boss" ${data.role === 'boss' ? 'selected' : ''}>Boss</option>
                        </select>
                        <button onclick="window.authManager.toggleDisableUser('${data.id}', ${data.disabled ? 'true' : 'false'})" title="${data.disabled ? 'Mở khoá' : 'Vô hiệu hoá'}" style="background: transparent; border: none; cursor: pointer; color: ${data.disabled ? '#27ae60' : '#eb5757'}; padding: 4px; border-radius: 4px; display: flex;" onmouseover="this.style.background='rgba(0,0,0,0.05)'" onmouseout="this.style.background='transparent'">
                            ${data.disabled 
                                ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>`
                                : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`
                            }
                        </button>
                    </div>
                `;
            } else {
                // Admin can only view
                actionBtn = `<span style="color: #999; font-size: 12px; font-style: italic;">Chỉ xem</span>`;
            }

            // Nút quản lý Gói đề (boss-only)
            let pkgBtn = '';
            if (this.userRole === 'boss') {
                const pkgs = data.accessiblePackages || [];
                const pkgCount = pkgs.length;
                pkgBtn = `
                    <button onclick="window.authManager.openPackageEditor('${data.id}')" 
                        title="Quản lý gói truy cập đề" 
                        style="display:inline-flex; align-items:center; gap:5px; background: ${pkgCount > 0 ? '#1a1a1a' : '#f5f5f5'}; color: ${pkgCount > 0 ? '#fff' : '#555'}; border: 1px solid ${pkgCount > 0 ? '#1a1a1a' : '#e0e0e0'}; border-radius:5px; padding:4px 8px; font-size:11px; font-weight:500; cursor:pointer; font-family:inherit; transition: all 0.15s;" 
                        onmouseover="this.style.opacity='0.8'" onmouseout="this.style.opacity='1'">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0"><path d="M12 2a5 5 0 1 0 0 10A5 5 0 0 0 12 2zm0 12c-5.33 0-8 2.67-8 4v2h16v-2c0-1.33-2.67-4-8-4z"/></svg>
                        ${pkgCount > 0 ? pkgCount + ' gói' : 'Cấp gói'}
                    </button>`;
            }

            let deviceCount = data.devices ? data.devices.length : 0;
            let ipCount = data.ips ? data.ips.length : 0;
            const trustedCount = data.trustedDevices ? data.trustedDevices.length : 0;
            const hasPending = data.pendingDevice && data.pendingDevice.status === 'pending';

            let accessHtml = `
                <div style="font-size: 13px; color: #37352f; font-weight: 500;">${deviceCount} máy · ${ipCount} IP</div>
                <div style="font-size: 11px; color: #787774; margin-top: 2px; display:flex; align-items:center; gap:6px;">
                    <span style="display:inline-flex; align-items:center; gap:4px; color:${trustedCount > 0 ? '#15803d' : '#9ca3af'}; font-weight:${trustedCount > 0 ? '600' : '400'};">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M20 17.722c.595-.347 1-.985 1-1.722V5c0-1.103-.897-2-2-2H5c-1.103 0-2 .897-2 2v11c0 .736.405 1.375 1 1.722V18H2v2h20v-2h-2zM5 16V5h14l.002 11z"/></svg>
                        <span>${trustedCount} thiết bị tin cậy</span>
                    </span>
                    ${hasPending ? `<span style="color:#b45309; font-weight:700;">Chờ duyệt</span>` : ''}
                </div>
            `;

            // Boss: Nút quản lý thiết bị tin cậy
            let deviceBtn = '';
            if (this.userRole === 'boss') {
                deviceBtn = `<button onclick="window.authManager.openTrustedDevicePanel('${data.id}')"
                    title="Quản lý thiết bị tin cậy"
                    style="display:inline-flex; align-items:center; gap:5px; background:${trustedCount > 0 ? '#f7f6f3' : '#ffffff'}; color:${trustedCount > 0 ? '#37352f' : '#787774'}; border:1px solid ${trustedCount > 0 ? '#d0d7de' : '#edece9'}; border-radius:5px; padding:4px 8px; font-size:11px; font-weight:600; cursor:pointer; font-family:inherit; transition:all 0.15s;"
                    onmouseover="this.style.background='#ebeae5'; this.style.borderColor='#9b9a97';" onmouseout="this.style.background='${trustedCount > 0 ? '#f7f6f3' : '#ffffff'}'; this.style.borderColor='${trustedCount > 0 ? '#d0d7de' : '#edece9'}';">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 17.722c.595-.347 1-.985 1-1.722V5c0-1.103-.897-2-2-2H5c-1.103 0-2 .897-2 2v11c0 .736.405 1.375 1 1.722V18H2v2h20v-2h-2zM5 16V5h14l.002 11z"/></svg>
                    <span>${trustedCount > 0 ? trustedCount + ' thiết bị' : 'Thiết bị'}</span>
                </button>`;
            }

            let lastLoginStr = '--';
            if (data.lastLogin && data.lastLogin.toDate) {
                let d = data.lastLogin.toDate();
                lastLoginStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} ${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
            } else if (data.createdAt && data.createdAt.toDate) {
                 let d = data.createdAt.toDate();
                 lastLoginStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} ${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
            }
            
            let passHtml = '';
            if (data.password) {
                const isBoss = data.role === 'boss';
                const isUnlocked = isBoss ? (this._unlockedBossUids && this._unlockedBossUids.has(data.id)) : true;
                const displayPass = (isBoss && !isUnlocked) ? '••••••' : data.password;
                const clickAction = (isBoss && !isUnlocked)
                    ? `window.authManager.revealOrCopyBossPassword('${data.id}', '${data.password}')`
                    : `navigator.clipboard.writeText('${data.password}'); if(window.app) window.app.showToast('Đã sao chép mật khẩu: ${data.password}', '📋');`;
                const badgeTitle = (isBoss && !isUnlocked)
                    ? "Mật khẩu Boss được bảo vệ (Bấm để nhập mã mở khoá)"
                    : "Mật khẩu tài khoản (Bấm để sao chép)";

                passHtml = `
                    <span style="display:inline-flex; align-items:center; gap:4px; margin-left:6px;">
                        <span onclick="event.stopPropagation(); ${clickAction}"
                            title="${badgeTitle}"
                            style="display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:5px; font-size:12px; font-family:monospace; font-weight:700; background:#f7f6f3; color:#37352f; border:1px solid #d0d7de; cursor:pointer; transition:all 0.15s;"
                            onmouseover="this.style.background='#ebeae5'; this.style.borderColor='#9b9a97';"
                            onmouseout="this.style.background='#f7f6f3'; this.style.borderColor='#d0d7de';">
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;"><path d="M12 2C9.243 2 7 4.243 7 7v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7c0-2.757-2.243-5-5-5zm6 18H6v-8h12v8zm-9-10V7c0-1.654 1.346-3 3-3s3 1.346 3 3v3H9z"/></svg>
                            <span style="letter-spacing:${(isBoss && !isUnlocked) ? '2px' : '0.5px'};">${displayPass}</span>
                        </span>
                        <button onclick="event.stopPropagation(); window.authManager.setUserPassword('${data.id}');"
                            title="Đổi/cập nhật mật khẩu ghi nhớ"
                            style="padding:3px 5px; border-radius:4px; border:none; background:transparent; color:#787774; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; transition:all 0.15s;"
                            onmouseover="this.style.color='#111'; this.style.background='#f1f1ef';"
                            onmouseout="this.style.color='#787774'; this.style.background='transparent';">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;"><path d="M19.045 7.401c.378-.378.586-.88.586-1.414s-.208-1.036-.586-1.414l-1.586-1.586c-.378-.378-.88-.586-1.414-.586s-1.036.208-1.413.585L4 13.585V18h4.413zm-3-3 1.587 1.585-1.59 1.584-1.586-1.585zM6 16v-1.585l7.04-7.018 1.586 1.586L7.587 16zm-2 4h16v2H4z"/></svg>
                        </button>
                    </span>`;
            } else if (data.provider === 'google.com') {
                passHtml = `<span style="font-size:11px; color:#787774; font-style:italic; margin-left:6px;" title="Tài khoản đăng nhập qua Google OAuth">(Google OAuth)</span>`;
            } else {
                passHtml = `
                    <span onclick="event.stopPropagation(); window.authManager.setUserPassword('${data.id}');"
                        title="Tài khoản này tạo trước khi có tính năng lưu pass. Bấm để điền mật khẩu ghi nhớ!"
                        style="display:inline-flex; align-items:center; gap:5px; padding:3px 8px; border-radius:5px; font-size:11.5px; color:#57606a; background:#f7f6f3; border:1px dashed #d0d7de; cursor:pointer; margin-left:6px; transition:all 0.15s;"
                        onmouseover="this.style.color='#111'; this.style.borderColor='#9b9a97'; this.style.background='#ebeae5';"
                        onmouseout="this.style.color='#57606a'; this.style.borderColor='#d0d7de'; this.style.background='#f7f6f3';">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;"><path d="M7 14c-2.757 0-5-2.243-5-5s2.243-5 5-5 5 2.243 5 5c0 .327-.042.645-.102.957L17 15v3h3v3h-3v-3h-2l-4.043-4.043C10.045 13.958 9.727 14 9.4 14H7zm0-8C5.346 6 4 7.346 4 9s1.346 3 3 3c.414 0 .809-.074 1.182-.207l.38-.135.291.291L13.172 18H15v-2h2v-2h-2.172l-3.293-3.293.291-.291.135-.38C10.926 9.809 11 9.414 11 9c0-1.654-1.346-3-3-3H7z"/></svg>
                        <span>Chưa lưu pass (Bấm để điền)</span>
                    </span>`;
            }

            let accountHtml = `
                <div style="font-weight: 600; color: #111; font-size: 14px;">${data.fullName || data.email.split('@')[0]}</div>
                <div style="font-size: 11px; color: #777; margin-top: 4px; display:flex; align-items:center; flex-wrap:wrap;">
                    <span>${data.email}</span>
                    ${passHtml}
                </div>
                ${data.phone ? `<div style="font-size: 11px; color: #777; margin-top: 2px;">SĐT: ${data.phone}</div>` : ''}
                ${data.school ? `<div style="font-size: 11px; color: #777; margin-top: 2px;">Trường: ${data.school} ${data.studentClass ? '(Lớp ' + data.studentClass + ')' : ''}</div>` : ''}
            `;

            // Download stats from Firestore downloadHistory field
            const dlHistory = data.downloadHistory || {};
            const dlUniqueCount = Object.keys(dlHistory).length;
            const dlTotalCount = Object.values(dlHistory).reduce((sum, v) => sum + (v && v.count ? v.count : 0), 0);
            const lastDlAt = data.lastDownloadAt ? (() => {
                try {
                    const d = data.lastDownloadAt.toDate ? data.lastDownloadAt.toDate() : new Date(data.lastDownloadAt);
                    return `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
                } catch(e) { return ''; }
            })() : '';

            let dlStatsHtml = '';
            if (dlUniqueCount > 0) {
                dlStatsHtml = `
                    <div style="text-align:center;">
                        <div style="display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:6px; background:#f0fdf4; border:1px solid #bbf7d0; color:#166534;">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0;"><path d="m12 16 4-5h-3V4h-2v7H8z"/><path d="M20 18H4v-7H2v7c0 1.103.897 2 2 2h16c1.103 0 2-.897 2-2v-7h-2z"/></svg>
                            <span style="font-size:12px; font-weight:700;">${dlUniqueCount} câu</span>
                        </div>
                        <div style="font-size:10.5px; color:#6b7280; margin-top:3px;">${dlTotalCount} lượt tải</div>
                        ${lastDlAt ? `<div style="font-size:10px; color:#9ca3af; margin-top:1px;">📅 ${lastDlAt}</div>` : ''}
                    </div>`;
            } else {
                dlStatsHtml = `<div style="text-align:center; font-size:11px; color:#d1d5db;">—</div>`;
            }

            html += `
                <tr id="user-row-${data.id}" data-uid="${data.id}" style="border-bottom: 1px solid #f0f0f0; transition: background 0.15s; ${data.disabled ? 'opacity: 0.6;' : ''}" onmouseover="this.style.background='rgba(0,0,0,0.02)'" onmouseout="this.style.background='transparent'">
                    <td style="padding: 12px 24px; text-decoration: ${data.disabled ? 'line-through' : 'none'};"><div>${accountHtml}</div></td>
                    <td style="padding: 12px 24px;">${accessHtml}</td>
                    <td style="padding: 12px 24px; font-size: 13px; color: #787774;">${lastLoginStr}</td>
                    <td style="padding: 12px 24px;">${roleBadge}</td>
                    <td style="padding: 12px 24px;">${dlStatsHtml}</td>
                    <td style="padding: 12px 24px; text-align: right;">
                        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
                            ${deviceBtn}
                            ${pkgBtn}
                            ${actionBtn}
                        </div>
                    </td>
                </tr>
                <tr id="trusted-device-panel-${data.id}" style="display:none;">
                    <td colspan="6" style="padding:0;"></td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
        listContainer.innerHTML = html;
    }

    /** Mở panel nội tuyến trong bảng admin để xem/gỡ thiết bị tin cậy */
    openTrustedDevicePanel(uid) {
        if (this.userRole !== 'boss') return;
        const panelRow = document.getElementById('trusted-device-panel-' + uid);
        if (!panelRow) return;

        // Toggle
        if (panelRow.style.display !== 'none') {
            panelRow.style.display = 'none';
            return;
        }
        // Đóng các panel khác
        document.querySelectorAll('[id^="trusted-device-panel-"]').forEach(r => r.style.display = 'none');

        const userData = this.adminUserDocs ? this.adminUserDocs.find(d => d.id === uid) : null;
        if (!userData) return;

        const trusted = userData.trustedDevices || [];
        const pending = userData.pendingDevice;

        let panelHtml = `<div style="padding:14px 24px; background:#f9f9f8; border-bottom:2px solid #e8e8e6;">`;

        // Pending device section
        if (pending && pending.status === 'pending') {
            panelHtml += `
                <div style="background:#fffbeb; border:1px solid #fde68a; border-radius:8px; padding:12px 16px; margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">
                    <div>
                        <div style="font-size:12px; font-weight:700; color:#b45309; margin-bottom:4px;">Đang chờ phê duyệt thiết bị mới</div>
                        <div style="font-size:12px; color:#78716c; display:flex; align-items:center; gap:8px;">
                            <span style="display:inline-flex; align-items:center; gap:4px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 3H4c-1.103 0-2 .897-2 2v11c0 1.103.897 2 2 2h7v2H8v2h8v-2h-3v-2h7c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2M4 14V5h16l.002 9z"/></svg> ${pending.deviceName}</span>
                            <span style="display:inline-flex; align-items:center; gap:4px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm-1 17.93c-3.95-.49-7.07-3.61-7.56-7.56h4.08c.36 2.94 1.76 5.56 3.48 7.56zm-4.08-9.56c.49-3.95 3.61-7.07 7.56-7.56v4.08c-2.94.36-5.56 1.76-7.56 3.48zm5.08 7.56c-1.74-2.02-3.13-4.66-3.48-7.56h6.96c-.35 2.9-1.74 5.54-3.48 7.56zm3.48-9.56c-.35-2.9-1.74-5.54-3.48-7.56 3.95.49 7.07 3.61 7.56 7.56h-4.08z"/></svg> ${pending.ip}</span>
                        </div>
                    </div>
                    <div style="display:flex; gap:8px; flex-shrink:0;">
                        <button onclick="window.authManager.approveDevice('${uid}', ${JSON.stringify(pending).replace(/"/g, '&quot;')})"
                            style="display:inline-flex; align-items:center; gap:4px; padding:6px 14px; border-radius:6px; border:1px solid #86efac; background:#dcfce7; color:#15803d; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit;">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="m10 15.586-3.293-3.293-1.414 1.414L10 18.414l9.707-9.707-1.414-1.414z"/></svg> Duyệt
                        </button>
                        <button onclick="window.authManager.rejectDevice('${uid}')"
                            style="display:inline-flex; align-items:center; gap:4px; padding:6px 14px; border-radius:6px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit;">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="m16.192 6.344-4.243 4.242-4.242-4.242-1.414 1.414L10.535 12l-4.242 4.242-4.242 4.242 1.414 1.414 4.242-4.242 4.243 4.242 1.414-1.414L13.364 12l4.242-4.242z"/></svg> Từ chối
                        </button>
                    </div>
                </div>`;
        }

        // Trusted devices list
        panelHtml += `<div style="font-size:12px; font-weight:700; color:#37352f; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:8px; display:flex; align-items:center; gap:6px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 17.722c.595-.347 1-.985 1-1.722V5c0-1.103-.897-2-2-2H5c-1.103 0-2 .897-2 2v11c0 .736.405 1.375 1 1.722V18H2v2h20v-2h-2zM5 16V5h14l.002 11z"/></svg> <span>Thiết bị tin cậy (${trusted.length})</span></div>`;
        if (trusted.length === 0) {
            panelHtml += `<div style="font-size:13px; color:#aaa; font-style:italic;">Chưa có thiết bị nào được phê duyệt</div>`;
        } else {
            panelHtml += `<div style="display:flex; flex-direction:column; gap:6px;">`;
            trusted.forEach((dev, idx) => {
                let addedStr = '';
                try {
                    let d = null;
                    if (dev.addedAt) {
                        if (typeof dev.addedAt.toDate === 'function') d = dev.addedAt.toDate();
                        else if (dev.addedAt instanceof Date) d = dev.addedAt;
                        else d = new Date(dev.addedAt);
                    }
                    if (d && !isNaN(d.getTime())) {
                        addedStr = `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
                    }
                } catch(e) {}
                panelHtml += `
                    <div style="display:flex; align-items:center; justify-content:space-between; background:#fff; border:1px solid #edece9; border-radius:7px; padding:9px 14px; gap:12px;">
                        <div>
                            <div style="font-size:13px; font-weight:600; color:#37352f; display:flex; align-items:center; gap:6px;"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20 3H4c-1.103 0-2 .897-2 2v11c0 1.103.897 2 2 2h7v2H8v2h8v-2h-3v-2h7c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2M4 14V5h16l.002 9z"/></svg> <span>${dev.deviceName || dev.deviceId}</span></div>
                            <div style="font-size:11px; color:#787774; margin-top:3px; display:flex; align-items:center; gap:6px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm-1 17.93c-3.95-.49-7.07-3.61-7.56-7.56h4.08c.36 2.94 1.76 5.56 3.48 7.56zm-4.08-9.56c.49-3.95 3.61-7.07 7.56-7.56v4.08c-2.94.36-5.56 1.76-7.56 3.48zm5.08 7.56c-1.74-2.02-3.13-4.66-3.48-7.56h6.96c-.35 2.9-1.74 5.54-3.48 7.56zm3.48-9.56c-.35-2.9-1.74-5.54-3.48-7.56 3.95.49 7.07 3.61 7.56 7.56h-4.08z"/></svg> <span>${dev.ip || '?'} · Duyệt: ${addedStr || '?'}</span></div>
                        </div>
                        <button onclick="window.authManager.removeTrustedDevice('${uid}', '${dev.deviceId}')"
                            style="display:inline-flex; align-items:center; gap:4px; padding:5px 10px; border-radius:6px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:11px; font-weight:500; cursor:pointer; font-family:inherit; flex-shrink:0;"
                            onmouseover="this.style.background='#fee2e2'" onmouseout="this.style.background='#fef2f2'">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 11a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2z"/><path fill-rule="evenodd" d="M23 12c0 6.075-4.925 11-11 11S1 18.075 1 12 5.925 1 12 1s11 4.925 11 11m-2 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0" clip-rule="evenodd"/></svg> <span>Gỡ liên kết</span>
                        </button>
                    </div>`;
            });
            panelHtml += `</div>`;
        }
        panelHtml += `</div>`;
        const container = row.querySelector('.trusted-device-content');
        if (container) container.innerHTML = panelHtml;
        row.style.display = 'table-row';
    }

    _refreshUserViews() {
        const modal = document.getElementById('modal-admin-dashboard');
        if (modal && modal.style.display !== 'none') {
            const searchInput = document.getElementById('admin-user-search');
            this.renderAdminUserList(searchInput ? searchInput.value.toLowerCase() : '');
        }
        if (typeof window.brainRenderList === 'function') {
            const searchInput = document.getElementById('brain-search-input');
            window.brainRenderList(searchInput ? searchInput.value.toLowerCase() : '');
        }
    }

    async approveUser(uid) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (confirm("Bạn có chắc muốn duyệt tài khoản này?")) {
            try {
                await db.collection('users').doc(uid).update({
                    approved: true,
                    'pendingDevice.status': 'approved'
                });
                if (this.adminUserDocs) {
                    const u = this.adminUserDocs.find(d => d.id === uid);
                    if (u) {
                        u.approved = true;
                        if (u.pendingDevice) u.pendingDevice.status = 'approved';
                    }
                }
                const alertEl = document.getElementById('device-alert-' + uid);
                if (alertEl) alertEl.remove();
                this._refreshUserViews();
                if (window.app) window.app.showToast("Đã duyệt tài khoản thành công!", '✓');
            } catch (e) {
                alert("Lỗi duyệt tài khoản: " + e.message);
            }
        }
    }

    async rejectUser(uid) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (confirm("Bạn có chắc muốn xoá (từ chối) tài khoản này? Hành động này không thể hoàn tác!")) {
            try {
                await db.collection('users').doc(uid).delete();
                if (this.adminUserDocs) {
                    const idx = this.adminUserDocs.findIndex(d => d.id === uid);
                    if (idx !== -1) this.adminUserDocs.splice(idx, 1);
                }
                this._refreshUserViews();
                if (window.app) window.app.showToast("Đã từ chối và xoá tài khoản.", '🗑️');
            } catch (e) {
                alert("Lỗi xoá tài khoản: " + e.message);
            }
        }
    }

    async deleteUser(uid) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (this.currentUser && uid === this.currentUser.uid) {
            alert("Bạn không thể tự xoá tài khoản của chính mình!");
            return;
        }
        const u = (this.adminUserDocs || []).find(d => d.id === uid);
        const name = u ? (u.fullName || u.email) : uid;
        if (confirm(`⚠️ Bạn có chắc chắn muốn XOÁ VĨNH VIỄN tài khoản "${name}" khỏi hệ thống?\n\nHành động này không thể hoàn tác!`)) {
            try {
                await db.collection('users').doc(uid).delete();
                if (this.adminUserDocs) {
                    const idx = this.adminUserDocs.findIndex(d => d.id === uid);
                    if (idx !== -1) this.adminUserDocs.splice(idx, 1);
                }
                this._refreshUserViews();
                if (window.app) window.app.showToast(`Đã xoá vĩnh viễn tài khoản "${name}".`, '🗑️');
            } catch (e) {
                alert("Lỗi xoá tài khoản: " + e.message);
            }
        }
    }

    revealOrCopyBossPassword(uid, pass) {
        const code = prompt("🔒 Mật khẩu tài khoản Boss được bảo vệ.\nVui lòng nhập mật khẩu xác thực để mở khoá:");
        if (code === null) return;
        if (code.trim() === 'asunacute2603') {
            if (!this._unlockedBossUids) this._unlockedBossUids = new Set();
            this._unlockedBossUids.add(uid);
            navigator.clipboard.writeText(pass);
            this._refreshUserViews();
            if (window.app && window.app.showToast) {
                window.app.showToast(`Mật khẩu Boss: ${pass} (Đã sao chép!)`, '🔑');
            } else {
                alert(`Mật khẩu tài khoản Boss là: ${pass}`);
            }
        } else {
            alert("❌ Mật khẩu xác thực không chính xác!");
        }
    }

    async setUserPassword(uid) {
        if (this.userRole !== 'boss') {
            alert("Chỉ có Boss mới có quyền đặt/sửa mật khẩu tài khoản!");
            return;
        }
        const u = (this.adminUserDocs || []).find(d => d.id === uid);
        if (u && u.role === 'boss') {
            const code = prompt("🔒 Tài khoản Boss được bảo vệ.\nVui lòng nhập mật khẩu xác thực để sửa mật khẩu:");
            if (code === null) return;
            if (code.trim() !== 'asunacute2603') {
                alert("❌ Mật khẩu xác thực không chính xác!");
                return;
            }
        }
        const currentPass = u ? (u.password || '') : '';
        const newPass = prompt(`Nhập mật khẩu ghi nhớ cho tài khoản ${u ? (u.email || u.fullName) : uid}:`, currentPass);
        if (newPass === null) return;
        try {
            await db.collection('users').doc(uid).update({ password: newPass.trim() });
            if (u) u.password = newPass.trim();
            if (u && u.role === 'boss') {
                if (!this._unlockedBossUids) this._unlockedBossUids = new Set();
                this._unlockedBossUids.add(uid);
            }
            this._refreshUserViews();
            if (window.app && window.app.showToast) window.app.showToast('Đã lưu mật khẩu tài khoản!', '🔑');
        } catch(e) {
            alert('Lỗi cập nhật mật khẩu: ' + e.message);
        }
    }

    async updateRole(uid, newRole) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (this.currentUser && uid === this.currentUser.uid) {
            alert("Bạn không thể tự thay đổi quyền của chính mình!");
            this._refreshUserViews();
            return;
        }
        
        if (confirm(`Bạn có chắc muốn cấp quyền ${newRole.toUpperCase()} cho user này?`)) {
            try {
                await db.collection('users').doc(uid).update({ role: newRole });
                if (this.adminUserDocs) {
                    const u = this.adminUserDocs.find(d => d.id === uid);
                    if (u) u.role = newRole;
                }
                this._refreshUserViews();
                if (window.app) window.app.showToast(`Đã chuyển vai trò thành ${newRole.toUpperCase()}`, '🛡️');
            } catch (e) {
                alert("Lỗi phân quyền: " + e.message);
            }
        } else {
            this._refreshUserViews();
        }
    }

    async toggleDisableUser(uid, isCurrentlyDisabled) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (this.currentUser && uid === this.currentUser.uid) {
            alert("Bạn không thể tự vô hiệu hoá chính mình!");
            return;
        }
        
        const actionStr = isCurrentlyDisabled ? "mở khoá" : "vô hiệu hoá";
        if (confirm(`Bạn có chắc muốn ${actionStr} user này?`)) {
            try {
                await db.collection('users').doc(uid).update({ disabled: !isCurrentlyDisabled });
                if (this.adminUserDocs) {
                    const u = this.adminUserDocs.find(d => d.id === uid);
                    if (u) u.disabled = !isCurrentlyDisabled;
                }
                this._refreshUserViews();
                if (window.app) window.app.showToast(isCurrentlyDisabled ? "Đã mở khoá tài khoản." : "Đã vô hiệu hoá tài khoản.", '🔒');
            } catch (e) {
                alert("Lỗi cập nhật trạng thái: " + e.message);
            }
        }
    }

    // =========================================================================
    // PACKAGE EDITOR — Quản lý Gói Truy Cập cho từng User (Boss Only)
    // =========================================================================

    openPackageEditor(uid) {
        if (this.userRole !== 'boss') return;

        const editorRow = document.getElementById(`pkg-editor-row-${uid}`);
        if (!editorRow) return;

        // Toggle: nếu đang mở thì đóng lại
        if (editorRow.style.display !== 'none') {
            editorRow.style.display = 'none';
            return;
        }

        // Đóng tất cả editor đang mở khác
        document.querySelectorAll('[id^="pkg-editor-row-"]').forEach(r => r.style.display = 'none');

        // Lấy dữ liệu user hiện tại từ cache
        const userData = this.adminUserDocs ? this.adminUserDocs.find(d => d.id === uid) : null;
        const rawPkgs = (userData && userData.accessiblePackages) ? userData.accessiblePackages : [];
        const currentPkgs = this._cleanRedundantPackages(rawPkgs);

        editorRow.style.display = '';
        const td = editorRow.querySelector('td');
        td.innerHTML = this._buildPackageEditorHTML(uid, currentPkgs);
    }

    _buildPackageEditorHTML(uid, currentPkgs) {
        const p = CONTENT_PACKAGES;
        const chip = (pkgId, label, desc, color, bgColor) => {
            const active = currentPkgs.includes(pkgId);
            return `<button 
                onclick="window.authManager._toggleChip(this, '${pkgId}')" 
                title="${desc || label}" 
                data-pkg="${pkgId}"
                style="display:inline-flex; align-items:center; gap:4px; border:1.5px solid ${active ? color : '#ddd'}; border-radius:6px; padding:4px 9px; font-size:12px; font-weight:500; cursor:pointer; font-family:inherit; background:${active ? color : '#fff'}; color:${active ? '#fff' : '#555'}; transition:all 0.15s; white-space:nowrap;">
                ${active ? `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
                ${label}
            </button>`;
        };

        // Hàm build bảng chips theo nhóm
        const sectionHeader = (icon, label, color, bgColor) => `
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:10px; margin-top:4px;">
                <span style="color:${color};">${icon}</span>
                <span style="font-size:12px; font-weight:600; color:#37352f; letter-spacing:0.03em; text-transform:uppercase;">${label}</span>
            </div>`;

        // --- Section 1: Gói VIP ---
        let vipHtml = sectionHeader(p.vip.icon, p.vip.label, p.vip.color, p.vip.bgColor);
        vipHtml += `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:16px;">`;
        p.vip.packages.forEach(pkg => {
            vipHtml += chip(pkg.key, pkg.label, pkg.desc, p.vip.color, p.vip.bgColor);
        });
        vipHtml += `</div>`;

        // --- Section 2: Gói THPT ---
        let thptHtml = sectionHeader(p.thpt.icon, p.thpt.label, p.thpt.color, p.thpt.bgColor);
        thptHtml += `<div style="overflow-x:auto;">`;
        thptHtml += `<table style="border-collapse:collapse; font-size:12px; width:100%; min-width:500px;">`;
        // Header row
        thptHtml += `<tr><th style="padding:5px 10px; text-align:left; color:#787774; font-weight:500; white-space:nowrap; border-bottom:1px solid #f0f0f0;">Niên khoá</th>`;
        p.thpt.sources.forEach(src => {
            thptHtml += `<th style="padding:5px 10px; text-align:left; color:#787774; font-weight:500; white-space:nowrap; border-bottom:1px solid #f0f0f0;">${src.label}</th>`;
        });
        thptHtml += `</tr>`;
        // Data rows
        p.thpt.years.forEach(yr => {
            thptHtml += `<tr>`;
            thptHtml += `<td style="padding:6px 10px; font-weight:500; color:#37352f; white-space:nowrap;">${yr.label}</td>`;
            p.thpt.sources.forEach(src => {
                const pkgId = p.thpt.makePkgId(yr.key, src.key);
                thptHtml += `<td style="padding:6px 10px;">${chip(pkgId, pkgId.replace('THPT_','').replace(yr.key+'_',''), src.desc, p.thpt.color, p.thpt.bgColor)}</td>`;
            });
            thptHtml += `</tr>`;
        });
        thptHtml += `</table></div>`;

        // --- Section 3: Gói Kiểm Tra Định Kỳ ---
        let ktHtml = sectionHeader(p.kt.icon, p.kt.label, p.kt.color, p.kt.bgColor);
        p.kt.years.forEach(yr => {
            ktHtml += `<div style="margin-bottom:12px;">`;
            ktHtml += `<div style="font-size:11px; font-weight:600; color:#787774; letter-spacing:0.05em; margin-bottom:6px; padding-left:2px;">${yr.label}</div>`;
            ktHtml += `<div style="overflow-x:auto;">`;
            ktHtml += `<table style="border-collapse:collapse; font-size:12px; width:100%; min-width:520px;">`;
            // Header
            ktHtml += `<tr><th style="padding:4px 8px; color:#aaa; font-weight:500; text-align:left; white-space:nowrap; border-bottom:1px solid #f0f0f0; min-width:90px;">Kỳ / Lớp</th>`;
            p.kt.grades.forEach(g => {
                ktHtml += `<th style="padding:4px 8px; color:#aaa; font-weight:500; text-align:left; white-space:nowrap; border-bottom:1px solid #f0f0f0;">${g.label}</th>`;
            });
            ktHtml += `</tr>`;
            // Rows per period
            p.kt.periods.forEach(per => {
                ktHtml += `<tr>`;
                ktHtml += `<td style="padding:5px 8px; font-weight:500; color:#37352f; white-space:nowrap;">${per.label}</td>`;
                p.kt.grades.forEach(g => {
                    const pkgId = p.kt.makePkgId(yr.key, per.key, g.key);
                    const isCombo = g.key === 'ALL';
                    ktHtml += `<td style="padding:5px 8px; ${isCombo ? 'border-left:2px solid #e8e8e8;' : ''}">${chip(pkgId, isCombo ? 'Trọn 3 lớp' : g.label, `${per.label} · ${g.label} · ${yr.label}`, isCombo ? '#555' : p.kt.color, p.kt.bgColor)}</td>`;
                });
                ktHtml += `</tr>`;
            });
            ktHtml += `</table></div>`;
            ktHtml += `</div>`;
        });

        return `
        <div id="pkg-editor-${uid}" style="padding:18px 24px 20px; border-top:2px solid #f0f0f0; border-bottom:2px solid #f0f0f0;">
            <!-- Header -->
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <div style="display:flex; align-items:center; gap:8px;">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#37352f" stroke-width="2"><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                    <span style="font-size:13px; font-weight:600; color:#37352f;">Quản lý Gói Truy Cập</span>
                    <span style="font-size:11px; color:#aaa; font-style:italic;">· Click vào gói để bật/tắt</span>
                </div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <button onclick="window.authManager._selectAllPkgs('${uid}')" style="padding:5px 10px; border:1px solid #ddd; border-radius:5px; background:#fff; font-size:12px; cursor:pointer; font-family:inherit; color:#555;" onmouseover="this.style.background='#f5f5f5'" onmouseout="this.style.background='#fff'">Chọn tất cả</button>
                    <button onclick="window.authManager._clearAllPkgs('${uid}')" style="padding:5px 10px; border:1px solid #ddd; border-radius:5px; background:#fff; font-size:12px; cursor:pointer; font-family:inherit; color:#e55;" onmouseover="this.style.background='#fff5f5'" onmouseout="this.style.background='#fff'">Xoá tất cả</button>
                    <button onclick="window.authManager.saveUserPackages('${uid}')" style="padding:5px 14px; border:none; border-radius:5px; background:#1a1a1a; color:#fff; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit; display:flex; align-items:center; gap:5px;" onmouseover="this.style.background='#333'" onmouseout="this.style.background='#1a1a1a'">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                        Lưu thay đổi
                    </button>
                    <button onclick="document.getElementById('pkg-editor-row-${uid}').style.display='none'" style="background:none; border:none; cursor:pointer; color:#aaa; padding:4px; border-radius:4px; display:flex;" onmouseover="this.style.background='#f0f0f0'" onmouseout="this.style.background='transparent'" title="Đóng">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                </div>
            </div>

            <!-- VIP Section -->
            <div style="background:#fffbf0; border:1px solid #fce7a0; border-radius:8px; padding:12px 16px; margin-bottom:14px;">
                ${vipHtml}
            </div>

            <!-- THPT Section -->
            <div style="background:#fdf5ff; border:1px solid #e8d5f5; border-radius:8px; padding:12px 16px; margin-bottom:14px;">
                ${thptHtml}
            </div>

            <!-- KT Section -->
            <div style="background:#f0f6ff; border:1px solid #cfe0f5; border-radius:8px; padding:12px 16px;">
                ${ktHtml}
            </div>

            <!-- Save bar footer -->
            <div id="pkg-save-status-${uid}" style="margin-top:12px; font-size:12px; color:#aaa;"></div>
        </div>`;
    }

    /**
     * Dọn dẹp và tối ưu hoá danh sách gói:
     * - Nếu có SUPER_VIP_ALL -> Chỉ giữ lại SUPER_VIP_ALL
     * - Nếu có KT_{yr}_{per}_ALL -> Loại bỏ KT_{yr}_{per}_T10/T11/T12
     * - Nếu có đủ 3 lớp lẻ T10 + T11 + T12 -> Tự động gộp thành KT_{yr}_{per}_ALL
     * - Nếu có THPT_{yr}_COMBO -> Loại bỏ THPT_{yr}_TRUONG và THPT_{yr}_SO
     * - Nếu có cả TRUONG + SO -> Tự động gộp thành THPT_{yr}_COMBO
     */
    _cleanRedundantPackages(pkgs) {
        if (!Array.isArray(pkgs)) return [];
        const set = new Set(pkgs);

        // 1. SUPER_VIP_ALL bao trọn tất cả
        if (set.has('SUPER_VIP_ALL')) {
            return ['SUPER_VIP_ALL'];
        }

        // 2. Gói Kiểm Tra Định Kỳ: KT_${yr}_${per}_${grade}
        // a. Gộp nội bộ từng niên khoá (T10 + T11 + T12 -> ALL)
        ['2425', '2526', '2426'].forEach(yr => {
            ['GK1', 'CK1', 'GK2', 'CK2'].forEach(per => {
                const hasAll = set.has(`KT_${yr}_${per}_ALL`);
                const has10 = set.has(`KT_${yr}_${per}_T10`);
                const has11 = set.has(`KT_${yr}_${per}_T11`);
                const has12 = set.has(`KT_${yr}_${per}_T12`);

                if (hasAll) {
                    set.delete(`KT_${yr}_${per}_T10`);
                    set.delete(`KT_${yr}_${per}_T11`);
                    set.delete(`KT_${yr}_${per}_T12`);
                } else if (has10 && has11 && has12) {
                    set.add(`KT_${yr}_${per}_ALL`);
                    set.delete(`KT_${yr}_${per}_T10`);
                    set.delete(`KT_${yr}_${per}_T11`);
                    set.delete(`KT_${yr}_${per}_T12`);
                }
            });
        });

        // b. Gộp từ 2 năm lẻ (2425 + 2526) sang gói 2 năm (2426) & dọn sạch trùng lặp
        ['GK1', 'CK1', 'GK2', 'CK2'].forEach(per => {
            ['ALL', 'T10', 'T11', 'T12'].forEach(grade => {
                if (set.has(`KT_2425_${per}_${grade}`) && set.has(`KT_2526_${per}_${grade}`)) {
                    set.add(`KT_2426_${per}_${grade}`);
                    set.delete(`KT_2425_${per}_${grade}`);
                    set.delete(`KT_2526_${per}_${grade}`);
                }
            });

            // Sau khi gộp 2426, nếu có đủ T10, T11, T12 ở 2426 -> gộp thành ALL
            if (set.has(`KT_2426_${per}_T10`) && set.has(`KT_2426_${per}_T11`) && set.has(`KT_2426_${per}_T12`)) {
                set.add(`KT_2426_${per}_ALL`);
                set.delete(`KT_2426_${per}_T10`);
                set.delete(`KT_2426_${per}_T11`);
                set.delete(`KT_2426_${per}_T12`);
            }

            // Nếu đã có gói 2 năm 2426 -> Bỏ sạch gói 1 năm tương ứng ở 2425 và 2526
            if (set.has(`KT_2426_${per}_ALL`)) {
                ['2425', '2526'].forEach(y1 => {
                    ['ALL', 'T10', 'T11', 'T12'].forEach(g => {
                        set.delete(`KT_${y1}_${per}_${g}`);
                    });
                });
                set.delete(`KT_2426_${per}_T10`);
                set.delete(`KT_2426_${per}_T11`);
                set.delete(`KT_2426_${per}_T12`);
            } else {
                ['T10', 'T11', 'T12'].forEach(g => {
                    if (set.has(`KT_2426_${per}_${g}`)) {
                        set.delete(`KT_2425_${per}_${g}`);
                        set.delete(`KT_2526_${per}_${g}`);
                    }
                });
            }
        });

        // 3. Gói THPT: THPT_${yr}_${src}
        // a. Gộp nội bộ từng niên khoá (TRUONG + SO -> COMBO)
        ['2425', '2526', '2426'].forEach(yr => {
            const hasCombo = set.has(`THPT_${yr}_COMBO`);
            const hasTruong = set.has(`THPT_${yr}_TRUONG`);
            const hasSo = set.has(`THPT_${yr}_SO`);

            if (hasCombo) {
                set.delete(`THPT_${yr}_TRUONG`);
                set.delete(`THPT_${yr}_SO`);
            } else if (hasTruong && hasSo) {
                set.add(`THPT_${yr}_COMBO`);
                set.delete(`THPT_${yr}_TRUONG`);
                set.delete(`THPT_${yr}_SO`);
            }
        });

        // b. Gộp từ 2 năm lẻ (2425 + 2526) sang gói 2 năm (2426) & dọn sạch trùng lặp
        ['COMBO', 'TRUONG', 'SO'].forEach(src => {
            if (set.has(`THPT_2425_${src}`) && set.has(`THPT_2526_${src}`)) {
                set.add(`THPT_2426_${src}`);
                set.delete(`THPT_2425_${src}`);
                set.delete(`THPT_2526_${src}`);
            }
        });

        if (set.has('THPT_2426_TRUONG') && set.has('THPT_2426_SO')) {
            set.add('THPT_2426_COMBO');
            set.delete('THPT_2426_TRUONG');
            set.delete('THPT_2426_SO');
        }

        if (set.has('THPT_2426_COMBO')) {
            ['2425', '2526'].forEach(y1 => {
                ['COMBO', 'TRUONG', 'SO'].forEach(src => {
                    set.delete(`THPT_${y1}_${src}`);
                });
            });
            set.delete('THPT_2426_TRUONG');
            set.delete('THPT_2426_SO');
        } else {
            ['TRUONG', 'SO'].forEach(src => {
                if (set.has(`THPT_2426_${src}`)) {
                    set.delete(`THPT_2425_${src}`);
                    set.delete(`THPT_2526_${src}`);
                }
            });
        }

        return Array.from(set);
    }

    _setChipVisual(btn, active, color) {
        if (!btn) return;
        const pkgId = btn.getAttribute('data-pkg') || '';
        let chipColor = color;
        if (!chipColor) {
            if (pkgId.startsWith('THPT_')) chipColor = CONTENT_PACKAGES.thpt.color;
            else if (pkgId.startsWith('KT_')) chipColor = CONTENT_PACKAGES.kt.color;
            else if (pkgId === 'SUPER_VIP_ALL') chipColor = CONTENT_PACKAGES.vip.color;
            else chipColor = '#1a1a1a';
        }

        btn.style.background = active ? chipColor : '#fff';
        btn.style.borderColor = active ? chipColor : '#ddd';
        btn.style.color = active ? '#fff' : '#555';
        const checkSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
        const hasSvg = btn.innerHTML.includes('polyline');
        if (active && !hasSvg) {
            btn.innerHTML = checkSvg + btn.innerHTML;
        } else if (!active && hasSvg) {
            btn.innerHTML = btn.innerHTML.replace(/<svg[^>]*>.*?<\/svg>/s, '');
        }
    }

    _toggleChip(btn, pkgId) {
        const currentlyActive = btn.innerHTML.includes('polyline');
        const willBeActive = !currentlyActive;

        let color = '#1a1a1a';
        if (pkgId.startsWith('THPT_')) color = CONTENT_PACKAGES.thpt.color;
        else if (pkgId.startsWith('KT_')) color = CONTENT_PACKAGES.kt.color;
        else if (pkgId === 'SUPER_VIP_ALL') color = CONTENT_PACKAGES.vip.color;

        // Set visual cho nút được click
        this._setChipVisual(btn, willBeActive, color);

        const editor = btn.closest('[id^="pkg-editor-"]') || document;

        // 1. SUPER_VIP_ALL: Khi bật thì tắt toàn bộ chip còn lại
        if (pkgId === 'SUPER_VIP_ALL') {
            if (willBeActive) {
                editor.querySelectorAll('[data-pkg]').forEach(otherBtn => {
                    if (otherBtn !== btn) {
                        this._setChipVisual(otherBtn, false);
                    }
                });
            }
            return;
        }

        // Nếu bật gói con mà SUPER_VIP_ALL đang bật -> Tắt SUPER_VIP_ALL
        if (willBeActive) {
            const vipBtn = editor.querySelector('[data-pkg="SUPER_VIP_ALL"]');
            if (vipBtn && vipBtn.innerHTML.includes('polyline')) {
                this._setChipVisual(vipBtn, false);
            }
        }

        // 2. Gói Kiểm Tra Định Kỳ: KT_${yr}_${per}_${grade}
        if (pkgId.startsWith('KT_')) {
            const parts = pkgId.split('_');
            if (parts.length === 4) {
                const [, yr, per, grade] = parts;
                const allBtn = editor.querySelector(`[data-pkg="KT_${yr}_${per}_ALL"]`);

                if (grade === 'ALL') {
                    // Nếu bật "Trọn 3 lớp (10+11+12)" -> Tự động bỏ chọn Toán 10, Toán 11, Toán 12
                    if (willBeActive) {
                        ['T10', 'T11', 'T12'].forEach(subGrade => {
                            const subBtn = editor.querySelector(`[data-pkg="KT_${yr}_${per}_${subGrade}"]`);
                            if (subBtn) this._setChipVisual(subBtn, false);
                        });
                    }
                } else {
                    // Nếu click vào một lớp lẻ (T10, T11 hoặc T12)
                    if (willBeActive) {
                        // Nếu Trọn 3 lớp đang bật -> Tự động bỏ chọn Trọn 3 lớp
                        if (allBtn && allBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(allBtn, false);
                        }

                        // Kiểm tra nếu cả 3 lớp lẻ T10, T11, T12 đều đã được chọn -> Tự động gộp thành Trọn 3 lớp
                        const btn10 = editor.querySelector(`[data-pkg="KT_${yr}_${per}_T10"]`);
                        const btn11 = editor.querySelector(`[data-pkg="KT_${yr}_${per}_T11"]`);
                        const btn12 = editor.querySelector(`[data-pkg="KT_${yr}_${per}_T12"]`);
                        const is10 = btn10 ? btn10.innerHTML.includes('polyline') : false;
                        const is11 = btn11 ? btn11.innerHTML.includes('polyline') : false;
                        const is12 = btn12 ? btn12.innerHTML.includes('polyline') : false;

                        if (is10 && is11 && is12) {
                            this._setChipVisual(btn10, false);
                            this._setChipVisual(btn11, false);
                            this._setChipVisual(btn12, false);
                            if (allBtn) this._setChipVisual(allBtn, true, CONTENT_PACKAGES.kt.color);
                        }
                    }
                }

                // --- LOGIC LIÊN NIÊN KHOÁ (Gói 2 năm 2426 vs Gói 1 năm 2425/2526) ---
                if (willBeActive) {
                    if (yr === '2426') {
                        // Khi chọn gói 2 năm -> Bỏ tick ở các gói 1 năm tương ứng
                        if (grade === 'ALL') {
                            // Nếu chọn Combo 2 năm Trọn 3 lớp -> Bỏ tick toàn bộ các lớp của 2425 và 2526 trong kỳ đó
                            ['2425', '2526'].forEach(y1 => {
                                ['ALL', 'T10', 'T11', 'T12'].forEach(g => {
                                    const y1Btn = editor.querySelector(`[data-pkg="KT_${y1}_${per}_${g}"]`);
                                    if (y1Btn) this._setChipVisual(y1Btn, false);
                                });
                            });
                        } else {
                            // Nếu chọn lớp lẻ ở gói 2 năm (ví dụ KT_2426_GK1_T10) -> Bỏ tick lớp đó ở 2425 và 2526
                            ['2425', '2526'].forEach(y1 => {
                                const y1Btn = editor.querySelector(`[data-pkg="KT_${y1}_${per}_${grade}"]`);
                                if (y1Btn) this._setChipVisual(y1Btn, false);
                                // Nếu gói 1 năm đó đang bật Trọn 3 lớp (ALL) thì cũng bỏ ALL vì đã chuyển sang gói 2 năm lẻ
                                const y1AllBtn = editor.querySelector(`[data-pkg="KT_${y1}_${per}_ALL"]`);
                                if (y1AllBtn && y1AllBtn.innerHTML.includes('polyline')) {
                                    this._setChipVisual(y1AllBtn, false);
                                }
                            });
                        }
                    } else if (yr === '2425' || yr === '2526') {
                        // Khi chọn gói 1 năm (2425 hoặc 2526) -> Bỏ tick ở gói 2 năm tương ứng nếu đang bật
                        const combo2yrAllBtn = editor.querySelector(`[data-pkg="KT_2426_${per}_ALL"]`);
                        const combo2yrGradeBtn = editor.querySelector(`[data-pkg="KT_2426_${per}_${grade}"]`);
                        if (combo2yrAllBtn && combo2yrAllBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(combo2yrAllBtn, false);
                        }
                        if (combo2yrGradeBtn && combo2yrGradeBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(combo2yrGradeBtn, false);
                        }

                        // Nếu cả 2 năm 2425 và 2526 cho lớp này đều được chọn -> Tự động gộp lên gói 2 năm!
                        const otherYr = yr === '2425' ? '2526' : '2425';
                        const otherBtn = editor.querySelector(`[data-pkg="KT_${otherYr}_${per}_${grade}"]`);
                        if (otherBtn && otherBtn.innerHTML.includes('polyline')) {
                            const thisBtn = editor.querySelector(`[data-pkg="KT_${yr}_${per}_${grade}"]`);
                            if (thisBtn) this._setChipVisual(thisBtn, false);
                            this._setChipVisual(otherBtn, false);
                            const target2yrBtn = editor.querySelector(`[data-pkg="KT_2426_${per}_${grade}"]`);
                            if (target2yrBtn) this._setChipVisual(target2yrBtn, true, CONTENT_PACKAGES.kt.color);
                        }
                    }
                }
            }
        }

        // 3. Gói Luyện Thi THPT: THPT_${yr}_${source}
        if (pkgId.startsWith('THPT_')) {
            const parts = pkgId.split('_');
            if (parts.length === 3) {
                const [, yr, src] = parts;
                const comboBtn = editor.querySelector(`[data-pkg="THPT_${yr}_COMBO"]`);

                if (src === 'COMBO') {
                    // Nếu bật COMBO -> Tự động bỏ chọn TRUONG và SO
                    if (willBeActive) {
                        const btnTruong = editor.querySelector(`[data-pkg="THPT_${yr}_TRUONG"]`);
                        const btnSo = editor.querySelector(`[data-pkg="THPT_${yr}_SO"]`);
                        if (btnTruong) this._setChipVisual(btnTruong, false);
                        if (btnSo) this._setChipVisual(btnSo, false);
                    }
                } else {
                    // Nếu bấm vào TRUONG hoặc SO
                    if (willBeActive) {
                        // Tắt COMBO nếu đang bật
                        if (comboBtn && comboBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(comboBtn, false);
                        }

                        // Nếu cả TRUONG và SO đều đã chọn -> Tự động gộp thành COMBO
                        const btnTruong = editor.querySelector(`[data-pkg="THPT_${yr}_TRUONG"]`);
                        const btnSo = editor.querySelector(`[data-pkg="THPT_${yr}_SO"]`);
                        const isTruong = btnTruong ? btnTruong.innerHTML.includes('polyline') : false;
                        const isSo = btnSo ? btnSo.innerHTML.includes('polyline') : false;

                        if (isTruong && isSo) {
                            this._setChipVisual(btnTruong, false);
                            this._setChipVisual(btnSo, false);
                            if (comboBtn) this._setChipVisual(comboBtn, true, CONTENT_PACKAGES.thpt.color);
                        }
                    }
                }

                // --- LOGIC LIÊN NIÊN KHOÁ (Gói 2 năm 2426 vs Gói 1 năm 2425/2526) ---
                if (willBeActive) {
                    if (yr === '2426') {
                        // Khi chọn gói 2 năm THPT -> Bỏ tick ở các gói 1 năm tương ứng
                        if (src === 'COMBO') {
                            ['2425', '2526'].forEach(y1 => {
                                ['COMBO', 'TRUONG', 'SO'].forEach(s => {
                                    const y1Btn = editor.querySelector(`[data-pkg="THPT_${y1}_${s}"]`);
                                    if (y1Btn) this._setChipVisual(y1Btn, false);
                                });
                            });
                        } else {
                            ['2425', '2526'].forEach(y1 => {
                                const y1Btn = editor.querySelector(`[data-pkg="THPT_${y1}_${src}"]`);
                                if (y1Btn) this._setChipVisual(y1Btn, false);
                                const y1ComboBtn = editor.querySelector(`[data-pkg="THPT_${y1}_COMBO"]`);
                                if (y1ComboBtn && y1ComboBtn.innerHTML.includes('polyline')) {
                                    this._setChipVisual(y1ComboBtn, false);
                                }
                            });
                        }
                    } else if (yr === '2425' || yr === '2526') {
                        // Khi chọn gói 1 năm -> Bỏ tick ở gói 2 năm tương ứng nếu đang bật
                        const combo2yrBtn = editor.querySelector(`[data-pkg="THPT_2426_COMBO"]`);
                        const combo2yrSrcBtn = editor.querySelector(`[data-pkg="THPT_2426_${src}"]`);
                        if (combo2yrBtn && combo2yrBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(combo2yrBtn, false);
                        }
                        if (combo2yrSrcBtn && combo2yrSrcBtn.innerHTML.includes('polyline')) {
                            this._setChipVisual(combo2yrSrcBtn, false);
                        }

                        // Nếu cả 2 năm 2425 và 2526 cho nguồn này đều được chọn -> Tự động gộp lên gói 2 năm!
                        const otherYr = yr === '2425' ? '2526' : '2425';
                        const otherBtn = editor.querySelector(`[data-pkg="THPT_${otherYr}_${src}"]`);
                        if (otherBtn && otherBtn.innerHTML.includes('polyline')) {
                            const thisBtn = editor.querySelector(`[data-pkg="THPT_${yr}_${src}"]`);
                            if (thisBtn) this._setChipVisual(thisBtn, false);
                            this._setChipVisual(otherBtn, false);
                            const target2yrBtn = editor.querySelector(`[data-pkg="THPT_2426_${src}"]`);
                            if (target2yrBtn) this._setChipVisual(target2yrBtn, true, CONTENT_PACKAGES.thpt.color);
                        }
                    }
                }
            }
        }
    }

    _selectAllPkgs(uid) {
        const editor = document.getElementById(`pkg-editor-${uid}`);
        if (!editor) return;
        // Bật các gói đại diện cao nhất (SUPER VIP, hoặc gói Combo 2 năm cao nhất)
        // Ưu tiên chọn gói 2426_ALL và 2426_COMBO để không bị thừa gói 1 năm
        editor.querySelectorAll('[data-pkg]').forEach(btn => {
            const pkgId = btn.getAttribute('data-pkg');
            const isTopLevel = pkgId === 'SUPER_VIP_ALL' || 
                              (pkgId.startsWith('KT_2426_') && pkgId.endsWith('_ALL')) || 
                              pkgId === 'THPT_2426_COMBO';
            if (isTopLevel) {
                this._setChipVisual(btn, true);
            } else {
                this._setChipVisual(btn, false);
            }
        });
    }

    _clearAllPkgs(uid) {
        const editor = document.getElementById(`pkg-editor-${uid}`);
        if (!editor) return;
        editor.querySelectorAll('[data-pkg]').forEach(btn => {
            btn.innerHTML = btn.innerHTML.replace(/<svg[^>]*>.*?<\/svg>/s, '');
            btn.style.background = '#fff';
            btn.style.borderColor = '#ddd';
            btn.style.color = '#555';
        });
    }

    async saveUserPackages(uid) {
        if (this.userRole !== 'boss') return;
        const editor = document.getElementById(`pkg-editor-${uid}`);
        if (!editor) return;

        // Thu thập các gói đang được chọn (active)
        let selectedPkgs = [];
        editor.querySelectorAll('[data-pkg]').forEach(btn => {
            // Chip active nếu có checkmark SVG bên trong
            if (btn.innerHTML.includes('polyline')) {
                selectedPkgs.push(btn.getAttribute('data-pkg'));
            }
        });

        // Tối ưu hóa & làm sạch các gói con dư thừa trước khi lưu
        selectedPkgs = this._cleanRedundantPackages(selectedPkgs);

        const statusEl = document.getElementById(`pkg-save-status-${uid}`);
        if (statusEl) statusEl.innerHTML = `<span style="color:#aaa;">⏳ Đang lưu...</span>`;

        try {
            await db.collection('users').doc(uid).update({
                accessiblePackages: selectedPkgs
            });

            // Cập nhật cache local
            if (this.adminUserDocs) {
                const idx = this.adminUserDocs.findIndex(d => d.id === uid);
                if (idx !== -1) this.adminUserDocs[idx].accessiblePackages = selectedPkgs;
            }
            if (this.currentUser && this.currentUser.uid === uid) {
                this.currentUser.accessiblePackages = selectedPkgs;
                this.accessiblePackages = selectedPkgs;
            }

            if (statusEl) statusEl.innerHTML = `<span style="color:#27ae60;">✓ Đã lưu thành công — ${selectedPkgs.length} gói được cấp quyền.</span>`;
            if (window.app) window.app.showToast(`Đã cập nhật ${selectedPkgs.length} gói đề cho tài khoản.`, '📦');

            // 1. Cập nhật giao diện Bộ Não ngay lập tức (Realtime UI Update)
            if (typeof window.brainUpdateUserRow === 'function') {
                window.brainUpdateUserRow(uid, selectedPkgs);
            } else {
                const brainRow = document.getElementById(`brain-user-row-${uid}`);
                if (brainRow) {
                    const tds = brainRow.querySelectorAll('td');
                    if (tds && tds.length >= 4) {
                        const pkgCount = selectedPkgs.length;
                        if (pkgCount === 0) {
                            tds[2].innerHTML = `<span style="color:#b4b4b2; font-size:12px; font-style:italic;">Chưa có gói</span>`;
                        } else {
                            const shown = selectedPkgs.slice(0, 3);
                            const rest = selectedPkgs.length - 3;
                            tds[2].innerHTML = `<div style="display:flex; flex-wrap:wrap; gap:4px; align-items:center;">
                                ${shown.map(pkg => `<span style="padding:2px 7px; border-radius:4px; font-size:11px; font-weight:500; background:#f1f1ef; color:#37352f; border:1px solid #edece9;">${pkg}</span>`).join('')}
                                ${rest > 0 ? `<span style="padding:2px 7px; border-radius:4px; font-size:11px; font-weight:500; background:#f7f6f3; color:#787774; border:1px solid #edece9;">+${rest}</span>` : ''}
                            </div>`;
                        }
                        const btn = tds[3].querySelector('button');
                        if (btn) {
                            const pkgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M22 8a.76.76 0 0 0 0-.21v-.08a.77.77 0 0 0-.07-.16.35.35 0 0 0-.05-.08l-.1-.13-.08-.06-.12-.09-9-5a1 1 0 0 0-1 0l-9 5-.09.07-.11.08a.41.41 0 0 0-.07.11.39.39 0 0 0-.08.1.59.59 0 0 0-.06.14.3.3 0 0 0 0 .1A.76.76 0 0 0 2 8v8a1 1 0 0 0 .52.87l9 5a.75.75 0 0 0 .13.06h.1a1.06 1.06 0 0 0 .5 0h.1l.14-.06 9-5A1 1 0 0 0 22 16V8zm-10 3.87L5.06 8l2.76-1.52 6.83 3.9zm0-7.72L18.94 8 16.7 9.25 9.87 5.34zM4 9.7l7 3.92v5.68l-7-3.89zm9 9.6v-5.68l3-1.68V15l2-1v-3.18l2-1.11v5.7z"/></svg>`;
                            if (pkgCount > 0) {
                                btn.style.cssText = 'display:inline-flex; align-items:center; gap:5px; padding:5px 12px; border-radius:6px; border:none; background:#2f343b; color:#ffffff; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit; transition:all 0.15s;';
                                btn.innerHTML = `${pkgSvg} ${pkgCount} gói`;
                            } else {
                                btn.style.cssText = 'display:inline-flex; align-items:center; gap:5px; padding:5px 12px; border-radius:6px; border:1px solid #edece9; background:#ffffff; color:#37352f; font-size:12px; font-weight:500; cursor:pointer; font-family:inherit; transition:all 0.15s;';
                                btn.innerHTML = `${pkgSvg} Cấp gói`;
                            }
                        }
                    }
                }
            }

            // 2. Cập nhật lại nút "Gói đề" trên dòng user modal (nếu có)
            const userRow = document.getElementById(`user-row-${uid}`);
            if (userRow) {
                const pkgBtn = userRow.querySelector('[onclick*="openPackageEditor"]');
                if (pkgBtn) {
                    pkgBtn.style.background = selectedPkgs.length > 0 ? '#1a1a1a' : '#f5f5f5';
                    pkgBtn.style.color = selectedPkgs.length > 0 ? '#fff' : '#555';
                    pkgBtn.style.borderColor = selectedPkgs.length > 0 ? '#1a1a1a' : '#e0e0e0';
                    pkgBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style="flex-shrink:0"><path d="M12 2a5 5 0 1 0 0 10A5 5 0 0 0 12 2zm0 12c-5.33 0-8 2.67-8 4v2h16v-2c0-1.33-2.67-4-8-4z"/></svg> ${selectedPkgs.length > 0 ? selectedPkgs.length + ' gói' : 'Cấp gói'}`;
                }
            }
        } catch (e) {
            console.error('saveUserPackages error:', e);
            if (statusEl) statusEl.innerHTML = `<span style="color:#e55;">✗ Lỗi lưu dữ liệu: ${e.message}</span>`;
            if (window.app) window.app.showToast('Lỗi khi cập nhật gói đề!', '⚠️');
        }
    }

    // ==========================================
    // NOTION ACCOUNT SETTINGS MODAL
    // ==========================================
    async openAccountSettings() {
        if (!this.currentUser) {
            if (window.app && window.app.showToast) {
                window.app.showToast("Vui lòng đăng nhập để xem thông tin.", "⚠️");
            }
            return;
        }

        let modal = document.getElementById('modal-account-settings');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-account-settings';
            modal.className = 'nt-account-modal-overlay';
            modal.innerHTML = `
                <div class="nt-account-modal" role="dialog" aria-modal="true">
                    <!-- Modal Header -->
                    <div class="nt-account-modal-header">
                        <div class="nt-account-header-left">
                            <div class="nt-account-icon-box" title="Hồ sơ tài khoản">
                                <!-- User Profile Circle Icon -->
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true" data-slot="icon">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.982 18.725A7.49 7.49 0 0 0 12 15.75a7.49 7.49 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.97 8.97 0 0 1 12 21a8.97 8.97 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                                </svg>
                            </div>
                            <div>
                                <div class="nt-account-modal-title">Cài Đặt Tài Khoản</div>
                                <div class="nt-account-modal-subtitle">Bổ sung và cập nhật hồ sơ cá nhân</div>
                            </div>
                        </div>
                        <button class="nt-account-close-btn" id="btn-close-account-settings" title="Đóng">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>

                    <!-- Modal Body -->
                    <div class="nt-account-modal-body">
                        <!-- Account Security Section -->
                        <div class="nt-account-section">
                            <div class="nt-account-section-title">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                <span>Tài Khoản & Bảo Mật</span>
                            </div>

                            <!-- Email Field -->
                            <div class="nt-account-field">
                                <label class="nt-account-label">
                                    <span>Địa chỉ Email</span>
                                    <span id="nt-acc-email-badge" class="nt-account-badge-locked">
                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                        Đã khóa
                                    </span>
                                </label>
                                <div class="nt-account-input-wrap">
                                    <input type="email" id="nt-acc-email" class="nt-account-input is-readonly" readonly>
                                    <span class="nt-account-input-icon">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                                    </span>
                                </div>
                            </div>

                            <!-- Password Field -->
                            <div class="nt-account-field">
                                <label class="nt-account-label">
                                    <span>Mật khẩu</span>
                                    <span id="nt-acc-pwd-badge" class="nt-account-badge-locked">
                                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                        Chỉ Boss được đổi
                                    </span>
                                </label>
                                <div class="nt-account-input-wrap">
                                    <input type="password" id="nt-acc-password" class="nt-account-input is-readonly" value="••••••••••••" readonly>
                                    <span class="nt-account-input-icon">
                                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                    </span>
                                </div>
                            </div>

                            <!-- Notice for standard users -->
                            <div class="nt-account-notice" id="nt-acc-security-notice">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink: 0; margin-top: 1px; color: #b45309;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                                <span>Tài khoản và mật khẩu được cố định bảo mật. Chỉ có tài khoản Boss mới có quyền thay đổi thông tin xác thực này.</span>
                            </div>
                        </div>

                        <!-- Personal Profile Information -->
                        <div class="nt-account-section">
                            <div class="nt-account-section-title">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                <span>Thông Tin Cá Nhân & Học Tập</span>
                            </div>

                            <!-- Full Name & Phone -->
                            <div class="nt-account-row-grid">
                                <div class="nt-account-field">
                                    <label class="nt-account-label">Họ và tên</label>
                                    <input type="text" id="nt-acc-fullname" class="nt-account-input" placeholder="Nguyễn Văn A">
                                </div>
                                <div class="nt-account-field">
                                    <label class="nt-account-label">Số điện thoại</label>
                                    <input type="tel" id="nt-acc-phone" class="nt-account-input" placeholder="0912 345 678">
                                </div>
                            </div>

                            <!-- School & Grade -->
                            <div class="nt-account-row-grid">
                                <div class="nt-account-field">
                                    <label class="nt-account-label">Trường học</label>
                                    <input type="text" id="nt-acc-school" class="nt-account-input" placeholder="THPT Chuyên...">
                                </div>
                                <div class="nt-account-field">
                                    <label class="nt-account-label">Khối lớp</label>
                                    <div class="nt-account-input-wrap">
                                        <select id="nt-acc-class" class="nt-account-input" style="cursor: pointer; appearance: none; -webkit-appearance: none; padding-right: 32px;">
                                            <option value="">-- Chọn lớp --</option>
                                            <option value="12">Lớp 12</option>
                                            <option value="11">Lớp 11</option>
                                            <option value="10">Lớp 10</option>
                                            <option value="khac">Khác / Giáo viên</option>
                                        </select>
                                        <span class="nt-account-input-icon">
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <!-- Date of Birth -->
                            <div class="nt-account-field">
                                <label class="nt-account-label">Ngày sinh (Ngày / Tháng / Năm)</label>
                                <div class="nt-account-dob-grid">
                                    <input type="number" id="nt-acc-dob-d" class="nt-account-input" placeholder="Ngày" min="1" max="31" style="text-align: center;">
                                    <input type="number" id="nt-acc-dob-m" class="nt-account-input" placeholder="Tháng" min="1" max="12" style="text-align: center;">
                                    <input type="number" id="nt-acc-dob-y" class="nt-account-input" placeholder="Năm (VD: 2008)" min="1950" max="2026" style="text-align: center;">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Modal Footer -->
                    <div class="nt-account-modal-footer">
                        <button class="nt-btn-account-cancel" id="btn-cancel-account-settings">Hủy bỏ</button>
                        <button class="nt-btn-account-save" id="btn-save-account-settings">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            <span>Lưu thay đổi</span>
                        </button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            // Bind modal events
            const closeBtn = document.getElementById('btn-close-account-settings');
            const cancelBtn = document.getElementById('btn-cancel-account-settings');
            const saveBtn = document.getElementById('btn-save-account-settings');

            const closeModal = () => { modal.style.display = 'none'; };
            if (closeBtn) closeBtn.addEventListener('click', closeModal);
            if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal();
            });

            if (saveBtn) {
                saveBtn.addEventListener('click', () => this.saveAccountSettings());
            }
        }

        // Populate fields from current user & Firestore
        const emailInput = document.getElementById('nt-acc-email');
        const pwdInput = document.getElementById('nt-acc-password');
        const emailBadge = document.getElementById('nt-acc-email-badge');
        const pwdBadge = document.getElementById('nt-acc-pwd-badge');
        const securityNotice = document.getElementById('nt-acc-security-notice');

        const fullnameInput = document.getElementById('nt-acc-fullname');
        const phoneInput = document.getElementById('nt-acc-phone');
        const schoolInput = document.getElementById('nt-acc-school');
        const classInput = document.getElementById('nt-acc-class');
        const dobD = document.getElementById('nt-acc-dob-d');
        const dobM = document.getElementById('nt-acc-dob-m');
        const dobY = document.getElementById('nt-acc-dob-y');

        if (emailInput) emailInput.value = this.currentUser.email || '';

        // Role-based permissions for Email & Password
        const isBoss = (this.userRole === 'boss');
        if (isBoss) {
            if (pwdInput) {
                pwdInput.classList.remove('is-readonly');
                pwdInput.removeAttribute('readonly');
                pwdInput.value = '';
                pwdInput.placeholder = 'Nhập mật khẩu mới (để trống nếu không đổi)';
            }
            if (pwdBadge) {
                pwdBadge.className = 'nt-account-badge-boss';
                pwdBadge.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> Quyền Boss`;
            }
            if (securityNotice) {
                securityNotice.style.background = '#f3e8ff';
                securityNotice.style.borderColor = '#e9d5ff';
                securityNotice.innerHTML = `
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2" style="flex-shrink:0; margin-top:1px;"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                    <span style="color: #6b21a8;">Bạn đang đăng nhập với tư cách <b>Boss</b>. Bạn có thể nhập trực tiếp mật khẩu mới vào ô mật khẩu phía trên để cập nhật.</span>
                `;
            }
        } else {
            if (pwdInput) {
                pwdInput.classList.add('is-readonly');
                pwdInput.setAttribute('readonly', 'true');
                pwdInput.value = '••••••••••••';
                pwdInput.placeholder = '';
            }
            if (pwdBadge) {
                pwdBadge.className = 'nt-account-badge-locked';
                pwdBadge.innerHTML = `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg> Chỉ Boss được đổi`;
            }
            if (securityNotice) {
                securityNotice.style.background = '#f7f6f3';
                securityNotice.style.borderColor = '#edece9';
                securityNotice.innerHTML = `
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2" style="flex-shrink:0; margin-top:1px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                    <span style="color: #787774;">Tài khoản và mật khẩu được bảo vệ cố định. Chỉ có tài khoản Boss mới có quyền thay đổi thông tin xác thực này.</span>
                `;
            }
        }

        // Fetch user data from Firestore
        try {
            const doc = await db.collection('users').doc(this.currentUser.uid).get();
            if (doc.exists) {
                const data = doc.data();
                if (fullnameInput) fullnameInput.value = data.fullName || '';
                if (phoneInput) phoneInput.value = data.phone || '';
                if (schoolInput) schoolInput.value = data.school || '';
                if (classInput) classInput.value = data.studentClass || '';

                if (data.dob && typeof data.dob === 'string') {
                    const parts = data.dob.split('/');
                    if (parts.length === 3) {
                        if (dobD) dobD.value = parts[0] || '';
                        if (dobM) dobM.value = parts[1] || '';
                        if (dobY) dobY.value = parts[2] || '';
                    }
                }
            }
        } catch (err) {
            console.warn('Could not fetch user profile details:', err);
        }

        modal.style.display = 'flex';
    }

    async saveAccountSettings() {
        if (!this.currentUser) return;

        const saveBtn = document.getElementById('btn-save-account-settings');
        const fullnameInput = document.getElementById('nt-acc-fullname');
        const phoneInput = document.getElementById('nt-acc-phone');
        const schoolInput = document.getElementById('nt-acc-school');
        const classInput = document.getElementById('nt-acc-class');
        const dobD = document.getElementById('nt-acc-dob-d');
        const dobM = document.getElementById('nt-acc-dob-m');
        const dobY = document.getElementById('nt-acc-dob-y');
        const pwdInput = document.getElementById('nt-acc-password');

        const fullName = fullnameInput ? fullnameInput.value.trim() : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const school = schoolInput ? schoolInput.value.trim() : '';
        const studentClass = classInput ? classInput.value : '';
        
        let dob = '';
        if (dobD && dobM && dobY && (dobD.value || dobM.value || dobY.value)) {
            dob = `${dobD.value.trim()}/${dobM.value.trim()}/${dobY.value.trim()}`;
        }

        if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.style.opacity = '0.6';
            saveBtn.innerHTML = `<span>Đang lưu...</span>`;
        }

        try {
            // Update Firestore Profile
            const updatePayload = {
                fullName: fullName,
                phone: phone,
                school: school,
                studentClass: studentClass,
                dob: dob,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };

            await db.collection('users').doc(this.currentUser.uid).update(updatePayload);

            // If boss and typed new password, update password via Firebase Auth
            if (this.userRole === 'boss' && pwdInput && pwdInput.value.trim().length > 0) {
                const newPassword = pwdInput.value.trim();
                if (newPassword.length < 6) {
                    if (window.app && window.app.showToast) {
                        window.app.showToast("Mật khẩu mới phải có ít nhất 6 ký tự!", "⚠️");
                    }
                } else {
                    await this.currentUser.updatePassword(newPassword);
                    if (window.app && window.app.showToast) {
                        window.app.showToast("Mật khẩu mới đã được cập nhật!", "🔑");
                    }
                }
            }

            if (window.app && window.app.showToast) {
                window.app.showToast("Cập nhật thông tin tài khoản thành công!", "✨");
            }

            const modal = document.getElementById('modal-account-settings');
            if (modal) modal.style.display = 'none';

        } catch (err) {
            console.error('Error updating account settings:', err);
            let errMsg = "Lỗi khi lưu thông tin: " + (err.message || err);
            if (err.code === 'auth/requires-recent-login') {
                errMsg = "Để đổi mật khẩu, vui lòng đăng xuất và đăng nhập lại trước.";
            }
            if (window.app && window.app.showToast) {
                window.app.showToast(errMsg, "⚠️");
            }
        } finally {
            if (saveBtn) {
                saveBtn.disabled = false;
                saveBtn.style.opacity = '1';
                saveBtn.innerHTML = `
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    <span>Lưu thay đổi</span>
                `;
            }
        }
    }

    // ============================================================
    // DEVICE AUTHORIZATION SYSTEM (Single-Session + Boss Approval)
    // ============================================================

    /** Tạo device fingerprint cố định, lưu localStorage */
    _getOrCreateDeviceId() {
        let id = localStorage.getItem('nt-device-id');
        if (!id) {
            id = 'dev-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
            localStorage.setItem('nt-device-id', id);
        }
        return id;
    }

    /** Tạo tên mô tả thiết bị dựa trên userAgent */
    _getDeviceName() {
        const ua = navigator.userAgent;
        let os = 'Unknown OS';
        if (/Windows NT 10/.test(ua)) os = 'Windows 10/11';
        else if (/Windows NT 6/.test(ua)) os = 'Windows 7/8';
        else if (/Mac OS X/.test(ua)) os = 'macOS';
        else if (/Android/.test(ua)) os = 'Android';
        else if (/iPhone|iPad/.test(ua)) os = 'iOS';
        else if (/Linux/.test(ua)) os = 'Linux';

        let browser = 'Unknown Browser';
        if (/Edg\//.test(ua)) browser = 'Edge';
        else if (/OPR\//.test(ua) || /Opera/.test(ua)) browser = 'Opera';
        else if (/CocCoc/.test(ua)) browser = 'Cốc Cốc';
        else if (/Chrome/.test(ua)) browser = 'Chrome';
        else if (/Firefox/.test(ua)) browser = 'Firefox';
        else if (/Safari/.test(ua)) browser = 'Safari';
        return `${os} (${browser})`;
    }

    /**
     * Luồng xác thực thiết bị:
     * 1. Nếu tài khoản chưa có thiết bị nào (trustedDevices rỗng) → Tự động gán thiết bị đầu tiên là thiết bị tin cậy
     * 2. Nếu thiết bị đã có trong trustedDevices → Cập nhật session token (Kick máy cũ) → Vào bình thường
     * 3. Nếu đăng nhập trên THIẾT BỊ KHÁC (chưa có trong trustedDevices) → Gửi pendingDevice → Hiện modal chờ Boss duyệt
     */
    async _handleDeviceAuth(user, userData) {
        const deviceId = this._getOrCreateDeviceId();
        const trustedDevices = userData.trustedDevices || [];
        const isTrusted = trustedDevices.some(d => d.deviceId === deviceId);

        let currentIp = 'Unknown';
        try {
            const res = await fetch('https://api.ipify.org?format=json');
            const ipData = await res.json();
            if (ipData && ipData.ip) currentIp = ipData.ip;
        } catch (e) { /* silent */ }

        // Cập nhật tracking thông thường
        if (!sessionStorage.getItem('nt-login-recorded')) {
            try {
                await db.collection('users').doc(user.uid).update({
                    lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                    ips: firebase.firestore.FieldValue.arrayUnion(currentIp),
                    devices: firebase.firestore.FieldValue.arrayUnion(deviceId)
                });
                sessionStorage.setItem('nt-login-recorded', 'true');
            } catch (e) { console.error('Tracking error', e); }
        }

        // TRƯỜNG HỢP 1: Lần đầu tiên đăng nhập sau khi Boss duyệt tài khoản (chưa có thiết bị nào)
        // -> Tự động nhận diện thiết bị hiện tại là Thiết bị tin cậy đầu tiên (1st device)
        if (trustedDevices.length === 0) {
            const deviceName = this._getDeviceName();
            const firstDevice = {
                deviceId: deviceId,
                deviceName: deviceName,
                ip: currentIp,
                addedAt: new Date(),
                lastActive: new Date()
            };
            const newToken = 'sess-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
            localStorage.setItem('nt-session-token', newToken);
            try {
                await db.collection('users').doc(user.uid).update({
                    trustedDevices: [firstDevice],
                    activeSessionToken: newToken,
                    activeSessionDevice: deviceName,
                    activeSessionAt: firebase.firestore.FieldValue.serverTimestamp(),
                    'pendingDevice.status': 'approved'
                });
            } catch (e) { console.error('First device init error', e); }

            this._watchSessionToken(user.uid, newToken);
            return;
        }

        // TRƯỜNG HỢP 2: Thiết bị đã nằm trong danh sách trustedDevices
        if (isTrusted) {
            // Cập nhật session token → Kick máy cũ
            const newToken = 'sess-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
            localStorage.setItem('nt-session-token', newToken);
            try {
                await db.collection('users').doc(user.uid).update({
                    activeSessionToken: newToken,
                    activeSessionDevice: this._getDeviceName(),
                    activeSessionAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (e) { console.error('Session token update error', e); }

            // Lắng nghe để tự kick nếu có máy khác login sau
            this._watchSessionToken(user.uid, newToken);
        } else {
            // TRƯỜNG HỢP 3: Đăng nhập trên một THIẾT BỊ KHÁC (chưa được duyệt)
            // Gửi yêu cầu pendingDevice → Hiện modal chờ Boss duyệt
            const deviceName = this._getDeviceName();
            const pendingData = {
                deviceId: deviceId,
                deviceName: deviceName,
                ip: currentIp,
                requestedAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'pending',
                userEmail: user.email,
                userName: userData.fullName || user.email.split('@')[0]
            };
            try {
                await db.collection('users').doc(user.uid).update({ pendingDevice: pendingData });
            } catch (e) { console.error('pendingDevice write error', e); }

            // Ẩn app, hiện modal chờ
            if (this.appContainer) this.appContainer.style.display = 'none';
            this._showDevicePendingModal(user.uid, deviceId, deviceName, currentIp);
        }
    }

    /** Hiển thị Modal chờ Boss phê duyệt thiết bị */
    _showDevicePendingModal(uid, deviceId, deviceName, ip) {
        let modal = document.getElementById('modal-device-pending');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modal-device-pending';
            modal.style.cssText = `
                position: fixed; inset: 0; z-index: 200000;
                background: linear-gradient(-45deg, #0f172a, #1e1b4b, #311042, #1e1b4b);
                background-size: 400% 400%;
                animation: devicePendingBG 15s ease infinite;
                display: flex; align-items: center; justify-content: center;
                font-family: var(--nt-font, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
            `;
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div style="
                background: rgba(255,255,255,0.06);
                border: 1px solid rgba(255,255,255,0.12);
                border-radius: 20px;
                padding: 44px 48px;
                max-width: 460px;
                width: 90%;
                text-align: center;
                backdrop-filter: blur(20px);
                box-shadow: 0 32px 80px rgba(0,0,0,0.6);
            ">
                <!-- Radar pulse icon -->
                <div style="position:relative; width:72px; height:72px; margin: 0 auto 28px; display:flex; align-items:center; justify-content:center;">
                    <div style="position:absolute; width:72px; height:72px; border-radius:50%; border:2px solid rgba(139,92,246,0.6); animation: deviceRadar 1.8s ease-out infinite;"></div>
                    <div style="position:absolute; width:50px; height:50px; border-radius:50%; border:2px solid rgba(139,92,246,0.4); animation: deviceRadar 1.8s ease-out 0.6s infinite;"></div>
                    <div style="width:40px; height:40px; border-radius:50%; background:linear-gradient(135deg,#7c3aed,#a855f7); display:flex; align-items:center; justify-content:center;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M20 3H4c-1.103 0-2 .897-2 2v11c0 1.103.897 2 2 2h7v2H8v2h8v-2h-3v-2h7c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2zM4 14V5h16l.002 9H4z"/></svg>
                    </div>
                </div>

                <h2 style="color:#fff; font-size:20px; font-weight:700; margin:0 0 10px; letter-spacing:-0.3px;">Thiết bị chưa được xác nhận</h2>
                <p style="color:rgba(255,255,255,0.6); font-size:14px; line-height:1.6; margin:0 0 24px;">
                    Yêu cầu truy cập từ thiết bị <strong style="color:rgba(255,255,255,0.9);">${deviceName}</strong> đã được gửi đến Thầy.<br>
                    Vui lòng chờ Thầy phê duyệt…
                </p>

                <!-- Status bar -->
                <div style="background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.1); border-radius:10px; padding:14px 18px; margin-bottom:28px; text-align:left;">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:8px;">
                        <div style="width:8px; height:8px; border-radius:50%; background:#f59e0b; animation:deviceBlink 1s ease infinite;"></div>
                        <span style="color:rgba(255,255,255,0.5); font-size:11px; font-weight:600; text-transform:uppercase; letter-spacing:0.6px;">Đang chờ phê duyệt</span>
                    </div>
                    <div style="color:rgba(255,255,255,0.7); font-size:12.5px;">
                        <div>🖥️ Thiết bị: ${deviceName}</div>
                        <div style="margin-top:4px;">🌐 IP: ${ip}</div>
                    </div>
                </div>

                <button onclick="window.authManager._cancelDeviceRequest()" style="
                    background: transparent;
                    border: 1px solid rgba(255,255,255,0.2);
                    color: rgba(255,255,255,0.5);
                    padding: 10px 24px;
                    border-radius: 8px;
                    cursor: pointer;
                    font-size: 13px;
                    font-family: inherit;
                    transition: all 0.2s;
                " onmouseover="this.style.borderColor='rgba(255,255,255,0.4)'; this.style.color='rgba(255,255,255,0.8)';"
                   onmouseout="this.style.borderColor='rgba(255,255,255,0.2)'; this.style.color='rgba(255,255,255,0.5)';"
                >Huỷ & Đăng xuất</button>
            </div>
        `;
        modal.style.display = 'flex';

        // Lắng nghe realtime: khi Boss duyệt → pendingDevice.status = 'approved'
        if (this._pendingDeviceUnsubscribe) this._pendingDeviceUnsubscribe();
        this._pendingDeviceUnsubscribe = db.collection('users').doc(uid).onSnapshot(async snap => {
            if (!snap.exists) return;
            const d = snap.data();

            // Boss đã duyệt
            if (d.pendingDevice && d.pendingDevice.deviceId === deviceId && d.pendingDevice.status === 'approved') {
                if (this._pendingDeviceUnsubscribe) { this._pendingDeviceUnsubscribe(); this._pendingDeviceUnsubscribe = null; }
                modal.style.display = 'none';

                // Cập nhật session token cho phiên mới
                const newToken = 'sess-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
                localStorage.setItem('nt-session-token', newToken);
                try {
                    await db.collection('users').doc(uid).update({
                        activeSessionToken: newToken,
                        activeSessionDevice: deviceName,
                        activeSessionAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } catch(e) {}
                this._watchSessionToken(uid, newToken);

                // Show app
                if (this.authContainer) this.authContainer.style.display = 'none';
                if (this.appContainer) {
                    this.appContainer.style.opacity = '0';
                    this.appContainer.style.display = 'flex';
                    void this.appContainer.offsetWidth;
                    this.appContainer.style.transition = 'opacity 0.5s ease';
                    this.appContainer.style.opacity = '1';
                }
                if (window.app && window.app.showToast) window.app.showToast('Thiết bị đã được phê duyệt! Chào mừng bạn. 🎉', '✅');
            }

            // Boss từ chối
            if (d.pendingDevice && d.pendingDevice.deviceId === deviceId && d.pendingDevice.status === 'rejected') {
                if (this._pendingDeviceUnsubscribe) { this._pendingDeviceUnsubscribe(); this._pendingDeviceUnsubscribe = null; }
                modal.innerHTML = `
                    <div style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:20px; padding:44px 48px; max-width:420px; width:90%; text-align:center; backdrop-filter:blur(20px);">
                        <div style="font-size:48px; margin-bottom:16px;">🚫</div>
                        <h2 style="color:#fff; font-size:20px; font-weight:700; margin:0 0 10px;">Yêu cầu bị từ chối</h2>
                        <p style="color:rgba(255,255,255,0.6); font-size:14px; margin:0 0 24px;">Thầy đã từ chối yêu cầu truy cập từ thiết bị này. Vui lòng liên hệ Thầy để được hỗ trợ.</p>
                        <button onclick="firebase.auth().signOut()" style="background:rgba(239,68,68,0.2); border:1px solid rgba(239,68,68,0.4); color:#fca5a5; padding:10px 24px; border-radius:8px; cursor:pointer; font-size:13px; font-family:inherit;">Đóng</button>
                    </div>`;
                setTimeout(() => { auth.signOut(); modal.style.display = 'none'; }, 4000);
            }
        });
    }

    /** Huỷ yêu cầu thiết bị và đăng xuất */
    async _cancelDeviceRequest() {
        const modal = document.getElementById('modal-device-pending');
        if (modal) modal.style.display = 'none';
        if (this._pendingDeviceUnsubscribe) { this._pendingDeviceUnsubscribe(); this._pendingDeviceUnsubscribe = null; }
        await auth.signOut();
    }

    /**
     * Lắng nghe sessionToken: nếu Firestore token khác localStorage token
     * → Thiết bị này bị kick ra (máy khác đã login)
     */
    _watchSessionToken(uid, myToken) {
        if (this._sessionTokenUnsubscribe) { this._sessionTokenUnsubscribe(); this._sessionTokenUnsubscribe = null; }
        // Boss và Admin không bao giờ bị kick phiên
        if (this.userRole === 'boss' || this.userRole === 'admin') return;
        if (!this.currentUser || this.currentUser.uid !== uid) return;

        this._sessionTokenUnsubscribe = db.collection('users').doc(uid).onSnapshot(snap => {
            if (!snap.exists) return;
            // Bảo vệ: Nếu tài khoản hiện tại là Boss / Admin hoặc UID không khớp thì bỏ qua
            if (this.userRole === 'boss' || this.userRole === 'admin') return;
            if (!this.currentUser || this.currentUser.uid !== uid) return;

            const serverToken = snap.data().activeSessionToken;
            if (serverToken && serverToken !== myToken) {
                // Máy khác đã login → Kick
                if (this._sessionTokenUnsubscribe) { this._sessionTokenUnsubscribe(); this._sessionTokenUnsubscribe = null; }
                localStorage.removeItem('nt-session-token');
                auth.signOut();
                // Hiện thông báo
                let kickModal = document.getElementById('modal-session-kicked');
                if (!kickModal) {
                    kickModal = document.createElement('div');
                    kickModal.id = 'modal-session-kicked';
                    kickModal.style.cssText = 'position:fixed; inset:0; z-index:300000; background:rgba(0,0,0,0.88); backdrop-filter:blur(12px); display:flex; align-items:center; justify-content:center; font-family:inherit;';
                    document.body.appendChild(kickModal);
                }
                kickModal.innerHTML = `
                    <div style="background:#1e1b4b; border:1px solid rgba(139,92,246,0.3); border-radius:20px; padding:44px 48px; max-width:420px; width:90%; text-align:center;">
                        <div style="font-size:52px; margin-bottom:16px;">⚡</div>
                        <h2 style="color:#fff; font-size:20px; font-weight:700; margin:0 0 10px;">Phiên làm việc đã kết thúc</h2>
                        <p style="color:rgba(255,255,255,0.6); font-size:14px; line-height:1.7; margin:0 0 28px;">Tài khoản của bạn vừa được đăng nhập trên một thiết bị khác. Bạn đã tự động bị đăng xuất để bảo vệ tài khoản.</p>
                        <button onclick="document.getElementById('modal-session-kicked').style.display='none'" style="background:linear-gradient(135deg,#7c3aed,#a855f7); border:none; color:#fff; padding:12px 28px; border-radius:10px; cursor:pointer; font-size:14px; font-weight:600; font-family:inherit;">Đăng nhập lại</button>
                    </div>`;
                kickModal.style.display = 'flex';
            }
        });
    }

    // ── BOSS: Phê duyệt thiết bị mới ──
    async approveDevice(uid, deviceData) {
        if (this.userRole !== 'boss') return;
        try {
            const trustedEntry = {
                deviceId: deviceData.deviceId,
                deviceName: deviceData.deviceName || 'Thiết bị mới',
                ip: deviceData.ip || 'Unknown',
                addedAt: new Date(),
                lastActive: new Date()
            };
            await db.collection('users').doc(uid).update({
                trustedDevices: firebase.firestore.FieldValue.arrayUnion(trustedEntry),
                'pendingDevice.status': 'approved'
            });
            if (this.adminUserDocs) {
                const u = this.adminUserDocs.find(d => d.id === uid);
                if (u) {
                    if (!u.trustedDevices) u.trustedDevices = [];
                    if (!u.trustedDevices.some(d => d.deviceId === trustedEntry.deviceId)) {
                        u.trustedDevices.push(trustedEntry);
                    }
                    if (u.pendingDevice) u.pendingDevice.status = 'approved';
                }
            }
            if (window.app && window.app.showToast) window.app.showToast(`Đã phê duyệt thiết bị cho tài khoản: ${deviceData.userEmail || ''}`, '✅');
            // Dismiss alert toast nếu có
            const alertEl = document.getElementById('device-alert-' + uid);
            if (alertEl) alertEl.remove();
            this._refreshUserViews();
        } catch (e) {
            alert('Lỗi phê duyệt thiết bị: ' + e.message);
        }
    }

    // ── BOSS: Từ chối thiết bị mới ──
    async rejectDevice(uid) {
        if (this.userRole !== 'boss') return;
        try {
            await db.collection('users').doc(uid).update({ 'pendingDevice.status': 'rejected' });
            if (this.adminUserDocs) {
                const u = this.adminUserDocs.find(d => d.id === uid);
                if (u && u.pendingDevice) u.pendingDevice.status = 'rejected';
            }
            if (window.app && window.app.showToast) window.app.showToast('Đã từ chối thiết bị mới.', '🚫');
            const alertEl = document.getElementById('device-alert-' + uid);
            if (alertEl) alertEl.remove();
            this._refreshUserViews();
        } catch (e) {
            alert('Lỗi từ chối thiết bị: ' + e.message);
        }
    }

    // ── BOSS: Gỡ 1 thiết bị đã được duyệt khỏi danh sách ──
    async removeTrustedDevice(uid, deviceId) {
        if (this.userRole !== 'boss') return;
        if (!confirm('Bạn có chắc muốn gỡ liên kết thiết bị này?')) return;
        try {
            const docSnap = await db.collection('users').doc(uid).get();
            if (!docSnap.exists) return;
            const current = docSnap.data().trustedDevices || [];
            const updated = current.filter(d => d.deviceId !== deviceId);
            await db.collection('users').doc(uid).update({ trustedDevices: updated });
            if (this.adminUserDocs) {
                const u = this.adminUserDocs.find(d => d.id === uid);
                if (u) u.trustedDevices = updated;
            }
            if (window.app && window.app.showToast) window.app.showToast('Đã gỡ liên kết thiết bị.', '🗑️');
            this._refreshUserViews();
        } catch (e) {
            alert('Lỗi gỡ thiết bị: ' + e.message);
        }
    }

    /**
     * Boss Watcher: Lắng nghe toàn bộ user collection realtime.
     * Khi có user nào có pendingDevice.status === 'pending' (và tài khoản đã được phê duyệt) → Hiện alert toast cho Boss.
     */
    _startBossPendingDeviceWatcher() {
        if (this._bossDeviceWatcherUnsub) return; // Đã khởi động
        this._bossDeviceWatcherUnsub = db.collection('users').onSnapshot(snapshot => {
            snapshot.docChanges().forEach(change => {
                if (change.type === 'modified' || change.type === 'added') {
                    const data = { id: change.doc.id, ...change.doc.data() };
                    // Chỉ báo thiết bị khi tài khoản học sinh đã được Boss phê duyệt (approved !== false)
                    if (data.approved !== false && data.pendingDevice && data.pendingDevice.status === 'pending' && data.pendingDevice.deviceId) {
                        this._showBossDeviceAlert(data);
                    }
                }
            });
        }, err => { console.warn('Boss device watcher error:', err); });
    }

    /** Hiện toast cảnh báo cho Boss với nút duyệt/từ chối */
    _showBossDeviceAlert(userData) {
        const uid = userData.id;
        const pd = userData.pendingDevice;
        // Không hiện lại nếu đã có alert này
        if (document.getElementById('device-alert-' + uid)) return;

        const alertDiv = document.createElement('div');
        alertDiv.id = 'device-alert-' + uid;
        alertDiv.style.cssText = `
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 150000;
            background: #ffffff;
            border: 1px solid #edece9;
            border-left: 4px solid #7c3aed;
            border-radius: 12px;
            padding: 16px 18px;
            box-shadow: 0 8px 32px rgba(0,0,0,0.14);
            max-width: 360px;
            font-family: var(--nt-font, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif);
            animation: deviceAlertSlideIn 0.35s cubic-bezier(0.34,1.56,0.64,1);
        `;
        alertDiv.innerHTML = `
            <div style="display:flex; align-items:flex-start; gap:12px;">
                <div style="width:36px; height:36px; border-radius:8px; background:linear-gradient(135deg,#7c3aed,#a855f7); display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M20 3H4c-1.103 0-2 .897-2 2v11c0 1.103.897 2 2 2h7v2H8v2h8v-2h-3v-2h7c1.103 0 2-.897 2-2V5c0-1.103-.897-2-2-2zM4 14V5h16l.002 9H4z"/></svg>
                </div>
                <div style="flex:1; min-width:0;">
                    <div style="font-size:12px; font-weight:700; color:#7c3aed; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:3px;">🚨 Thiết bị mới chờ duyệt</div>
                    <div style="font-size:13px; font-weight:600; color:#37352f; margin-bottom:2px;">${userData.fullName || userData.email}</div>
                    <div style="font-size:11.5px; color:#787774; margin-bottom:2px;">📧 ${userData.email}</div>
                    <div style="font-size:11.5px; color:#787774; margin-bottom:2px;">🖥️ ${pd.deviceName || 'Thiết bị lạ'}</div>
                    <div style="font-size:11.5px; color:#787774;">🌐 IP: ${pd.ip || 'Unknown'}</div>
                    <div style="display:flex; gap:8px; margin-top:12px;">
                        <button onclick="window.authManager.approveDevice('${uid}', ${JSON.stringify(pd).replace(/"/g, '&quot;')})"
                            style="flex:1; padding:7px 12px; border-radius:7px; border:none; background:#16a34a; color:#fff; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit;"
                            onmouseover="this.style.background='#15803d'" onmouseout="this.style.background='#16a34a'">
                            ✅ Cho phép
                        </button>
                        <button onclick="window.authManager.rejectDevice('${uid}')"
                            style="flex:1; padding:7px 12px; border-radius:7px; border:1px solid #fecaca; background:#fef2f2; color:#dc2626; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit;"
                            onmouseover="this.style.background='#fee2e2'" onmouseout="this.style.background='#fef2f2'">
                            ❌ Từ chối
                        </button>
                        <button onclick="document.getElementById('device-alert-${uid}').remove()"
                            style="padding:7px 10px; border-radius:7px; border:1px solid #edece9; background:#f7f6f3; color:#787774; font-size:12px; cursor:pointer; font-family:inherit;"
                            title="Bỏ qua">
                            ✕
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(alertDiv);

        // Tự dismiss sau 60s nếu Boss chưa xử lý
        setTimeout(() => { if (alertDiv.parentNode) alertDiv.remove(); }, 60000);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});

