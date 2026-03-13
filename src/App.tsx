import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  User, 
  Briefcase, 
  Code2, 
  FolderKanban, 
  Target, 
  Loader2, 
  ArrowRight,
  Github,
  Download,
  Copy,
  Check,
  Eye,
  Monitor,
  Smartphone,
  Image as ImageIcon
} from 'lucide-react';
import { generatePortfolioContent, generatePortfolioContentStream, PortfolioResult } from './services/geminiService';

export default function App() {
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    skills: '',
    projects: '',
    goal: '',
    imageUrl: '',
    storyDescription: '',
    storyImageUrl: '',
    theme: 'Zinc'
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<PortfolioResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const themes = [
    { name: 'Zinc', color: 'bg-zinc-900', border: 'border-zinc-200' },
    { name: 'Blue', color: 'bg-blue-600', border: 'border-blue-200' },
    { name: 'Emerald', color: 'bg-emerald-600', border: 'border-emerald-200' },
    { name: 'Purple', color: 'bg-purple-600', border: 'border-purple-200' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'imageUrl' | 'storyImageUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, [field]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const clearForm = () => {
    setFormData({
      name: '',
      role: '',
      skills: '',
      projects: '',
      goal: '',
      imageUrl: '',
      storyDescription: '',
      storyImageUrl: '',
      theme: 'Zinc'
    });
  };

  const quickFillAgri = () => {
    setFormData({
      name: 'Agri Clogicting',
      role: 'Agricultural Logistics Specialist',
      skills: 'Supply Chain Management, IoT in Agriculture, Cold Chain Logistics, Sustainable Farming Tech',
      projects: 'Smart Harvest Tracker: An IoT solution for real-time crop monitoring during transport.\nGreenRoute: AI-optimized routing for perishable agricultural goods.',
      goal: 'Revolutionizing agricultural logistics through technology and efficiency.',
      imageUrl: '',
      storyDescription: 'I grew up in a farming community and saw firsthand the challenges of getting produce to market. This inspired me to build technology that bridges the gap between the field and the consumer.',
      storyImageUrl: '',
      theme: 'Emerald'
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    
    let lastUpdateTime = 0;
    const THROTTLE_MS = 1000; // Update iframe at most once per second during stream

    try {
      const stream = generatePortfolioContentStream(formData);
      let latestHtml = "";
      let firstChunk = true;
      
      for await (const chunk of stream) {
        latestHtml = chunk;
        const now = Date.now();
        
        if (firstChunk) {
          setResult(null); // Clear previous result only when new data starts arriving
          firstChunk = false;
        }
        
        // Only update the state (and thus the iframe) if enough time has passed
        if (now - lastUpdateTime > THROTTLE_MS) {
          setResult({ html: latestHtml });
          lastUpdateTime = now;
        }
      }
      
      // Ensure the final version is always set
      setResult({ html: latestHtml });
      
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate portfolio. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.name.toLowerCase().replace(/\s+/g, '-')}-portfolio.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white">
              <Sparkles size={18} />
            </div>
            <span>PortfolioWriter<span className="text-zinc-400">.ai</span></span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-zinc-500 hover:text-zinc-900 transition-colors">
              <Github size={20} />
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Form Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
                  Generate a professional portfolio.
                </h1>
                <p className="text-lg text-zinc-500">
                  Our AI builds a complete, portable HTML portfolio tailored to your career goals.
                </p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={clearForm}
                  className="px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-all"
                >
                  Clear Form
                </button>
                <button 
                  onClick={quickFillAgri}
                  className="px-3 py-1.5 text-xs font-semibold text-zinc-900 border border-zinc-900 rounded-lg hover:bg-zinc-900 hover:text-white transition-all"
                >
                  Agri Clogicting
                </button>
              </div>
            </div>

            <form onSubmit={handleGenerate} className="glass-card p-8 space-y-6">
              {/* Image Upload moved to top */}
              <div className="space-y-2 pb-4 border-b border-zinc-100">
                <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                  <ImageIcon size={14} /> Profile / Venture Image
                </label>
                <div className="flex gap-6 items-center">
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-zinc-200 overflow-hidden bg-zinc-50 flex items-center justify-center group-hover:border-zinc-400 transition-all">
                      {formData.imageUrl ? (
                        <img 
                          src={formData.imageUrl} 
                          alt="Preview" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={24} className="text-zinc-300" />
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'imageUrl')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-zinc-900">Upload your photo</p>
                    <p className="text-xs text-zinc-500">Select a professional headshot or venture logo.</p>
                    {formData.imageUrl && (
                      <button 
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                        className="text-[10px] text-red-500 font-bold uppercase tracking-wider hover:underline"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                    <User size={14} /> Full Name
                  </label>
                  <input
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Alex Rivera"
                    className="input-field"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                    <Briefcase size={14} /> Current Role
                  </label>
                  <input
                    required
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    placeholder="e.g. Senior Frontend Engineer"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                  <Code2 size={14} /> Skills & Technologies
                </label>
                <textarea
                  required
                  name="skills"
                  value={formData.skills}
                  onChange={handleInputChange}
                  placeholder="React, TypeScript, Node.js, AWS, Figma..."
                  rows={3}
                  className="input-field resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                  <FolderKanban size={14} /> Key Projects
                </label>
                <textarea
                  required
                  name="projects"
                  value={formData.projects}
                  onChange={handleInputChange}
                  placeholder="Describe 2-3 projects you've worked on..."
                  rows={4}
                  className="input-field resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                  <Target size={14} /> Current Venture / Career Goal
                </label>
                <input
                  required
                  name="goal"
                  value={formData.goal}
                  onChange={handleInputChange}
                  placeholder="e.g. Leading engineering teams at a fintech startup"
                  className="input-field"
                />
              </div>

              {/* My Story Section */}
              <div className="space-y-4 pt-4 border-t border-zinc-100">
                <h3 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                  <Sparkles size={18} className="text-zinc-400" /> My Story Section
                </h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-zinc-700">
                    Story Description
                  </label>
                  <textarea
                    name="storyDescription"
                    value={formData.storyDescription}
                    onChange={handleInputChange}
                    placeholder="Tell your personal story, inspiration, or journey..."
                    rows={3}
                    className="input-field resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                    <ImageIcon size={14} /> Story Image
                  </label>
                  <div className="flex gap-6 items-center">
                    <div className="relative group">
                      <div className="w-20 h-20 rounded-xl border-2 border-dashed border-zinc-200 overflow-hidden bg-zinc-50 flex items-center justify-center group-hover:border-zinc-400 transition-all">
                        {formData.storyImageUrl ? (
                          <img 
                            src={formData.storyImageUrl} 
                            alt="Story Preview" 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ImageIcon size={20} className="text-zinc-300" />
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, 'storyImageUrl')}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-zinc-900">Upload a story photo</p>
                      <p className="text-[10px] text-zinc-500 italic">Feature a photo related to your journey or inspiration.</p>
                      {formData.storyImageUrl && (
                        <button 
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, storyImageUrl: '' }))}
                          className="text-[10px] text-red-500 font-bold uppercase tracking-wider hover:underline"
                        >
                          Remove Image
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold flex items-center gap-2 text-zinc-700">
                  <Sparkles size={14} /> Portfolio Theme
                </label>
                <div className="flex flex-wrap gap-3">
                  {themes.map((t) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, theme: t.name }))}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all ${
                        formData.theme === t.name 
                          ? `${t.border} bg-zinc-50 ring-2 ring-zinc-900 ring-offset-2` 
                          : 'border-transparent bg-white hover:bg-zinc-50'
                      }`}
                    >
                      <div className={`w-4 h-4 rounded-full ${t.color}`} />
                      <span className="text-sm font-medium text-zinc-900">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="btn-primary w-full py-4 flex items-center justify-center gap-2 text-lg shadow-lg shadow-zinc-200"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Fast Generating...
                  </>
                ) : (
                  <>
                    Turbo Generate <ArrowRight size={20} />
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Preview Section */}
          <div className="lg:sticky lg:top-28">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-[650px] glass-card flex flex-col items-center justify-center p-12 text-center border-dashed border-2 bg-zinc-50/50"
                >
                  <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center text-zinc-400 mb-4">
                    <Eye size={32} />
                  </div>
                  <h3 className="text-xl font-semibold text-zinc-900">Live Preview</h3>
                  <p className="text-zinc-500 mt-2 max-w-xs">
                    Your professional HTML portfolio will be rendered here for review.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex bg-zinc-200 p-1 rounded-lg">
                        <button 
                          onClick={() => setPreviewMode('desktop')}
                          className={`p-1.5 rounded-md transition-all ${previewMode === 'desktop' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
                        >
                          <Monitor size={16} />
                        </button>
                        <button 
                          onClick={() => setPreviewMode('mobile')}
                          className={`p-1.5 rounded-md transition-all ${previewMode === 'mobile' ? 'bg-white shadow-sm text-zinc-900' : 'text-zinc-500 hover:text-zinc-700'}`}
                        >
                          <Smartphone size={16} />
                        </button>
                      </div>
                      {isGenerating && (
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Live</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={copyToClipboard}
                        className="px-3 py-1.5 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors text-zinc-600 flex items-center gap-2 text-xs font-semibold"
                      >
                        {copied ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                        {copied ? 'Copied' : 'Copy Code'}
                      </button>
                      <button 
                        onClick={handleDownload}
                        className="px-3 py-1.5 bg-zinc-900 text-white hover:bg-zinc-800 rounded-lg transition-colors flex items-center gap-2 text-xs font-semibold shadow-md shadow-zinc-200"
                      >
                        <Download size={14} />
                        Download HTML
                      </button>
                    </div>
                  </div>

                  {/* Portfolio Preview Card */}
                  <div className={`bg-white border border-zinc-200 rounded-2xl shadow-2xl overflow-hidden transition-all duration-500 mx-auto ${previewMode === 'mobile' ? 'w-[375px]' : 'w-full'}`}>
                    {/* Browser Chrome */}
                    <div className="bg-zinc-100 px-4 py-2 border-b border-zinc-200 flex items-center gap-2">
                      <div className="flex gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="mx-auto bg-white px-3 py-1 rounded text-[10px] text-zinc-400 font-mono w-64 text-center truncate border border-zinc-200">
                        https://{formData.name.toLowerCase().replace(/\s+/g, '-')}.portfolio.ai
                      </div>
                    </div>

                    {/* Iframe Preview */}
                    <div className="h-[600px] bg-white relative">
                      {isGenerating && !result?.html && (
                        <div className="absolute inset-0 z-10 bg-zinc-50 flex flex-col items-center justify-center p-8 text-center">
                          <div className="w-10 h-10 border-4 border-zinc-200 border-t-zinc-900 rounded-full animate-spin mb-4" />
                          <p className="text-sm font-medium text-zinc-900">Turbo Mode Active</p>
                          <p className="text-xs text-zinc-500 mt-1">Assembling your professional portfolio...</p>
                        </div>
                      )}
                      <iframe
                        title="Portfolio Preview"
                        srcDoc={result.html}
                        className="w-full h-full border-none"
                        sandbox="allow-scripts"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-center text-zinc-400 font-medium uppercase tracking-widest">
                    Generated with PortfolioWriter.ai • Single-file portable HTML
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-6">
          <div className="flex items-center justify-center gap-2 font-bold text-lg tracking-tight">
            <div className="w-6 h-6 bg-zinc-900 rounded flex items-center justify-center text-white">
              <Sparkles size={14} />
            </div>
            <span>PortfolioWriter</span>
          </div>
          <p className="text-zinc-500 text-sm max-w-md mx-auto">
            The professional standard for automated portfolio generation. Get a high-end personal website in seconds.
          </p>
          <div className="pt-6 border-t border-zinc-100 text-xs text-zinc-400">
            © 2026 PortfolioWriter AI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
