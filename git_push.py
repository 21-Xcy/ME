#!/usr/bin/env python3
"""Stage all files, commit, and push to GitHub."""
import subprocess
import os

os.chdir(r"d:\21\VS Code\作品\个人网站")

# Stage all
subprocess.run(["git", "add", "-A"], check=True)
print("✓ Staged all files")

# Check staged
result = subprocess.run(["git", "diff", "--cached", "--name-only"], capture_output=True, text=True)
staged = result.stdout.strip().split("\n")
print(f"  -> {len(staged)} files staged")

# Commit
subprocess.run(["git", "commit", "-m", "chore: prepare for deployment - add gitignore, vercel/render configs"], check=True)
print("✓ Committed")

# Push
subprocess.run(["git", "push", "-u", "origin", "main"], check=True)
print("✓ Pushed to GitHub!")
