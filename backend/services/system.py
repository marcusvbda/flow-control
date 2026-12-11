"""Things that only the operating system knows: standard folders and native dialogs."""

import os
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

PICK_PROMPT = "Choose your workspace folder"
WORKSPACE_NAME = "VibeFlow"


class PickerUnavailable(Exception):
    """The system has no way to show a folder picker."""


class TerminalUnavailable(Exception):
    """The system has no terminal that can be opened."""


def documents_dir() -> Path:
    """The Documents folder of the user, wherever the system keeps it."""
    folder = _system_documents_dir() or Path.home() / "Documents"
    # A missing folder is useless as a default, so fall back to the home folder.
    return folder if folder.is_dir() else Path.home()


def default_workspace_dir() -> Path:
    """Where the workspace goes unless the user chooses another folder. It may not exist yet."""
    return documents_dir() / WORKSPACE_NAME


def _system_documents_dir() -> Path | None:
    if sys.platform == "win32":
        return _windows_documents_dir()
    if sys.platform.startswith("linux"):
        # Follows XDG_DOCUMENTS_DIR from user-dirs.dirs, which can be translated or moved.
        if xdg_user_dir := shutil.which("xdg-user-dir"):
            result = subprocess.run(
                [xdg_user_dir, "DOCUMENTS"], capture_output=True, text=True, check=False
            )
            if result.returncode == 0 and result.stdout.strip():
                return Path(result.stdout.strip())
    # macOS always keeps it at ~/Documents.
    return None


def _windows_documents_dir() -> Path | None:
    # SHGetKnownFolderPath knows when Documents was moved (OneDrive, another drive).
    import ctypes
    from ctypes import wintypes

    class GUID(ctypes.Structure):
        _fields_ = [
            ("Data1", wintypes.DWORD),
            ("Data2", wintypes.WORD),
            ("Data3", wintypes.WORD),
            ("Data4", ctypes.c_ubyte * 8),
        ]

    # FOLDERID_Documents
    folder_id = GUID(
        0xFDD39AD0,
        0x238F,
        0x46AF,
        (ctypes.c_ubyte * 8)(0xAD, 0xB4, 0x6C, 0x85, 0x48, 0x03, 0x69, 0xC7),
    )
    buffer = ctypes.c_wchar_p()
    shell32, ole32 = ctypes.windll.shell32, ctypes.windll.ole32
    try:
        if (
            shell32.SHGetKnownFolderPath(ctypes.byref(folder_id), 0, None, ctypes.byref(buffer))
            != 0
        ):
            return None
        return Path(buffer.value)
    finally:
        ole32.CoTaskMemFree(buffer)


def pick_directory(initial: str | None = None) -> Path | None:
    """Show the native folder picker. Return None if the user cancels it.

    The picker starts at "initial", or at the closest existing folder above it (the default
    workspace does not exist until it is saved). Blocks until the dialog is closed. Raises
    PickerUnavailable if the system has no picker.
    """
    start = Path(initial).expanduser() if initial else None
    while start and not start.is_dir() and start != start.parent:
        start = start.parent
    if start and not start.is_dir():
        start = None
    if sys.platform == "darwin":
        output = _pick_macos(start)
    elif sys.platform == "win32":
        output = _pick_windows(start)
    else:
        output = _pick_linux(start)
    return Path(output) if output else None


def _run(command: list[str], env: dict[str, str] | None = None) -> str:
    # A non-zero exit code is how these dialogs report "cancelled".
    result = subprocess.run(
        command, capture_output=True, text=True, encoding="utf-8", check=False, env=env
    )
    return result.stdout.strip() if result.returncode == 0 else ""


def _pick_macos(start: Path | None) -> str:
    # The values go in as arguments, never inside the script text.
    script = [
        "on run argv",
        "if (count of argv) > 1 then",
        (
            "return POSIX path of (choose folder with prompt (item 1 of argv)"
            " default location (POSIX file (item 2 of argv)))"
        ),
        "end if",
        "return POSIX path of (choose folder with prompt (item 1 of argv))",
        "end run",
    ]
    command = ["osascript"]
    for line in script:
        command += ["-e", line]
    command.append(PICK_PROMPT)
    if start:
        command.append(str(start))
    path = _run(command)
    # POSIX path of a folder ends with "/".
    return path.rstrip("/") or path


def _pick_windows(start: Path | None) -> str:
    script = (
        "[Console]::OutputEncoding = [Text.Encoding]::UTF8;"
        "Add-Type -AssemblyName System.Windows.Forms;"
        "$d = New-Object System.Windows.Forms.FolderBrowserDialog;"
        f"$d.Description = '{PICK_PROMPT}';"
        "if ($env:VIBEFLOW_PICK_START) { $d.SelectedPath = $env:VIBEFLOW_PICK_START };"
        "if ($d.ShowDialog() -eq 'OK') { [Console]::Out.Write($d.SelectedPath) }"
    )
    env = {**os.environ, "VIBEFLOW_PICK_START": str(start) if start else ""}
    return _run(["powershell", "-NoProfile", "-STA", "-Command", script], env)


def _pick_linux(start: Path | None) -> str:
    folder = f"{start}/" if start else ""
    if zenity := shutil.which("zenity"):
        return _run(
            [
                zenity,
                "--file-selection",
                "--directory",
                f"--title={PICK_PROMPT}",
                f"--filename={folder}",
            ]
        )
    if kdialog := shutil.which("kdialog"):
        return _run(
            [kdialog, "--getexistingdirectory", folder or str(Path.home()), "--title", PICK_PROMPT]
        )
    raise PickerUnavailable("Install zenity or kdialog to choose a folder.")


