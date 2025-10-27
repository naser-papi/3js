import * as THREE from 'three';

class PositionExample {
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
        this.createPositionExamples();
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

    private createPositionExamples(): void {
        const geometry = new THREE.BoxGeometry(1, 1, 1);

        // Example 1: Setting position directly with .set()
        const cube1 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff6b6b }));
        cube1.position.set(-4, 2, 0); // Sets x, y, z all at once
        this.scene.add(cube1);
        this.cubes.push(cube1);

        // Example 2: Setting individual position components
        const cube2 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }));
        cube2.position.x = -2;
        cube2.position.y = 0;
        cube2.position.z = 2;
        this.scene.add(cube2);
        this.cubes.push(cube2);

        // Example 3: Using Vector3 for position
        const cube3 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x45b7d1 }));
        cube3.position.copy(new THREE.Vector3(0, -1, -2));
        this.scene.add(cube3);
        this.cubes.push(cube3);

        // Example 4: Animating position with add()
        const cube4 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xf9ca24 }));
        cube4.position.set(2, 1, 1);
        this.scene.add(cube4);
        this.cubes.push(cube4);

        // Example 5: Using fromArray for position
        const cube5 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x6c5ce7 }));
        cube5.position.fromArray([4, -2, 0]);
        this.scene.add(cube5);
        this.cubes.push(cube5);

        // Add labels
        this.addLabel("position.set(-4, 2, 0)", new THREE.Vector3(-4, 3, 0));
        this.addLabel("x=-2, y=0, z=2", new THREE.Vector3(-2, 1, 2));
        this.addLabel("Vector3(0, -1, -2)", new THREE.Vector3(0, 0, -2));
        this.addLabel("Animated", new THREE.Vector3(2, 2, 1));
        this.addLabel("fromArray([4, -2, 0])", new THREE.Vector3(4, -1, 0));
    }

    private addLabel(text: string, position: THREE.Vector3): void {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.width = 256;
        canvas.height = 64;

        context.fillStyle = 'white';
        context.font = '16px Arial';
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

        // Animate the yellow cube's position
        const time = Date.now() * 0.002;
        if (this.cubes[3]) {
            this.cubes[3].position.x = 2 + Math.sin(time) * 2;
            this.cubes[3].position.y = 1 + Math.cos(time) * 1;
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

//Uncomment to run this example
window.addEventListener('DOMContentLoaded', () => {
    new PositionExample();
});