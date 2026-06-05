// ChronoX AI - Main Application Controller
import { login, signup, loginWithGoogle, logout, saveSession, auth } from './firebase.js';

// DOM ELEMENTS
const app = document.getElementById('app');
const loader = document.getElementById('loader');
const timerEl = document.getElementById('timer');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const lapBtn = document.getElementById('lapBtn');
const lapList = document.getElementById('lapList');
const progressRing = document.getElementById('progressRing');
const timerStatus = document.getElementById('timerStatus');

// STATE
let mode = 'stopwatch'; // stopwatch, pomodoro
let isRunning = false;
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let laps = [];
let isMuted = false;

// SOUNDS
const sounds = {
    start: document.getElementById('soundStart'),
    pause: document.getElementById('soundPause'),
    lap: document.getElementById('soundLap'),
    success: document.getElementById('soundSuccess')
};

function playSound(name) {
    if (!isMuted && sounds[name]) {
        sounds[name].currentTime = 0;
        sounds[name].play().catch(() => {});
    }
}

// LOADER
function hideLoader() {
    setTimeout(() => {
        gsap.to(loader, { opacity: 0, duration: 1, onComplete: () => {
            loader.style.display = 'none';
            app.style.display = 'block';
            initAnimations();
        }});
    }, 2000);
}

if (document.readyState === 'complete') {
    hideLoader();
} else {
    window.addEventListener('load', hideLoader);
}

// ANIMATIONS
function initAnimations() {
    gsap.from('.glass-nav', { y: -100, opacity: 0, duration: 1, ease: 'power4.out' });
    gsap.from('.timer-sidebar', { x: -100, opacity: 0, duration: 1, delay: 0.5 });
    gsap.from('.timer-laps', { x: 100, opacity: 0, duration: 1, delay: 0.5 });
    gsap.from('.circle-container', { scale: 0.8, opacity: 0, duration: 1.5, ease: 'elastic.out(1, 0.5)', delay: 0.3 });
}

// PAGE SWITCHING
document.querySelectorAll('.nav-links li').forEach(link => {
    link.addEventListener('click', () => {
        const pageId = link.getAttribute('data-page');
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
        
        document.getElementById(pageId).classList.add('active');
        link.classList.add('active');
    });
});

// MODE SWITCHING
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (isRunning) resetTimer();
        mode = btn.getAttribute('data-mode');
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const pomoSettings = document.querySelector('.pomodoro-settings');
        pomoSettings.style.display = mode === 'pomodoro' ? 'block' : 'none';
        
        if (mode === 'pomodoro') {
            window.pomoEngine.setMode(25);
            updateTimerDisplay(window.pomoEngine.timeLeft);
            timerStatus.textContent = 'FOCUS SESSION';
        } else {
            updateTimerDisplay(0);
            timerStatus.textContent = 'READY FOR ACTION';
        }
    });
});

// STOPWATCH LOGIC
function startStopwatch() {
    playSound('start');
    startTime = Date.now() - elapsedTime;
    timerInterval = setInterval(() => {
        elapsedTime = Date.now() - startTime;
        updateTimerDisplay(elapsedTime);
        updateProgress(elapsedTime % 60000 / 60000);
    }, 10);
    timerStatus.textContent = 'ELAPSED TIME';
}

function stopStopwatch() {
    playSound('pause');
    clearInterval(timerInterval);
    timerStatus.textContent = 'PAUSED';
}

function resetTimer() {
    playSound('pause');
    clearInterval(timerInterval);
    window.pomoEngine.stop();
    isRunning = false;
    elapsedTime = 0;
    laps = [];
    updateTimerDisplay(mode === 'pomodoro' ? window.pomoEngine.totalTime : 0);
    updateProgress(0);
    lapList.innerHTML = '<li class="empty-msg">No laps recorded yet.</li>';
    startBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    timerStatus.textContent = mode === 'pomodoro' ? 'FOCUS SESSION' : 'READY FOR ACTION';
}

function addLap() {
    playSound('lap');
    if (!isRunning && mode === 'stopwatch') return;
    const lapTime = mode === 'stopwatch' ? elapsedTime : window.pomoEngine.totalTime - window.pomoEngine.timeLeft;
    laps.push(lapTime);
    
    const lapItem = document.createElement('li');
    lapItem.className = 'lap-item';
    lapItem.innerHTML = `
        <span class="lap-num">LAP ${laps.length}</span>
        <span class="lap-val">${formatTime(lapTime)}</span>
    `;
    
    if (lapList.querySelector('.empty-msg')) lapList.innerHTML = '';
    lapList.prepend(lapItem);
    gsap.from(lapItem, { x: 20, opacity: 0, duration: 0.3 });

    if (laps.length === 5) triggerConfetti();
}

