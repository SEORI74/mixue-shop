#!/usr/bin/env node
/**
 * 项目自带的本地 MySQL 启动脚本（可选）。
 * 数据保存在 .local/mysql/data，默认只监听 127.0.0.1:3308，不会修改系统 MySQL。
 * 需要本机已经安装 MySQL 8.x；也可以用环境变量 MYSQLD_PATH 指定 mysqld。
 */
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stateDir = path.join(rootDir, '.local', 'mysql');
const dataDir = path.join(stateDir, 'data');
const pidFile = path.join(stateDir, 'mysqld.pid');
const logFile = path.join(rootDir, '.local', 'mysql.log');
const host = '127.0.0.1';
const isWindows = process.platform === 'win32';

function readDotEnv() {
  try {
    const text = fs.readFileSync(path.join(rootDir, '.env'), 'utf8');
    return Object.fromEntries(
      text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#') && line.includes('='))
        .map((line) => {
          const index = line.indexOf('=');
          return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
        })
    );
  } catch {
    return {};
  }
}

const dotenv = readDotEnv();
const port = Number(process.env.LOCAL_DB_PORT || dotenv.LOCAL_DB_PORT || 3308);
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  console.error('LOCAL_DB_PORT 需要是 1024 到 65535 之间的整数');
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findMysqld() {
  if (process.env.MYSQLD_PATH && fs.existsSync(process.env.MYSQLD_PATH)) return process.env.MYSQLD_PATH;
  const candidates = [];
  if (isWindows) {
    for (const base of ['C:/Program Files/MySQL', 'C:/Program Files (x86)/MySQL', 'D:/MySQL', 'E:/MySQL']) {
      if (!fs.existsSync(base)) continue;
      const versions = fs.readdirSync(base, { withFileTypes: true })
        .filter((item) => item.isDirectory())
        .map((item) => item.name)
        .sort()
        .reverse();
      for (const version of versions) candidates.push(path.join(base, version, 'bin', 'mysqld.exe'));
    }
  } else {
    candidates.push('/usr/sbin/mysqld', '/usr/local/mysql/bin/mysqld', '/opt/homebrew/opt/mysql/bin/mysqld');
    const which = spawnSync('which', ['mysqld'], { encoding: 'utf8' });
    if (which.status === 0) candidates.push(which.stdout.trim());
  }
  const found = candidates.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error('没有找到 mysqld，请安装 MySQL 8.x 或设置环境变量 MYSQLD_PATH');
  return found;
}

function portOpen() {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const finish = (result) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(800, () => finish(false));
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
  });
}

