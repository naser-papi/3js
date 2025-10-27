import * as THREE from 'three';

class RotationVsQuaternionDemo {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private eulerCube: THREE.Mesh;
    private quaternionCube: THREE.Mesh;
    private animationId: number = 0;

    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        this.init();
        this.createDemo();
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

    private createDemo(): void {
        const geometry = new THREE.BoxGeometry(1, 1, 1);

        // Euler rotation cube (left side)
        this.eulerCube = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff6b6b }));
        this.eulerCube.position.set(-2, 1, 0);
        this.scene.add(this.eulerCube);

        // Quaternion cube (right side)
        this.quaternionCube = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }));
        this.quaternionCube.position.set(2, 1, 0);
        this.scene.add(this.quaternionCube);

        // Add wireframe reference cubes to show original orientation
        const wireGeometry = new THREE.BoxGeometry(1, 1, 1);
        const wireMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });

        const wireEuler = new THREE.Mesh(wireGeometry, wireMaterial);
        wireEuler.position.set(-2, 1, 0);
        this.scene.add(wireEuler);

        const wireQuaternion = new THREE.Mesh(wireGeometry, wireMaterial);
        wireQuaternion.position.set(2, 1, 0);
        this.scene.add(wireQuaternion);

        // Demonstration of Gimbal Lock problem
        this.createGimbalLockDemo();

        // Demonstration of interpolation differences
        this.createInterpolationDemo();

        // Add labels
        this.addLabel("Euler Rotations", new THREE.Vector3(-2, 2.5, 0));
        this.addLabel("Quaternions", new THREE.Vector3(2, 2.5, 0));
        this.addLabel("Gimbal Lock Demo", new THREE.Vector3(-2, -1, 0));
        this.addLabel("Smooth Interpolation", new THREE.Vector3(2, -1, 0));

        // Add information panel
        this.createInfoPanel();
    }

    private createGimbalLockDemo(): void {
        // This demonstrates the gimbal lock problem with Euler angles
        const geometry = new THREE.CylinderGeometry(0.1, 0.1, 2);

        // X-axis gimbal (red)
        const xGimbal = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0xff0000 }));
        xGimbal.position.set(-2, -2, 0);
        xGimbal.rotation.z = Math.PI / 2;
        this.scene.add(xGimbal);

        // Y-axis gimbal (green) - will align with Z when Y rotation = 90°
        const yGimbal = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x00ff00 }));
        yGimbal.position.set(-2, -2, 0);
        this.scene.add(yGimbal);

        // Z-axis gimbal (blue)
        const zGimbal = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color: 0x0000ff }));
        zGimbal.position.set(-2, -2, 0);
        zGimbal.rotation.x = Math.PI / 2;
        this.scene.add(zGimbal);
    }

    private createInterpolationDemo(): void {
        // Create multiple cubes to show interpolation path
        const geometry = new THREE.SphereGeometry(0.1);
        const material = new THREE.MeshLambertMaterial({ color: 0x00ff00, transparent: true, opacity: 0.6 });

        for (let i = 0; i <= 10; i++) {
            const sphere = new THREE.Mesh(geometry, material);
            sphere.position.set(2, -2 + (i * 0.2), 0);
            this.scene.add(sphere);
        }
    }

    private createInfoPanel(): void {
        const infoText = [
            "EULER ANGLES:",
            "• 3 separate rotations (X, Y, Z)",
            "• Applied in specific order",
            "• Can suffer from gimbal lock",
            "• Intuitive but limited",
            "",
            "QUATERNIONS:",
            "• 4 values (w, x, y, z)",
            "• Single rotation around arbitrary axis",
            "• No gimbal lock",
            "• Smooth interpolation (SLERP)",
            "• More complex but robust"
        ];

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.width = 400;
        canvas.height = 400;

        context.fillStyle = 'rgba(0, 0, 0, 0.8)';
        context.fillRect(0, 0, 400, 400);

        context.fillStyle = 'white';
        context.font = '14px Arial';
        context.textAlign = 'left';

        infoText.forEach((line, index) => {
            if (line.startsWith("EULER") || line.startsWith("QUATERNIONS")) {
                context.fillStyle = 'yellow';
                context.font = 'bold 16px Arial';
            } else {
                context.fillStyle = 'white';
                context.font = '14px Arial';
            }
            context.fillText(line, 10, 30 + index * 25);
        });

        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(4, 4, 1);
        sprite.position.set(0, 0, -3);

        this.scene.add(sprite);
    }

    private addLabel(text: string, position: THREE.Vector3): void {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.width = 256;
        canvas.height = 64;

        context.fillStyle = 'white';
        context.font = 'bold 16px Arial';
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

        const time = Date.now() * 0.001;

        // Demonstrate Euler rotation problems
        // This will show gimbal lock when Y approaches 90 degrees
        this.eulerCube.rotation.x = Math.sin(time) * 0.5;
        this.eulerCube.rotation.y = Math.sin(time * 0.7) * Math.PI / 2; // This can cause gimbal lock
        this.eulerCube.rotation.z = Math.cos(time * 0.5) * 0.5;

        // Demonstrate smooth quaternion rotation
        // Create two quaternions and interpolate between them
        const q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0);
        const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 1).normalize(), Math.PI);

        const t = (Math.sin(time * 0.5) + 1) / 2; // Oscillate between 0 and 1
        this.quaternionCube.quaternion.slerpQuaternions(q1, q2, t);

        this.renderer.render(this.scene, this.camera);
    }

    private setupEventListeners(): void {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Add keyboard controls to demonstrate differences
        window.addEventListener('keydown', (event) => {
            switch(event.key) {
                case '1':
                    // Reset both cubes
                    this.eulerCube.rotation.set(0, 0, 0);
                    this.quaternionCube.quaternion.set(0, 0, 0, 1);
                    break;
                case '2':
                    // Demonstrate gimbal lock position
                    this.eulerCube.rotation.set(0, Math.PI / 2, 0);
                    break;
                case '3':
                    // Show equivalent quaternion rotation
                    this.quaternionCube.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
                    break;
            }
        });
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        this.renderer.dispose();
    }
}

// Uncomment to run this example
window.addEventListener('DOMContentLoaded', () => {
    new RotationVsQuaternionDemo();
});