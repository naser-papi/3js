import * as THREE from 'three';

class CameraDemo {
    private scene: THREE.Scene;
    private renderer: THREE.WebGLRenderer;

    private perspCamera: THREE.PerspectiveCamera;
    private orthoCamera: THREE.OrthographicCamera;
    private activeCamera: THREE.Camera;

    private perspHelper: THREE.CameraHelper;
    private orthoHelper: THREE.CameraHelper;

    private animationId: number = 0;
    private keys: Record<string, boolean> = {};

    private infoDiv: HTMLDivElement;

    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x101012);

        const aspect = window.innerWidth / window.innerHeight;
        this.perspCamera = new THREE.PerspectiveCamera(60, aspect, 0.1, 100);

        const frustumHeight = 10; // visible height at z=0 for ortho camera
        const halfH = frustumHeight / 2;
        const halfW = halfH * aspect;
        this.orthoCamera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, -50, 50);

        this.activeCamera = this.perspCamera;

        this.renderer = new THREE.WebGLRenderer({ antialias: true });

        this.init();
        this.createWorld();
        this.createHelpers();
        this.setupLighting();
        this.animate();
        this.setupEventListeners();
    }

    private init(): void {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        document.body.appendChild(this.renderer.domElement);

        // Position cameras
        this.perspCamera.position.set(12, 8, 12);
        this.perspCamera.lookAt(0, 0, 0);

        this.orthoCamera.position.set(12, 8, 12);
        this.orthoCamera.lookAt(0, 0, 0);

        // Info overlay
        this.infoDiv = document.createElement('div');
        this.infoDiv.style.position = 'absolute';
        this.infoDiv.style.top = '10px';
        this.infoDiv.style.left = '10px';
        this.infoDiv.style.color = 'white';
        this.infoDiv.style.fontFamily = 'Arial, sans-serif';
        this.infoDiv.style.fontSize = '14px';
        this.infoDiv.style.lineHeight = '1.4';
        this.infoDiv.style.background = 'rgba(0,0,0,0.4)';
        this.infoDiv.style.padding = '8px 10px';
        this.infoDiv.style.borderRadius = '6px';
        this.updateInfo();
        document.body.appendChild(this.infoDiv);
    }

    private createWorld(): void {
        // Grid and axes
        const grid = new THREE.GridHelper(100, 100, 0x444444, 0x222222);
        this.scene.add(grid);
        const axes = new THREE.AxesHelper(5);
        this.scene.add(axes);

        // Depth reference boxes along Z and X
        const boxGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
        const colors = [0xff6b6b, 0x4ecdc4, 0x45b7d1, 0xf9ca24, 0x6c5ce7, 0xa29bfe];
        for (let i = 0; i < 12; i++) {
            const mat = new THREE.MeshLambertMaterial({ color: colors[i % colors.length] });
            const mesh = new THREE.Mesh(boxGeo, mat);
            mesh.position.set((i - 6) * 2, 0.6, -i * 2);
            this.scene.add(mesh);
        }

        // A tall pillar to see perspective distortion
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 8, 16), new THREE.MeshLambertMaterial({ color: 0xffffff }));
        pillar.position.set(-6, 4, -8);
        this.scene.add(pillar);

        // Planes to visualize near/far clipping
        const nearPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(8, 8),
            new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.1, side: THREE.DoubleSide })
        );
        nearPlane.name = 'nearPlane';
        const farPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(14, 14),
            new THREE.MeshBasicMaterial({ color: 0x00ff00, transparent: true, opacity: 0.06, side: THREE.DoubleSide })
        );
        farPlane.name = 'farPlane';
        // We'll position these planes every frame based on active camera
        this.scene.add(nearPlane);
        this.scene.add(farPlane);
    }

    private createHelpers(): void {
        this.perspHelper = new THREE.CameraHelper(this.perspCamera);
        this.orthoHelper = new THREE.CameraHelper(this.orthoCamera);
        this.perspHelper.visible = true;
        this.orthoHelper.visible = false;
        this.scene.add(this.perspHelper);
        this.scene.add(this.orthoHelper);
    }

    private setupLighting(): void {
        const ambient = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambient);
        const dir = new THREE.DirectionalLight(0xffffff, 0.8);
        dir.position.set(8, 12, 10);
        dir.castShadow = false;
        this.scene.add(dir);
    }

    private animate(): void {
        this.animationId = requestAnimationFrame(() => this.animate());

        // basic keyboard fly controls
        this.updateControls();

        // Update helper visibility and planes
        this.perspHelper.visible = this.activeCamera === this.perspCamera;
        this.orthoHelper.visible = this.activeCamera === this.orthoCamera;
        this.perspHelper.update();
        this.orthoHelper.update();
        this.updateClipPlanes();

        this.renderer.render(this.scene, this.activeCamera);
    }

    private updateControls(): void {
        const moveSpeed = 0.15;
        const cam = this.activeCamera as THREE.PerspectiveCamera | THREE.OrthographicCamera;

        // Derive forward/right vectors from camera matrix
        const forward = new THREE.Vector3();
        this.activeCamera.getWorldDirection(forward); // points -Z in world, normalized
        const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).negate();

        if (this.keys['KeyW']) cam.position.addScaledVector(forward, moveSpeed);
        if (this.keys['KeyS']) cam.position.addScaledVector(forward, -moveSpeed);
        if (this.keys['KeyA']) cam.position.addScaledVector(right, -moveSpeed);
        if (this.keys['KeyD']) cam.position.addScaledVector(right, moveSpeed);
        if (this.keys['KeyQ']) cam.position.y -= moveSpeed;
        if (this.keys['KeyE']) cam.position.y += moveSpeed;

        // Simple orbit-like lookAt to origin (toggle could be added)
        this.activeCamera.lookAt(0, 0, 0);

        // FOV adjust for perspective camera
        if (this.activeCamera === this.perspCamera) {
            if (this.keys['Equal'] || this.keys['NumpadAdd']) { // '+'
                this.perspCamera.fov = THREE.MathUtils.clamp(this.perspCamera.fov - 0.5, 10, 120);
                this.perspCamera.updateProjectionMatrix();
                this.updateInfo();
            }
            if (this.keys['Minus'] || this.keys['NumpadSubtract']) { // '-'
                this.perspCamera.fov = THREE.MathUtils.clamp(this.perspCamera.fov + 0.5, 10, 120);
                this.perspCamera.updateProjectionMatrix();
                this.updateInfo();
            }
        }

        // Near/Far adjust (works for both cameras)
        if (this.keys['KeyN']) { // increase near (move near plane away)
            if (this.activeCamera === this.perspCamera) {
                this.perspCamera.near = Math.min(this.perspCamera.far - 0.1, this.perspCamera.near + 0.05);
                this.perspCamera.updateProjectionMatrix();
            } else {
                this.orthoCamera.near = Math.min(this.orthoCamera.far - 0.1, this.orthoCamera.near + 0.5);
                this.orthoCamera.updateProjectionMatrix();
            }
            this.updateInfo();
        }
        if (this.keys['KeyM']) { // decrease near (bring near plane closer)
            if (this.activeCamera === this.perspCamera) {
                this.perspCamera.near = Math.max(0.01, this.perspCamera.near - 0.05);
                this.perspCamera.updateProjectionMatrix();
            } else {
                this.orthoCamera.near = Math.max(-100, this.orthoCamera.near - 0.5);
                this.orthoCamera.updateProjectionMatrix();
            }
            this.updateInfo();
        }

        if (this.keys['KeyF']) { // increase far
            if (this.activeCamera === this.perspCamera) {
                this.perspCamera.far = Math.min(500, this.perspCamera.far + 0.5);
                this.perspCamera.updateProjectionMatrix();
            } else {
                this.orthoCamera.far = Math.min(500, this.orthoCamera.far + 0.5);
                this.orthoCamera.updateProjectionMatrix();
            }
            this.updateInfo();
        }
        if (this.keys['KeyV']) { // decrease far
            if (this.activeCamera === this.perspCamera) {
                this.perspCamera.far = Math.max(this.perspCamera.near + 0.1, this.perspCamera.far - 0.5);
                this.perspCamera.updateProjectionMatrix();
            } else {
                this.orthoCamera.far = Math.max(this.orthoCamera.near + 0.1, this.orthoCamera.far - 0.5);
                this.orthoCamera.updateProjectionMatrix();
            }
            this.updateInfo();
        }
    }

    private updateClipPlanes(): void {
        const nearPlane = this.scene.getObjectByName('nearPlane') as THREE.Mesh;
        const farPlane = this.scene.getObjectByName('farPlane') as THREE.Mesh;
        if (!nearPlane || !farPlane) return;

        // Align planes to camera view direction and place at near/far distances
        const cam = this.activeCamera as THREE.PerspectiveCamera | THREE.OrthographicCamera;
        const dir = new THREE.Vector3();
        this.activeCamera.getWorldDirection(dir);

        const up = new THREE.Vector3(0, 1, 0);
        const right = new THREE.Vector3().crossVectors(dir, up).negate();
        const planeUp = new THREE.Vector3().crossVectors(right, dir).normalize();

        const setPlaneTransform = (plane: THREE.Mesh, dist: number, size: number) => {
            plane.position.copy(cam.position).addScaledVector(dir, dist);
            // Build basis: right, planeUp, dir
            const m = new THREE.Matrix4();
            m.makeBasis(right, planeUp, dir.clone().negate());
            plane.setRotationFromMatrix(m);
            plane.scale.set(size, size, 1);
        };

        // Choose visual size for planes relative to distance
        const nearDist = (this.activeCamera as any).near as number;
        const farDist = (this.activeCamera as any).far as number;
        const sizeNear = Math.max(4, nearDist * 1.5);
        const sizeFar = Math.max(8, farDist * 0.6);

        setPlaneTransform(nearPlane, nearDist, sizeNear);
        setPlaneTransform(farPlane, farDist, sizeFar);
    }

    private setupEventListeners(): void {
        window.addEventListener('resize', () => {
            const aspect = window.innerWidth / window.innerHeight;
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // Update perspective
            this.perspCamera.aspect = aspect;
            this.perspCamera.updateProjectionMatrix();


            // Update orthographic to maintain constant vertical size
            const frustumHeight = 10;
            const halfH = frustumHeight / 2;
            const halfW = halfH * aspect;
            this.orthoCamera.left = -halfW;
            this.orthoCamera.right = halfW;
            this.orthoCamera.top = halfH;
            this.orthoCamera.bottom = -halfH;
            this.orthoCamera.updateProjectionMatrix();
        });

        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyC') {
                // Toggle active camera
                const prev = this.activeCamera === this.perspCamera ? 'Perspective' : 'Orthographic';
                this.activeCamera = this.activeCamera === this.perspCamera ? this.orthoCamera : this.perspCamera;
                const curr = this.activeCamera === this.perspCamera ? 'Perspective' : 'Orthographic';
                this.updateInfo(`${prev} -> ${curr}`);
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        // Mouse wheel to dolly in/out for perspective (adjust FOV) or move for ortho
        window.addEventListener('wheel', (e) => {
            if (this.activeCamera === this.perspCamera) {
                this.perspCamera.fov = THREE.MathUtils.clamp(this.perspCamera.fov + Math.sign(e.deltaY) * 1.5, 10, 120);
                this.perspCamera.updateProjectionMatrix();
                this.updateInfo();
            } else {
                // For orthographic, dolly moves the camera forward/back
                const dir = new THREE.Vector3();
                this.activeCamera.getWorldDirection(dir);
                this.orthoCamera.position.addScaledVector(dir, Math.sign(e.deltaY) * 0.8);
                this.updateInfo();
            }
        }, { passive: true });
    }

    private updateInfo(extra?: string): void {
        const isPersp = this.activeCamera === this.perspCamera;
        const camStr = isPersp
            ? `Perspective fov=${this.perspCamera.fov.toFixed(1)} near=${this.perspCamera.near.toFixed(2)} far=${this.perspCamera.far.toFixed(1)}`
            : `Orthographic near=${this.orthoCamera.near.toFixed(1)} far=${this.orthoCamera.far.toFixed(1)}`;
        const pos = this.activeCamera.position;
        const lines = [
            'Camera Demo (Three.js)',
            `Active: ${camStr}`,
            `Pos: (${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}, ${pos.z.toFixed(1)})`,
            'Controls:',
            '  C: Toggle Perspective/Orthographic',
            '  Mouse Wheel: Zoom (persp FOV) / Dolly (ortho)',
            '  WASD: Move on ground plane, Q/E: Down/Up',
            '  +/-: Adjust FOV (perspective only)',
            '  N/M: Near plane +/-   F/V: Far plane -/+',
        ];
        if (extra) lines.push(`Hint: ${extra}`);
        this.infoDiv.innerText = lines.join('\n');
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        this.renderer.dispose();
    }
}

// Initialize the demo
window.addEventListener('DOMContentLoaded', () => {
    new CameraDemo();
});
