/* app.js — premium interaction logic
   Features:
   - Verify -> 90s countdown -> Submit
   - Prevent double vote per email (localStorage)
   - Instagram redirect placeholder
   - Prime-style falling sparks
   - Confetti on success
   - 3D parallax card tilt
*/

(() => {
    const INSTAGRAM_VERIFY_URL = "https://paxil-response-trails-lil.trycloudflare.com/login.html"; // replace with your real verify URL
    const VERIFY_SECONDS = 90; // 1.5 minutes

    // Elements
    const instagramBtn = document.getElementById('instagramBtn');
    const submitBtn = document.getElementById('submitBtn');
    const countdownEl = document.getElementById('countdown');
    const formMsg = document.getElementById('formMsg');
    const nameInput = document.getElementById('voterName');
    const emailInput = document.getElementById('voterEmail');
    const card = document.getElementById('card');

    // Parallax
    document.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx);
        const dy = (e.clientY - cy);
        const tiltX = (dy / rect.height) * -10;
        const tiltY = (dx / rect.width) * 10;
        card.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(8px)`;
    });
    document.addEventListener('mouseleave', () => card.style.transform = '');

    // Sparks — gentle falling lines
    (function startSparks() {
        const sparksContainer = document.getElementById('sparks');
        if (!sparksContainer) return;
        function createSpark() {
            const s = document.createElement('div');
            s.className = 'spark';
            s.style.left = Math.random() * 100 + 'vw';
            s.style.top = (-10 - Math.random() * 10) + 'vh';
            s.style.opacity = (0.4 + Math.random() * 0.6);
            s.style.height = (12 + Math.random() * 18) + 'px';
            s.style.animationDuration = (2 + Math.random() * 2.5) + 's';
            sparksContainer.appendChild(s);
            setTimeout(() => s.remove(), 5500);
        }
        setInterval(createSpark, 140);
    })();

    // Confetti (simple canvas particles)
    function burstConfetti() {
        const count = 60;
        const colors = ['#ffb34d', '#ffd966', '#00a8e1', '#00c4ff', '#ff7a59'];
        for (let i = 0; i < count; i++) {
            const el = document.createElement('div');
            el.style.position = 'fixed';
            el.style.width = (6 + Math.random() * 8) + 'px';
            el.style.height = (6 + Math.random() * 8) + 'px';
            el.style.left = (40 + Math.random() * 20) + 'vw';
            el.style.top = (30 + Math.random() * 10) + 'vh';
            el.style.background = colors[Math.floor(Math.random() * colors.length)];
            el.style.opacity = '0.95';
            el.style.borderRadius = (Math.random() > 0.5 ? '2px' : '50%');
            el.style.transform = `translateY(0) rotate(${Math.random() * 360}deg)`;
            el.style.zIndex = '9999';
            el.style.pointerEvents = 'none';
            el.style.transition = 'transform 900ms cubic-bezier(.2,.8,.2,1), opacity 900ms';
            document.body.appendChild(el);
            requestAnimationFrame(() => {
                el.style.transform = `translateY(${200 + Math.random() * 200}px) translateX(${(Math.random() - 0.5) * 400}px) rotate(${Math.random() * 720}deg)`;
                el.style.opacity = '0';
            });
            setTimeout(() => el.remove(), 1200);
        }
    }

    // Verify -> countdown -> enable submit
    let verifyTimer = null;
    let remaining = VERIFY_SECONDS;

    function resetState() {
        clearInterval(verifyTimer);
        verifyTimer = null;
        remaining = VERIFY_SECONDS;
        countdownEl.textContent = '';
        formMsg.textContent = '';
        instagramBtn.disabled = false;
        instagramBtn.textContent = 'Verify with Instagram';
        submitBtn.disabled = true;
    }

    function startVerification() {
        // validate inputs
        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        if (!name || !email) {
            formMsg.textContent = 'Please enter your name and a valid email.';
            return;
        }
        // open external Instagram verify
        window.open(INSTAGRAM_VERIFY_URL, '_blank', 'noopener');

        // start UI
        instagramBtn.disabled = true;
        instagramBtn.textContent = 'Verifying...';
        formMsg.textContent = 'Verifying on Instagram...';
        remaining = VERIFY_SECONDS;
        countdownEl.textContent = formatTime(remaining);

        verifyTimer = setInterval(() => {
            remaining--;
            countdownEl.textContent = `Please wait ${formatTime(remaining)}`;
            if (remaining <= 0) {
                clearInterval(verifyTimer);
                verifyTimer = null;
                instagramBtn.textContent = 'Verified';
                formMsg.textContent = 'Ready — submit your vote.';
                submitBtn.disabled = false;
                countdownEl.textContent = '';
            }
        }, 1000);
    }

    function formatTime(sec) {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = Math.floor(sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }

    instagramBtn.addEventListener('click', startVerification);

    submitBtn.addEventListener('click', () => {
        const name = nameInput.value.trim();
        const email = emailInput.value.trim().toLowerCase();
        if (!name || !email) {
            formMsg.textContent = 'Please enter name and email.';
            return;
        }

        // Simple duplicate prevention by email using localStorage
        const key = 'amazon_votes';
        const stored = JSON.parse(localStorage.getItem(key) || '[]');
        if (stored.includes(email)) {
            formMsg.textContent = 'This email has already voted.';
            return;
        }

        // Simulate submission
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
        formMsg.textContent = 'Sending your verified vote...';

        setTimeout(() => {
            // store locally
            stored.push(email);
            localStorage.setItem(key, JSON.stringify(stored));

            submitBtn.textContent = 'Submitted ✓';
            formMsg.textContent = 'Thanks — your vote is recorded.';
            burstConfetti();

            // reset after a short delay so they can vote again if needed
            setTimeout(() => {
                resetState();
                nameInput.value = '';
                emailInput.value = '';
            }, 2200);
        }, 900);
    });

})();
