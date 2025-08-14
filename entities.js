// Classes for Player, Minion, Tower, etc.

// A base class for all game objects to share common properties
class Entity extends THREE.Object3D {
    constructor(geometry, material, name, stats) {
        super();
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.name = name;
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.add(this.mesh);

        // Combat and general stats
        this.maxHealth = stats.health || 100;
        this.health = this.maxHealth;
        this.damage = stats.damage || 0;
        this.speed = stats.speed || 0;
        this.attackRange = stats.attackRange || 1;
        this.attackSpeed = stats.attackSpeed || 1; // attacks per second
        this.lastAttackTime = 0;
        this.target = null;
        this.isAlive = true;

        // Health bar UI
        this.healthBar = createHealthBar(this);
    }

    takeDamage(amount) {
        this.health -= amount;
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
            this.dispose(); // Clean up when dead
        }
    }

    dispose() {
        // Remove mesh from scene (handled by cleanupDead in game.js, but good practice)
        // scene.remove(this);
        // Remove health bar from DOM
        if (this.healthBar && this.healthBar.parentNode) {
            this.healthBar.parentNode.removeChild(this.healthBar);
        }
    }
}

// The main base structure for each team
class Nexus extends Entity {
    constructor(color, name) {
        const geometry = new THREE.CylinderGeometry(4, 4, 6, 16);
        const material = new THREE.MeshStandardMaterial({ color: color });
        super(geometry, material, name, { health: 2000 });
    }
}

// The player-controlled character
class Player extends Entity {
    constructor(name) {
        const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5);
        const material = new THREE.MeshStandardMaterial({ color: 0xeeeeee });
        super(geometry, material, name, {
            health: 100,
            damage: 10,
            speed: 5,
            attackRange: 3,
            attackSpeed: 1.5
        });
    }
}

// AI-controlled units that march down the lane
class Minion extends Entity {
    constructor(color, name, lane, waypoints) {
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshStandardMaterial({ color: color });
        super(geometry, material, name, {
            health: 50,
            damage: 5,
            speed: 3,
            attackRange: 2,
            attackSpeed: 1
        });
        this.lane = lane;
        this.waypoints = waypoints;
        this.currentWaypointIndex = 0;
    }
}

// Defensive structures that guard the lane
class Tower extends Entity {
    constructor(color, name, number) {
        const geometry = new THREE.CylinderGeometry(2, 2.5, 12, 8);
        const material = new THREE.MeshStandardMaterial({ color: color });
        super(geometry, material, name, {
            health: 500,
            damage: 25, // High damage
            speed: 0, // Stationary
            attackRange: 15, // Long range
            attackSpeed: 1.2
        });
        this.numberLabel = createTowerNumberLabel(this, number);
    }
}

// Healing structure at the base
class Fountain extends Entity {
    constructor(color, name) {
        const geometry = new THREE.BoxGeometry(5, 5, 5); // A simple cube for now
        const material = new THREE.MeshStandardMaterial({ color: color });
        super(geometry, material, name, { health: 1000000 }); // Very high health, effectively immortal
        this.healingRadius = 15;
        this.healingAmount = 10; // Health per second
        this.lastHealTime = 0;
    }
}