# An interactive shell loads the whole configuration, which can take a while.
ALIAS_CHECK_TIMEOUT = 15  # seconds


def _ask_shell(alias: str) -> subprocess.CompletedProcess[str] | None:
    """Ask the terminal of the user what this command is. None if the shell cannot be run.

    Aliases live in the configuration of the shell (.zshrc, .bashrc...), so a plain PATH
    search is not enough: the question goes to the shell of the user, started like a terminal.
    The alias is never part of the script text. It always goes in as an argument or variable.
    """
    if sys.platform == "win32":
        command = [
            "powershell",
            "-NoLogo",
            "-Command",
            (
                "if (Get-Command -Name $env:VIBEFLOW_ALIAS -ErrorAction SilentlyContinue)"
                " { exit 0 } else { exit 1 }"
            ),
        ]
    else:
        shell = os.environ.get("SHELL") or ("/bin/zsh" if sys.platform == "darwin" else "/bin/bash")
        # In fish "$1" does not exist and "type" is how to ask. The others share "command -v".
        script = "type -q -- $argv[1]" if Path(shell).name == "fish" else 'command -v -- "$1"'
        # "-l -i": login and interactive, like a new terminal window. Aliases need the second one.
        command = [shell, "-l", "-i", "-c", script, "vibeflow", alias]
    try:
        result = subprocess.run(
            command,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            errors="replace",
            env={**os.environ, "VIBEFLOW_ALIAS": alias},
            timeout=ALIAS_CHECK_TIMEOUT,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    return result


def alias_works(alias: str) -> bool:
    """Whether the terminal of the user knows this command (program, alias or function)."""
    result = _ask_shell(alias)
    return result is not None and result.returncode == 0


def alias_output(alias: str, arguments: str, timeout: int = 60) -> str:
    """Run the alias in the terminal of the user, with the arguments, and return what it prints.

    "arguments" is text written by this program (such as "-p /usage"), never by the user: it
    goes into the script text. The alias is validated and goes in as an argument or variable.
    """
    if sys.platform == "win32":
        command = [
            "powershell",
            "-NoLogo",
            "-Command",
            f'Invoke-Expression "$env:VIBEFLOW_ALIAS {arguments}"',
        ]
    else:
        shell = os.environ.get("SHELL") or ("/bin/zsh" if sys.platform == "darwin" else "/bin/bash")
        # "eval" so that the shell expands the alias, which a quoted "$1" would not.
        script = (
            f"eval $argv[1] {arguments}" if Path(shell).name == "fish" else f'eval "$1 {arguments}"'
        )
        command = [shell, "-l", "-i", "-c", script, "vibeflow", alias]
    try:
        result = subprocess.run(
            command,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            errors="replace",
            env={**os.environ, "VIBEFLOW_ALIAS": alias},
            timeout=timeout,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return ""
    return result.stdout if result.returncode == 0 else ""


def alias_definition(alias: str) -> str:
    """What the terminal says the command is, such as "alias x='A=1 claude'". Empty if unknown."""
    result = _ask_shell(alias)
    return result.stdout if result is not None and result.returncode == 0 else ""


def shell_command(alias: str | None = None) -> list[str]:
    """The shell of the user, as a new terminal window starts it. With an alias, it runs it first,
    and the shell stays open after it ends.

    The alias must already be validated: it only has letters, numbers, "-", "_" and ".".
    """
    if sys.platform == "win32":
        shell = ["powershell", "-NoLogo"]
        return [*shell, "-NoExit", "-Command", alias] if alias else shell
    shell = os.environ.get("SHELL") or ("/bin/zsh" if sys.platform == "darwin" else "/bin/bash")
    if not alias:
        return [shell, "-l", "-i"]
    # Then a new shell takes the place of this one.
    script = f"{alias}; exec {shlex.quote(shell)} -l -i"
    if Path(shell).name != "fish":
        # Without this, Ctrl+C on the program would also end the shell, and the terminal with it.
        script = f"trap : INT; {script}"
    # "-i" so that the alias of the user is known.
    return [shell, "-l", "-i", "-c", script]


def interactive_shell_command(alias: str, arguments: list[str]) -> list[str]:
    """The command that runs the alias with the arguments in the interactive shell of the user,
    so that the alias works as it does in their terminal.

    Nothing that the arguments hold (spaces, quotes, "$") is ever run or changed: on macOS and
    Linux they go as arguments of the shell, never inside the script text, and on Windows each one
    is a quoted text of PowerShell. On Windows they must not have double quotes, which the
    PowerShell of the system does not pass on to programs.
    """
    if sys.platform == "win32":
        call = " ".join(["&", *(_powershell_quote(part) for part in [alias, *arguments])])
        # The profile of the user is loaded (no "-NoProfile"): the aliases are there.
        script = f"{call}; exit $(if ($null -eq $LASTEXITCODE) {{ 1 }} else {{ $LASTEXITCODE }})"
        return ["powershell", "-NoLogo", "-Command", script]
    shell = os.environ.get("SHELL") or ("/bin/zsh" if sys.platform == "darwin" else "/bin/bash")
    if Path(shell).name == "fish":
        script = "eval $argv[1] (string escape -- $argv[2..-1])"
    else:
        script = 'eval "$0 \\"\\$@\\""'
    return [shell, "-l", "-i", "-c", script, alias, *arguments]


def _powershell_quote(text: str) -> str:
    # PowerShell also takes the curly quotes as single quotes.
    return "'" + re.sub("(['\u2018\u2019\u201a\u201b])", r"\1\1", text) + "'"
