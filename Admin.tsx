import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Settings, 
  Briefcase, 
  Code2, 
  MessageSquare, 
  LogOut, 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X,
  ExternalLink,
  User as UserIcon,
  ChevronRight,
  Monitor,
  CheckCircle2,
  AlertCircle,
  Search,
  Instagram,
  Facebook,
  Youtube,
  Twitch,
  Slack,
  Disc as Discord,
  Figma,
  Dribbble,
  Globe,
  MessageCircle,
  Share2,
  Link as LinkIcon,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Smartphone,
  Database,
  Cloud,
  Shield,
  Zap,
  Layers,
  PenTool,
  BarChart,
  Terminal,
  Box,
  Activity,
  Settings as SettingsIcon,
  Wrench,
  Heart,
  Star,
  ShoppingCart,
  CreditCard,
  Users as UsersIcon,
  Image as ImageIcon,
  Video as VideoIcon,
  Music,
  Mic,
  Headphones,
  Camera,
  Laptop,
  Tablet,
  Mouse,
  Keyboard,
  HardDrive,
  Cpu,
  Layout,
  Server,
  Code,
  Upload,
} from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  orderBy,
  serverTimestamp 
} from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { db, auth, googleProvider } from '../firebase';
import { PortfolioConfig, Skill, Project, Service, Message, AboutConfig, Stat } from '../types';
import { cn } from '../lib/utils';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

type Tab = 'config' | 'about' | 'skills' | 'projects' | 'services' | 'messages' | 'contact';

