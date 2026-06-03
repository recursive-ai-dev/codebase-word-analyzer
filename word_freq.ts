import * as fs from 'fs';
import * as path from 'path';

const BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.ico',
  '.woff', '.woff2', '.ttf', '.eot', '.otf',
  '.mp3', '.mp4', '.avi', '.mov', '.mkv',
  '.zip', '.tar', '.gz', '.bz2', '.7z', '.rar',
  '.pdf', '.doc', '.docx', '.xls', '.xlsx',
  '.exe', '.dll', '.so', '.dylib', '.bin',
  '.pyc', '.pyo', '.pyd', '.whl',
  '.node', '.o', '.a', '.lib', '.obj',
]);

const STOP_WORDS = new Set([
  // English stop words
  'a', 'an', 'the', 'this', 'that', 'these', 'those',
  'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing',
  'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can',
  'i', 'me', 'my', 'myself', 'we', 'us', 'our', 'ours',
  'you', 'your', 'yours', 'he', 'him', 'his', 'she', 'her', 'hers', 'it', 'its',
  'they', 'them', 'their', 'theirs',
  'what', 'which', 'who', 'whom', 'whose', 'why', 'how',
  'and', 'but', 'or', 'nor', 'not', 'so', 'yet', 'both', 'either', 'neither',
  'if', 'then', 'else', 'when', 'where', 'while',
  'in', 'of', 'to', 'for', 'with', 'by', 'at', 'from', 'as', 'into', 'through',
  'during', 'before', 'after', 'above', 'below', 'between', 'under',
  'about', 'against', 'without', 'within', 'along',
  'up', 'down', 'out', 'off', 'over', 'again', 'further',
  'once', 'here', 'there', 'all', 'each', 'every', 'both', 'few', 'more',
  'most', 'other', 'some', 'such', 'no', 'nor', 'only', 'own', 'same',
  'than', 'too', 'very', 'just', 'because', 'also',
  'any', 'many', 'much',
  // Common programming keywords (cross-language)
  'abstract', 'and', 'as', 'assert', 'async', 'await',
  'break', 'byte',
  'case', 'catch', 'class', 'const', 'continue',
  'def', 'default', 'delegate', 'delete', 'do',
  'elif', 'else', 'enum', 'event', 'except', 'explicit', 'export', 'extends', 'extern',
  'false', 'finally', 'fixed', 'float', 'for', 'foreach', 'from', 'function',
  'get', 'global', 'goto',
  'if', 'implements', 'import', 'in', 'inherited', 'instanceof', 'int', 'interface', 'internal', 'is',
  'lambda', 'let', 'lock',
  'module', 'mutable',
  'namespace', 'new', 'nil', 'none', 'not', 'null',
  'of', 'operator', 'or', 'out', 'override',
  'params', 'partial', 'private', 'protected', 'public',
  'pass', 'raise', 'readonly', 'record', 'ref', 'register', 'repeat', 'require', 'return',
  'sealed', 'select', 'set', 'shl', 'shr', 'sizeof', 'static', 'strictfp', 'struct', 'super', 'switch', 'synchronized',
  'then', 'this', 'throw', 'throws', 'transient', 'true', 'try', 'type', 'typeof',
  'unchecked', 'use',
  'var', 'void', 'volatile',
  'when', 'while', 'with', 'yield',
  // Built-in/common types & identifiers
  'bool', 'boolean', 'byte', 'char', 'double', 'int', 'integer', 'long', 'short', 'signed', 'unsigned',
  'string', 'str', 'void', 'object', 'list', 'dict', 'tuple', 'set', 'map', 'array',
  'self', 'base', 'value', 'key', 'index', 'length', 'size', 'count', 'name', 'type',
  'args', 'kwargs', 'val', 'var', 'ptr', 'ref',
  'err', 'error', 'exception', 'result',
  'callback', 'promise', 'await', 'async',
  'config', 'conf', 'data', 'info', 'log', 'logger',
  'ctx', 'context', 'env', 'tmp', 'temp',
  'true', 'false', 'yes', 'no', 'ok',
  'add', 'remove', 'update', 'delete', 'create', 'insert',
  'get', 'set', 'has', 'find', 'search', 'sort',
  'init', 'main', 'run', 'exec', 'execute', 'load', 'save',
  'import', 'export', 'include',
  'param', 'params', 'argument', 'arguments', 'parameter', 'parameters',
  'src', 'source', 'dest', 'destination', 'target',
  'file', 'files', 'dir', 'dirs', 'directory', 'path',
  'line', 'col', 'row', 'num', 'min', 'max', 'avg', 'sum', 'total',
  'opt', 'options', 'opts', 'flag', 'flags',
  'msg', 'message', 'str', 'buf', 'buffer',
  'prev', 'next', 'cur', 'curr', 'current',
  'tmp', 'temp', 'cache', 'cached',
  'i', 'j', 'k', 'n', 'x', 'y', 'z', 'w', 'f', 'r', 't', 'g', 's', 'v', 'm', 'p', 'b', 'c', 'd', 'h', 'l', 'o', 'q', 'u',
  // Additional common programming terms
  'node', 'ast', 're', 'regex', 'regexp', 'match', 'matches', 'push', 'append', 'pop', 'shift', 'unshift', 'splice', 'slice',
  'cases', 'rules', 'rule', 'function', 'private', 'public', 'protected', 'readonly', 'static',
  'src', 'path', 'filepath', 'filename', 'version', 'lines', 'line',
  'source', 'sourcecode', 'source_code',
  'current', 'total', 'number', 'count', 'size', 'length',
  'description', 'title', 'label', 'header', 'footer', 'body',
  'result', 'results', 'output', 'input', 'value', 'values',
  'key', 'keys', 'items', 'item', 'list',
  'threshold', 'limit', 'maximum', 'minimum', 'default',
  'software', 'application', 'library', 'module', 'package', 'program',
  'python', 'javascript', 'typescript', 'java', 'go', 'rust', 'cpp', 'csharp',
  'tool', 'tools', 'project', 'code', 'codes', 'repo', 'repository',
  'page', 'pages', 'file', 'files', 'dir', 'dirs', 'folder', 'folders',
  'config', 'conf', 'setup', 'install', 'build', 'compile', 'deploy',
  'test', 'tests', 'testing', 'spec', 'specs',
  'api', 'endpoint', 'route', 'router', 'server', 'client',
  'error', 'errors', 'warning', 'warnings', 'info',
  'status', 'state', 'flag', 'flags', 'mode',
  'type', 'types', 'class', 'classes',
  'method', 'methods', 'attr', 'attrs', 'prop', 'props', 'property', 'properties',
  'schema', 'model', 'models', 'field', 'fields',
  'action', 'actions', 'event', 'events', 'handler', 'handlers',
  'json', 'xml', 'html', 'css', 'yaml', 'toml',
  'index', 'idx', 'pos', 'position', 'offset',
  'args', 'kwargs', 'params', 'opts', 'options',
  'callback', 'callbacks', 'promise', 'promises',
  'findall', 'search', 'split', 'join', 'replace', 'strip',
  'lower', 'upper', 'tolowercase', 'touppercase', 'lowercase', 'uppercase',
  'isinstance', 'issubclass', 'hasattr', 'getattr', 'setattr', 'hasownproperty',
  'filename', 'class_name', 'tool_name',
  'sym', 'symbols', 'token', 'tokens',
  'ctx', 'context',
  '__init__', '__main__', '__name__',
  'tree', 'leaf', 'root', 'branch',
  'entry', 'entries', 'subnode', 'subnodes',
  'os', 'sys', 'io', 're',
  'len', 'func', 'constructor', 'init',
  'file_path', 'filepath',
  'keywords', 'weight', 'weights', 'scalar', 'metric', 'metrics',
  'duration', 'latency', 'timestamp',
  'severity', 'priority',
  'diff', 'delta', 'patch',
  'suggestions', 'recommendations',
  'imp', 'impl', 'implementation',
  'format', 'formats', 'formatter',
  'request', 'response', 'middleware',
  'text', 'content', 'buffer',
  'process', 'processing', 'handler', 'handling',
  'convert', 'transform', 'parse', 'parser',
  'base', 'bases', 'based',
  'generate', 'generator',
  'document', 'docs', 'doc',
  'validate', 'validation', 'validator',
  'compute', 'calculation', 'calculate',
  'logic', 'utils', 'utility', 'utilities',
  'version', 'revision',
  'imports', 'includes', 'common', 'words', 'word',
  'pattern', 'patterns', 'naive', 'simple', 'basic',
  'layer', 'layers', 'level', 'levels',
  'todo', 'todoist', 'fixme', 'hack',
  'matchall', 'funcmatches',
  'allowed', 'forbidden', 'required', 'optional',
  'single', 'multiple', 'double', 'triple',
  'generate', 'generated', 'generator',
  'structure', 'format',
  'wl', 'cnt', 'cnts',
  'file_counter', 'word_counter', 'word_file_counter',
  'top_file', 'top_n', 'codebase',
]);

