// script.js - كود متطور وواقعي احترافي
document.addEventListener('DOMContentLoaded', () => {
    // ==================== العناصر ====================
    const elements = {
        body: document.body,
        liveTime: document.getElementById('liveTime'),
        themeSelect: document.getElementById('themeSelect'),
        darkToggle: document.getElementById('darkToggle'),
        themeRandom: document.getElementById('themeRandom'),
        chatContainer: document.getElementById('chatContainer'),
        contactName: document.getElementById('contactName'),
        statusText: document.getElementById('statusText'),
        lastSeen: document.querySelector('.last-seen'),
        avatarUpload: document.getElementById('avatarUpload'),
        profileImg: document.getElementById('profileImg'),
        typingToggle: document.getElementById('typingToggle'),
        typingWrapper: document.getElementById('typingWrapper'),
        messageInput: document.getElementById('messageInput'),
        senderSelect: document.getElementById('senderSelect'),
        msgStateSelect: document.getElementById('msgStateSelect'),
        addMsgBtn: document.getElementById('addMsgBtn'),
        exportBtn: document.getElementById('exportBtn'),
        emojiBtn: document.getElementById('emojiBtn'),
        emojiPanel: document.getElementById('emojiPanel'),
        attachBtn: document.getElementById('attachBtn'),
        micBtn: document.getElementById('micBtn'),
        cameraBtn: document.getElementById('cameraBtn'),
        muteChat: document.getElementById('muteChat'),
        searchChat: document.getElementById('searchChat'),
        pinChat: document.getElementById('pinChat'),
        clearChat: document.getElementById('clearChat'),
        voiceCall: document.getElementById('voiceCall'),
        videoCall: document.getElementById('videoCall'),
        stateBtns: document.querySelectorAll('.state-btn')
    };

    // ==================== الحالة المتقدمة ====================
    const state = {
        messages: [],
        currentTheme: 'whatsapp',
        darkMode: false,
        typingVisible: false,
        emojiVisible: false,
        lastMessageDate: null,
        contact: {
            name: 'أحمد محمد',
            status: 'متصل الآن',
            lastSeen: 'منذ دقيقة',
            avatar: elements.profileImg.src,
            isOnline: true
        },
        settings: {
            mute: false,
            pin: false,
            searchQuery: ''
        }
    };

    // ==================== الثيمات المتاحة ====================
    const themes = {
        whatsapp: { primary: '#075E54', outgoing: '#DCF8C6', incoming: '#ffffff', name: 'واتساب' },
        messenger: { primary: '#0084FF', outgoing: '#E7F3FF', incoming: '#ffffff', name: 'مسنجر' },
        telegram: { primary: '#2AABEE', outgoing: '#EEFFDE', incoming: '#ffffff', name: 'تيليجرام' },
        imessage: { primary: '#007AFF', outgoing: '#E5E5EA', incoming: '#ffffff', name: 'iMessage' },
        snapchat: { primary: '#FFFC00', outgoing: '#FFF9C4', incoming: '#ffffff', name: 'سناب شات' },
        instagram: { primary: '#C13584', outgoing: '#F8C3E6', incoming: '#ffffff', name: 'انستغرام' }
    };

    // ==================== دوال مساعدة ====================
    function updateLiveTime() {
        const now = new Date();
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        if (elements.liveTime) {
            elements.liveTime.textContent = `${hours}:${minutes}`;
        }
    }

    function saveToStorage() {
        try {
            const data = {
                messages: state.messages,
                theme: state.currentTheme,
                darkMode: state.darkMode,
                contactName: elements.contactName.value,
                status: elements.statusText.innerText,
                lastSeen: elements.lastSeen?.innerText || 'منذ دقيقة',
                avatar: elements.profileImg.src,
                typingVisible: state.typingVisible,
                settings: state.settings
            };
            localStorage.setItem('fakeChatPro', JSON.stringify(data));
        } catch (e) {
            console.warn('فشل في الحفظ:', e);
        }
    }

    function loadFromStorage() {
        try {
            const saved = localStorage.getItem('fakeChatPro');
            if (!saved) return false;

            const data = JSON.parse(saved);
            
            state.messages = data.messages || [];
            state.currentTheme = data.theme || 'whatsapp';
            state.darkMode = data.darkMode || false;
            state.typingVisible = data.typingVisible || false;
            state.settings = data.settings || { mute: false, pin: false };
            
            elements.contactName.value = data.contactName || 'أحمد محمد';
            elements.statusText.innerText = data.status || 'متصل الآن';
            if (elements.lastSeen) {
                elements.lastSeen.innerText = data.lastSeen || 'منذ دقيقة';
            }
            
            if (data.avatar && data.avatar !== elements.profileImg.src) {
                elements.profileImg.src = data.avatar;
            }

            // تطبيق الحالة
            if (state.typingVisible) {
                elements.typingWrapper.classList.add('visible');
            } else {
                elements.typingWrapper.classList.remove('visible');
            }

            applyTheme(state.currentTheme);
            
            if (state.darkMode) {
                elements.body.classList.add('dark');
                elements.darkToggle.innerHTML = '☀️';
            } else {
                elements.body.classList.remove('dark');
                elements.darkToggle.innerHTML = '🌙';
            }

            // تحديث أزرار الحالة
            updateStateButtons(data.messages[data.messages.length - 1]?.state || 'read');

            return true;
        } catch (e) {
            console.warn('خطأ في التحميل:', e);
            return false;
        }
    }

    function applyTheme(themeKey) {
        const theme = themes[themeKey] || themes.whatsapp;
        
        document.documentElement.style.setProperty('--theme-primary', theme.primary);
        document.documentElement.style.setProperty('--theme-outgoing', theme.outgoing);
        document.documentElement.style.setProperty('--theme-incoming', theme.incoming);
        
        state.currentTheme = themeKey;
        elements.themeSelect.value = themeKey;
    }

    function updateStateButtons(activeState) {
        elements.stateBtns.forEach(btn => {
            const state = btn.dataset.state;
            btn.classList.toggle('active', state === activeState);
        });
        elements.msgStateSelect.value = activeState;
    }

    // ==================== إنشاء عناصر الرسائل ====================
    function createDaySeparator(date = new Date()) {
        const separator = document.createElement('div');
        separator.className = 'day-separator';
        
        const span = document.createElement('span');
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (date.toDateString() === today.toDateString()) {
            span.innerText = 'اليوم';
        } else if (date.toDateString() === yesterday.toDateString()) {
            span.innerText = 'الأمس';
        } else {
            span.innerText = date.toLocaleDateString('ar-EG', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        }
        
        separator.appendChild(span);
        return separator;
    }

    function createSystemMessage(text) {
        const systemDiv = document.createElement('div');
        systemDiv.className = 'system-message';
        const span = document.createElement('span');
        span.innerText = text;
        systemDiv.appendChild(span);
        return systemDiv;
    }

    function maybeAddDaySeparator(prevDate, currentDate, container) {
        if (!prevDate) return false;
        
        const prev = new Date(prevDate);
        const curr = new Date(currentDate);
        
        if (prev.toDateString() !== curr.toDateString()) {
            container.appendChild(createDaySeparator(curr));
            return true;
        }
        return false;
    }

    // ==================== عرض الرسائل ====================
    function renderMessages() {
        elements.chatContainer.innerHTML = '';
        
        if (!state.messages.length) {
            // رسالة ترحيب
            const welcomeMsg = {
                text: '👋 مرحباً! أنا أحمد. كيف يمكنني مساعدتك؟',
                sender: 'other',
                state: 'read',
                timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                date: new Date().toISOString(),
                id: Date.now()
            };
            state.messages.push(welcomeMsg);
        }

        let lastDate = null;
        let lastSender = null;

        state.messages.forEach((msg, index) => {
            // إضافة فاصل زمني
            if (msg.date) {
                maybeAddDaySeparator(lastDate, msg.date, elements.chatContainer);
                lastDate = msg.date;
            }

            // إضافة رسالة نظام إذا تغير المرسل بعد فترة
            if (lastSender && lastSender !== msg.sender && index > 0) {
                const prevMsg = state.messages[index - 1];
                if (prevMsg && prevMsg.sender !== msg.sender) {
                    // يمكن إضافة رسالة نظام هنا
                }
            }

            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${msg.sender === 'me' ? 'outgoing' : 'incoming'}`;
            messageDiv.setAttribute('data-index', index);
            messageDiv.setAttribute('data-id', msg.id || Date.now() + index);
            messageDiv.setAttribute('draggable', 'true');

            // فقاعة الرسالة
            const bubble = document.createElement('div');
            bubble.className = 'bubble';
            
            // محتوى الرسالة (يدعم الإيموجي)
            const content = document.createElement('div');
            content.className = 'message-content';
            content.innerHTML = msg.text.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>');
            bubble.appendChild(content);

            // تذييل الفقاعة
            const footer = document.createElement('div');
            footer.className = 'bubble-footer';
            
            const timeSpan = document.createElement('span');
            timeSpan.className = 'timestamp';
            timeSpan.innerText = msg.timestamp || new Date().toLocaleTimeString('ar-EG', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            footer.appendChild(timeSpan);

            // أيقونة الحالة للرسائل الصادرة
            if (msg.sender === 'me') {
                const stateSpan = document.createElement('span');
                stateSpan.className = `state-icon ${msg.state || 'sent'}`;
                footer.appendChild(stateSpan);
            }

            bubble.appendChild(footer);

            // أزرار التفاعل
            const actions = document.createElement('div');
            actions.className = 'message-actions';
            actions.innerHTML = `
                <button class="action-btn edit-btn" title="تعديل">✏️</button>
                <button class="action-btn reply-btn" title="رد">↩️</button>
                <button class="action-btn forward-btn" title="إعادة توجيه">⏩</button>
                <button class="action-btn duplicate-btn" title="نسخ">📑</button>
                <button class="action-btn delete-btn" title="حذف">🗑️</button>
            `;

            messageDiv.appendChild(bubble);
            messageDiv.appendChild(actions);
            elements.chatContainer.appendChild(messageDiv);

            lastSender = msg.sender;
        });

        attachMessageListeners();
        scrollToBottom();
        saveToStorage();
    }

    // ==================== إضافة مستمعات الأحداث للرسائل ====================
    function attachMessageListeners() {
        document.querySelectorAll('.message').forEach(msgEl => {
            const index = msgEl.dataset.index;
            if (index === undefined) return;

            // تعديل عند النقر على الفقاعة
            const bubble = msgEl.querySelector('.bubble');
            bubble.addEventListener('click', function(e) {
                if (e.target.closest('.message-actions') || e.target.tagName === 'A') return;
                
                const newText = prompt('تعديل الرسالة:', state.messages[index].text);
                if (newText !== null) {
                    state.messages[index].text = newText.trim() || '...';
                    renderMessages();
                }
            });

            // حذف
            msgEl.querySelector('.delete-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('تأكيد الحذف؟')) {
                    state.messages.splice(index, 1);
                    renderMessages();
                }
            });

            // نسخ
            msgEl.querySelector('.duplicate-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                const original = state.messages[index];
                const duplicate = {
                    ...original,
                    text: original.text + ' (نسخة)',
                    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                    date: new Date().toISOString(),
                    id: Date.now()
                };
                state.messages.splice(Number(index) + 1, 0, duplicate);
                renderMessages();
            });

            // رد
            msgEl.querySelector('.reply-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                const original = state.messages[index];
                elements.messageInput.value = `↩️ ${original.text.substring(0, 30)}...`;
                elements.messageInput.focus();
            });

            // إعادة توجيه
            msgEl.querySelector('.forward-btn')?.addEventListener('click', (e) => {
                e.stopPropagation();
                alert('تم إعادة توجيه الرسالة');
            });

            // سحب وإفلات
            msgEl.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', index);
                msgEl.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                
                // صورة مخصصة للسحب
                const canvas = document.createElement('canvas');
                canvas.width = 100;
                canvas.height = 50;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = 'var(--theme-primary)';
                ctx.fillRect(0, 0, 100, 50);
                ctx.fillStyle = 'white';
                ctx.font = '14px Arial';
                ctx.fillText('تحريك', 20, 30);
                e.dataTransfer.setDragImage(canvas, 50, 25);
            });

            msgEl.addEventListener('dragend', () => {
                msgEl.classList.remove('dragging');
            });

            msgEl.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
            });

            msgEl.addEventListener('drop', (e) => {
                e.preventDefault();
                const fromIdx = e.dataTransfer.getData('text/plain');
                const toIdx = index;
                
                if (fromIdx === toIdx) return;
                
                const [moved] = state.messages.splice(fromIdx, 1);
                state.messages.splice(toIdx, 0, moved);
                renderMessages();
            });
        });
    }

    // ==================== إضافة رسالة جديدة ====================
    function addMessage() {
        const text = elements.messageInput.value.trim();
        if (!text) {
            // اهتزاز بسيط
            elements.messageInput.style.transform = 'translateX(5px)';
            setTimeout(() => {
                elements.messageInput.style.transform = '';
            }, 200);
            return;
        }

        const now = new Date();
        const newMessage = {
            text: text,
            sender: elements.senderSelect.value,
            state: elements.msgStateSelect.value,
            timestamp: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
            date: now.toISOString(),
            id: Date.now()
        };

        state.messages.push(newMessage);
        elements.messageInput.value = '';
        
        // إخفاء لوحة الإيموجي
        state.emojiVisible = false;
        elements.emojiPanel.classList.remove('visible');
        
        renderMessages();
        
        // تأثير الرد إذا كان المرسل هو الطرف الآخر
        if (elements.senderSelect.value === 'other') {
            simulateTypingThenResponse();
        }
    }

    // ==================== محاكاة الرد ====================
    function simulateTypingThenResponse() {
        // إظهار مؤشر الكتابة
        state.typingVisible = true;
        elements.typingWrapper.classList.add('visible');
        
        // ردود تلقائية
        const responses = [
            '👍 حسنًا',
            '😊 تمام',
            'نعم بالتأكيد',
            'سأتواصل معك لاحقاً',
            'شكراً لك',
            '👋 في الميعاد'
        ];
        
        setTimeout(() => {
            // إخفاء مؤشر الكتابة
            state.typingVisible = false;
            elements.typingWrapper.classList.remove('visible');
            
            // إضافة رد تلقائي
            const now = new Date();
            const responseMsg = {
                text: responses[Math.floor(Math.random() * responses.length)],
                sender: 'other',
                state: 'read',
                timestamp: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                date: now.toISOString(),
                id: Date.now()
            };
            
            state.messages.push(responseMsg);
            renderMessages();
        }, 2000 + Math.random() * 2000);
    }

    // ==================== التمرير لأسفل ====================
    function scrollToBottom() {
        setTimeout(() => {
            elements.chatContainer.scrollTo({
                top: elements.chatContainer.scrollHeight,
                behavior: 'smooth'
            });
        }, 50);
    }

    // ==================== تصدير الصورة ====================
    async function exportChat() {
        try {
            elements.exportBtn.disabled = true;
            elements.exportBtn.innerHTML = '⏳';
            
            // إخفاء العناصر غير المرغوب فيها مؤقتاً
            const actions = document.querySelectorAll('.message-actions');
            actions.forEach(a => a.style.opacity = '0');
            
            const canvas = await html2canvas(elements.chatContainer, {
                scale: 2.5,
                backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-primary'),
                logging: false,
                allowTaint: false,
                useCORS: true,
                windowWidth: elements.chatContainer.scrollWidth,
                windowHeight: elements.chatContainer.scrollHeight
            });
            
            // إظهار العناصر مرة أخرى
            actions.forEach(a => a.style.opacity = '');
            
            // إنشاء رابط التحميل
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().slice(0,19).replace(/:/g, '-');
            link.download = `chat-${timestamp}.png`;
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();
            
            // رسالة نجاح
            showToast('تم التصدير بنجاح');
        } catch (err) {
            console.error(err);
            showToast('فشل التصدير، حاول مرة أخرى');
        } finally {
            elements.exportBtn.disabled = false;
            elements.exportBtn.innerHTML = '📸';
        }
    }

    // ==================== إظهار رسالة منبثقة ====================
    function showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            bottom: 100px;
            left: 50%;
            transform: translateX(-50%);
            background: var(--theme-primary);
            color: white;
            padding: 10px 24px;
            border-radius: 30px;
            font-size: 14px;
            font-weight: 500;
            box-shadow: var(--shadow-md);
            z-index: 10000;
            animation: slideUp 0.3s ease;
        `;
        toast.innerText = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 2000);
    }

    // ==================== أحداث ====================
    
    // تبديل الثيم
    elements.themeSelect.addEventListener('change', (e) => {
        elements.chatContainer.style.opacity = '0.5';
        elements.chatContainer.style.transform = 'scale(0.98)';
        
        setTimeout(() => {
            applyTheme(e.target.value);
            elements.chatContainer.style.opacity = '1';
            elements.chatContainer.style.transform = 'scale(1)';
            saveToStorage();
        }, 150);
    });

    // ثيم عشوائي
    elements.themeRandom?.addEventListener('click', () => {
        const themeKeys = Object.keys(themes);
        const randomTheme = themeKeys[Math.floor(Math.random() * themeKeys.length)];
        elements.themeSelect.value = randomTheme;
        
        elements.chatContainer.style.opacity = '0.5';
        setTimeout(() => {
            applyTheme(randomTheme);
            elements.chatContainer.style.opacity = '1';
            saveToStorage();
        }, 150);
    });

    // الوضع الليلي
    elements.darkToggle.addEventListener('click', () => {
        state.darkMode = !state.darkMode;
        elements.body.classList.toggle('dark', state.darkMode);
        elements.darkToggle.innerHTML = state.darkMode ? '☀️' : '🌙';
        saveToStorage();
    });

    // مؤشر الكتابة
    elements.typingToggle.addEventListener('click', () => {
        state.typingVisible = !state.typingVisible;
        elements.typingWrapper.classList.toggle('visible', state.typingVisible);
        saveToStorage();
    });

    // إيموجي
    elements.emojiBtn?.addEventListener('click', () => {
        state.emojiVisible = !state.emojiVisible;
        elements.emojiPanel.classList.toggle('visible', state.emojiVisible);
    });

    // إضافة إيموجي للرسالة
    document.querySelectorAll('.emoji-item').forEach(emoji => {
        emoji.addEventListener('click', () => {
            elements.messageInput.value += emoji.innerText;
            elements.messageInput.focus();
        });
    });

    // تغيير الصورة الشخصية
    elements.avatarUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showToast('الرجاء اختيار صورة صالحة');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showToast('الصورة كبيرة جداً (الحد الأقصى 5MB)');
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            elements.profileImg.src = ev.target.result;
            showToast('تم تغيير الصورة');
            saveToStorage();
        };
        reader.readAsDataURL(file);
    });

    // تعديل الحالة
    elements.statusText.addEventListener('dblclick', () => {
        const newStatus = prompt('تغيير الحالة:', elements.statusText.innerText);
        if (newStatus !== null) {
            elements.statusText.innerText = newStatus.trim() || 'متصل الآن';
            saveToStorage();
        }
    });

    // أزرار حالة الرسالة
    elements.stateBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const state = btn.dataset.state;
            updateStateButtons(state);
        });
    });

    // إضافة رسالة
    elements.addMsgBtn.addEventListener('click', addMessage);
    
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            addMessage();
        }
    });

    // تصدير
    elements.exportBtn.addEventListener('click', exportChat);

    // مكالمة صوتية
    elements.voiceCall?.addEventListener('click', () => {
        showToast('🔊 جاري الاتصال...');
    });

    // مكالمة فيديو
    elements.videoCall?.addEventListener('click', () => {
        showToast('📹 جاري بدء مكالمة فيديو...');
    });

    // كتم
    elements.muteChat?.addEventListener('click', () => {
        state.settings.mute = !state.settings.mute;
        elements.muteChat.innerHTML = state.settings.mute ? '🔇 تم الكتم' : '🔇 كتم';
        showToast(state.settings.mute ? 'تم كتم المحادثة' : 'تم إلغاء الكتم');
        saveToStorage();
    });

    // بحث
    elements.searchChat?.addEventListener('click', () => {
        const query = prompt('بحث في المحادثة:');
        if (query) {
            const found = state.messages.filter(m => m.text.includes(query)).length;
            showToast(`🔍 تم العثور على ${found} رسالة`);
        }
    });

    // تثبيت
    elements.pinChat?.addEventListener('click', () => {
        state.settings.pin = !state.settings.pin;
        elements.pinChat.innerHTML = state.settings.pin ? '📌 مثبت' : '📌 تثبيت';
        showToast(state.settings.pin ? 'تم تثبيت المحادثة' : 'تم إلغاء التثبيت');
        saveToStorage();
    });

    // مسح المحادثة
    elements.clearChat?.addEventListener('click', () => {
        if (confirm('مسح كل الرسائل؟')) {
            state.messages = [];
            renderMessages();
            showToast('تم مسح المحادثة');
        }
    });

    // إرفاق ملف
    elements.attachBtn?.addEventListener('click', () => {
        showToast('📎 اختر ملفاً للإرفاق');
    });

    // ميكروفون
    elements.micBtn?.addEventListener('click', () => {
        showToast('🎤 جاري التسجيل...');
    });

    // كاميرا
    elements.cameraBtn?.addEventListener('click', () => {
        showToast('📷 فتح الكاميرا');
    });

    // تحديث الوقت كل دقيقة
    updateLiveTime();
    setInterval(updateLiveTime, 60000);

    // ==================== التهيئة ====================
    if (!loadFromStorage()) {
        // رسائل تجريبية واقعية
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        
        state.messages = [
            {
                text: 'مرحباً أحمد! كيف الحال؟',
                sender: 'me',
                state: 'read',
                timestamp: '09:15 ص',
                date: yesterday.toISOString(),
                id: Date.now() - 100000
            },
            {
                text: 'الحمد لله، بخير. كيف يمكنني مساعدتك؟',
                sender: 'other',
                state: 'read',
                timestamp: '09:17 ص',
                date: yesterday.toISOString(),
                id: Date.now() - 90000
            },
            {
                text: 'هل تريد الاجتماع اليوم لمناقشة المشروع؟',
                sender: 'me',
                state: 'read',
                timestamp: '09:20 ص',
                date: yesterday.toISOString(),
                id: Date.now() - 80000
            },
            {
                text: 'نعم بالتأكيد، الساعة 4 في المقهى؟',
                sender: 'other',
                state: 'read',
                timestamp: '09:22 ص',
                date: now.toISOString(),
                id: Date.now() - 70000
            },
            {
                text: '👍 تمام، سأكون هناك',
                sender: 'me',
                state: 'delivered',
                timestamp: '09:25 ص',
                date: now.toISOString(),
                id: Date.now() - 60000
            },
            {
                text: 'هل يمكنك إحضار المستندات معك؟',
                sender: 'other',
                state: 'delivered',
                timestamp: '09:30 ص',
                date: now.toISOString(),
                id: Date.now() - 50000
            }
        ];
    }

    renderMessages();

    // إغلاق لوحة الإيموجي عند النقر خارجها
    document.addEventListener('click', (e) => {
        if (state.emojiVisible && !e.target.closest('.emoji-panel') && !e.target.closest('#emojiBtn')) {
            state.emo// ==================== إكمال الكود ====================
            state.emojiVisible = false;
            elements.emojiPanel.classList.remove('visible');
        }
    });

    // تأثيرات التمرير
    let scrollTimeout;
    elements.chatContainer.addEventListener('scroll', () => {
        elements.chatContainer.classList.add('scrolling');
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            elements.chatContainer.classList.remove('scrolling');
        }, 150);
    });

    // محاكاة وصول رسائل جديدة بشكل عشوائي
    function simulateIncomingMessages() {
        if (Math.random() > 0.7) { // 30% فرصة
            setTimeout(() => {
                const responses = [
                    '👍',
                    '😊 متفق',
                    'تمام',
                    'شكراً جزيلاً',
                    'سنرى بعضنا قريباً',
                    '📞 اتصل بك لاحقاً'
                ];
                
                const now = new Date();
                const newMsg = {
                    text: responses[Math.floor(Math.random() * responses.length)],
                    sender: 'other',
                    state: 'delivered',
                    timestamp: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                    date: now.toISOString(),
                    id: Date.now()
                };
                
                state.messages.push(newMsg);
                renderMessages();
                
                // اهتزاز خفيف عند وصول رسالة جديدة
                elements.chatContainer.style.transform = 'translateX(2px)';
                setTimeout(() => {
                    elements.chatContainer.style.transform = '';
                }, 100);
                
                showToast('📩 رسالة جديدة');
            }, 15000 + Math.random() * 30000); // بين 15-45 ثانية
        }
        
        // جدولة المحاولة التالية
        setTimeout(simulateIncomingMessages, 30000 + Math.random() * 60000);
    }

    // بدء محاكاة الرسائل الواردة
    setTimeout(simulateIncomingMessages, 20000);

    // تحديث آخر ظهور بشكل ديناميكي
    function updateLastSeen() {
        const lastMsg = state.messages[state.messages.length - 1];
        if (lastMsg && lastMsg.sender === 'other') {
            const minutes = Math.floor(Math.random() * 10) + 1;
            elements.lastSeen.innerText = `منذ ${minutes} دقيقة`;
            saveToStorage();
        }
    }
    setInterval(updateLastSeen, 60000);

    // تأثيرات تحميل الصور
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', () => {
            img.style.opacity = '1';
        });
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease';
    });

    // منع النسخ غير المصرح به
    elements.chatContainer.addEventListener('copy', (e) => {
        e.preventDefault();
        showToast('📋 تم النسخ بنجاح');
    });

    // دعم السحب للإصدارات القديمة
    if (!window.HTML5DragAndDrop) {
        console.log('السحب غير مدعوم بالكامل');
    }

    // حفظ تلقائي كل 30 ثانية
    setInterval(saveToStorage, 30000);

    // رسالة ترحيب
    showToast('👋 مرحباً بك في محادثة واقعية');

    // معالجة الأخطاء
    window.addEventListener('error', (e) => {
        console.warn('خطأ بسيط:', e.message);
        return true;
    });

    // تحسين الأداء
    let renderTimeout;
    function debouncedRender() {
        clearTimeout(renderTimeout);
        renderTimeout = setTimeout(renderMessages, 100);
    }

    // تصدير الدوال العامة للتطوير
    window.fakeChat = {
        addMessage,
        exportChat,
        renderMessages,
        state,
        themes
    };

    console.log('✅ تطبيق محادثة واقعي جاهز');
});