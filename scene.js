// Handles scene, camera, and lights setup
let scene, camera, renderer;
let waypointMarkers = [];
let gridLabels = [];

function initScene() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x333333); // Dark grey background

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 70, 30); // Adjusted for Dota-like perspective
    camera.lookAt(0, 0, 0);

    // Renderer
    const canvas = document.getElementById('game-canvas');
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true; // Enable shadows

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5); // Soft white light
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 50, 30);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Ground Plane (The Arena Floor)
    const groundGeometry = new THREE.PlaneGeometry(150, 150); // Much larger map
    const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 }); // Brown
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.name = 'ground'; // Naming the ground for raycasting
    ground.rotation.x = -Math.PI / 2; // Rotate it to be flat
    ground.receiveShadow = true;
    scene.add(ground);

    // Grid Helper
    const size = 150;
    const divisions = 30; // Each square will be 5x5 units
    const gridHelper = new THREE.GridHelper(size, divisions);
    gridHelper.position.y = 0.01; // Slightly above the ground to prevent z-fighting
    scene.add(gridHelper);

    createGridRuler(scene);

    // Handle window resizing
    window.addEventListener('resize', onWindowResize, false);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const deltaTime = clock.getDelta();
    updateGame(deltaTime); // Update game logic
    updateHealthBars(); // Update UI elements

    renderer.render(scene, camera);
}
