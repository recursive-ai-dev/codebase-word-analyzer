# codebase-word-analyzer

Scans a codebase and returns the most frequently occurring meaningful words — each with its total count across the entire codebase and the file it appears in most.

Designed to give an LLM a quick semantic overview of a project using ~1/20th the tokens of the full source.

## Usage

### Python API

```python
from word_freq import WordFreq

analyzer = WordFreq()
results = analyzer.scan("/path/to/codebase", top_n=20)

for r in results:
    print(f'Word:     {r["word"]}')
    print(f'Script:   {r["script"]}')
    print(f'Codebase: {r["codebase"]}')
    print()
```

### TUI

Run the interactive terminal UI:

```bash
python tui.py
```

It prompts for the target directory and top-N count, prints results to the terminal, and automatically exports a markdown file to `logs/codebase-words-<timestamp>.md`.

### Output

```
Word:     violations
Script:   arch_linter.py
Codebase: 6

Word:     current_memory
Script:   memory_manager.py
Codebase: 5
```

Each entry shows:
- **Word** — a meaningful word from the codebase (common English and programming stop words are filtered out)
- **Script** — the file where this word appears most frequently
- **Codebase** — total occurrences across the entire codebase

## How it works

1. Recursively walks all text files (skips binaries and dotfiles)
2. Extracts word tokens using regex `\b[a-zA-Z_]\w*\b`
3. Filters out a comprehensive list of ~400 common English and programming stop words
4. Counts occurrences per word across the codebase and per file
5. Returns the top N words sorted by frequency

## Files

| File | Description |
|------|-------------|
| `word_freq.py` | Python implementation |
| `word_freq.ts` | TypeScript implementation |
| `word_freq.json` | Tool metadata and config |
| `tui.py` | Interactive terminal UI with markdown export |

## License

MIT
