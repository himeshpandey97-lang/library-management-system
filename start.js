const { spawn } = require('child_process');
const path = require('path');

console.log('==================================================');
console.log('  ATHENA LIBRARY PORTAL - STARTING BOTH SERVERS   ');
console.log('==================================================\n');

// Helper to spawn processes and prefix logs
const startProcess = (name, command, args, cwd, colorCode) => {
  const processInstance = spawn(command, args, {
    cwd,
    shell: true,
    env: { ...process.env, FORCE_COLOR: 'true' }
  });

  processInstance.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line) {
        console.log(`\x1b[${colorCode}m[${name}]\x1b[0m ${line}`);
      }
    });
  });

  processInstance.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line) {
        console.error(`\x1b[31m[${name} ERROR]\x1b[0m ${line}`);
      }
    });
  });

  processInstance.on('close', (code) => {
    console.log(`[${name}] process exited with code ${code}`);
  });

  return processInstance;
};

// Start Backend on Port 5000 (Color: Cyan - 36m)
const backendDir = path.join(__dirname, 'backend');
console.log('[System] Launching Backend API Server on Port 5000...');
const backendProcess = startProcess('Backend', 'npm', ['run', 'dev'], backendDir, '36');

// Start Frontend on Port 5173 (Color: Magenta - 35m)
const frontendDir = path.join(__dirname, 'frontend');
console.log('[System] Launching Frontend React App on Port 5173...');
const frontendProcess = startProcess('Frontend', 'npm', ['run', 'dev'], frontendDir, '35');

// Handle graceful termination (Ctrl+C)
const handleExit = () => {
  console.log('\n[System] Shutting down servers...');
  backendProcess.kill();
  frontendProcess.kill();
  process.exit();
};

process.on('SIGINT', handleExit);
process.on('SIGTERM', handleExit);
process.on('exit', () => {
  backendProcess.kill();
  frontendProcess.kill();
});
