"""Build the desktop app, or open it in development mode with --dev."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"  # everything generated or desktop-related lives here
TAURI = BUILD / "src-tauri"
BINARIES = TAURI / "binaries"
BUNDLE = TAURI / "target" / "release" / "bundle"
DIST = BUILD / "dist"  # where the installers are copied to
INSTALLERS = (".dmg", ".msi", ".exe", ".deb", ".rpm", ".AppImage")


def build_backend(target):
    """Bundle the Python backend into one executable (Tauri's "sidecar")."""
    windows = []
    if sys.platform == "win32":
        # pywinpty has programs and libraries of its own, and tzdata is only data.
        windows = ["--collect-all", "winpty", "--collect-data", "tzdata"]
    subprocess.run(
        [
            sys.executable,
            "-m",
            "PyInstaller",
            "--onefile",
            "--noconfirm",
            # Tauri requires the platform suffix in the file name.
            "--name",
            f"vibeflow-backend-{target}",
            "--distpath",
            str(BINARIES),
            "--workpath",
            str(BUILD / "pyinstaller"),
            "--specpath",
            str(BUILD / "pyinstaller"),
            "--paths",
            str(ROOT),
            # uvicorn picks its WebSocket support by name at run time (the terminal of the flows),
            # so PyInstaller cannot see that it is needed.
            "--collect-submodules",
            "uvicorn",
            "--collect-submodules",
            "websockets",
            *windows,
            # The prompts are text files that the backend reads at run time.
            "--add-data",
            f"{ROOT / 'backend' / 'prompts'}{os.pathsep}backend/prompts",
            str(ROOT / "backend" / "server.py"),
        ],
        cwd=ROOT,
        check=True,
    )


def copy_installers():
    DIST.mkdir(parents=True, exist_ok=True)
    # Installers are one level down: bundle/dmg/, bundle/msi/, and so on.
    for file in BUNDLE.glob("*/*"):
        if file.is_file() and file.suffix in INSTALLERS:
            shutil.copy2(file, DIST / file.name)
            print(f"Installer: {DIST / file.name}")


def main():
    npm = shutil.which("npm")
    if npm is None:
        sys.exit("Error: npm was not found on PATH.")
    if not (ROOT / "node_modules").exists():
        sys.exit("Error: the Tauri CLI is missing. Run: npm install")
    if shutil.which("cargo") is None:
        sys.exit("Error: Rust was not found. Install it (see README.md) and open a new terminal.")

    # The Tauri project is not in the default place, so tell the CLI where it is.
    os.environ["TAURI_APP_PATH"] = str(TAURI)
    os.environ["TAURI_FRONTEND_PATH"] = str(ROOT / "frontend")

    target = subprocess.check_output(["rustc", "--print", "host-tuple"], text=True).strip()
    build_backend(target)

    if "--dev" in sys.argv[1:]:
        subprocess.run([npm, "run", "tauri", "dev"], cwd=ROOT, check=True)
        return

    shutil.rmtree(BUNDLE, ignore_errors=True)  # so that no old installer is copied
    subprocess.run([npm, "run", "tauri", "build"], cwd=ROOT, check=True)
    copy_installers()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
