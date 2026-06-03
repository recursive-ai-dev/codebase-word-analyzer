import os
import sys
import shutil
from datetime import datetime
from pathlib import Path

from word_freq import WordFreq


GREEN = "\033[92m"
CYAN = "\033[96m"
YELLOW = "\033[93m"
DIM = "\033[2m"
BOLD = "\033[1m"
RESET = "\033[0m"
CLEAR = "\033[2J\033[H"


def term_width() -> int:
    return shutil.get_terminal_size().columns


def print_header():
    width = term_width()
    print(CLEAR, end="")
    print(f"{CYAN}{'─' * width}{RESET}")
    print(f"{CYAN}{BOLD}{'CODEBASE WORD ANALYZER':^{width}}{RESET}")
    print(f"{DIM}{'Scans a codebase for the most frequent meaningful words':^{width}}{RESET}")
    print(f"{CYAN}{'─' * width}{RESET}")
    print()


def prompt_input(label: str, default: str = "") -> str:
    if default:
        prompt = f"  {label} [{DIM}{default}{RESET}]: "
    else:
        prompt = f"  {label}: "
    val = input(prompt).strip()
    return val if val else default


def print_results(results: list[dict], elapsed: float):
    print(f"\n  {BOLD}Results:{RESET}  ({len(results)} words, {elapsed:.2f}s)\n")
    for r in results:
        w = r["word"]
        s = r["script"]
        c = r["codebase"]
        print(f"    {YELLOW}Word:{RESET}     {w}")
        print(f"    {YELLOW}Script:{RESET}   {s}")
        print(f"    {YELLOW}Codebase:{RESET} {c}")
        print()


def export_markdown(results: list[dict], target_dir: str, elapsed: float) -> str:
    log_dir = Path("logs")
    log_dir.mkdir(exist_ok=True)

    ts = datetime.now().strftime("%Y-%m-%d-%H%M%S")
    path = log_dir / f"codebase-words-{ts}.md"

    with open(path, "w") as f:
        f.write(f"# Codebase Word Analysis\n\n")
        f.write(f"**Target:** `{target_dir}`  \n")
        f.write(f"**Top:** {len(results)} words  \n")
        f.write(f"**Duration:** {elapsed:.2f}s  \n")
        f.write(f"**Generated:** {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n")
        f.write(f"| Word | Codebase | Script |\n")
        f.write(f"|------|----------|--------|\n")
        for r in results:
            f.write(f"| {r['word']} | {r['codebase']} | {r['script']} |\n")
        f.write(f"\n---\n*Analyzed by codebase-word-analyzer*\n")

    return str(path.resolve())


def main():
    print_header()

    target = prompt_input("Target directory", os.getcwd())
    if not os.path.isdir(target):
        print(f"\n  {RED if 'RED' in dir() else ''}Error: directory not found{RESET}")
        sys.exit(1)

    top_n_str = prompt_input("Top N words", "20")
    try:
        top_n = max(1, int(top_n_str))
    except ValueError:
        top_n = 20

    wf = WordFreq()
    import time
    start = time.time()
    results = wf.scan(target, top_n=top_n)
    elapsed = time.time() - start

    if not results:
        print(f"\n  No words found.")
        sys.exit(0)

    print_results(results, elapsed)
    md_path = export_markdown(results, target, elapsed)
    print(f"  {GREEN}Exported:{RESET} {md_path}\n")


if __name__ == "__main__":
    main()
