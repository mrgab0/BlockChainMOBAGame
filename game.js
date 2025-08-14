// Core game loop and state management

// Game objects
let player;
let teamNexus, enemyNexus;
let teamFountain, enemyFountain;
let teamMinions = [], enemyMinions = [];
let teamTowers = [], enemyTowers = [];

// Game constants
const WAVE_SPAWN_INTERVAL = 30000; // 30 seconds
const MINIONS_PER_LANE_WAVE = 1; // 1 minion per lane per wave
const AGGRO_RADIUS = 8;
const WAYPOINT_THRESHOLD = 2; // How close a minion needs to be to a waypoint to move to the next

// Lane Waypoints based on mapa2.png
// Team (Blue) waypoints - start bottom-right, move towards top-left
const teamLaneWaypoints = {
    top: [
        new THREE.Vector3(60, 0, 60), // Spawn at Nexus
        new THREE.Vector3(10, 0, 60),
        new THREE.Vector3(10, 0, 10),
        new THREE.Vector3(-60, 0, 10),
        new THREE.Vector3(-60, 0, -60) // Near enemy base
    ],
    mid: [
        new THREE.Vector3(60, 0, 60), // Spawn at Nexus
        new THREE.Vector3(30, 0, 30),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(-30, 0, -30),
        new THREE.Vector3(-60, 0, -60) // Near enemy base
    ],
    bot: [
        new THREE.Vector3(60, 0, 60), // Spawn at Nexus
        new THREE.Vector3(60, 0, -10),
        new THREE.Vector3(10, 0, -10),
        new THREE.Vector3(-10, 0, -60),
        new THREE.Vector3(-60, 0, -60) // Near enemy base
    ],
};

// Enemy (Red) waypoints - start top-left, move towards bottom-right
const enemyLaneWaypoints = {
    top: [
        new THREE.Vector3(-60, 0, -60), // Spawn at Nexus
        new THREE.Vector3(-10, 0, -60),
        new THREE.Vector3(-10, 0, -10),
        new THREE.Vector3(60, 0, -10),
        new THREE.Vector3(60, 0, 60) // Near enemy base
    ],
    mid: [
        new THREE.Vector3(-60, 0, -60), // Spawn at Nexus
        new THREE.Vector3(-30, 0, -30),
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(30, 0, 30),
        new THREE.Vector3(60, 0, 60) // Near enemy base
    ],
    bot: [
        new THREE.Vector3(-60, 0, -60), // Spawn at Nexus
        new THREE.Vector3(-60, 0, 10),
        new THREE.Vector3(-10, 0, 10),
        new THREE.Vector3(10, 0, 60),
        new THREE.Vector3(60, 0, 60) // Near enemy base
    ],
};

function setupGame() {
    createMapFromSketch(scene);

    // Create Nexuses
    teamNexus = new Nexus(0x0000ff, 'Team Nexus');
    teamNexus.position.set(60, 3, 60); // Bottom-right corner
    scene.add(teamNexus);

    enemyNexus = new Nexus(0xff0000, 'Enemy Nexus');
    enemyNexus.position.set(-60, 3, -60); // Top-left corner
    scene.add(enemyNexus);

    // Create Fountains
    teamFountain = new Fountain(0x0000ff, 'Team Fountain');
    teamFountain.position.set(50, 2.5, 50);
    scene.add(teamFountain);

    enemyFountain = new Fountain(0xff0000, 'Enemy Fountain');
    enemyFountain.position.set(-50, 2.5, -50);
    scene.add(enemyFountain);

    // Create red towers
    const redTowerPositions = [
        { x: -60, z: -15 },
        { x: -60, z: 20 },
        { x: -60, z: 50 },
        { x: -15, z: -60 },
        { x: 20, z: -60 },
        { x: 50, z: -60 },
        { x: -60, z: 20 },
        { x: -60, z: 20 },
        { x: -60, z: 20 },
    ];
    redTowerPositions.forEach((pos, index) => {
        const towerName = `rt${index + 1}`;
        const tower = new Tower(0xff0000, towerName, towerName);
        tower.position.set(pos.x, 6, pos.z);
        enemyTowers.push(tower);
        scene.add(tower);
    });

    // Create Player
    player = new Player('Player');
    player.position.set(-40, 1.5 / 2, -40); // Start near team fountain
    scene.add(player);

    // Visualize waypoints for debugging
    visualizeWaypoints(scene, teamLaneWaypoints, enemyLaneWaypoints);

    // Minions
    spawnMinionWave();
    setInterval(spawnMinionWave, WAVE_SPAWN_INTERVAL);
}

function spawnMinionWave() {
    const lanes = ['top', 'mid', 'bot'];

    lanes.forEach(lane => {
        // Team minions (blue)
        if (teamLaneWaypoints[lane] && teamLaneWaypoints[lane].length > 0) {
            const teamMinion = new Minion(0x0000ff, `Team Minion ${lane}`, lane, teamLaneWaypoints[lane]);
            teamMinion.position.copy(teamLaneWaypoints[lane][0]);
            teamMinions.push(teamMinion);
            scene.add(teamMinion);
        }

        // Enemy minions (red)
        if (enemyLaneWaypoints[lane] && enemyLaneWaypoints[lane].length > 0) {
            const enemyMinion = new Minion(0xff0000, `Enemy Minion ${lane}`, lane, enemyLaneWaypoints[lane]);
            enemyMinion.position.copy(enemyLaneWaypoints[lane][0]);
            enemyMinions.push(enemyMinion);
            scene.add(enemyMinion);
        }
    });
}

