// ChronoX AI - Background Particle System
class Particles {
    constructor() {
        this.container = document.getElementById('particles');
        if(!this.container) return;
        this.init();
    }

    init() {
        for (let i = 0; i < 50; i++) {
            this.createParticle();
        }
    }

    createParticle() {
        const p = document.createElement('div');
        p.className = 'particle';
        
        const size = Math.random() * 3 + 1;
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        const duration = Math.random() * 20 + 10;
        const delay = Math.random() * 5;

        p.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            background: var(--primary-neon);
            border-radius: 50%;
            top: ${y}%;
            left: ${x}%;
            opacity: ${Math.random() * 0.5};
            filter: blur(1px);
            pointer-events: none;
        `;

        this.container.appendChild(p);

        gsap.to(p, {
            y: '-=' + (Math.random() * 200 + 100),
            opacity: 0,
            duration: duration,
            delay: delay,
            repeat: -1,
            ease: 'none'
        });
    }
}

// Add the particle style to the body via JS to keep CSS clean
const style = document.createElement('style');
style.textContent = `
    .particle {
        box-shadow: 0 0 10px var(--primary-neon);
    }
`;
document.head.appendChild(style);

window.addEventListener('load', () => new Particles());
