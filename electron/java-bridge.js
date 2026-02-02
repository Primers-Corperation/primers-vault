const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * BRIDGE TO JAVA CORE
 * 
 * Attempts to launch the heavy VaultCore.jar for stability tasks.
 * Returns a promise that resolves when the core is "ready" or rejects if unavailable.
 */
function initJavaCore() {
    return new Promise((resolve, reject) => {
        // Path to compiled class or jar. 
        // For this demo, we assume the user has compiled VaultCore.java to a class file
        // located in ../java-core/bin or similar.

        // Check if java exists
        const javaProcess = spawn('java', ['-version']);

        javaProcess.on('error', (err) => {
            console.log("Java Bridge: Java not found. Running in JS-Only mode.");
            resolve(false); // Resolve false means "Java not active"
        });

        javaProcess.on('close', (code) => {
            if (code === 0) {
                // Java is present. Now check if our Heavy Core is available.
                const corePath = path.join(__dirname, '../java-core/src/com/primers/vault/VaultCore.java');
                if (fs.existsSync(corePath)) {
                    console.log("Java Bridge: Runtime detected & Core Source found.");
                    resolve(true);
                } else {
                    console.log("Java Bridge: Java found but Core missing.");
                    resolve(false);
                }
            } else {
                resolve(false);
            }
        });
    });
}

module.exports = { initJavaCore };
