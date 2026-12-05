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

// --- SỔ LỜI CHÚC ---
const guestbookUrl = document.getElementById('rsvp').dataset.guestbookUrl;
const wishForm = document.getElementById('wedding-form');
const wishName = wishForm.elements.namedItem('name');
const wishMessage = wishForm.elements.namedItem('message');
const wishSubmit = wishForm.querySelector('button[type="submit"]');
const wishStatus = document.getElementById('form-message');
const wishList = document.getElementById('wish-list');
const listStatus = document.getElementById('wish-list-status');
const moreWishes = document.getElementById('more-wishes');
const displayedWishes = new Set();
const wishesPerPage = 5;
let visibleLimit = wishesPerPage;
const wishObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('wish-reveal');
        wishObserver.unobserve(entry.target);
    }
}, { threshold: 0.12 });
let pendingWish;

const wishDateFormat = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

function showWish(wish, newest = false) {
    if (displayedWishes.has(wish.id)) return;
    displayedWishes.add(wish.id);

    const card = document.createElement('li');
    card.dataset.wishId = wish.id;
    card.style.setProperty('--wish-delay', (wishList.children.length % wishesPerPage * 45) + 'ms');
    const author = document.createElement('strong');
    const message = document.createElement('p');
    author.textContent = wish.name;
    message.textContent = wish.message;
    card.append(author);
    if (wish.created_at) {
        const date = new Date(wish.created_at);
        if (Number.isFinite(date.getTime())) {
            const time = document.createElement('time');
            time.dateTime = date.toISOString();
            time.textContent = wishDateFormat.format(date);
            time.className = 'wish-time';
            card.append(time);
        }
    }
    card.append(message);
    if (newest) {
        card.classList.add('wish-new');
        wishList.prepend(card);
        if (wishList.children.length > visibleLimit) {
            const oldest = wishList.lastElementChild;
            displayedWishes.delete(Number(oldest.dataset.wishId));
            wishObserver.unobserve(oldest);
            oldest.remove();
            moreWishes.hidden = false;
        }
    } else {
        wishList.append(card);
        wishObserver.observe(card);
    }
    listStatus.hidden = true;
}

async function loadWishes() {
    moreWishes.disabled = true;
    try {
        const url = new URL(guestbookUrl);
        const oldest = wishList.lastElementChild;
        if (oldest) url.searchParams.set('before', oldest.dataset.wishId);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Không tải được lời chúc.');
        const { wishes, next } = await response.json();
        const page = wishes.filter(wish => !displayedWishes.has(wish.id));
        const count = oldest ? wishesPerPage : Math.max(0, wishesPerPage - wishList.children.length);
        const batch = page.slice(0, count);
        batch.forEach(wish => showWish(wish));
        visibleLimit = Math.max(visibleLimit, wishList.children.length);
        moreWishes.hidden = page.length <= count && next === null;
        moreWishes.textContent = 'Xem thêm lời chúc';
        listStatus.textContent = 'Bạn có thể gửi lời chúc đầu tiên.';
        listStatus.hidden = displayedWishes.size > 0;
    } catch {
        listStatus.textContent = 'Chưa tải được lời chúc.';
        listStatus.hidden = false;
        moreWishes.textContent = 'Thử tải lại';
        moreWishes.hidden = false;
    } finally {
        moreWishes.disabled = false;
    }
}

moreWishes.addEventListener('click', loadWishes);
loadWishes();

wishForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (wishSubmit.disabled) return;

    const name = wishName.value.trim();
    const message = wishMessage.value.trim();
    wishStatus.hidden = false;
    if (!name || !message) {
        wishStatus.textContent = 'Bạn nhập cả tên và lời chúc nhé.';
        return;
    }
    if (pendingWish?.name !== name || pendingWish?.message !== message) {
        pendingWish = { name, message, submissionId: crypto.randomUUID() };
    }
    wishSubmit.disabled = wishName.disabled = wishMessage.disabled = true;
    wishStatus.textContent = 'Đang gửi lời chúc…';

    try {
        const response = await fetch(guestbookUrl, {
            method: 'POST',
            body: new URLSearchParams(pendingWish),
        });
        if (!response.ok) throw new Error('Không gửi được lời chúc.');
        const { wish } = await response.json();
        showWish(wish, true);
        wishForm.reset();
        pendingWish = undefined;
        wishStatus.textContent = 'Cảm ơn bạn! Lời chúc đã được lưu.';
    } catch {
        wishStatus.textContent = 'Chưa gửi được lời chúc. Bạn thử lại nhé.';
    } finally {
        wishSubmit.disabled = wishName.disabled = wishMessage.disabled = false;
    }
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
