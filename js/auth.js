// js/auth.js
// MathStudio Firebase Authentication & User Management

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

        this.switchBtn.addEventListener('click', () => {
            this.isLoginMode = !this.isLoginMode;
            this.updateUI();
        });

        this.submitBtn.addEventListener('click', () => this.handleSubmit());
        if (this.googleBtn) {
            this.googleBtn.addEventListener('click', () => this.handleGoogleSignIn());
        }
        this.updateUI();
    }

    updateUI() {
        this.errorMsg.style.display = 'none';
        
        const subtitle = document.getElementById('auth-subtitle');
        if (this.isLoginMode) {
            this.title.innerText = "HaHa";
            if(subtitle) subtitle.innerText = "Chào mừng bạn đến với TKhoa MathStudio";
            this.submitBtn.innerText = "Đăng Nhập";
            this.switchText.innerText = "Chưa có tài khoản?";
            this.switchBtn.innerText = "Đăng ký ngay";
            if (this.googleText) this.googleText.innerText = "Google";
            
            if(this.registerOnlyElements) this.registerOnlyElements.forEach(el => el.style.display = 'none');
            if(this.pwdGrid) this.pwdGrid.style.gridTemplateColumns = '1fr';
        } else {
            this.title.innerText = "Tạo Tài Khoản";
            if(subtitle) subtitle.innerText = "Tham gia cùng HaHa & Web Toán V2";
            this.submitBtn.innerText = "Đăng Ký Tài Khoản";
            this.switchText.innerText = "Đã có tài khoản?";
            this.switchBtn.innerText = "Đăng nhập ngay";
            if (this.googleText) this.googleText.innerText = "Google";
            
            if(this.registerOnlyElements) this.registerOnlyElements.forEach(el => el.style.display = '');
            if(this.pwdGrid) this.pwdGrid.style.gridTemplateColumns = window.innerWidth < 600 ? '1fr' : '1fr 1fr';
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
            this.submitBtn.style.opacity = '1';
            this.submitBtn.disabled = false;
        }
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
                    approved: true, // Tài khoản Google liên kết xác thực tự động phê duyệt
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    provider: 'google.com'
                });
                if (window.app) window.app.showToast("Đăng nhập Google thành công!", "🎉");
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
                        
                        // Tracking logic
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
                            } catch (err) {
                                console.warn("IP fetch error, using Unknown", err);
                            }
                            
                            try {
                                await db.collection('users').doc(user.uid).update({
                                    lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                                    ips: firebase.firestore.FieldValue.arrayUnion(currentIp),
                                    devices: firebase.firestore.FieldValue.arrayUnion(deviceId)
                                });
                                sessionStorage.setItem('nt-login-recorded', 'true');
                            } catch (err) {
                                console.error("Tracking update error", err);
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
                if (window.libraryManager && typeof window.libraryManager.onAuthChanged === 'function') {
                    window.libraryManager.onAuthChanged(user);
                }
                if (window.questionBank && typeof window.questionBank.renderQuestions === 'function') {
                    window.questionBank.renderQuestions();
                }
                
            } else {
                this.currentUser = null;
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
        if (this.userRole === 'boss') {
            document.body.classList.add('role-boss');
        } else if (this.userRole === 'admin') {
            document.body.classList.add('role-admin');
        } else {
            document.body.classList.add('role-user');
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
            
            userProfile.innerHTML = `
                <div style="width: 24px; height: 24px; border-radius: 4px; background: var(--nt-primary, #eb3655); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px;">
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
                if (this.userRole === 'admin' || this.userRole === 'boss') {
                    this.showAdminDashboard();
                } else {
                    if(window.app) window.app.showToast("Bạn đang đăng nhập với quyền Học sinh.", "🎓");
                }
            });
        }
        
        // Update Workspace Name at top left
        const workspaceNameEl = document.querySelector('.nt-workspace-name');
        if (workspaceNameEl && this.currentUser) {
            // Get part before @ for display
            const displayName = this.currentUser.email.split('@')[0];
            workspaceNameEl.innerText = displayName + "'s Workspace";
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
                                if (workspaceNameEl) workspaceNameEl.innerText = "MathStudio Workspace";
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
        
        // Admin Dashboard Menu Button
        const adminBtnMenu = document.getElementById('btn-admin-dashboard-menu');
        if (adminBtnMenu && (this.userRole === 'admin' || this.userRole === 'boss')) {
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
        listContainer.innerHTML = '<div style="padding: 24px; text-align: center; color: #787774; font-size: 14px;">Đang tải danh sách...</div>';
        
        if (this.adminUsersUnsubscribe) {
            // Đã có listener, chỉ cần render lại
            this.renderAdminUserList('');
            return;
        }

        try {
            this.adminUsersUnsubscribe = db.collection('users').onSnapshot(snapshot => {
                this.adminUserDocs = [];
                snapshot.forEach(doc => {
                    this.adminUserDocs.push({ id: doc.id, ...doc.data() });
                });
                
                // Lấy giá trị tìm kiếm hiện tại để không làm mất kết quả lọc khi có update mới
                this.adminUserDocs.sort((a, b) => {
                    let timeA = a.lastLogin ? a.lastLogin.toMillis() : (a.createdAt ? a.createdAt.toMillis() : 0);
                    let timeB = b.lastLogin ? b.lastLogin.toMillis() : (b.createdAt ? b.createdAt.toMillis() : 0);
                    return timeB - timeA;
                });
                const searchInput = document.getElementById('admin-user-search');
                const filterText = searchInput ? searchInput.value.toLowerCase() : '';
                this.renderAdminUserList(filterText);
            }, e => {
                console.error(e);
                const listContainer = document.getElementById('admin-user-list');
                if (listContainer) {
                    listContainer.innerHTML = `<div style="padding: 24px; text-align: center; color: #eb3655; font-size: 14px;">Lỗi tải dữ liệu. Cần thiết lập Rule Firestore. (${e.message})</div>`;
                }
            });
        } catch (e) {
            console.error(e);
            listContainer.innerHTML = `<div style="padding: 24px; text-align: center; color: #eb3655; font-size: 14px;">Lỗi khởi tạo listener. (${e.message})</div>`;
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
                roleBadge = `<span style="padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 500; background: rgba(235, 87, 87, 0.1); color: #eb5757;">ADMIN</span>`;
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

            let deviceCount = data.devices ? data.devices.length : 0;
            let ipCount = data.ips ? data.ips.length : 0;
            let accessHtml = `<div style="font-size: 13px; color: #37352f; font-weight: 500;">${deviceCount} máy</div><div style="font-size: 11px; color: #999; margin-top: 2px;">${ipCount} IP</div>`;
            
            let lastLoginStr = '--';
            if (data.lastLogin && data.lastLogin.toDate) {
                let d = data.lastLogin.toDate();
                lastLoginStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} ${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
            } else if (data.createdAt && data.createdAt.toDate) {
                 let d = data.createdAt.toDate();
                 lastLoginStr = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} ${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
            }
            
            let accountHtml = `
                <div style="font-weight: 600; color: #111; font-size: 14px;">${data.fullName || data.email.split('@')[0]}</div>
                <div style="font-size: 11px; color: #777; margin-top: 4px;">${data.email}</div>
                ${data.phone ? `<div style="font-size: 11px; color: #777; margin-top: 2px;">SĐT: ${data.phone}</div>` : ''}
                ${data.school ? `<div style="font-size: 11px; color: #777; margin-top: 2px;">Trường: ${data.school} ${data.studentClass ? '(Lớp ' + data.studentClass + ')' : ''}</div>` : ''}
            `;

            html += `
                <tr style="border-bottom: 1px solid #f0f0f0; transition: background 0.15s; ${data.disabled ? 'opacity: 0.6;' : ''}" onmouseover="this.style.background='rgba(0,0,0,0.02)'" onmouseout="this.style.background='transparent'">
                    <td style="padding: 12px 24px; text-decoration: ${data.disabled ? 'line-through' : 'none'};">${accountHtml}</td>
                    <td style="padding: 12px 24px;">${accessHtml}</td>
                    <td style="padding: 12px 24px; font-size: 13px; color: #787774;">${lastLoginStr}</td>
                    <td style="padding: 12px 24px;">${roleBadge}</td>
                    <td style="padding: 12px 24px; text-align: right;">${actionBtn}</td>
                </tr>
            `;
        });
        
        html += `</tbody></table>`;
        listContainer.innerHTML = html;
    }

    async approveUser(uid) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (confirm("Bạn có chắc muốn duyệt tài khoản này?")) {
            try {
                await db.collection('users').doc(uid).update({ approved: true });
                this.showAdminDashboard();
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
                this.showAdminDashboard();
            } catch (e) {
                alert("Lỗi xoá tài khoản: " + e.message);
            }
        }
    }

    async updateRole(uid, newRole) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (uid === this.currentUser.uid) {
            alert("Bạn không thể tự thay đổi quyền của chính mình!");
            // Re-render to revert the select box value visually
            this.showAdminDashboard();
            return;
        }
        
        if (confirm(`Bạn có chắc muốn cấp quyền ${newRole.toUpperCase()} cho user này?`)) {
            try {
                await db.collection('users').doc(uid).update({ role: newRole });
                this.showAdminDashboard();
            } catch (e) {
                alert("Lỗi phân quyền: " + e.message);
            }
        } else {
            this.showAdminDashboard();
        }
    }

    async toggleDisableUser(uid, isCurrentlyDisabled) {
        if (this.userRole !== 'boss') {
            alert("Bạn không có quyền thực hiện thao tác này!");
            return;
        }
        if (uid === this.currentUser.uid) {
            alert("Bạn không thể tự vô hiệu hoá chính mình!");
            return;
        }
        
        const actionStr = isCurrentlyDisabled ? "mở khoá" : "vô hiệu hoá";
        if (confirm(`Bạn có chắc muốn ${actionStr} user này?`)) {
            try {
                await db.collection('users').doc(uid).update({ disabled: !isCurrentlyDisabled });
                this.showAdminDashboard();
            } catch (e) {
                alert("Lỗi cập nhật trạng thái: " + e.message);
            }
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.authManager = new AuthManager();
});
