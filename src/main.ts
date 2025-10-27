import * as THREE from 'three';

class CubeScene {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private cube: THREE.Mesh | null=null;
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
        this.createCube();
        this.setupLighting();
        this.animate();
        this.setupEventListeners();
    }

    private init(): void {
        // Set up renderer
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x111111, 1); // Dark background
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        document.body.appendChild(this.renderer.domElement);

        // Position camera
        this.camera.position.z = 5;
        this.camera.position.y = 2;
        this.camera.lookAt(0, 0, 0);
    }

    private createCube(): void {
        // Create cube geometry
        const geometry = new THREE.BoxGeometry(2, 2, 2);

        // Create material with different colors for each face
        const materials = [
            new THREE.MeshLambertMaterial({ color: 0xff6b6b }), // Right - Red
            new THREE.MeshLambertMaterial({ color: 0x4ecdc4 }), // Left - Teal
            new THREE.MeshLambertMaterial({ color: 0x45b7d1 }), // Top - Blue
            new THREE.MeshLambertMaterial({ color: 0xf9ca24 }), // Bottom - Yellow
            new THREE.MeshLambertMaterial({ color: 0x6c5ce7 }), // Front - Purple
            new THREE.MeshLambertMaterial({ color: 0xa29bfe })  // Back - Light Purple
        ];

        // Create mesh
        this.cube = new THREE.Mesh(geometry, materials);
        this.cube.castShadow = true;
        this.cube.receiveShadow = true;

        this.scene.add(this.cube);
    }

    private setupLighting(): void {
        // Ambient light for overall illumination
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        // Directional light for shadows and depth
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(directionalLight);

        // Point light for additional illumination
        const pointLight = new THREE.PointLight(0x00ffff, 0.3);
        pointLight.position.set(-5, 3, 2);
        this.scene.add(pointLight);
    }

    private animate(): void {
        this.animationId = requestAnimationFrame(() => this.animate());

        // Rotate the cube
        this.cube!.rotation.x += 0.01;
        this.cube!.rotation.y += 0.01;

        // Render the scene
        this.renderer.render(this.scene, this.camera);
    }

    private setupEventListeners(): void {
        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Handle mouse movement for camera interaction
        let mouseX = 0;
        let mouseY = 0;

        document.addEventListener('mousemove', (event) => {
            mouseX = (event.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

            // Subtle camera movement based on mouse position
            this.camera.position.x = mouseX * 0.5;
            this.camera.position.y = mouseY * 0.5 + 2;
            this.camera.lookAt(0, 0, 0);
        });
    }

    public dispose(): void {
        cancelAnimationFrame(this.animationId);
        this.renderer.dispose();
    }
}

// Initialize the scene when the page loads
window.addEventListener('DOMContentLoaded', () => {
    new CubeScene();
});