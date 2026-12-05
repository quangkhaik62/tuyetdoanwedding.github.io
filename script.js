// --- KHỞI TẠO AOS ANIMATION ---
window.AOS?.init({ duration: 800, once: true, offset: 100 });

const guestName = new URLSearchParams(location.search).get('khach')?.trim().slice(0, 100);
if (guestName) {
    const guestLabel = document.getElementById('guest-name');
    guestLabel.textContent = guestName;
    guestLabel.parentElement.hidden = false;
}

// --- BIẾN GLOBAL ---
var audio = document.getElementById("bg-music");
var vinyl = document.getElementById("vinyl");
var overlay = document.getElementById("intro-overlay");

// --- MỞ THIỆP ---
function openInvitation() {
    overlay.classList.add("is-open");
    overlay.inert = true;
    document.body.classList.remove("no-scroll");
    document.body.classList.add("invitation-open");
    document.getElementById("home").focus({ preventScroll: true });
    if (audio.paused) playMusic();
}

// --- NHẠC NỀN ---
function playMusic() {
    audio.play()
        .then(function() { vinyl.classList.add("spinning"); })
        .catch(function() { vinyl.classList.remove("spinning"); });
}

function toggleMusic() {
    if (audio.paused) {
        playMusic();
    } else {
        audio.pause();
        vinyl.classList.remove("spinning");
    }
}

// --- COPY SỐ TÀI KHOẢN ---
function copyToClipboard(text, btnElement) {
    navigator.clipboard.writeText(text).then(function() {
        var originalText = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fas fa-check"></i> Đã sao chép';
        btnElement.style.background = "#4CAF50";
        btnElement.style.color = "#fff";
        
        setTimeout(function() {
            btnElement.innerHTML = originalText;
            btnElement.style.background = "#f0f0f0";
            btnElement.style.color = "#555";
        }, 2000);
    }, function(err) {
        console.error('Không thể sao chép', err);
    });
}

// --- ĐẾM NGƯỢC ---
var targetDate = Date.parse("2026-12-27T08:30:00+07:00");

var countdownInterval = setInterval(function() {
    var now = new Date().getTime();
    var distance = Math.max(0, targetDate - now);

    var d = Math.floor(distance / (1000 * 60 * 60 * 24));
    var h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    var m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    var s = Math.floor((distance % (1000 * 60)) / 1000);

    if (document.getElementById("intro-days")) {
        document.getElementById("intro-days").innerText = d < 10 ? "0" + d : d;
        document.getElementById("intro-hours").innerText = h < 10 ? "0" + h : h;
        document.getElementById("intro-minutes").innerText = m < 10 ? "0" + m : m;
        document.getElementById("intro-seconds").innerText = s < 10 ? "0" + s : s;
    }

    if (distance === 0) {
        clearInterval(countdownInterval);
    }
}, 1000);

// --- GỬI FORM VỀ GOOGLE SHEET ---
var scriptURL = 'https://script.google.com/macros/s/AKfycbyQvE3D1wH35X2kkRQl_u9mNWMOMSeg2cDPsA3BoP3A-Q6IJfZbhqEDqFHRYfVIyppegw/exec';

var form = document.forms['wedding-form'];
var msgBox = document.getElementById("form-message");
var btnSubmit = document.querySelector(".submit-btn");

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang gửi...';
    btnSubmit.disabled = true;
    msgBox.style.display = "none";

    fetch(scriptURL, { method: 'POST', body: new FormData(form) })
        .then(function(response) {
            msgBox.style.display = "block";
            msgBox.innerHTML = '<span class="msg-success"><i class="fas fa-check-circle"></i> Cảm ơn bạn! Chúng mình đã nhận được thông tin.</span>';
            btnSubmit.innerHTML = '<i class="fas fa-check"></i> Đã Gửi Xong';
            form.reset();
        })
        .catch(function(error) {
            msgBox.style.display = "block";
            msgBox.innerHTML = '<span class="msg-error">Có lỗi xảy ra! Bạn vui lòng thử lại hoặc nhắn tin trực tiếp nhé.</span>';
            btnSubmit.innerHTML = '<i class="fas fa-paper-plane"></i> Gửi Lại';
            btnSubmit.disabled = false;
            console.error('Error!', error.message);
        });
});

