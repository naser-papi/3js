import * as THREE from 'three';
import { gsap } from 'gsap';

class GSAPBasicAnimations {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private shapes: THREE.Mesh[] = [];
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
        this.createShapes();
        this.setupLighting();
        this.startAnimations();
        this.animate();
        this.setupEventListeners();
    }

    private init(): void {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x1a1a1a, 1);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        document.body.appendChild(this.renderer.domElement);

        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, 0);
    }

    private createShapes(): void {
        // Create a cube
        const cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
        const cubeMaterial = new THREE.MeshLambertMaterial({ color: 0xff6b6b });
        const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
        cube.position.set(-3, 0, 0);
        cube.castShadow = true;
        this.shapes.push(cube);
        this.scene.add(cube);

        // Create a sphere
        const sphereGeometry = new THREE.SphereGeometry(0.6, 32, 32);
        const sphereMaterial = new THREE.MeshLambertMaterial({ color: 0x4ecdc4 });
        const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        sphere.position.set(0, 0, 0);
        sphere.castShadow = true;
        this.shapes.push(sphere);
        this.scene.add(sphere);

        // Create a torus
        const torusGeometry = new THREE.TorusGeometry(0.7, 0.3, 16, 100);
        const torusMaterial = new THREE.MeshLambertMaterial({ color: 0x6c5ce7 });
        const torus = new THREE.Mesh(torusGeometry, torusMaterial);
        torus.position.set(3, 0, 0);
        torus.castShadow = true;
        this.shapes.push(torus);
        this.scene.add(torus);

        // Create ground plane
        const groundGeometry = new THREE.PlaneGeometry(20, 20);
        const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    private setupLighting(): void {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 8, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 1;
        directionalLight.shadow.camera.far = 20;
        directionalLight.shadow.camera.left = -10;
        directionalLight.shadow.camera.right = 10;
        directionalLight.shadow.camera.top = 10;
        directionalLight.shadow.camera.bottom = -10;
        this.scene.add(directionalLight);
    }

    private startAnimations(): void {
        const [cube, sphere, torus] = this.shapes;

        // Cube: Bouncing animation with rotation
        gsap.to(cube.position, {
            y: 2,
            duration: 1,
            ease: "bounce.out",
            repeat: -1,
            yoyo: true
        });

        gsap.to(cube.rotation, {
            x: Math.PI * 2,
            z: Math.PI * 2,
            duration: 3,
            ease: "power2.inOut",
            repeat: -1
        });

        // Sphere: Floating with scale pulsing
        gsap.to(sphere.position, {
            y: 1.5,
            duration: 2,
            ease: "power2.inOut",
            repeat: -1,
            yoyo: true
        });

        gsap.to(sphere.scale, {
            x: 1.3,
            y: 1.3,
            z: 1.3,
            duration: 1.5,
            ease: "power2.inOut",
            repeat: -1,
            yoyo: true
        });

        // Torus: Complex rotation with color animation
        gsap.to(torus.rotation, {
            x: Math.PI * 2,
            y: Math.PI * 4,
            duration: 4,
            ease: "none",
            repeat: -1
        });

        gsap.to(torus.position, {
            y: 1,
            duration: 2.5,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true
        });

        // Color animation for torus material
        const torusMaterial = torus.material as THREE.MeshLambertMaterial;
        const colorAnimation = { r: 0.42, g: 0.36, b: 0.90 }; // Starting color

        gsap.to(colorAnimation, {
            r: 0.95,
            g: 0.20,
            b: 0.47,
            duration: 2,
            ease: "power2.inOut",
            repeat: -1,
            yoyo: true,
            onUpdate: () => {
                torusMaterial.color.setRGB(
                    colorAnimation.r,
                    colorAnimation.g,
                    colorAnimation.b
                );
            }
        });

        // Camera animation - gentle movement
        gsap.to(this.camera.position, {
            x: 2,
            duration: 8,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            onUpdate: () => {
                this.camera.lookAt(0, 0, 0);
            }
        });
    }

    private animate(): void {
        this.animationId = requestAnimationFrame(() => this.animate());
        this.renderer.render(this.scene, this.camera);
    }

    private setupEventListeners(): void {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Click to trigger special animations
        window.addEventListener('click', () => {
            this.shapes.forEach((shape, index) => {
                gsap.to(shape.rotation, {
                    y: shape.rotation.y + Math.PI * 2,
                    duration: 1,
                    ease: "back.out(1.7)",
                    delay: index * 0.2
                });
            });
        });
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        gsap.killTweensOf(this.shapes);
        gsap.killTweensOf(this.camera.position);
        this.renderer.dispose();
    }
}

// Initialize when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
    new GSAPBasicAnimations();
});