// Handles player input

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let moveTarget = null; // Renamed from targetPosition for clarity

// Camera zoom limits
const MIN_CAMERA_Y = 40;
const MAX_CAMERA_Y = 100;
const MIN_CAMERA_Z = 0;
const MAX_CAMERA_Z = 60;

function getIntersections() {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    return raycaster.intersectObjects(scene.children, true); // true for recursive
}

function handleTargeting(intersects) {
    let enemyClicked = null;
    for (const intersect of intersects) {
        const object = intersect.object;
        if (object.parent && object.parent.isAlive) {
            const parent = object.parent;
            if (enemyMinions.includes(parent) || enemyTowers.includes(parent)) {
                enemyClicked = parent;
                break;
            }
        }
    }
    return enemyClicked;
}

function onLeftClick(event) {
    if (event.button === 0) { // Left click
        const intersects = getIntersections();
        const enemyClicked = handleTargeting(intersects);

        if (enemyClicked) {
            player.target = enemyClicked;
            moveTarget = null; // Clear move target when attacking
            console.log("Player target set to:", player.target.mesh.name);
        } else {
            // Left click on ground or non-enemy does nothing for movement
            player.target = null;
        }
    }
}

function onRightClick(event) {
    if (event.button === 2) { // Right click
        const intersects = getIntersections();
        const enemyClicked = handleTargeting(intersects);

        if (enemyClicked) {
            player.target = enemyClicked;
            moveTarget = null; // Clear move target when attacking
            console.log("Player target set to:", player.target.mesh.name);
        } else {
            // If no enemy was clicked, check for ground intersection to move
            const groundIntersect = intersects.find(i => i.object.name === 'ground');
            if (groundIntersect) {
                moveTarget = groundIntersect.point;
                player.target = null; // Clear attack target when moving
            }
        }
    }
}

function onMouseWheel(event) {
    event.preventDefault(); // Prevent page scrolling

    const zoomSpeed = 0.05; // How fast to zoom
    const delta = event.deltaY * zoomSpeed; // Get scroll direction and apply speed

    // Adjust camera position based on scroll direction
    camera.position.y += delta;
    camera.position.z += delta;

    // Clamp camera position within limits
    camera.position.y = Math.max(MIN_CAMERA_Y, Math.min(MAX_CAMERA_Y, camera.position.y));
    camera.position.z = Math.max(MIN_CAMERA_Z, Math.min(MAX_CAMERA_Z, camera.position.z));

    camera.lookAt(0, 0, 0); // Always look at the center of the scene
}

function initControls() {
    const ground = scene.getObjectByName('ground');
    if (!ground) {
        console.error("Ground plane not found for controls setup!");
        return;
    }
    window.addEventListener('mousedown', onLeftClick, false);
    window.addEventListener('mousedown', onRightClick, false);

    // Prevent right-click context menu
    window.addEventListener('contextmenu', (event) => {
        event.preventDefault();
    });

    // Add mouse wheel listener for zoom
    window.addEventListener('wheel', onMouseWheel, { passive: false });
}