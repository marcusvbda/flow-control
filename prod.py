"""Build the desktop app, or open it in development mode with --dev."""

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FRONTEND = ROOT / "frontend"
BINARIES = FRONTEND / "src-tauri" / "binaries"


def build_backend(target):
    """Bundle the Python backend into one executable (Tauri's "sidecar")."""
    subprocess.run(
        [sys.executable, "-m", "PyInstaller", "--onefile", "--noconfirm",
         # Tauri requires the platform suffix in the file name.
         "--name", f"flowcontrol-backend-{target}",
         "--distpath", str(BINARIES),
         "--workpath", str(ROOT / "build"),
         "--specpath", str(ROOT / "build"),
         "--paths", str(ROOT),
         str(ROOT / "backend" / "server.py")],
        cwd=ROOT,
        check=True,
    )


def main():
    npm = shutil.which("npm")
    if npm is None:
        sys.exit("Error: npm was not found on PATH.")
    if shutil.which("cargo") is None:
        sys.exit("Error: Rust was not found. Install it (see README.md) and open a new terminal.")

    target = subprocess.check_output(["rustc", "--print", "host-tuple"], text=True).strip()
    build_backend(target)

    command = "dev" if "--dev" in sys.argv[1:] else "build"
    subprocess.run([npm, "run", "tauri", command], cwd=FRONTEND, check=True)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(130)
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
