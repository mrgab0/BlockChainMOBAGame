
// Handles UI elements like health bars

const uiContainer = document.getElementById('ui-container');

function createHealthBar(entity) {
    const healthBar = document.createElement('div');
    healthBar.className = 'health-bar';

    const healthBarInner = document.createElement('div');
    healthBarInner.className = 'health-bar-inner';
    healthBar.appendChild(healthBarInner);

    uiContainer.appendChild(healthBar);

    return healthBar;
}

function createTowerNumberLabel(tower, number) {
    const label = document.createElement('div');
    label.className = 'tower-number-label';
    label.textContent = number;
    uiContainer.appendChild(label);
    return label;
}

function updateHealthBars() {
    const allUnits = [player, ...teamMinions, ...enemyMinions, ...teamTowers, ...enemyTowers, teamNexus, enemyNexus];

    allUnits.forEach(unit => {
        if (unit && unit.isAlive && unit.healthBar) {
            const healthPercent = (unit.health / unit.maxHealth) * 100;
            unit.healthBar.children[0].style.width = `${healthPercent}%`;

            // Project 3D position to 2D screen space
            const vector = new THREE.Vector3();
            unit.getWorldPosition(vector);
            vector.project(camera);

            const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
            const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

            // Position the health bar above the unit
            unit.healthBar.style.left = `${x}px`;
            unit.healthBar.style.top = `${y - 40}px`; // Offset a bit
        } else if (unit && unit.healthBar) {
            // Hide health bar if unit is dead
            unit.healthBar.style.display = 'none';
        }
    });
}

function updateTowerNumberLabels() {
    const allTowers = [...teamTowers, ...enemyTowers];

    allTowers.forEach(tower => {
        if (tower && tower.isAlive && tower.numberLabel) {
            const vector = new THREE.Vector3();
            tower.getWorldPosition(vector);
            vector.project(camera);

            const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
            const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

            tower.numberLabel.style.left = `${x}px`;
            tower.numberLabel.style.top = `${y - 60}px`; // Offset above the tower
        } else if (tower && tower.numberLabel) {
            tower.numberLabel.style.display = 'none';
        }
    });
}

function createWaypointLabel(text) {
    const label = document.createElement('div');
    label.className = 'waypoint-label';
    label.textContent = text;
    uiContainer.appendChild(label);
    return label;
}

function updateWaypointLabels() {
    waypointMarkers.forEach(item => {
        const vector = new THREE.Vector3();
        item.marker.getWorldPosition(vector);
        vector.project(camera);

        const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
        const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

        item.label.style.left = `${x}px`;
        item.label.style.top = `${y}px`;
    });
}

function createGridLabel(text) {
    const label = document.createElement('div');
    label.className = 'grid-label';
    label.textContent = text;
    uiContainer.appendChild(label);
    return label;
}

function updateGridLabels() {
    gridLabels.forEach(item => {
        const vector = new THREE.Vector3();
        item.anchor.getWorldPosition(vector);
        vector.project(camera);

        const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
        const y = (vector.y * -0.5 + 0.5) * window.innerHeight;

        item.label.style.left = `${x}px`;
        item.label.style.top = `${y}px`;
    });
}
