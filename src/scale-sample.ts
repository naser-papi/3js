import * as THREE from 'three';

class ScaleExample {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private cubes: THREE.Mesh[] = [];
    private animationId: number = 0;

    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        this.init();
        this.createScaleExamples();
        this.setupLighting();
        this.animate();
        this.setupEventListeners();
    }

    private init(): void {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x222222, 1);
        document.body.appendChild(this.renderer.domElement);

        this.camera.position.set(0, 3, 8);
        this.camera.lookAt(0, 0, 0);
    }

    private createScaleExamples(): void {
        const geometry = new THREE.BoxGeometry(1, 1, 1);

        // Example 1: Uniform scaling with .set()
        const cube1 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff6b6b }));
        cube1.position.set(-4, 1, 0);
        cube1.scale.set(0.5, 0.5, 0.5); // Uniform scale - smaller
        this.scene.add(cube1);
        this.cubes.push(cube1);

        // Example 2: Non-uniform scaling
        const cube2 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }));
        cube2.position.set(-2, 1, 0);
        cube2.scale.x = 2;    // Stretch horizontally
        cube2.scale.y = 0.5;  // Compress vertically
        cube2.scale.z = 1;    // Keep original depth
        this.scene.add(cube2);
        this.cubes.push(cube2);

        // Example 3: Large uniform scale
        const cube3 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x45b7d1 }));
        cube3.position.set(0, 1, 0);
        cube3.scale.setScalar(1.5); // Uniform scale - larger
        this.scene.add(cube3);
        this.cubes.push(cube3);

        // Example 4: Animated scaling
        const cube4 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xf9ca24 }));
        cube4.position.set(2, 1, 0);
        this.scene.add(cube4);
        this.cubes.push(cube4);

        // Example 5: Negative scale (flipping)
        const cube5 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x6c5ce7 }));
        cube5.position.set(4, 1, 0);
        cube5.scale.set(-1, 1, 1); // Flip along X-axis
        this.scene.add(cube5);
        this.cubes.push(cube5);

        // Reference cube (normal scale)
        const referenceCube = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
            color: 0xffffff,
            wireframe: true
        }));
        referenceCube.position.set(0, -1, 0);
        this.scene.add(referenceCube);

        // Add labels
        this.addLabel("scale.set(0.5, 0.5, 0.5)", new THREE.Vector3(-4, 2.5, 0));
        this.addLabel("x=2, y=0.5, z=1", new THREE.Vector3(-2, 2.5, 0));
        this.addLabel("setScalar(1.5)", new THREE.Vector3(0, 2.8, 0));
        this.addLabel("Animated", new THREE.Vector3(2, 2.5, 0));
        this.addLabel("scale(-1, 1, 1)", new THREE.Vector3(4, 2.5, 0));
        this.addLabel("Reference (1,1,1)", new THREE.Vector3(0, -2, 0));
    }

    private addLabel(text: string, position: THREE.Vector3): void {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.width = 256;
        canvas.height = 64;

        context.fillStyle = 'white';
        context.font = '14px Arial';
        context.textAlign = 'center';
        context.fillText(text, 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(2, 0.5, 1);
        sprite.position.copy(position);

        this.scene.add(sprite);
    }

    private setupLighting(): void {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        this.scene.add(directionalLight);
    }

    private animate(): void {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Animate the yellow cube's scale
        const time = Date.now() * 0.003;
        if (this.cubes[3]) {
            const scaleValue = 0.5 + Math.sin(time) * 0.5 + 0.5; // Oscillates between 0.5 and 1.5
            this.cubes[3].scale.setScalar(scaleValue);
        }

        this.renderer.render(this.scene, this.camera);
    }

    private setupEventListeners(): void {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        this.renderer.dispose();
    }
}

// Uncomment to run this example
window.addEventListener('DOMContentLoaded', () => {
    new ScaleExample();
});