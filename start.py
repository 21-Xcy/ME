#!/usr/bin/env python3
"""
肖程远个人网站 — 一键启动脚本

同时启动后端 (FastAPI :8002) 和 前端 (Vite :5173) 开发服务器。
"""

import os
import sys
import subprocess
import time
import signal
import atexit

# 获取项目根目录
ROOT = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT, "backend")
FRONTEND_DIR = os.path.join(ROOT, "frontend")

# 存储子进程，退出时清理
processes = []


def kill_all():
    """退出时清理所有子进程"""
    for p in processes:
        if p.poll() is None:
            p.terminate()
            try:
                p.wait(timeout=3)
            except subprocess.TimeoutExpired:
                p.kill()


def print_banner():
    print()
    print("=" * 50)
    print("    肖程远个人网站 — 一键启动")
    print("=" * 50)
    print()


def print_urls():
    print()
    print("=" * 50)
    print("  前台：http://localhost:5173")
    print("  后台：http://localhost:5173/admin/login")
    print("  管理员：admin / admin123")
    print("=" * 50)
    print()
    print("  按 Ctrl+C 停止所有服务")
    print()


def find_free_port(start=5173):
    """找可用端口（从 start 开始尝试）"""
    import socket
    for port in range(start, start + 10):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return start  # 都连不上就用起始端口


def start_backend():
    """启动后端 FastAPI 服务"""
    print("[1/3] 启动后端 (FastAPI :8002)...")

    venv_python = None
    # 尝试常见的 venv 路径
    for venv_path in [
        os.path.join(BACKEND_DIR, ".venv", "Scripts", "python.exe"),
        os.path.join(BACKEND_DIR, ".venv", "bin", "python"),
        os.path.join(BACKEND_DIR, "venv", "Scripts", "python.exe"),
        os.path.join(BACKEND_DIR, "venv", "bin", "python"),
    ]:
        if os.path.exists(venv_path):
            venv_python = venv_path
            break

    python_cmd = venv_python or sys.executable

    proc = subprocess.Popen(
        [python_cmd, "-m", "uvicorn", "main:app",
         "--host", "127.0.0.1", "--port", "8002", "--reload"],
        cwd=BACKEND_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0,
    )
    processes.append(proc)
    print("    ✓ 后端进程已启动")
    return proc


def start_frontend():
    """启动前端 Vite 服务"""
    print("[2/3] 启动前端 (Vite :5173)...")

    port = find_free_port(5173)
    npm = "npx.cmd" if sys.platform == "win32" else "npx"

    proc = subprocess.Popen(
        [npm, "vite", "--port", str(port), "--strictPort"],
        cwd=FRONTEND_DIR,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        creationflags=subprocess.CREATE_NEW_PROCESS_GROUP if sys.platform == "win32" else 0,
    )
    processes.append(proc)
    print(f"    ✓ 前端进程已启动 (端口: {port})")
    return proc


def wait_for_ready(proc, keyword="Uvicorn running", timeout=15):
    """等待进程输出特定关键字"""
    start = time.time()
    while time.time() - start < timeout:
        if proc.poll() is not None:
            return False
        if hasattr(proc, 'stdout') and proc.stdout:
            line = proc.stdout.readline()
            if keyword in line:
                return True
        time.sleep(0.1)
    return False


def main():
    print_banner()

    # 启动后端
    backend = start_backend()
    time.sleep(3)  # 给后端一些启动时间

    # 启动前端
    frontend = start_frontend()
    time.sleep(3)

    print("[3/3] 启动完成！")
    print_urls()

    try:
        # 保持运行，直到 Ctrl+C
        while True:
            time.sleep(1)
            # 检查进程是否还活着
            if backend.poll() is not None:
                print("\n[!] 后端进程意外退出，正在关闭...")
                break
            if frontend.poll() is not None:
                print("\n[!] 前端进程意外退出，正在关闭...")
                break
    except KeyboardInterrupt:
        print("\n正在关闭服务...")
    finally:
        kill_all()
        print("所有服务已停止。")


if __name__ == "__main__":
    atexit.register(kill_all)
    main()
