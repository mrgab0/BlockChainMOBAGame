// Main entry point of the game

window.onload = () => {
    console.log("Game loading...");
    initScene();
    setupGame();
    initControls();
    animate();
    console.log("Game started!");
};