// POMODORO LOGIC
function startPomo() {
    playSound('start');
    window.pomoEngine.start(
        (timeLeft, ratio) => {
            updateTimerDisplay(timeLeft);
            updateProgress(1 - ratio);
        },
        () => {
            isRunning = false;
            startBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
            triggerConfetti();
            playSound('success');
            timerStatus.textContent = 'SESSION COMPLETE';
            completeSession();
        }
    );
    timerStatus.textContent = 'FOCUSING...';
}

// HELPERS
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    const milli = Math.floor((ms % 1000) / 10);
    
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}<span class="ms">.${milli.toString().padStart(2, '0')}</span>`;
}

function updateTimerDisplay(ms) {
    timerEl.innerHTML = formatTime(ms);
}

function updateProgress(ratio) {
    const circumference = 2 * Math.PI * 145;
    const offset = circumference - (ratio * circumference);
    progressRing.style.strokeDashoffset = offset;
}

function triggerConfetti() {
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00ffff', '#bc13fe', '#0070ff']
    });
}

function completeSession() {
    const sessionData = {
        duration: mode === 'stopwatch' ? elapsedTime : window.pomoEngine.totalTime,
        laps: laps,
        mode: mode
    };
    
    const analysis = window.chronoAI.analyzeSession(sessionData);
    window.chronoAI.updateUI(analysis);
    window.analytics.updateStats(sessionData.duration);
    
    if (auth.currentUser) {
        saveSession(auth.currentUser.uid, sessionData);
    }
}

// EVENT LISTENERS
startBtn.addEventListener('click', () => {
    isRunning = !isRunning;
    startBtn.innerHTML = isRunning ? '<i class="fa-solid fa-pause"></i>' : '<i class="fa-solid fa-play"></i>';
    
    if (mode === 'stopwatch') {
        isRunning ? startStopwatch() : stopStopwatch();
    } else {
        isRunning ? startPomo() : window.pomoEngine.stop();
    }
});

resetBtn.addEventListener('click', resetTimer);
lapBtn.addEventListener('click', addLap);

// POMODORO OPTIONS
document.querySelectorAll('.pomo-opt').forEach(opt => {
    opt.addEventListener('click', () => {
        const mins = parseInt(opt.getAttribute('data-time'));
        window.pomoEngine.setMode(mins);
        updateTimerDisplay(window.pomoEngine.timeLeft);
        document.querySelectorAll('.pomo-opt').forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
    });
});

// THEME SWITCHING
const themeBtn = document.getElementById('themeBtn');
const themeMenu = document.querySelector('.theme-menu');

themeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    themeMenu.style.display = themeMenu.style.display === 'grid' ? 'none' : 'grid';
});

document.querySelectorAll('.theme-opt').forEach(opt => {
    opt.addEventListener('click', () => {
        const theme = opt.getAttribute('data-theme');
        document.body.className = `theme-${theme}`;
        localStorage.setItem('chronox-theme', theme);
        themeMenu.style.display = 'none';
    });
});

// FULLSCREEN
document.getElementById('fullscreenBtn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

// SOUND TOGGLE
document.getElementById('soundToggle').addEventListener('click', (e) => {
    isMuted = !isMuted;
    const icon = e.currentTarget.querySelector('i');
    icon.className = isMuted ? 'fa-solid fa-volume-xmark' : 'fa-solid fa-volume-high';
});

// AUTH UI
const authModal = document.getElementById('authModal');
const loginBtn = document.getElementById('loginBtn');
const closeModal = document.querySelector('.close-modal');

if(loginBtn) loginBtn.onclick = () => authModal.style.display = 'block';
if(closeModal) closeModal.onclick = () => authModal.style.display = 'none';

document.getElementById('googleLogin').addEventListener('click', async () => {
    try {
        await loginWithGoogle();
        authModal.style.display = 'none';
    } catch (err) {
        console.error(err);
    }
});

document.getElementById('authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('authEmail').value;
    const pass = document.getElementById('authPass').value;
    try {
        await login(email, pass);
        authModal.style.display = 'none';
    } catch (err) {
        // Simple error handling for demo
        try {
            await signup(email, pass);
            authModal.style.display = 'none';
        } catch (sErr) {
            alert("Auth Error: " + sErr.message);
        }
    }
});

// EXPORT CSV
document.getElementById('exportCsv').addEventListener('click', () => {
    if (laps.length === 0) return;
    let csv = "Lap,Time\n";
    laps.forEach((l, i) => csv += `${i+1},${(l/1000).toFixed(3)}s\n`);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chronox-laps.csv';
    a.click();
});

// KEYBOARD SHORTCUTS
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        startBtn.click();
    } else if (e.key.toLowerCase() === 'l') {
        lapBtn.click();
    } else if (e.key.toLowerCase() === 'r') {
        resetBtn.click();
    }
});
