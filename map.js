function createMapFromSketch(scene) {
    // Create the river
    const riverMaterial = new THREE.MeshStandardMaterial({ color: 0xadd8e6 }); // Light blue

    // River branch 1 (top-right)
    const riverGeometry1 = new THREE.PlaneGeometry(80, 20);
    const river1 = new THREE.Mesh(riverGeometry1, riverMaterial);
    river1.rotation.x = -Math.PI / 2;
    river1.position.set(35, 0.1, 35);
    river1.rotation.z = -Math.PI / 4;
    scene.add(river1);

    // River branch 2 (bottom-left)
    const riverGeometry2 = new THREE.PlaneGeometry(80, 20);
    const river2 = new THREE.Mesh(riverGeometry2, riverMaterial);
    river2.rotation.x = -Math.PI / 2;
    river2.position.set(-35, 0.1, -35);
    river2.rotation.z = -Math.PI / 4;
    scene.add(river2);

    // Create the forest
    // createForest(scene);
}

function createForest(scene) {
    const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 }); // Forest green
    const treeGeometry = new THREE.CylinderGeometry(1, 2, 10, 8);

    // Define forest areas (as arrays of [x, z] coordinates for trees)
    const forestAreas = [
        // Top-left forest
        [-20, 20], [-30, 30], [-40, 40], [-25, 45], [-45, 25],
        // Bottom-right forest
        [20, -20], [30, -30], [40, -40], [25, -45], [45, -25],
        // Top-right forest
        [20, 20], [30, 30], [40, 40], [25, 45], [45, 25],
        // Bottom-left forest
        [-20, -20], [-30, -30], [-40, -40], [-25, -45], [-45, -25],
    ];

    forestAreas.forEach(pos => {
        const tree = new THREE.Mesh(treeGeometry, treeMaterial);
        tree.position.set(pos[0], 5, pos[1]);
        scene.add(tree);
    });
}

function visualizeWaypoints(scene, teamWaypoints, enemyWaypoints) {
    const waypointGeometry = new THREE.SphereGeometry(2, 8, 8); // Small sphere

    const colors = {
        team: { top: 0xadd8e6, mid: 0x00ffff, bot: 0x00008b }, // Light Blue, Cyan, Dark Blue
        enemy: { top: 0xffc0cb, mid: 0xff0000, bot: 0x800000 }  // Pink, Red, Maroon
    };

    for (const lane in teamWaypoints) {
        const material = new THREE.MeshBasicMaterial({ color: colors.team[lane] });
        teamWaypoints[lane].forEach((pos, index) => {
            const waypointMarker = new THREE.Mesh(waypointGeometry, material);
            waypointMarker.position.copy(pos);
            waypointMarker.position.y += 0.5; // Elevate slightly above ground
            scene.add(waypointMarker);

            const labelText = `B-${lane.charAt(0).toUpperCase()}-${index + 1}`;
            const label = createWaypointLabel(labelText);
            waypointMarkers.push({ marker: waypointMarker, label: label });
        });
    }

    for (const lane in enemyWaypoints) {
        const material = new THREE.MeshBasicMaterial({ color: colors.enemy[lane] });
        enemyWaypoints[lane].forEach((pos, index) => {
            const waypointMarker = new THREE.Mesh(waypointGeometry, material);
            waypointMarker.position.copy(pos);
            waypointMarker.position.y += 0.5; // Elevate slightly above ground
            scene.add(waypointMarker);

            const labelText = `R-${lane.charAt(0).toUpperCase()}-${index + 1}`;
            const label = createWaypointLabel(labelText);
            waypointMarkers.push({ marker: waypointMarker, label: label });
        });
    }
}

function createGridRuler(scene) {
    const step = 10;
    const size = 75;

    for (let i = -size; i <= size; i += step) {
        // Labels for X axis (Top and Bottom edges)
        if (i !== 0) {
            const labelXTop = createGridLabel(i);
            const anchorXTop = new THREE.Object3D();
            anchorXTop.position.set(i, 0, size);
            scene.add(anchorXTop);
            gridLabels.push({ anchor: anchorXTop, label: labelXTop });

            const labelXBottom = createGridLabel(i);
            const anchorXBottom = new THREE.Object3D();
            anchorXBottom.position.set(i, 0, -size);
            scene.add(anchorXBottom);
            gridLabels.push({ anchor: anchorXBottom, label: labelXBottom });
        }

        // Labels for Z axis (Left and Right edges)
        if (i !== 0) {
            const labelZRight = createGridLabel(i);
            const anchorZRight = new THREE.Object3D();
            anchorZRight.position.set(size, 0, i);
            scene.add(anchorZRight);
            gridLabels.push({ anchor: anchorZRight, label: labelZRight });

            const labelZLeft = createGridLabel(i);
            const anchorZLeft = new THREE.Object3D();
            anchorZLeft.position.set(-size, 0, i);
            scene.add(anchorZLeft);
            gridLabels.push({ anchor: anchorZLeft, label: labelZLeft });
        }
    }
}
