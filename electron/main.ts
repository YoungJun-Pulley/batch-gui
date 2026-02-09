import { app, BrowserWindow, ipcMain } from 'electron';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const isDev = process.env.NODE_ENV === 'development';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

ipcMain.handle('load-jobs', async () => {
  try {
    const configPath = isDev
      ? path.join(__dirname, '../resources/jobs.json')
      : path.join(process.resourcesPath, 'jobs.json');
    
    const data = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to load jobs.json:', error);
    throw error;
  }
});

// Execute batch job
ipcMain.handle('execute-job', async (event, { profile, jobName, params }) => {
  return new Promise((resolve, reject) => {
    try {
      const jarPath = isDev
        ? path.join(__dirname, '../resources/pulley-batch.jar')
        : path.join(process.resourcesPath, 'pulley-batch.jar');

      if (!fs.existsSync(jarPath)) {
        reject(new Error(`JAR file not found: ${jarPath}`));
        return;
      }

      // Build command arguments
      const args = [
        '-jar',
        jarPath,
        `--spring.profiles.active=${profile}`,
        `--job=${jobName}`,
      ];

      // Add parameters
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          args.push(`--${key}=${value}`);
        }
      });

      console.log('Executing:', 'java', args.join(' '));

      const child = spawn('java', args);

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (data) => {
        const chunk = data.toString();
        stdout += chunk;
        console.log(chunk);
        if (mainWindow) {
          mainWindow.webContents.send('log-data', chunk);
        }
      });

      child.stderr.on('data', (data) => {
        const chunk = data.toString();
        stderr += chunk;
        console.error(chunk);
        if (mainWindow) {
          mainWindow.webContents.send('log-data', chunk);
        }
      });

      child.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true, stdout, stderr });
        } else {
          reject(new Error(`Process exited with code ${code}\n${stderr}`));
        }
      });

      child.on('error', (error) => {
        reject(new Error(`Failed to start process: ${error.message}`));
      });
    } catch (error) {
      reject(error);
    }
  });
});
