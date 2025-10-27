import * as THREE from 'three';

class QuaternionExample {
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
        this.createQuaternionExamples();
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

    private createQuaternionExamples(): void {
        const geometry = new THREE.BoxGeometry(2, 0.5, 0.5);

        // Example 1: Creating quaternion from axis-angle
        const cube1 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff6b6b }));
        cube1.position.set(-4, 2, 0);
        const axis1 = new THREE.Vector3(1, 0, 0).normalize();
        cube1.quaternion.setFromAxisAngle(axis1, Math.PI / 4); // 45° around X-axis
        this.scene.add(cube1);
        this.cubes.push(cube1);

        // Example 2: Creating quaternion from Euler angles
        const cube2 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }));
        cube2.position.set(-2, 0, 0);
        const euler = new THREE.Euler(Math.PI / 6, Math.PI / 4, Math.PI / 8);
        cube2.quaternion.setFromEuler(euler);
        this.scene.add(cube2);
        this.cubes.push(cube2);

        // Example 3: Look at target using quaternion
        const cube3 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x45b7d1 }));
        cube3.position.set(0, -2, 0);
        const target = new THREE.Vector3(2, 1, 1);
        const matrix = new THREE.Matrix4().lookAt(cube3.position, target, new THREE.Vector3(0, 1, 0));
        cube3.quaternion.setFromRotationMatrix(matrix);
        this.scene.add(cube3);
        this.cubes.push(cube3);

        // Add target sphere for reference
        const targetSphere = new THREE.Mesh(
            new THREE.SphereGeometry(0.1),
            new THREE.MeshLambertMaterial({ color: 0xffffff })
        );
        targetSphere.position.copy(target);
        this.scene.add(targetSphere);

        // Example 4: Quaternion interpolation (SLERP)
        const cube4 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xf9ca24 }));
        cube4.position.set(2, 0, 0);
        this.scene.add(cube4);
        this.cubes.push(cube4);

        // Example 5: Combining quaternions
        const cube5 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x6c5ce7 }));
        cube5.position.set(4, 2, 0);
        const q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 4);
        const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 3);
        cube5.quaternion.multiplyQuaternions(q1, q2); // Combine rotations
        this.scene.add(cube5);
        this.cubes.push(cube5);

        // Example 6: Direct quaternion manipulation
        const cube6 = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xa29bfe }));
        cube6.position.set(0, 2, -2);
        // Direct quaternion values (w, x, y, z)
        cube6.quaternion.set(0.5, 0.5, 0.5, 0.5).normalize();
        this.scene.add(cube6);
        this.cubes.push(cube6);

        // Add coordinate system helpers
        this.addCoordinateHelper();

        // Add labels
        this.addLabel("setFromAxisAngle", new THREE.Vector3(-4, 3, 0));
        this.addLabel("setFromEuler", new THREE.Vector3(-2, 1, 0));
        this.addLabel("lookAt target", new THREE.Vector3(0, -1, 0));
        this.addLabel("SLERP animated", new THREE.Vector3(2, 1, 0));
        this.addLabel("multiply quaternions", new THREE.Vector3(4, 3, 0));
        this.addLabel("direct quaternion", new THREE.Vector3(0, 3, -2));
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

        // Animate SLERP example (cube4)
        const time = Date.now() * 0.001;
        if (this.cubes[3]) {
            // Define start and end quaternions
            const startQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0);
            const endQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

            // Create interpolation factor that oscillates between 0 and 1
            const t = (Math.sin(time) + 1) / 2;

            // SLERP between start and end quaternions
            this.cubes[3].quaternion.slerpQuaternions(startQuat, endQuat, t);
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
    new QuaternionExample();
});