export default function Admin() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('config');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log('Admin component mounted, checking auth state...');
    const unsub = onAuthStateChanged(auth, (u) => {
      console.log('Auth state changed:', u?.email);
      setUser(u);
      if (u) {
        // Check if user is the default admin or in the users collection
        const isAdminUser = u.email === "rahimsarkarbahu@gmail.com";
        console.log('Is admin:', isAdminUser);
        setIsAdmin(isAdminUser);
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = () => signOut(auth);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-mono tracking-widest uppercase text-xs">Verifying Admin Access...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-20 h-20 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mx-auto mb-6">
            <LayoutDashboard className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Admin Dashboard</h1>
          <p className="text-slate-400 mb-8">Please sign in with an authorized account to manage your portfolio.</p>
          <button 
            onClick={handleLogin}
            className="w-full py-4 bg-white text-slate-950 font-bold rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-3"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Sign in with Google
          </button>
          {!isAdmin && user && (
            <p className="mt-4 text-red-400 text-sm flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4" /> Access Denied. Unauthorized account.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
              <Code2 className="w-6 h-6" />
            </div>
            <span className="font-bold text-white tracking-tight">Portfolio CMS</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700">
            <img src={user.photoURL || ''} className="w-8 h-8 rounded-full" alt="Avatar" />
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{user.displayName}</div>
              <div className="text-[10px] text-slate-500 truncate">Administrator</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem active={activeTab === 'config'} onClick={() => setActiveTab('config')} icon={<Settings />} label="General Config" />
          <SidebarItem active={activeTab === 'about'} onClick={() => setActiveTab('about')} icon={<UserIcon />} label="About Me" />
          <SidebarItem active={activeTab === 'services'} onClick={() => setActiveTab('services')} icon={<Monitor />} label="Services" />
          <SidebarItem active={activeTab === 'skills'} onClick={() => setActiveTab('skills')} icon={<Code2 />} label="Skills" />
          <SidebarItem active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon={<Briefcase />} label="Projects" />
          <SidebarItem active={activeTab === 'contact'} onClick={() => setActiveTab('contact')} icon={<Mail />} label="Contact Form" />
          <SidebarItem active={activeTab === 'messages'} onClick={() => setActiveTab('messages')} icon={<MessageSquare />} label="Messages" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-white hover:bg-red-500/10 hover:text-red-400 rounded-xl transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-5xl mx-auto">
          <header className="mb-8 flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold text-white capitalize">{activeTab} Management</h1>
              <p className="text-slate-400 mt-1">Update and manage your portfolio {activeTab} content.</p>
            </div>
            <a href="/" target="_blank" className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm font-medium">
              View Live Site <ExternalLink className="w-4 h-4" />
            </a>
          </header>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            {activeTab === 'config' && <ConfigManager />}
            {activeTab === 'about' && <AboutManager />}
            {activeTab === 'skills' && <SkillsManager />}
            {activeTab === 'projects' && <ProjectsManager />}
            {activeTab === 'services' && <ServicesManager />}
            {activeTab === 'contact' && <ContactManager />}
            {activeTab === 'messages' && <MessagesManager />}
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group",
        active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:text-white hover:bg-slate-800"
      )}
    >
      <span className={cn("w-5 h-5", active ? "text-white" : "text-slate-500 group-hover:text-blue-400")}>{icon}</span>
      <span className="text-sm font-medium">{label}</span>
      {active && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
    </button>
  );
}

// --- Managers ---

function ConfigManager() {
  const [config, setConfig] = useState<PortfolioConfig>({ name: '', title: '', bio: '', email: '', socialLinks: [], logoText: '', copyrightText: '' });
  const [saving, setSaving] = useState(false);
  const [newSocial, setNewSocial] = useState({ platform: '', url: '', icon: 'Github' });
  const [iconSearch, setIconSearch] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);

  const availableIcons = [
    { name: 'Github', icon: <Github className="w-4 h-4" /> },
    { name: 'Linkedin', icon: <Linkedin className="w-4 h-4" /> },
    { name: 'Twitter', icon: <Twitter className="w-4 h-4" /> },
    { name: 'Instagram', icon: <Instagram className="w-4 h-4" /> },
    { name: 'Facebook', icon: <Facebook className="w-4 h-4" /> },
    { name: 'Youtube', icon: <Youtube className="w-4 h-4" /> },
    { name: 'Twitch', icon: <Twitch className="w-4 h-4" /> },
    { name: 'Slack', icon: <Slack className="w-4 h-4" /> },
    { name: 'Discord', icon: <Discord className="w-4 h-4" /> },
    { name: 'Figma', icon: <Figma className="w-4 h-4" /> },
    { name: 'Dribbble', icon: <Dribbble className="w-4 h-4" /> },
    { name: 'Globe', icon: <Globe className="w-4 h-4" /> },
    { name: 'Mail', icon: <Mail className="w-4 h-4" /> },
    { name: 'MessageCircle', icon: <MessageCircle className="w-4 h-4" /> },
    { name: 'Share2', icon: <Share2 className="w-4 h-4" /> },
    { name: 'ExternalLink', icon: <ExternalLink className="w-4 h-4" /> },
    { name: 'Code', icon: <Code2 className="w-4 h-4" /> },
    { name: 'Link', icon: <LinkIcon className="w-4 h-4" /> },
  ];

  const filteredIcons = availableIcons.filter(i => 
    i.name.toLowerCase().includes(iconSearch.toLowerCase())
  );

  useEffect(() => {
    return onSnapshot(doc(db, 'config', 'portfolio'), (doc) => {
      if (doc.exists()) setConfig(doc.data() as PortfolioConfig);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/portfolio');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'config', 'portfolio'), config);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/portfolio');
    } finally {
      setSaving(false);
    }
  };

  const addSocialLink = () => {
    if (!newSocial.platform || !newSocial.url) return;
    const updatedLinks = [...(config.socialLinks || []), newSocial];
    setConfig({ ...config, socialLinks: updatedLinks });
    setNewSocial({ platform: '', url: '', icon: 'Github' });
  };

  const removeSocialLink = (index: number) => {
    if (window.confirm('Are you sure you want to remove this social link?')) {
      const updatedLinks = (config.socialLinks || []).filter((_, i) => i !== index);
      setConfig({ ...config, socialLinks: updatedLinks });
    }
  };

  return (
    <form onSubmit={handleSave} className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Header & Footer</h3>
          <Input label="Logo Text" value={config.logoText || ''} onChange={v => setConfig({...config, logoText: v})} placeholder="e.g., Professional." />
          <Input label="Copyright Text" value={config.copyrightText || ''} onChange={v => setConfig({...config, copyrightText: v})} placeholder="e.g., © 2026 Professional Developer. All rights reserved." />
        </div>
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Personal Information</h3>
          <Input label="Website Name" value={config.siteName || ''} onChange={v => setConfig({...config, siteName: v})} placeholder="e.g., My Portfolio" />
          <Input label="Full Name" value={config.name} onChange={v => setConfig({...config, name: v})} placeholder="Your Name" />
          <Input label="Professional Title" value={config.title} onChange={v => setConfig({...config, title: v})} placeholder="Full Stack Developer" />
          <Input label="Contact Email" type="email" value={config.email} onChange={v => setConfig({...config, email: v})} placeholder="hello@example.com" />
        </div>
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Social & Media</h3>
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <Input label="Platform" value={newSocial.platform} onChange={v => setNewSocial({...newSocial, platform: v})} placeholder="GitHub" className="h-[48px]" />
              <Input label="URL" value={newSocial.url} onChange={v => setNewSocial({...newSocial, url: v})} placeholder="https://..." className="h-[48px]" />
              <div className="space-y-2 relative">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Icon</label>
                <div className="flex gap-2 items-center">
                  <div className="flex-1 relative">
                    <button 
                      type="button"
                      onClick={() => setShowIconPicker(!showIconPicker)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors flex items-center justify-between h-[48px]"
                    >
                      <div className="flex items-center gap-2">
                        {availableIcons.find(i => i.name === newSocial.icon)?.icon}
                        <span>{newSocial.icon}</span>
                      </div>
                      <ChevronRight className={cn("w-4 h-4 transition-transform", showIconPicker ? "rotate-90" : "")} />
                    </button>

                    {showIconPicker && (
                      <div className="absolute z-50 top-full mt-2 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 space-y-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input 
                            autoFocus
                            type="text"
                            placeholder="Search icons..."
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                            value={iconSearch}
                            onChange={e => setIconSearch(e.target.value)}
                          />
                        </div>
                        <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                          {filteredIcons.map(i => (
                            <button
                              key={i.name}
                              type="button"
                              onClick={() => {
                                setNewSocial({...newSocial, icon: i.name});
                                setShowIconPicker(false);
                                setIconSearch('');
                              }}
                              className={cn(
                                "p-2 rounded-lg flex items-center justify-center transition-all",
                                newSocial.icon === i.name ? "bg-blue-600 text-white" : "bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-white"
                              )}
                              title={i.name}
                            >
                              {i.icon}
                            </button>
                          ))}
                          {filteredIcons.length === 0 && (
                            <div className="col-span-4 text-center py-4 text-xs text-slate-500 italic">No icons found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  <button 
                    type="button"
                    onClick={addSocialLink}
                    className="w-[48px] h-[48px] bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all flex items-center justify-center shrink-0"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {config.socialLinks && config.socialLinks.length > 0 ? (
                config.socialLinks.map((link, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="text-blue-400 font-bold text-sm">{link.platform}</div>
                      <div className="text-slate-500 text-xs truncate max-w-[150px]">{link.url}</div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => removeSocialLink(idx)}
                      className="p-1 text-slate-600 hover:text-red-400 transition-colors"
                      title="Delete link"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 border border-dashed border-slate-800 rounded-xl text-slate-600 text-sm italic">
                  No custom social links added yet.
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-800 pt-6 space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Legacy Links (Optional)</h4>
            <div className="relative group">
              <Input label="GitHub URL" value={config.github || ''} onChange={v => setConfig({...config, github: v})} placeholder="https://github.com/..." />
              {config.github && (
                <button 
                  type="button" 
                  onClick={() => setConfig({...config, github: ''})} 
                  className="absolute right-3 top-9 p-2 text-slate-500 hover:text-red-400 transition-all bg-slate-900 rounded-lg border border-slate-800"
                  title="Clear GitHub URL"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="relative group">
              <Input label="LinkedIn URL" value={config.linkedin || ''} onChange={v => setConfig({...config, linkedin: v})} placeholder="https://linkedin.com/in/..." />
              {config.linkedin && (
                <button 
                  type="button" 
                  onClick={() => setConfig({...config, linkedin: ''})} 
                  className="absolute right-3 top-9 p-2 text-slate-500 hover:text-red-400 transition-all bg-slate-900 rounded-lg border border-slate-800"
                  title="Clear LinkedIn URL"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="relative group">
              <Input label="Twitter URL" value={config.twitter || ''} onChange={v => setConfig({...config, twitter: v})} placeholder="https://twitter.com/..." />
              {config.twitter && (
                <button 
                  type="button" 
                  onClick={() => setConfig({...config, twitter: ''})} 
                  className="absolute right-3 top-9 p-2 text-slate-500 hover:text-red-400 transition-all bg-slate-900 rounded-lg border border-slate-800"
                  title="Clear Twitter URL"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
          
          <div className="border-t border-slate-800 pt-6 space-y-6">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Media</h4>
            <ImageUpload 
              label="Hero Image" 
              value={config.heroImage || ''} 
              onChange={v => setConfig({...config, heroImage: v})} 
            />
          </div>
        </div>
      </div>
      <div className="pt-6 border-t border-slate-800 flex justify-end">
        <button 
          disabled={saving}
          type="submit"
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save Configuration</>}
        </button>
      </div>
    </form>
  );
}

function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [newSkill, setNewSkill] = useState({ name: '', category: '', description: '', percentage: 80 });

  useEffect(() => {
    return onSnapshot(collection(db, 'skills'), (snapshot) => {
      setSkills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Skill)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'skills');
    });
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name || !newSkill.category) return;
    try {
      await addDoc(collection(db, 'skills'), {
        ...newSkill,
        percentage: Number(newSkill.percentage)
      });
      setNewSkill({ name: '', category: '', description: '', percentage: 80 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'skills');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this skill?')) {
      try {
        await deleteDoc(doc(db, 'skills', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `skills/${id}`);
      }
    }
  };

  return (
    <div className="p-8">
      <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8 p-6 bg-slate-950 rounded-2xl border border-slate-800">
        <div className="md:col-span-1">
          <Input label="Skill Name" value={newSkill.name} onChange={v => setNewSkill({...newSkill, name: v})} placeholder="React, Node.js, etc." />
        </div>
        <div className="md:col-span-1">
          <Input label="Category" value={newSkill.category} onChange={v => setNewSkill({...newSkill, category: v})} placeholder="Frontend, Backend, etc." />
        </div>
        <div className="md:col-span-1">
          <Input label="Description" value={newSkill.description} onChange={v => setNewSkill({...newSkill, description: v})} placeholder="Short description..." />
        </div>
        <div className="md:col-span-1">
          <Input label="Percentage (%)" type="number" value={String(newSkill.percentage)} onChange={v => setNewSkill({...newSkill, percentage: parseInt(v)})} placeholder="80" />
        </div>
        <div className="flex items-end">
          <button type="submit" className="w-full h-[46px] px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-2">
            <Plus className="w-5 h-5" /> Add
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map(skill => (
          <div key={skill.id} className="flex items-center gap-4 p-4 bg-slate-950 border border-slate-800 rounded-xl group">
            <div className="relative w-12 h-12 shrink-0">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  className="text-slate-800"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="transparent"
                  strokeDasharray="125.6"
                  strokeDashoffset={125.6 - (125.6 * (skill.percentage || 0)) / 100}
                  className="text-blue-500"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[10px] font-mono font-bold text-white">{skill.percentage || 0}%</span>
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-white truncate">{skill.name}</div>
              <div className="text-[10px] text-slate-500 uppercase tracking-widest truncate">{skill.category}</div>
              {skill.description && <div className="text-[10px] text-slate-400 mt-1 line-clamp-1 italic">{skill.description}</div>}
            </div>
            <button onClick={() => handleDelete(skill.id)} className="p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectsManager() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Project>>({ title: '', description: '', image: '', tags: [], liveUrl: '', repoUrl: '', order: 0 });

  useEffect(() => {
    return onSnapshot(query(collection(db, 'projects'), orderBy('order', 'asc')), (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'projects');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'projects', editingId), formData);
      } else {
        await addDoc(collection(db, 'projects'), formData);
      }
      resetForm();
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, editingId ? `projects/${editingId}` : 'projects');
    }
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', image: '', tags: [], liveUrl: '', repoUrl: '', order: 0 });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (project: Project) => {
    setFormData(project);
    setEditingId(project.id);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this project?')) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
      }
    }
  };

  return (
    <div className="p-8">
      {!isAdding ? (
        <div className="space-y-6">
          <button onClick={() => setIsAdding(true)} className="w-full py-4 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 hover:text-blue-400 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all flex items-center justify-center gap-2 font-bold">
            <Plus className="w-5 h-5" /> Add New Project
          </button>
          <div className="grid grid-cols-1 gap-4">
            {projects.map(project => (
              <div key={project.id} className="flex items-center gap-6 p-4 bg-slate-950 border border-slate-800 rounded-2xl group">
                <img src={project.image} className="w-24 h-16 object-cover rounded-lg bg-slate-900" alt="" />
                <div className="flex-1">
                  <h4 className="font-bold text-white">{project.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-1">{project.description}</p>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleEdit(project)} className="p-2 bg-slate-800 hover:bg-blue-600 text-slate-400 hover:text-white rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(project.id)} className="p-2 bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6 bg-slate-950 p-8 rounded-3xl border border-slate-800">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">{editingId ? 'Edit Project' : 'New Project'}</h3>
            <button type="button" onClick={resetForm} className="text-slate-500 hover:text-white"><X /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Input label="Project Title" value={formData.title || ''} onChange={v => setFormData({...formData, title: v})} />
            </div>
            <ImageUpload 
              label="Thumbnail" 
              value={formData.image || ''} 
              onChange={v => setFormData({...formData, image: v})} 
            />
            <Input label="Live Demo URL" value={formData.liveUrl || ''} onChange={v => setFormData({...formData, liveUrl: v})} />
            <Input label="Repo URL" value={formData.repoUrl || ''} onChange={v => setFormData({...formData, repoUrl: v})} />
            <Input label="Display Order" type="number" value={String(formData.order || 0)} onChange={v => setFormData({...formData, order: parseInt(v)})} />
            <Input label="Tags (comma separated)" value={formData.tags?.join(', ') || ''} onChange={v => setFormData({...formData, tags: v.split(',').map(s => s.trim())})} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Description (Markdown)</label>
            <textarea 
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors min-h-[150px]"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>
          <div className="flex justify-end gap-4">
            <button type="button" onClick={resetForm} className="px-6 py-2 text-slate-400 hover:text-white font-bold">Cancel</button>
            <button type="submit" className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-2">
              <Save className="w-4 h-4" /> {editingId ? 'Update' : 'Create'} Project
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function ServicesManager() {
  const [services, setServices] = useState<Service[]>([]);
  const [newService, setNewService] = useState({ title: '', description: '', icon: 'Code' });
  const [iconSearch, setIconSearch] = useState('');
  const [showIconPicker, setShowIconPicker] = useState(false);

  const availableIcons = [
    { name: 'Code', icon: <Code className="w-4 h-4" /> },
    { name: 'Cpu', icon: <Cpu className="w-4 h-4" /> },
    { name: 'Layout', icon: <Layout className="w-4 h-4" /> },
    { name: 'Server', icon: <Server className="w-4 h-4" /> },
    { name: 'Smartphone', icon: <Smartphone className="w-4 h-4" /> },
    { name: 'Database', icon: <Database className="w-4 h-4" /> },
    { name: 'Cloud', icon: <Cloud className="w-4 h-4" /> },
    { name: 'Shield', icon: <Shield className="w-4 h-4" /> },
    { name: 'Zap', icon: <Zap className="w-4 h-4" /> },
    { name: 'Layers', icon: <Layers className="w-4 h-4" /> },
    { name: 'PenTool', icon: <PenTool className="w-4 h-4" /> },
    { name: 'BarChart', icon: <BarChart className="w-4 h-4" /> },
    { name: 'Search', icon: <Search className="w-4 h-4" /> },
    { name: 'Globe', icon: <Globe className="w-4 h-4" /> },
    { name: 'Terminal', icon: <Terminal className="w-4 h-4" /> },
    { name: 'Box', icon: <Box className="w-4 h-4" /> },
    { name: 'Activity', icon: <Activity className="w-4 h-4" /> },
    { name: 'Settings', icon: <SettingsIcon className="w-4 h-4" /> },
    { name: 'Tool', icon: <Wrench className="w-4 h-4" /> },
    { name: 'Heart', icon: <Heart className="w-4 h-4" /> },
    { name: 'Star', icon: <Star className="w-4 h-4" /> },
    { name: 'ShoppingCart', icon: <ShoppingCart className="w-4 h-4" /> },
    { name: 'CreditCard', icon: <CreditCard className="w-4 h-4" /> },
    { name: 'Users', icon: <UsersIcon className="w-4 h-4" /> },
    { name: 'Mail', icon: <Mail className="w-4 h-4" /> },
    { name: 'MessageSquare', icon: <MessageSquare className="w-4 h-4" /> },
    { name: 'Image', icon: <ImageIcon className="w-4 h-4" /> },
    { name: 'Video', icon: <VideoIcon className="w-4 h-4" /> },
    { name: 'Music', icon: <Music className="w-4 h-4" /> },
    { name: 'Mic', icon: <Mic className="w-4 h-4" /> },
    { name: 'Headphones', icon: <Headphones className="w-4 h-4" /> },
    { name: 'Camera', icon: <Camera className="w-4 h-4" /> },
    { name: 'Monitor', icon: <Monitor className="w-4 h-4" /> },
    { name: 'Laptop', icon: <Laptop className="w-4 h-4" /> },
    { name: 'Tablet', icon: <Tablet className="w-4 h-4" /> },
    { name: 'Mouse', icon: <Mouse className="w-4 h-4" /> },
    { name: 'Keyboard', icon: <Keyboard className="w-4 h-4" /> },
    { name: 'HardDrive', icon: <HardDrive className="w-4 h-4" /> },
  ];

  const filteredIcons = availableIcons.filter(i => 
    i.name.toLowerCase().includes(iconSearch.toLowerCase())
  );

  useEffect(() => {
    return onSnapshot(collection(db, 'services'), (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'services');
    });
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'services'), newService);
      setNewService({ title: '', description: '', icon: 'Code' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'services');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this service?')) {
      try {
        await deleteDoc(doc(db, 'services', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
      }
    }
  };

  return (
    <div className="p-8">
      <form onSubmit={handleAdd} className="space-y-6 mb-12 p-8 bg-slate-950 rounded-3xl border border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          <Input label="Service Title" value={newService.title} onChange={v => setNewService({...newService, title: v})} className="h-[48px]" />
          <div className="space-y-2 relative">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Icon</label>
            <div className="relative">
              <button 
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors flex items-center justify-between h-[48px]"
              >
                <div className="flex items-center gap-2">
                  {availableIcons.find(i => i.name === newService.icon)?.icon}
                  <span>{newService.icon}</span>
                </div>
                <ChevronRight className={cn("w-4 h-4 transition-transform", showIconPicker ? "rotate-90" : "")} />
              </button>

              {showIconPicker && (
                <div className="absolute z-50 top-full mt-2 w-full bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 space-y-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      autoFocus
                      type="text"
                      placeholder="Search icons..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                      value={iconSearch}
                      onChange={e => setIconSearch(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {filteredIcons.map(i => (
                      <button
                        key={i.name}
                        type="button"
                        onClick={() => {
                          setNewService({...newService, icon: i.name});
                          setShowIconPicker(false);
                          setIconSearch('');
                        }}
                        className={cn(
                          "p-2 rounded-lg flex items-center justify-center transition-all",
                          newService.icon === i.name ? "bg-blue-600 text-white" : "bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-white"
                        )}
                        title={i.name}
                      >
                        {i.icon}
                      </button>
                    ))}
                    {filteredIcons.length === 0 && (
                      <div className="col-span-full text-center py-4 text-xs text-slate-500 italic">No icons found</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
          <textarea 
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
            value={newService.description}
            onChange={e => setNewService({...newService, description: e.target.value})}
          />
        </div>
        <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-2">
          <Plus className="w-5 h-5" /> Add Service
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map(service => (
          <div key={service.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl relative group">
            <h4 className="text-lg font-bold text-white mb-2 break-words">{service.title}</h4>
            <p className="text-sm text-slate-500 break-words">{service.description}</p>
            <button onClick={() => handleDelete(service.id)} className="absolute top-4 right-4 p-2 text-slate-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactManager() {
  const [contact, setContact] = useState<any>({
    title: 'Get in Touch',
    description: 'Have a project in mind? Let\'s talk about it.',
    email: '',
    phone: '',
    address: '',
    formTitle: 'Send a Message',
    formDescription: 'I\'ll get back to you as soon as possible.',
    successMessage: 'Thank you! Your message has been sent.'
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return onSnapshot(doc(db, 'config', 'contact'), (doc) => {
      if (doc.exists()) setContact(doc.data());
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/contact');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'config', 'contact'), contact);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/contact');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Contact Information</h3>
          <Input label="Section Title" value={contact.title} onChange={v => setContact({...contact, title: v})} />
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Section Description</label>
            <textarea 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
              value={contact.description}
              onChange={e => setContact({...contact, description: e.target.value})}
            />
          </div>
          <Input label="Display Email" value={contact.email} onChange={v => setContact({...contact, email: v})} />
          <Input label="Phone Number" value={contact.phone} onChange={v => setContact({...contact, phone: v})} />
          <Input label="Address" value={contact.address} onChange={v => setContact({...contact, address: v})} />
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white border-b border-slate-800 pb-2">Form Settings</h3>
          <Input label="Form Title" value={contact.formTitle} onChange={v => setContact({...contact, formTitle: v})} />
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Form Description</label>
            <textarea 
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
              value={contact.formDescription}
              onChange={e => setContact({...contact, formDescription: e.target.value})}
            />
          </div>
          <Input label="Success Message" value={contact.successMessage} onChange={v => setContact({...contact, successMessage: v})} />
        </div>
      </div>

      <div className="flex justify-end pt-6 border-t border-slate-800">
        <button 
          disabled={saving}
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

function MessageItem({ msg, onDelete }: { msg: Message, onDelete: (id: string) => void }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const maxLength = 200;
  const shouldTruncate = msg.message.length > maxLength;
  const displayMessage = isExpanded || !shouldTruncate ? msg.message : msg.message.slice(0, maxLength) + '...';

  return (
    <div className="p-6 bg-slate-950 border border-slate-800 rounded-2xl">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="font-bold text-white">{msg.name}</div>
          <div className="text-xs text-blue-400">{msg.email}</div>
          <div className="text-[10px] text-slate-600 uppercase tracking-widest mt-1">
            {msg.createdAt?.toDate().toLocaleString()}
          </div>
        </div>
        <button onClick={() => onDelete(msg.id)} className="p-2 text-slate-700 hover:text-red-400 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      {msg.subject && (
        <div className="mb-4">
          <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] mb-1">Subject</div>
          <div className="text-sm font-bold text-slate-300">{msg.subject}</div>
        </div>
      )}
      <div className="space-y-2">
        <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Message Content</div>
        <div className="relative">
          <p className="text-sm text-slate-400 leading-relaxed bg-slate-900/50 p-4 rounded-xl border border-slate-800/50 whitespace-pre-wrap break-words">
            {displayMessage}
          </p>
          {shouldTruncate && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 text-xs font-bold text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
            >
              {isExpanded ? 'Show Less' : 'Read More'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function MessagesManager() {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    return onSnapshot(query(collection(db, 'messages'), orderBy('createdAt', 'desc')), (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'messages');
    });
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm('Delete this message?')) {
      try {
        await deleteDoc(doc(db, 'messages', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
      }
    }
  };

  return (
    <div className="p-8">
      <div className="space-y-4">
        {messages.length === 0 && <p className="text-center text-slate-500 py-12">No messages yet.</p>}
        {messages.map(msg => (
          <MessageItem key={msg.id} msg={msg} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
}

function AboutManager() {
  const [about, setAbout] = useState<AboutConfig>({ 
    badge: 'About Me', 
    title: '', 
    bio: '', 
    yearsExperience: '5+', 
    projectsCompleted: '50+' 
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    return onSnapshot(doc(db, 'config', 'about'), (doc) => {
      if (doc.exists()) {
        const data = doc.data() as AboutConfig;
        setAbout(data);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/about');
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'config', 'about'), about);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/about');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="p-8 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-blue-400" /> Content Information
            </h3>
            <div className="grid grid-cols-1 gap-6">
              <Input label="Section Badge" value={about.badge || ''} onChange={v => setAbout({...about, badge: v})} placeholder="ABOUT ME" />
              <Input label="Section Title" value={about.title} onChange={v => setAbout({...about, title: v})} placeholder="Crafting digital experiences..." />
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Bio (Markdown)</label>
                <textarea 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors min-h-[300px] custom-scrollbar"
                  value={about.bio}
                  onChange={e => setAbout({...about, bio: e.target.value})}
                  placeholder="Tell your story..."
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart className="w-5 h-5 text-blue-400" /> Statistics
            </h3>
            <div className="grid grid-cols-1 gap-6 bg-slate-950 p-8 rounded-2xl border border-slate-800">
              <Input 
                label="Years Experience" 
                value={about.yearsExperience || ''} 
                onChange={v => setAbout({...about, yearsExperience: v})} 
                placeholder="5+" 
              />
              <Input 
                label="Projects Completed" 
                value={about.projectsCompleted || ''} 
                onChange={v => setAbout({...about, projectsCompleted: v})} 
                placeholder="50+" 
              />
              <p className="text-xs text-slate-500 italic">
                These values will be displayed prominently in the About section of your portfolio.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-800 flex justify-end">
        <button 
          disabled={saving}
          type="submit"
          className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save About Section</>}
        </button>
      </div>
    </form>
  );
}

function Input({ label, value, onChange, type = 'text', placeholder, className }: { label: string, value: string, onChange: (v: string) => void, type?: string, placeholder?: string, className?: string }) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</label>
      <input 
        type={type}
        className={cn(
          "w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:border-blue-500 transition-colors",
          className
        )}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function ImageUpload({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    if (file.size > 800 * 1024) { // 800KB limit for Firestore document size safety
      alert('Image size should be less than 800KB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      onChange(base64);
    };
    reader.readAsDataURL(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold uppercase tracking-widest text-slate-500">{label}</label>
      <div 
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-2xl transition-all overflow-hidden min-h-[160px] flex flex-col items-center justify-center gap-4",
          isDragging ? "border-blue-500 bg-blue-500/10" : "border-slate-800 bg-slate-950 hover:border-slate-700",
          value ? "p-2" : "p-8"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />

        {value ? (
          <>
            <img src={value} className="w-full h-48 object-cover rounded-xl" alt="Preview" />
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-full border border-white/20">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange('');
                }}
                className="bg-red-500/20 backdrop-blur-md p-3 rounded-full border border-red-500/40 hover:bg-red-500/40 transition-colors"
              >
                <Trash2 className="w-6 h-6 text-red-400" />
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 group-hover:scale-110 transition-transform">
              <ImageIcon className="w-8 h-8 text-slate-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-slate-300">Click or drag to upload</p>
              <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP up to 800KB</p>
            </div>
          </>
        )}
      </div>
      
      {/* Optional: Allow manual URL entry as a fallback */}
      <div className="mt-2">
        <input 
          type="text"
          className="w-full bg-slate-950/50 border border-slate-800/50 rounded-lg px-3 py-2 text-[10px] text-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors font-mono"
          value={value.startsWith('data:') ? 'Base64 Image Data' : value}
          onChange={e => onChange(e.target.value)}
          placeholder="Or paste image URL here..."
        />
      </div>
    </div>
  );
}
