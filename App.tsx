
import React, { useState, useCallback, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { 
  FileText, 
  Sparkles, 
  Eye, 
  Code2, 
  Save, 
  Trash2, 
  Plus, 
  Info,
  ChevronRight,
  Loader2,
  Copy,
  Check
} from 'lucide-react';
import { MarkdownFile, AIServiceAction } from './types';
import { geminiService } from './services/geminiService';
import MermaidRenderer from './components/MermaidRenderer';
import PlantUMLRenderer from './components/PlantUMLRenderer';

const INITIAL_MD = `# Markdown Pro Visualizer 🚀

Experience high-performance markdown editing with real-time visualization.

## 💻 Syntax Highlighting
Support for over 100 languages with **Atom One Dark** theme.

\`\`\`typescript
interface User {
  id: string;
  name: string;
  role: 'admin' | 'user';
}

function greet(user: User): string {
  return \`Hello, \${user.name}!\`;
}
\`\`\`

\`\`\`python
def calculate_fibonacci(n):
    if n <= 0: return []
    elif n == 1: return [0]
    fib = [0, 1]
    while len(fib) < n:
        fib.append(fib[-1] + fib[-2])
    return fib
\`\`\`

## 📊 Diagrams
### Mermaid
\`\`\`mermaid
sequenceDiagram
    participant Alice
    participant Bob
    Alice->>Bob: Hello Bob, how are you?
    Bob-->>Alice: Jolly good!
\`\`\`

### PlantUML
\`\`\`plantuml
@startuml
start
:Hello World;
stop
@enduml
\`\`\`
`;

const App: React.FC = () => {
  const [files, setFiles] = useState<MarkdownFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [content, setContent] = useState(INITIAL_MD);
  const [isPreview, setIsPreview] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('md_pro_files');
    if (saved) {
      const parsed = JSON.parse(saved);
      setFiles(parsed);
      if (parsed.length > 0) {
        setActiveFileId(parsed[0].id);
        setContent(parsed[0].content);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('md_pro_files', JSON.stringify(files));
  }, [files]);

  const activeFile = files.find(f => f.id === activeFileId);

  const handleSave = useCallback(() => {
    if (activeFileId) {
      setFiles(prev => prev.map(f => 
        f.id === activeFileId ? { ...f, content, updatedAt: Date.now() } : f
      ));
    } else {
      const newFile: MarkdownFile = {
        id: crypto.randomUUID(),
        title: content.split('\n')[0].replace('#', '').trim() || 'Untitled',
        content,
        updatedAt: Date.now()
      };
      setFiles(prev => [newFile, ...prev]);
      setActiveFileId(newFile.id);
    }
  }, [content, activeFileId]);

  const handleNewFile = () => {
    const newFile: MarkdownFile = {
      id: crypto.randomUUID(),
      title: 'Untitled Document',
      content: '# New Document\n\nStart writing...',
      updatedAt: Date.now()
    };
    setFiles(prev => [newFile, ...prev]);
    setActiveFileId(newFile.id);
    setContent(newFile.content);
    setIsPreview(false);
  };

  const handleDelete = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    if (activeFileId === id) {
      setActiveFileId(null);
      setContent('');
    }
  };

  const handleAIAction = async (action: AIServiceAction) => {
    setIsAiLoading(true);
    try {
      const result = await geminiService.processMarkdown(content, action);
      if (action === AIServiceAction.SUMMARIZE || action === AIServiceAction.EXPLAIN) {
        setContent(prev => `${prev}\n\n---\n## AI ${action === AIServiceAction.SUMMARIZE ? 'Summary' : 'Explanation'}\n${result}`);
      } else {
        setContent(result);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to reach AI service.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus(id);
    setTimeout(() => setCopyStatus(null), 2000);
  };

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden font-sans">
      <aside 
        className={`${sidebarOpen ? 'w-64' : 'w-0'} bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col overflow-hidden`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-800">
          <h1 className="font-bold text-lg flex items-center gap-2 text-indigo-400">
            <FileText size={20} /> ProDoc
          </h1>
          <button onClick={handleNewFile} className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-400">
            <Plus size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {files.map(file => (
            <div 
              key={file.id}
              onClick={() => {
                setActiveFileId(file.id);
                setContent(file.content);
              }}
              className={`group flex items-center justify-between p-2 rounded cursor-pointer transition-colors ${
                activeFileId === file.id ? 'bg-indigo-600/20 text-indigo-300' : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <FileText size={16} className="shrink-0" />
                <span className="truncate text-sm font-medium">{file.title}</span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(file.id);
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {files.length === 0 && (
            <div className="text-center py-10 px-4 text-slate-500 text-sm">
              No documents yet. Click the + to start.
            </div>
          )}
        </div>

        <div className="p-4 bg-slate-900/50 border-t border-slate-800">
          <button className="w-full flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
            <Info size={16} /> Help & Documentation
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#0d1117]">
        <header className="h-14 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-4 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ChevronRight className={`transition-transform duration-300 text-slate-400 ${sidebarOpen ? 'rotate-180' : ''}`} />
            </button>
            <div className="text-sm font-medium text-slate-300">
              {activeFileId ? activeFile?.title : 'New Document'}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-slate-800 p-1 rounded-lg flex items-center mr-2">
              <button 
                onClick={() => setIsPreview(false)}
                className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm transition-all ${!isPreview ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Code2 size={16} /> <span className="hidden sm:inline">Editor</span>
              </button>
              <button 
                onClick={() => setIsPreview(true)}
                className={`flex items-center gap-2 px-3 py-1 rounded-md text-sm transition-all ${isPreview ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                <Eye size={16} /> <span className="hidden sm:inline">Preview</span>
              </button>
            </div>

            <div className="relative group">
              <button 
                disabled={isAiLoading}
                className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50"
              >
                {isAiLoading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span className="hidden sm:inline">AI Assist</span>
              </button>
              <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-2 z-50">
                <button onClick={() => handleAIAction(AIServiceAction.SUMMARIZE)} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 rounded-lg flex items-center gap-2">
                  <FileText size={14} /> Summarize
                </button>
                <button onClick={() => handleAIAction(AIServiceAction.FIX_GRAMMAR)} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 rounded-lg flex items-center gap-2">
                  <Sparkles size={14} /> Improve Writing
                </button>
                <button onClick={() => handleAIAction(AIServiceAction.GENERATE_DIAGRAM)} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-700 rounded-lg flex items-center gap-2">
                  <Code2 size={14} /> Create Diagram
                </button>
              </div>
            </div>

            <button 
              onClick={handleSave}
              className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-colors"
              title="Save Document"
            >
              <Save size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 relative overflow-hidden">
          {!isPreview ? (
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-full bg-[#0d1117] text-slate-300 p-8 font-mono text-[15px] focus:outline-none resize-none selection:bg-indigo-500/30 leading-relaxed"
              placeholder="Type your markdown here..."
              spellCheck={false}
            />
          ) : (
            <div className="w-full h-full overflow-y-auto bg-[#0d1117] p-8 flex justify-center">
              <article className="prose prose-invert prose-indigo max-w-4xl w-full">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeHighlight]}
                  components={{
                    code({ inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      const lang = match ? match[1] : '';
                      const codeString = String(children).replace(/\n$/, '');

                      if (!inline && lang === 'mermaid') {
                        return <MermaidRenderer code={codeString} />;
                      }
                      if (!inline && (lang === 'plantuml' || lang === 'puml')) {
                        return <PlantUMLRenderer code={codeString} />;
                      }

                      if (!inline) {
                        const codeId = `code-${Math.random().toString(36).substr(2, 5)}`;
                        return (
                          <div className="relative group/code">
                            <button 
                              onClick={() => copyToClipboard(codeString, codeId)}
                              className="absolute right-2 top-2 p-2 bg-slate-800/50 hover:bg-slate-800 rounded opacity-0 group-hover/code:opacity-100 transition-all text-slate-400 hover:text-white z-10"
                              title="Copy code"
                            >
                              {copyStatus === codeId ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                            </button>
                            <pre className={className}>
                              <code {...props}>{children}</code>
                            </pre>
                          </div>
                        );
                      }

                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {content}
                </ReactMarkdown>
              </article>
            </div>
          )}
        </div>

        <div className="absolute bottom-6 right-6 flex items-center gap-4 text-xs text-slate-500 pointer-events-none">
          <div className="bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800 backdrop-blur">
            {content.length} characters
          </div>
          <div className="bg-slate-900/80 px-3 py-1.5 rounded-full border border-slate-800 backdrop-blur">
            {content.trim() ? content.trim().split(/\s+/).length : 0} words
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
