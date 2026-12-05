// Khởi tạo hiệu ứng nghiêng 3D và ánh sáng theo con trỏ chuột trên thiết bị có chuột
const card = document.getElementById('tiltCard');
const spotlight = document.getElementById('spotlight');
const supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (card && spotlight && supportsFinePointer) {
    // Cập nhật vị trí vùng sáng và góc nghiêng 3D khi di chuột trên thẻ
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        spotlight.style.setProperty('--mouse-x', `${x}px`);
        spotlight.style.setProperty('--mouse-y', `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    // Đưa thẻ về trạng thái cân bằng khi chuột rời khỏi thẻ
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
}

// Dán URL Web App từ Google Apps Script của bạn vào đây khi triển khai
const GOOGLE_SCRIPT_URL = '';

/**
 * Hiển thị thông báo trạng thái ngay trên giao diện (không dùng alert).
 */
function setFormStatus(statusEl, message, type) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `form-status ${type ? `is-${type}` : ''}`.trim();
}

/**
 * Kiểm tra hợp lệ họ tên, email và nội dung trước khi gửi.
 */
function validateFormFields({ nameInput, emailInput, messageInput, messageLabel, minMessageLength }) {
    nameInput.classList.remove('is-invalid');
    emailInput.classList.remove('is-invalid');
    messageInput.classList.remove('is-invalid');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();

    if (name.length < 2) {
        nameInput.classList.add('is-invalid');
        nameInput.focus();
        return 'Vui lòng nhập tên của bạn (ít nhất 2 ký tự).';
    }

    // Kiểm tra định dạng email hợp lệ trước khi gửi
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        emailInput.classList.add('is-invalid');
        emailInput.focus();
        return 'Vui lòng nhập địa chỉ Gmail hợp lệ (VD: minhanh@gmail.com).';
    }

    if (message.length < minMessageLength) {
        messageInput.classList.add('is-invalid');
        messageInput.focus();
        return `Vui lòng nhập ${messageLabel} (ít nhất ${minMessageLength} ký tự).`;
    }

    return '';
}

/**
 * Gửi dữ liệu form tới Google Apps Script Web App qua fetch().
 */
async function sendToGoogleScript(formData) {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
}

/**
 * Gắn xử lý submit dùng chung cho cả form lời chúc và form ứng tuyển.
 */
function attachFormHandler(config) {
    const form = document.getElementById(config.formId);
    const nameInput = document.getElementById(config.nameId);
    const emailInput = document.getElementById(config.emailId);
    const messageInput = document.getElementById(config.messageId);
    const statusEl = document.getElementById(config.statusId);
    const submitBtn = document.getElementById(config.submitBtnId);

    if (!form || !nameInput || !emailInput || !messageInput || !statusEl || !submitBtn) {
        return;
    }

    form.addEventListener('submit', async (e) => {
        // Ngăn trình duyệt tải lại trang mặc định khi submit form
        e.preventDefault();

        const errorMsg = validateFormFields({
            nameInput,
            emailInput,
            messageInput,
            messageLabel: config.messageLabel,
            minMessageLength: config.minMessageLength
        });

        if (errorMsg) {
            setFormStatus(statusEl, errorMsg, 'error');
            return;
        }

        // Nếu chưa cấu hình URL Google Apps Script, báo trạng thái hợp lệ ngay trên UI
        if (!GOOGLE_SCRIPT_URL) {
            setFormStatus(statusEl, config.demoSuccessText, 'success');
            form.reset();
            return;
        }

        try {
            submitBtn.disabled = true;
            setFormStatus(statusEl, config.loadingText, 'loading');

            const formData = new FormData(form);
            await sendToGoogleScript(formData);

            setFormStatus(statusEl, config.successText, 'success');
            form.reset();
        } catch (error) {
            setFormStatus(statusEl, 'Không thể gửi lúc này. Vui lòng thử lại sau.', 'error');
        } finally {
            submitBtn.disabled = false;
        }
    });
}

// Kích hoạt xử lý cho Form gửi lời chúc (trang index.html)
attachFormHandler({
    formId: 'wishForm',
    nameId: 'senderName',
    emailId: 'senderEmail',
    messageId: 'wishMessage',
    statusId: 'wishStatus',
    submitBtnId: 'wishSubmitBtn',
    messageLabel: 'lời chúc',
    minMessageLength: 5,
    loadingText: 'Đang gửi lời chúc...',
    successText: 'Cảm ơn bạn! Lời chúc đã được gửi thành công.',
    demoSuccessText: 'Dữ liệu hợp lệ! Hãy gắn URL Google Apps Script Web App vào biến GOOGLE_SCRIPT_URL trong app.js để lưu lời chúc.'
});

// Kích hoạt xử lý cho Form ứng tuyển (trang contact.html)
attachFormHandler({
    formId: 'applyForm',
    nameId: 'applicantName',
    emailId: 'applicantEmail',
    messageId: 'applyMessage',
    statusId: 'applyStatus',
    submitBtnId: 'applySubmitBtn',
    messageLabel: 'nội dung ứng tuyển',
    minMessageLength: 10,
    loadingText: 'Đang gửi hồ sơ ứng tuyển...',
    successText: 'Đã gửi nội dung ứng tuyển thành công! Mình sẽ phản hồi qua Gmail sớm nhất.',
    demoSuccessText: 'Hồ sơ hợp lệ! Hãy gắn URL Google Apps Script Web App vào biến GOOGLE_SCRIPT_URL trong app.js để lưu đơn ứng tuyển.'
});

