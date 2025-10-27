import * as THREE from 'three';
import { gsap } from 'gsap';

class GSAPTimelineAnimations {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private particles: THREE.Mesh[] = [];
    private mainTimeline: gsap.core.Timeline;
    private animationId: number = 0;

    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        this.init();
        this.createParticleSystem();
        this.setupLighting();
        this.createTimeline();
        this.animate();
        this.setupEventListeners();

        // Create main timeline
        this.mainTimeline = gsap.timeline({ repeat: -1, repeatDelay: 2 });
    }

    private init(): void {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x0f0f0f, 1);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        document.body.appendChild(this.renderer.domElement);

        this.camera.position.set(0, 5, 10);
        this.camera.lookAt(0, 0, 0);
    }

    private createParticleSystem(): void {
        const particleCount = 50;
        const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24, 0x6c5ce7, 0xa29bfe];

        for (let i = 0; i < particleCount; i++) {
            const geometry = new THREE.SphereGeometry(0.1, 8, 8);
            const material = new THREE.MeshLambertMaterial({
                color: colors[Math.floor(Math.random() * colors.length)]
            });

            const particle = new THREE.Mesh(geometry, material);

            // Random starting positions in a sphere
            const radius = Math.random() * 5;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            particle.position.set(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
            );

            particle.castShadow = true;
            particle.userData = { originalPosition: particle.position.clone() };

            this.particles.push(particle);
            this.scene.add(particle);
        }
    }

    private setupLighting(): void {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        const pointLight1 = new THREE.PointLight(0xff0040, 1, 100);
        pointLight1.position.set(5, 5, 5);
        pointLight1.castShadow = true;
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0x0040ff, 1, 100);
        pointLight2.position.set(-5, 5, -5);
        pointLight2.castShadow = true;
        this.scene.add(pointLight2);

        // Animate the lights
        gsap.to(pointLight1.position, {
            x: -5,
            z: -5,
            duration: 4,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true
        });

        gsap.to(pointLight2.position, {
            x: 5,
            z: 5,
            duration: 3,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true
        });
    }

    private createTimeline(): void {
        this.mainTimeline = gsap.timeline({ repeat: -1, repeatDelay: 1 });

        // Scene 1: Particles converge to center
        this.mainTimeline
            .to(this.particles.map(p => p.position), {
                x: 0,
                y: 0,
                z: 0,
                duration: 2,
                ease: "power2.inOut",
                stagger: {
                    amount: 1,
                    from: "random"
                }
            })

            // Scene 2: Explosion outward
            .to(this.particles.map(p => p.position), {
                x: () => (Math.random() - 0.5) * 15,
                y: () => (Math.random() - 0.5) * 15,
                z: () => (Math.random() - 0.5) * 15,
                duration: 1.5,
                ease: "power3.out",
                stagger: {
                    amount: 0.5,
                    from: "center"
                }
            }, "+=0.5")
            // Scene 3: Form a spiral
            .to(this.particles.map(p => p.position), {
                duration: 3,
                ease: "power2.inOut",
                motionPath: (index) => {
                    const angle = (index / this.particles.length) * Math.PI * 4;
                    const radius = 3;
                    return {
                        path: [
                            { x: Math.cos(angle) * radius, y: Math.sin(angle) * 2, z: Math.sin(angle) * radius },
                            { x: Math.cos(angle + Math.PI) * radius, y: Math.sin(angle + Math.PI) * 2, z: Math.sin(angle + Math.PI) * radius }
                        ]
                    };
                },
                stagger: {
                    amount: 2,
                    from: "start"
                }
            }, "+=1")

            // Scene 4: Scale animation
            .to(this.particles.map(p => p.scale), {
                x: 3,
                y: 3,
                z: 3,
                duration: 1,
                ease: "elastic.out(1, 0.3)",
                stagger: {
                    amount: 0.8,
                    from: "random"
                }
            })

            // Scene 5: Return to original positions
            .to(this.particles.map(p => p.scale), {
                x: 1,
                y: 1,
                z: 1,
                duration: 0.5,
                ease: "power2.in"
            })
            .to(this.particles.map((p, index) => p.position), {
                x: (index) => this.particles[index].userData.originalPosition.x,
                y: (index) => this.particles[index].userData.originalPosition.y,
                z: (index) => this.particles[index].userData.originalPosition.z,
                duration: 2,
                ease: "back.out(1.7)",
                stagger: {
                    amount: 1,
                    from: "random"
                }
            }, "-=0.3");

        // Camera animation throughout the timeline
        const cameraTimeline = gsap.timeline({ repeat: -1 });
        cameraTimeline
            .to(this.camera.position, {
                x: 8,
                y: 8,
                z: 8,
                duration: 5,
                ease: "sine.inOut",
                onUpdate: () => this.camera.lookAt(0, 0, 0)
            })
            .to(this.camera.position, {
                x: -8,
                y: 3,
                z: 12,
                duration: 5,
                ease: "sine.inOut",
                onUpdate: () => this.camera.lookAt(0, 0, 0)
            })
            .to(this.camera.position, {
                x: 0,
                y: 5,
                z: 10,
                duration: 5,
                ease: "sine.inOut",
                onUpdate: () => this.camera.lookAt(0, 0, 0)
            });
    }

    private animate(): void {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Add some continuous rotation to particles
        this.particles.forEach((particle, index) => {
            particle.rotation.y += 0.01 * (index % 3 + 1);
            particle.rotation.x += 0.005 * (index % 2 + 1);
        });

        this.renderer.render(this.scene, this.camera);
    }

    private setupEventListeners(): void {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener("dblclick", () => {
            const documentFullScreen = document.fullscreenElement || document["webkitFullscreenElement"];
            const elementForFullscreen = this.renderer.domElement;
            if (!documentFullScreen) {
                if (elementForFullscreen.requestFullscreen) {
                    elementForFullscreen.requestFullscreen();
                }
            }else {
                if (document.exitFullscreen) {
                    document.exitFullscreen();
                }
            }
        })

        // Keyboard controls for timeline
        window.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'Space':
                    if (this.mainTimeline.isActive()) {
                        this.mainTimeline.pause();
                    } else {
                        this.mainTimeline.play();
                    }
                    break;
                case 'KeyR':
                    this.mainTimeline.restart();
                    break;
                case 'KeyS':
                    this.mainTimeline.timeScale(this.mainTimeline.timeScale() === 1 ? 0.5 : 1);
                    break;
            }
        });
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        this.mainTimeline.kill();
        gsap.killTweensOf(this.particles);
        this.renderer.dispose();
    }
}

// Initialize when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    new GSAPTimelineAnimations();
});