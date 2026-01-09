class Particle {
    constructor(x, y, baseX, baseY, pathIndex, pathLength) {
        this.x = x;
        this.y = y;
        this.baseX = baseX;
        this.baseY = baseY;
        this.vx = (Math.random() - 0.5) * 2;
        this.vy = (Math.random() - 0.5) * 2;
        this.size = Math.random() * 3 + 1;
        this.color = `hsl(${Math.random() * 30 + 330}, 100%, ${Math.random() * 20 + 60}%)`;
        this.alpha = Math.random() * 0.5 + 0.5;
        this.speed = Math.random() * 0.5 + 0.2;
        this.pathIndex = pathIndex;
        this.pathLength = pathLength;
        this.pathSpeed = Math.random() * 0.02 + 0.01;
    }

    update(mouse, canvas, heartPoints) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const forceDirectionX = dx / distance;
        const forceDirectionY = dy / distance;

        const maxDistance = 100;
        const force = (maxDistance - distance) / maxDistance;

        if (distance < maxDistance) {
            this.vx -= forceDirectionX * force * 0.05;
            this.vy -= forceDirectionY * force * 0.05;
        }

        this.pathIndex = (this.pathIndex + this.pathSpeed) % this.pathLength;
        const pathPoint = heartPoints[Math.floor(this.pathIndex) % heartPoints.length];
        this.baseX = pathPoint.x;
        this.baseY = pathPoint.y;

        this.vx += (this.baseX - this.x) * 0.005;
        this.vy += (this.baseY - this.y) * 0.005;
        this.vx *= 0.98;
        this.vy *= 0.98;

        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

        if (this.x < 0) this.x = 0;
        if (this.x > canvas.width) this.x = canvas.width;
        if (this.y < 0) this.y = 0;
        if (this.y > canvas.height) this.y = canvas.height;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

class HeartParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.smallHearts = [];
        this.mouseHearts = [];
        this.mouse = { x: 0, y: 0, isDown: false, lastX: 0, lastY: 0 };
        this.heartPoints = [];
        this.beatTime = 0;
        this.beatSpeed = 0.05;
        this.beatAmplitude = 0.1;
        this.init();
        this.animate();
    }

    init() {
        this.resizeCanvas();
        this.createHeartShape();
        this.createParticles();
        this.createSmallHearts();
        this.bindEvents();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.createHeartShape();
        this.createParticles();
        this.createSmallHearts();
    }

    createHeartShape() {
        const heartSize = Math.min(this.canvas.width, this.canvas.height) * 0.3;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 + heartSize * 0.2;
        const beatScale = 1 + Math.sin(this.beatTime) * this.beatAmplitude * 0.5 + this.beatAmplitude * 0.5;

        this.heartPoints = [];
        for (let t = 0; t < Math.PI * 2; t += 0.01) {
            const x = 16 * Math.sin(t) ** 3;
            const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            this.heartPoints.push({
                x: centerX + x * heartSize / 16 * beatScale,
                y: centerY + y * heartSize / 16 * beatScale
            });
        }
    }

    createParticles() {
        this.particles = [];
        const particleCount = 300;

        for (let i = 0; i < particleCount; i++) {
            const pathIndex = Math.floor(Math.random() * this.heartPoints.length);
            const point = this.heartPoints[pathIndex];
            const offsetX = (Math.random() - 0.5) * 20;
            const offsetY = (Math.random() - 0.5) * 20;
            const particle = new Particle(
                point.x + offsetX,
                point.y + offsetY,
                point.x,
                point.y,
                pathIndex,
                this.heartPoints.length
            );
            this.particles.push(particle);
        }
    }

    createSmallHearts() {
        this.smallHearts = [];
        const smallHeartCount = 50;

        for (let i = 0; i < smallHeartCount; i++) {
            const smallHeart = {
                x: Math.random() * this.canvas.width,
                y: Math.random() * -this.canvas.height,
                size: Math.random() * 10 + 5,
                alpha: Math.random() * 0.5 + 0.3,
                speed: Math.random() * 2 + 1,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 0.1,
                color: `hsl(${Math.random() * 30 + 330}, 100%, ${Math.random() * 20 + 60}%)`
            };
            this.smallHearts.push(smallHeart);
        }
    }

    updateSmallHearts() {
        for (const smallHeart of this.smallHearts) {
            smallHeart.y += smallHeart.speed;
            smallHeart.rotation += smallHeart.rotationSpeed;
            if (smallHeart.y > this.canvas.height) {
                smallHeart.y = Math.random() * -50;
                smallHeart.x = Math.random() * this.canvas.width;
                smallHeart.rotation = Math.random() * Math.PI * 2;
                smallHeart.rotationSpeed = (Math.random() - 0.5) * 0.1;
            }
        }
    }

    drawSmallHearts() {
        for (const smallHeart of this.smallHearts) {
            this.ctx.save();
            this.ctx.globalAlpha = smallHeart.alpha;
            this.ctx.fillStyle = smallHeart.color;
            
            this.ctx.translate(smallHeart.x, smallHeart.y);
            this.ctx.rotate(smallHeart.rotation);
            
            this.ctx.beginPath();
            for (let t = 0; t < Math.PI * 2; t += 0.01) {
                const x = 16 * Math.sin(t) ** 3;
                const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                const scale = smallHeart.size / 16;
                if (t === 0) {
                    this.ctx.moveTo(x * scale, y * scale);
                } else {
                    this.ctx.lineTo(x * scale, y * scale);
                }
            }
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.restore();
        }
    }

    bindEvents() {
        this.canvas.addEventListener('mousemove', (e) => {
            this.mouse.lastX = this.mouse.x;
            this.mouse.lastY = this.mouse.y;
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
            this.createMouseHearts();
        });

        this.canvas.addEventListener('mousedown', () => {
            this.mouse.isDown = true;
            this.createBurstEffect();
        });

        this.canvas.addEventListener('mouseup', () => {
            this.mouse.isDown = false;
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.mouse.isDown = false;
        });
    }

    createMouseHearts() {
        const distance = Math.sqrt(
            Math.pow(this.mouse.x - this.mouse.lastX, 2) + 
            Math.pow(this.mouse.y - this.mouse.lastY, 2)
        );
        
        if (distance > 10) {
            const heartCount = Math.min(Math.floor(distance / 10), 5);
            for (let i = 0; i < heartCount; i++) {
                const t = i / heartCount;
                const x = this.mouse.lastX + (this.mouse.x - this.mouse.lastX) * t;
                const y = this.mouse.lastY + (this.mouse.y - this.mouse.lastY) * t;
                
                const mouseHeart = {
                    x: x,
                    y: y,
                    size: Math.random() * 8 + 3,
                    alpha: Math.random() * 0.8 + 0.5,
                    speed: Math.random() * 3 + 1,
                    rotation: Math.random() * Math.PI * 2,
                    rotationSpeed: (Math.random() - 0.5) * 0.2,
                    color: `hsl(${Math.random() * 30 + 330}, 100%, ${Math.random() * 20 + 60}%)`,
                    life: 1.0,
                    lifeSpeed: Math.random() * 0.02 + 0.01
                };
                this.mouseHearts.push(mouseHeart);
            }
        }
    }

    updateMouseHearts() {
        for (let i = this.mouseHearts.length - 1; i >= 0; i--) {
            const heart = this.mouseHearts[i];
            heart.y += heart.speed;
            heart.rotation += heart.rotationSpeed;
            heart.life -= heart.lifeSpeed;
            
            if (heart.life <= 0) {
                this.mouseHearts.splice(i, 1);
            }
        }
    }

    drawMouseHearts() {
        for (const heart of this.mouseHearts) {
            this.ctx.save();
            this.ctx.globalAlpha = heart.alpha * heart.life;
            this.ctx.fillStyle = heart.color;
            
            this.ctx.translate(heart.x, heart.y);
            this.ctx.rotate(heart.rotation);
            
            this.ctx.beginPath();
            for (let t = 0; t < Math.PI * 2; t += 0.01) {
                const x = 16 * Math.sin(t) ** 3;
                const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                const scale = heart.size / 16;
                if (t === 0) {
                    this.ctx.moveTo(x * scale, y * scale);
                } else {
                    this.ctx.lineTo(x * scale, y * scale);
                }
            }
            this.ctx.closePath();
            this.ctx.fill();
            
            this.ctx.restore();
        }
    }

    createBurstEffect() {
        for (const particle of this.particles) {
            const dx = particle.x - this.mouse.x;
            const dy = particle.y - this.mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 100) {
                const force = (100 - distance) / 100;
                particle.vx += (dx / distance) * force * 5;
                particle.vy += (dy / distance) * force * 5;
            }
        }
    }

    connectParticles(ctx) {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 100) {
                    const opacity = 1 - distance / 100;
                    const lineWidth = (1 - distance / 100) * 2;

                    ctx.save();
                    ctx.globalAlpha = opacity * 0.3;
                    ctx.strokeStyle = this.particles[i].color;
                    ctx.lineWidth = lineWidth;
                    ctx.beginPath();
                    ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }
    }

    drawHeartOutline(ctx) {
        ctx.save();
        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < this.heartPoints.length; i++) {
            const point = this.heartPoints[i];
            if (i === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.drawDynamicBackground();

        this.beatTime += this.beatSpeed;
        this.createHeartShape();

        this.updateSmallHearts();
        this.drawSmallHearts();

        this.updateMouseHearts();
        this.drawMouseHearts();

        this.drawHeartOutline(this.ctx);
        this.connectParticles(this.ctx);

        for (const particle of this.particles) {
            particle.update(this.mouse, this.canvas, this.heartPoints);
            particle.draw(this.ctx);
        }

        this.drawText();

        requestAnimationFrame(() => this.animate());
    }

    drawDynamicBackground() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawText() {
        const heartSize = Math.min(this.canvas.width, this.canvas.height) * 0.3;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2 + heartSize * 0.2;
        const beatScale = 1 + Math.sin(this.beatTime) * this.beatAmplitude * 0.5 + this.beatAmplitude * 0.5;

        this.ctx.save();
        this.ctx.font = `${heartSize * 0.3 * beatScale}px Arial`;
        this.ctx.fontWeight = 'bold';
        this.ctx.fillStyle = '#ffffff';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('一一', centerX, centerY);
        this.ctx.restore();
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new HeartParticleSystem('canvas');
});