function isBinary(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return BINARY_EXTENSIONS.has(ext);
}

function* walkDir(dir: string): Generator<string> {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      yield* walkDir(fullPath);
    } else if (entry.isFile()) {
      yield fullPath;
    }
  }
}

export class WordFreq {
  scan(rootDir: string, topN: number = 10): { word: string; codebase: number; script: string }[] {
    const freq = new Map<string, number>();
    const wordTopFile = new Map<string, { filename: string; count: number }>();

    for (const filePath of walkDir(rootDir)) {
      const basename = path.basename(filePath);
      if (basename.startsWith('.') || isBinary(filePath)) continue;

      let content: string;
      try {
        content = fs.readFileSync(filePath, 'utf-8');
      } catch {
        continue;
      }

      const fileFreq = new Map<string, number>();
      const wordMatches = content.matchAll(/\b[a-zA-Z_]\w*\b/g);
      for (const match of wordMatches) {
        const word = match[0].toLowerCase();
        if (!STOP_WORDS.has(word)) {
          fileFreq.set(word, (fileFreq.get(word) ?? 0) + 1);
        }
      }

      for (const [word, count] of fileFreq) {
        freq.set(word, (freq.get(word) ?? 0) + count);
        const prev = wordTopFile.get(word);
        if (!prev || count > prev.count) {
          wordTopFile.set(word, { filename: basename, count });
        }
      }
    }

    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([word, total]) => ({
        word,
        codebase: total,
        script: wordTopFile.get(word)!.filename,
      }));
  }
}