function readPid() {
  try {
    const pid = Number(fs.readFileSync(pidFile, 'utf8').trim());
    return Number.isInteger(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

function alive(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
}

async function waitUntil(check, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await check()) return true;
    await sleep(250);
  }
  return false;
}

function serverArgs(mysqld) {
  const baseDir = path.resolve(path.dirname(mysqld), '..');
  return [
    '--no-defaults',
    `--basedir=${baseDir}`,
    `--datadir=${dataDir}`,
    `--port=${port}`,
    `--bind-address=${host}`,
    '--mysqlx=OFF',
    '--skip-log-bin',
    '--performance-schema=OFF',
    '--character-set-server=utf8mb4',
    '--collation-server=utf8mb4_unicode_ci'
  ];
}

async function start() {
  if (await portOpen()) {
    const pid = readPid();
    if (pid && alive(pid)) {
      console.log(`项目 MySQL 已在运行：${host}:${port}（PID ${pid}）`);
    } else {
      console.error(`端口 ${port} 已被其他程序占用，请修改 .env 中的 LOCAL_DB_PORT 和 DB_PORT。`);
      process.exitCode = 1;
    }
    return;
  }

  const mysqld = findMysqld();
  const baseDir = path.resolve(path.dirname(mysqld), '..');
  fs.mkdirSync(stateDir, { recursive: true });
  fs.mkdirSync(path.join(rootDir, '.local'), { recursive: true });
  if (!fs.existsSync(path.join(dataDir, 'mysql'))) {
    fs.mkdirSync(dataDir, { recursive: true });
    console.log('首次使用，正在初始化项目专用 MySQL 数据目录...');
    const init = spawnSync(
      mysqld,
      ['--no-defaults', `--basedir=${baseDir}`, `--datadir=${dataDir}`, '--initialize-insecure', '--console'],
      { stdio: 'inherit', windowsHide: true }
    );
    if (init.error || init.status !== 0) {
      throw new Error('初始化 MySQL 数据目录失败，请查看上方输出');
    }
  }

  const logFd = fs.openSync(logFile, 'a');
  const child = spawn(mysqld, serverArgs(mysqld), {
    cwd: stateDir,
    detached: true,
    windowsHide: true,
    stdio: ['ignore', logFd, logFd]
  });
  fs.closeSync(logFd);
  if (!child.pid) throw new Error('MySQL 进程启动失败');
  fs.writeFileSync(pidFile, String(child.pid));
  child.unref();

  const ready = await waitUntil(async () => (await portOpen()) || !alive(child.pid), 30000);
  if (!ready || !(await portOpen())) {
    if (alive(child.pid)) process.kill(child.pid, 'SIGTERM');
    fs.rmSync(pidFile, { force: true });
    throw new Error(`MySQL 未能在 30 秒内就绪，请查看日志：${logFile}`);
  }
  console.log(`项目 MySQL 已启动：${host}:${port}（PID ${child.pid}）`);
  console.log(`数据目录：${dataDir}`);
  console.log('下一步：确认 .env 中 DB_PORT 与上面端口一致，然后执行 npm run db:init');
}

async function stop() {
  const pid = readPid();
  if (!pid || !alive(pid)) {
    fs.rmSync(pidFile, { force: true });
    if (await portOpen()) {
      console.error(`端口 ${port} 有服务在运行，但没有项目自己的 PID 记录，为避免误停其他程序不执行停止。`);
      process.exitCode = 1;
    } else {
      console.log(`项目 MySQL 当前未运行（端口 ${port} 无服务）。`);
    }
    return;
  }

  // 优先让 mysqladmin 正常关闭数据库，保护 InnoDB 数据。
  const mysqladmin = path.join(path.dirname(findMysqld()), isWindows ? 'mysqladmin.exe' : 'mysqladmin');
  if (fs.existsSync(mysqladmin)) {
    spawnSync(
      mysqladmin,
      ['--no-defaults', '--protocol=TCP', `--host=${host}`, `--port=${port}`, '--user=root', '--connect-timeout=5', 'shutdown'],
      { stdio: 'ignore', windowsHide: true }
    );
  }
  let stopped = await waitUntil(() => !alive(pid), 8000);
  if (!stopped) {
    process.kill(pid, 'SIGTERM');
    stopped = await waitUntil(() => !alive(pid), 5000);
  }
  if (!stopped) throw new Error(`未能停止 PID ${pid}，请手动检查`);
  fs.rmSync(pidFile, { force: true });
  console.log(`项目 MySQL 已停止（PID ${pid}），数据仍保留在 ${dataDir}`);
}

async function status() {
  const pid = readPid();
  if (await portOpen()) {
    console.log(`运行中：${host}:${port}${pid ? `（PID ${pid}）` : ''}`);
    console.log(`数据目录：${dataDir}`);
  } else {
    console.log(`未运行（端口 ${port}）。可执行：npm run db:local:start`);
  }
}

const command = (process.argv[2] || 'status').toLowerCase();
try {
  if (command === 'start') await start();
  else if (command === 'stop') await stop();
  else if (command === 'status') await status();
  else {
    console.error('用法：node scripts/local-db.mjs <start|stop|status>');
    process.exitCode = 1;
  }
} catch (error) {
  console.error(`[项目 MySQL] ${error.message}`);
  process.exitCode = 1;
}