function updateGame(deltaTime) {
    const time = Date.now();

    // Define target lists for this frame
    const enemyEntities = [enemyNexus, ...enemyTowers, ...enemyMinions];
    const teamEntities = [teamNexus, ...teamTowers, ...teamMinions];

    // Update all AI
    updatePlayerAI(deltaTime, time, enemyEntities);
    updateUnitAI(teamMinions, [player, ...enemyEntities], deltaTime, time);
    updateUnitAI(enemyMinions, [player, ...teamEntities], deltaTime, time);
    updateTowerAI(teamTowers, [player, ...enemyMinions], time);
    updateTowerAI(enemyTowers, [player, ...teamMinions], time);

    // Update UI elements
    updateHealthBars();
    updateTowerNumberLabels();
    updateWaypointLabels();

    // Fountain Healing
    healUnitsInFountain(teamFountain, [player, ...teamMinions, ...teamTowers], deltaTime, time);
    healUnitsInFountain(enemyFountain, [player, ...enemyMinions, ...enemyTowers], deltaTime, time);

    // Cleanup dead units from arrays and scene
    teamMinions = cleanupDead(teamMinions);
    enemyMinions = cleanupDead(enemyMinions);
    teamTowers = cleanupDead(teamTowers);
    enemyTowers = cleanupDead(enemyTowers);
}

function healUnitsInFountain(fountain, units, deltaTime, time) {
    if (!fountain.isAlive) return;

    units.forEach(unit => {
        if (unit.isAlive && unit.health < unit.maxHealth) {
            const distance = unit.position.distanceTo(fountain.position);
            if (distance <= fountain.healingRadius) {
                const healAmount = fountain.healingAmount * deltaTime; // Heal per second
                unit.health = Math.min(unit.maxHealth, unit.health + healAmount);
            }
        }
    });
}

function updatePlayerAI(deltaTime, time, possibleTargets) {
    if (!player.isAlive) return;

    if (player.target && player.target.isAlive) {
        const distance = player.position.distanceTo(player.target.position);
        if (distance > player.attackRange) {
            const direction = player.target.position.clone().sub(player.position).normalize();
            player.position.add(direction.multiplyScalar(player.speed * deltaTime));
            player.position.y = 1.5 / 2;
        } else {
            if (time - player.lastAttackTime > 1000 / player.attackSpeed) {
                player.lastAttackTime = time;
                player.target.takeDamage(player.damage);
            }
        }
    } else {
        if (moveTarget) {
            const distance = player.position.distanceTo(moveTarget);
            if (distance > 0.5) {
                const direction = moveTarget.clone().sub(player.position).normalize();
                player.position.add(direction.multiplyScalar(player.speed * deltaTime));
                player.position.y = 1.5 / 2;
            } else {
                moveTarget = null;
            }
        }
    }
}

function updateUnitAI(units, possibleTargets, deltaTime, time) {
    units.forEach(unit => {
        if (!unit.isAlive) return;

        // If unit has a target, handle combat logic
        if (unit.target && unit.target.isAlive) {
            const distance = unit.position.distanceTo(unit.target.position);
            if (distance > unit.attackRange) {
                const directionVec = unit.target.position.clone().sub(unit.position).normalize();
                unit.position.add(directionVec.multiplyScalar(unit.speed * deltaTime));
                unit.position.y = 0.5;
            } else {
                if (time - unit.lastAttackTime > 1000 / unit.attackSpeed) {
                    unit.lastAttackTime = time;
                    unit.target.takeDamage(unit.damage);
                }
            }
        } else {
            // No target, follow waypoints
            if (unit.currentWaypointIndex < unit.waypoints.length) {
                const targetWaypoint = unit.waypoints[unit.currentWaypointIndex];
                const distanceToWaypoint = unit.position.distanceTo(targetWaypoint);

                if (distanceToWaypoint < WAYPOINT_THRESHOLD) {
                    unit.currentWaypointIndex++;
                } else {
                    const directionVec = targetWaypoint.clone().sub(unit.position).normalize();
                    unit.position.add(directionVec.multiplyScalar(unit.speed * deltaTime));
                    unit.position.y = 0.5;
                }
            } else {
                // Minion reached end of path, attack nexus if alive
                // For now, just stop or attack closest enemy in base area
                // This part will need refinement for attacking the Nexus specifically
            }
        }
    });
}

function updateTowerAI(towers, possibleTargets, time) {
    towers.forEach(tower => {
        if (!tower.isAlive) return;

        if (!tower.target || !tower.target.isAlive) {
            const minions = possibleTargets.filter(t => t instanceof Minion);
            const playerTarget = possibleTargets.filter(t => t instanceof Player);
            const targets = [...minions, ...playerTarget];
            tower.target = findClosestTarget(tower, targets, tower.attackRange);
        }

        if (tower.target) {
            const distance = tower.position.distanceTo(tower.target.position);
            if (distance <= tower.attackRange) {
                if (time - tower.lastAttackTime > 1000 / tower.attackSpeed) {
                    tower.lastAttackTime = time;
                    tower.target.takeDamage(tower.damage);
                }
            } else {
                tower.target = null;
            }
        }
    });
}

function findClosestTarget(unit, possibleTargets, radius) {
    let closestTarget = null;
    let minDistance = radius;
    possibleTargets.forEach(pTarget => {
        if (pTarget.isAlive) {
            const distance = unit.position.distanceTo(pTarget.position);
            if (distance < minDistance) {
                minDistance = distance;
                closestTarget = pTarget;
            }
        }
    });
    return closestTarget;
}

function cleanupDead(units) {
    return units.filter(unit => {
        if (unit.isAlive) {
            return true;
        } else {
            scene.remove(unit);
            return false;
        }
    });
}
