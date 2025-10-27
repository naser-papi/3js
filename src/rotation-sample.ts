import * as THREE from 'three';

class RotationExample {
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
        this.createRotationExamples();
        this.setupLighting();
        this.animate();
        this.setupEventListeners();
    }

    private init(): void {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x222222, 1);
        document.body.appendChild(this.renderer.domElement);

        this.camera.position.set(0, 5, 10);
        this.camera.lookAt(0, 0, 0);
    }

    private createRotationExamples(): void {
        const geometry = new THREE.BoxGeometry(2, 0.5, 0.5); // Rectangular to see rotation better

        // Example 1: Rotation around X-axis
        const cube1 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff6b6b }));
        cube1.position.set(-4, 2, 0);
        cube1.rotation.x = Math.PI / 4; // 45 degrees in radians
        this.scene.add(cube1);
        this.cubes.push(cube1);

        // Example 2: Rotation around Y-axis
        const cube2 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }));
        cube2.position.set(-2, 0, 0);
        cube2.rotation.y = Math.PI / 3; // 60 degrees
        this.scene.add(cube2);
        this.cubes.push(cube2);

        // Example 3: Rotation around Z-axis
        const cube3 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x45b7d1 }));
        cube3.position.set(0, -2, 0);
        cube3.rotation.z = Math.PI / 6; // 30 degrees
        this.scene.add(cube3);
        this.cubes.push(cube3);

        // Example 4: Combined rotations
        const cube4 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xf9ca24 }));
        cube4.position.set(2, 0, 0);
        cube4.rotation.set(Math.PI / 6, Math.PI / 4, Math.PI / 8); // Multiple axes
        this.scene.add(cube4);
        this.cubes.push(cube4);

        // Example 5: Animated rotation
        const cube5 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x6c5ce7 }));
        cube5.position.set(4, 2, 0);
        this.scene.add(cube5);
        this.cubes.push(cube5);

        // Example 6: Using rotateX, rotateY, rotateZ methods
        const cube6 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xa29bfe }));
        cube6.position.set(0, 2, -2);
        cube6.rotateX(Math.PI / 4);
        cube6.rotateY(Math.PI / 6);
        this.scene.add(cube6);
        this.cubes.push(cube6);

        // Add coordinate system helpers
        this.addCoordinateHelper();

        // Add labels
        this.addLabel("rotation.x = π/4", new THREE.Vector3(-4, 3, 0));
        this.addLabel("rotation.y = π/3", new THREE.Vector3(-2, 1, 0));
        this.addLabel("rotation.z = π/6", new THREE.Vector3(0, -1, 0));
        this.addLabel("Combined XYZ", new THREE.Vector3(2, 1, 0));
        this.addLabel("Animated", new THREE.Vector3(4, 3, 0));
        this.addLabel("rotateX + rotateY", new THREE.Vector3(0, 3, -2));
    }

    private addCoordinateHelper(): void {
        const axesHelper = new THREE.AxesHelper(1);
        axesHelper.position.set(-6, -3, 0);
        this.scene.add(axesHelper);

        this.addLabel("X(red) Y(green) Z(blue)", new THREE.Vector3(-6, -2, 0));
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

        // Animate the purple cube with continuous rotation
        const time = Date.now() * 0.001;
        if (this.cubes[4]) {
            this.cubes[4].rotation.x = time;
            this.cubes[4].rotation.y = time * 0.7;
            this.cubes[4].rotation.z = time * 0.3;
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
    new RotationExample();
});