// --- XEM ẢNH CƯỚI ---
const photoButtons = Array.from(document.querySelectorAll('.gallery-wall .photo-inner'));
const photoViewer = document.getElementById('photo-viewer');
const viewerImage = photoViewer.querySelector('img');
const viewerPosition = photoViewer.querySelector('.viewer-position');
let photoIndex = 0;
let swipeStart = null;

function showPhoto(index) {
    photoIndex = (index + photoButtons.length) % photoButtons.length;
    const photo = photoButtons[photoIndex].querySelector('img');
    viewerImage.src = photo.src;
    viewerImage.alt = photo.alt;
    viewerPosition.textContent = `${photoIndex + 1} / ${photoButtons.length}`;
}

photoButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        showPhoto(index);
        photoViewer.showModal();
    });
});
photoViewer.querySelector('.viewer-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
photoViewer.querySelector('.viewer-next').addEventListener('click', () => showPhoto(photoIndex + 1));
photoViewer.querySelector('.viewer-close').addEventListener('click', () => photoViewer.close());
photoViewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});

viewerImage.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    swipeStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
}, { passive: true });
viewerImage.addEventListener('touchcancel', () => { swipeStart = null; });
viewerImage.addEventListener('touchend', (event) => {
    if (!swipeStart || event.touches.length !== 0) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - swipeStart.x;
    const dy = touch.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
        showPhoto(photoIndex + (dx < 0 ? 1 : -1));
    }
}, { passive: true });

// --- ALBUM TRƯỢT NGANG ---
const gallery = document.querySelector('.gallery-wall');
const galleryToggle = document.querySelector('.gallery-toggle');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let firstRepeatedCard;

function addLoopPhotos() {
    if (firstRepeatedCard) return;
    photoButtons.forEach((button, index) => {
        const copy = button.parentElement.cloneNode(true);
        const trigger = copy.querySelector('button');
        copy.setAttribute('aria-hidden', 'true');
        trigger.tabIndex = -1;
        trigger.addEventListener('click', () => {
            showPhoto(index);
            photoViewer.showModal();
        });
        gallery.append(copy);
        firstRepeatedCard ??= copy;
    });
}

let galleryVisible = false;
let galleryPaused = reducedMotion.matches;
let resumeAt = 0;
let previousFrame = 0;
let remainder = 0;
let frame = 0;
const canHover = matchMedia('(hover: hover)');

function moveGallery(now) {
    const elapsed = Math.min(now - (previousFrame || now), 50);
    previousFrame = now;
    if (galleryPaused || now < resumeAt || photoViewer.open ||
        (canHover.matches && gallery.matches(':hover')) || gallery.querySelector(':focus-visible')) {
        frame = requestAnimationFrame(moveGallery);
        return;
    }

    remainder += elapsed * 0.025;
    const step = Math.floor(remainder);
    if (step > 0) {
        remainder -= step;
        const loopWidth = firstRepeatedCard.offsetLeft - gallery.firstElementChild.offsetLeft;
        if (loopWidth > 0) gallery.scrollLeft = (gallery.scrollLeft + step) % loopWidth;
    }
    frame = requestAnimationFrame(moveGallery);
}

function updateGalleryPlayback() {
    galleryToggle.textContent = galleryPaused ? 'Chạy album' : 'Tạm dừng album';
    cancelAnimationFrame(frame);
    previousFrame = 0;
    if (galleryVisible && !galleryPaused && !document.hidden) {
        addLoopPhotos();
        frame = requestAnimationFrame(moveGallery);
    }
}

galleryToggle.hidden = false;
galleryToggle.addEventListener('click', () => {
    galleryPaused = !galleryPaused;
    updateGalleryPlayback();
});
reducedMotion.addEventListener('change', (event) => {
    galleryPaused = event.matches;
    updateGalleryPlayback();
});
document.addEventListener('visibilitychange', updateGalleryPlayback);
for (const event of ['pointerdown', 'pointerup', 'touchend', 'wheel']) {
    gallery.addEventListener(event, () => { resumeAt = performance.now() + 2500; }, { passive: true });
}
new IntersectionObserver(([entry]) => {
    galleryVisible = entry.isIntersecting;
    updateGalleryPlayback();
}).observe(gallery);

// --- LƯU MÃ MỪNG CƯỚI ---
const giftQr = document.querySelector('#gift .qr-img');
const qrDownload = document.querySelector('.qr-download');
qrDownload.href = giftQr.src;
qrDownload.hidden = false;
