import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Github, 
  Linkedin, 
  Twitter, 
  Mail, 
  ExternalLink, 
  Code, 
  Cpu, 
  Layout, 
  Server, 
  Send,
  Menu,
  X,
  ChevronRight,
  CheckCircle2,
  Instagram,
  Facebook,
  Youtube,
  Twitch,
  Slack,
  Disc as Discord,
  Figma,
  Dribbble,
  Globe,
  Smartphone,
  Database,
  Cloud,
  Shield,
  Zap,
  Layers,
  PenTool,
  BarChart,
  Search,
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
  Monitor,
  Laptop,
  Tablet,
  Mouse,
  Keyboard,
  HardDrive,
  MessageSquare,
  MessageCircle,
  Share2,
  Link as LinkIcon
} from 'lucide-react';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  doc,
  getDocFromServer
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { PortfolioConfig, Skill, Project, Service, AboutConfig } from '../types';
import Markdown from 'react-markdown';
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

const iconMap: Record<string, (className: string) => React.ReactNode> = {
  Code: (className) => <Code className={className} />,
  Cpu: (className) => <Cpu className={className} />,
  Layout: (className) => <Layout className={className} />,
  Server: (className) => <Server className={className} />,
  Smartphone: (className) => <Smartphone className={className} />,
  Database: (className) => <Database className={className} />,
  Cloud: (className) => <Cloud className={className} />,
  Shield: (className) => <Shield className={className} />,
  Zap: (className) => <Zap className={className} />,
  Layers: (className) => <Layers className={className} />,
  PenTool: (className) => <PenTool className={className} />,
  BarChart: (className) => <BarChart className={className} />,
  Search: (className) => <Search className={className} />,
  Globe: (className) => <Globe className={className} />,
  Terminal: (className) => <Terminal className={className} />,
  Box: (className) => <Box className={className} />,
  Activity: (className) => <Activity className={className} />,
  Settings: (className) => <SettingsIcon className={className} />,
  Tool: (className) => <Wrench className={className} />,
  Heart: (className) => <Heart className={className} />,
  Star: (className) => <Star className={className} />,
  ShoppingCart: (className) => <ShoppingCart className={className} />,
  CreditCard: (className) => <CreditCard className={className} />,
  Users: (className) => <UsersIcon className={className} />,
  Mail: (className) => <Mail className={className} />,
  MessageSquare: (className) => <MessageSquare className={className} />,
  Image: (className) => <ImageIcon className={className} />,
  Video: (className) => <VideoIcon className={className} />,
  Music: (className) => <Music className={className} />,
  Mic: (className) => <Mic className={className} />,
  Headphones: (className) => <Headphones className={className} />,
  Camera: (className) => <Camera className={className} />,
  Monitor: (className) => <Monitor className={className} />,
  Laptop: (className) => <Laptop className={className} />,
  Tablet: (className) => <Tablet className={className} />,
  Mouse: (className) => <Mouse className={className} />,
  Keyboard: (className) => <Keyboard className={className} />,
  HardDrive: (className) => <HardDrive className={className} />,
  Github: (className) => <Github className={className} />,
  Linkedin: (className) => <Linkedin className={className} />,
  Twitter: (className) => <Twitter className={className} />,
  Instagram: (className) => <Instagram className={className} />,
  Facebook: (className) => <Facebook className={className} />,
  Youtube: (className) => <Youtube className={className} />,
  Twitch: (className) => <Twitch className={className} />,
  Slack: (className) => <Slack className={className} />,
  Discord: (className) => <Discord className={className} />,
  Figma: (className) => <Figma className={className} />,
  Dribbble: (className) => <Dribbble className={className} />,
  MessageCircle: (className) => <MessageCircle className={className} />,
  Share2: (className) => <Share2 className={className} />,
  ExternalLink: (className) => <ExternalLink className={className} />,
  Link: (className) => <LinkIcon className={className} />,
};

const getSocialIcon = (iconName: string | undefined, className: string) => {
  switch (iconName) {
    case 'Github': return <Github className={className} />;
    case 'Linkedin': return <Linkedin className={className} />;
    case 'Twitter': return <Twitter className={className} />;
    case 'Instagram': return <Instagram className={className} />;
    case 'Facebook': return <Facebook className={className} />;
    case 'Youtube': return <Youtube className={className} />;
    case 'Twitch': return <Twitch className={className} />;
    case 'Slack': return <Slack className={className} />;
    case 'Discord': return <Discord className={className} />;
    case 'Figma': return <Figma className={className} />;
    case 'Dribbble': return <Dribbble className={className} />;
    case 'Globe': return <Globe className={className} />;
    case 'Mail': return <Mail className={className} />;
    case 'MessageCircle': return <MessageCircle className={className} />;
    case 'Share2': return <Share2 className={className} />;
    case 'ExternalLink': return <ExternalLink className={className} />;
    case 'Code': return <Code className={className} />;
    case 'Link': return <LinkIcon className={className} />;
    default: return <ExternalLink className={className} />;
  }
};

export default function Portfolio() {
  const [config, setConfig] = useState<PortfolioConfig | null>(null);
  const [contactConfig, setContactConfig] = useState<any>(null);
  const [aboutConfig, setAboutConfig] = useState<AboutConfig | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!config) setLoadError(true);
    }, 10000);

    console.log('Portfolio component mounted, setting up listeners...');
    
    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'config', 'portfolio'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    };
    testConnection();

    const unsubConfig = onSnapshot(doc(db, 'config', 'portfolio'), (doc) => {
      if (doc.exists()) {
        console.log('Config loaded:', doc.data());
        setConfig(doc.data() as PortfolioConfig);
        setLoadError(false);
      } else {
        console.warn('Portfolio config document does not exist!');
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/portfolio');
      setLoadError(true);
    });

    const unsubSkills = onSnapshot(collection(db, 'skills'), (snapshot) => {
      setSkills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Skill)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'skills');
    });

    const unsubProjects = onSnapshot(query(collection(db, 'projects'), orderBy('order', 'asc')), (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'projects');
    });

    const unsubServices = onSnapshot(collection(db, 'services'), (snapshot) => {
      setServices(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Service)));
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'services');
    });

    const unsubContact = onSnapshot(doc(db, 'config', 'contact'), (doc) => {
      if (doc.exists()) setContactConfig(doc.data());
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/contact');
    });

    const unsubAbout = onSnapshot(doc(db, 'config', 'about'), (doc) => {
      if (doc.exists()) setAboutConfig(doc.data() as AboutConfig);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'config/about');
    });

    return () => {
      clearTimeout(timer);
      unsubConfig();
      unsubSkills();
      unsubProjects();
      unsubServices();
      unsubContact();
      unsubAbout();
    };
  }, []);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'skills', label: 'Skills' },
    { id: 'projects', label: 'Projects' },
    { id: 'contact', label: 'Contact' },
  ];

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
      setIsMenuOpen(false);
    }
  };

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 font-mono tracking-widest uppercase text-xs">
            {loadError ? 'Connection issue detected. Check your Firebase config.' : 'Initializing Portfolio...'}
          </p>
          {loadError && (
            <button 
              onClick={() => window.location.reload()}
              className="mt-4 px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm transition-colors"
            >
              Retry Connection
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-950 text-slate-200 selection:bg-blue-500/30 selection:text-blue-200">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent cursor-pointer"
              onClick={() => scrollToSection('home')}
            >
              {config.logoText || config.siteName || config.name.split(' ')[0] + '.'}
            </motion.div>

            {/* Desktop Nav */}
            <div className="hidden md:flex space-x-8">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-blue-400",
                    activeSection === item.id ? "text-blue-400" : "text-slate-400"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Mobile Nav Toggle */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-slate-400 hover:text-white">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-slate-900 border-b border-slate-800 px-4 pt-2 pb-6 space-y-2"
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left px-3 py-2 text-base font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-md"
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-blue-400 font-mono text-sm mb-4 tracking-widest uppercase">Welcome to my world</h2>
            <h1 className="text-5xl sm:text-7xl font-bold text-white mb-6 leading-tight">
              I'm <span className="text-blue-500">{config.name}</span>
              <br />
              <span className="text-slate-400">{config.title}</span>
            </h1>
            <p className="text-slate-400 text-lg mb-8 max-w-lg leading-relaxed">
              {config.bio.split('.')[0]}. I build high-performance, scalable web applications with a focus on user experience and clean code.
            </p>
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => scrollToSection('contact')}
                className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-full transition-all hover:shadow-lg hover:shadow-blue-500/25 flex items-center gap-2"
              >
                Hire Me <ChevronRight className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-4 px-4">
                {config.socialLinks?.map((link, idx) => (
                  <a key={idx} href={link.url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors" title={link.platform}>
                    {getSocialIcon(link.icon, "w-6 h-6")}
                  </a>
                ))}
                {!config.socialLinks?.length && (
                  <>
                    {config.github && (
                      <a href={config.github} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors">
                        <Github className="w-6 h-6" />
                      </a>
                    )}
                    {config.linkedin && (
                      <a href={config.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors">
                        <Linkedin className="w-6 h-6" />
                      </a>
                    )}
                    {config.twitter && (
                      <a href={config.twitter} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition-colors">
                        <Twitter className="w-6 h-6" />
                      </a>
                    )}
                  </>
                )}
              </div>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 group">
              <img 
                src={config.heroImage || `https://picsum.photos/seed/${config.name}/800/800`} 
                alt={config.name}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent"></div>
            </div>
            <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
            <div className="absolute -top-6 -left-6 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-8">
              <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider">
                {aboutConfig?.badge || "About Me"}
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold text-white leading-tight">
                {aboutConfig?.title || "Crafting digital experiences with purpose."}
              </h2>
              <div className="prose prose-invert prose-slate max-w-none text-lg leading-relaxed text-slate-400">
                <Markdown>{aboutConfig?.bio || config.bio}</Markdown>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12 lg:pl-12">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="text-5xl sm:text-6xl font-bold text-white mb-3 tracking-tight">
                  {aboutConfig?.yearsExperience || "5+"}
                </div>
                <div className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Years Experience</div>
              </motion.div>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                viewport={{ once: true }}
              >
                <div className="text-5xl sm:text-6xl font-bold text-white mb-3 tracking-tight">
                  {aboutConfig?.projectsCompleted || "50+"}
                </div>
                <div className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Projects Completed</div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">What I Offer</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Specialized services tailored to your digital needs, from concept to deployment.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, idx) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="p-8 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-6 group-hover:scale-110 transition-transform">
                  {service.icon && iconMap[service.icon] ? iconMap[service.icon]("w-6 h-6") : <Code className="w-6 h-6" />}
                </div>
                <h3 className="text-xl font-bold text-white mb-4 break-words">{service.title}</h3>
                <p className="text-slate-400 leading-relaxed break-words">{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">My Tech Stack</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">The tools and technologies I use to bring ideas to life.</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
            {skills.map((skill, idx) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                viewport={{ once: true }}
                className="flex flex-col items-center p-6 rounded-2xl bg-slate-950 border border-slate-800 hover:border-blue-500/50 transition-all group"
              >
                <div className="relative w-24 h-24 mb-4">
                  {/* Background Circle */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="transparent"
                      className="text-slate-800"
                    />
                    {/* Progress Circle */}
                    <motion.circle
                      cx="48"
                      cy="48"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray="251.2"
                      initial={{ strokeDashoffset: 251.2 }}
                      whileInView={{ strokeDashoffset: 251.2 - (251.2 * (skill.percentage || 0)) / 100 }}
                      transition={{ duration: 1.5, delay: 0.2, ease: "easeOut" }}
                      viewport={{ once: true }}
                      className="text-blue-500"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-mono font-bold text-white">{skill.percentage || 0}%</span>
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-white font-bold tracking-wide group-hover:text-blue-400 transition-colors">{skill.name}</h3>
                  <p className="text-slate-500 text-[10px] uppercase tracking-widest mt-1">{skill.category}</p>
                  {skill.description && (
                    <p className="text-slate-400 text-xs mt-2 max-w-[150px] mx-auto line-clamp-2 leading-relaxed">
                      {skill.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Featured Projects</h2>
              <p className="text-slate-400 max-w-xl">A selection of my recent work, showcasing various technologies and problem-solving approaches.</p>
            </div>
            <a href={config.github} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300 font-medium flex items-center gap-2 transition-colors">
              View All on GitHub <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {projects.map((project, idx) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="group relative"
              >
                <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 mb-6">
                  <img 
                    src={project.image} 
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
                    {project.liveUrl && (
                      <a href={project.liveUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-white text-slate-950 flex items-center justify-center hover:scale-110 transition-transform">
                        <ExternalLink className="w-6 h-6" />
                      </a>
                    )}
                    {project.repoUrl && (
                      <a href={project.repoUrl} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-full bg-slate-800 text-white flex items-center justify-center hover:scale-110 transition-transform">
                        <Github className="w-6 h-6" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags?.map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">{project.title}</h3>
                <p className="text-slate-400 line-clamp-2">{project.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
                {contactConfig?.title || 'Let\'s work together.'}
              </h2>
              <p className="text-slate-400 text-lg mb-12 max-w-md leading-relaxed">
                {contactConfig?.description || 'Have a project in mind or just want to say hi? Feel free to reach out. I\'m always open to new opportunities and collaborations.'}
              </p>
              <div className="space-y-6">
                {(contactConfig?.email || config.email) && (
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-slate-500 text-sm uppercase tracking-widest mb-1">Email Me</div>
                      <a href={`mailto:${contactConfig?.email || config.email}`} className="text-white font-medium hover:text-blue-400 transition-colors">
                        {contactConfig?.email || config.email}
                      </a>
                    </div>
                  </div>
                )}
                {contactConfig?.phone && (
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400">
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-slate-500 text-sm uppercase tracking-widest mb-1">Call Me</div>
                      <a href={`tel:${contactConfig.phone}`} className="text-white font-medium hover:text-blue-400 transition-colors">
                        {contactConfig.phone}
                      </a>
                    </div>
                  </div>
                )}
                {contactConfig?.address && (
                  <div className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-slate-500 text-sm uppercase tracking-widest mb-1">Location</div>
                      <div className="text-white font-medium">{contactConfig.address}</div>
                    </div>
                  </div>
                )}
                {config.socialLinks?.map((link, idx) => (
                  <div key={idx} className="flex items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400">
                      {getSocialIcon(link.icon, "w-6 h-6")}
                    </div>
                    <div>
                      <div className="text-slate-500 text-sm uppercase tracking-widest mb-1">{link.platform}</div>
                      <a href={link.url} target="_blank" rel="noreferrer" className="text-white font-medium hover:text-blue-400 transition-colors">View Profile</a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <ContactForm config={contactConfig} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-slate-500 text-sm">
            {config.copyrightText || `© ${new Date().getFullYear()} ${config.name}. All rights reserved.`}
          </div>
          <div className="flex items-center gap-6">
            {config.socialLinks?.map((link, idx) => (
              <a key={idx} href={link.url} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white transition-colors" title={link.platform}>
                {getSocialIcon(link.icon, "w-5 h-5")}
              </a>
            ))}
            {!config.socialLinks?.length && (
              <>
                {config.github && <a href={config.github} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white transition-colors"><Github className="w-5 h-5" /></a>}
                {config.linkedin && <a href={config.linkedin} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>}
                {config.twitter && <a href={config.twitter} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>}
              </>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

function ContactForm({ config }: { config: any }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await addDoc(collection(db, 'messages'), {
        ...formData,
        createdAt: serverTimestamp()
      });
      setStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setStatus('idle'), 5000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
      setStatus('error');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 p-8 rounded-3xl bg-slate-950 border border-slate-800">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-white mb-2">{config?.formTitle || 'Send a Message'}</h3>
        <p className="text-sm text-slate-400">{config?.formDescription || 'I\'ll get back to you as soon as possible.'}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Name</label>
          <input 
            required
            type="text" 
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="John Doe"
          />
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Email</label>
          <input 
            required
            type="email" 
            value={formData.email}
            onChange={e => setFormData({...formData, email: e.target.value})}
            className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="john@example.com"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Subject</label>
        <input 
          type="text" 
          value={formData.subject}
          onChange={e => setFormData({...formData, subject: e.target.value})}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
          placeholder="Project Inquiry"
        />
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Message</label>
        <textarea 
          required
          rows={5}
          value={formData.message}
          onChange={e => setFormData({...formData, message: e.target.value})}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors resize-none"
          placeholder="Tell me about your project..."
        />
      </div>
      <button 
        disabled={status === 'loading'}
        type="submit"
        className={cn(
          "w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2",
          status === 'success' ? "bg-emerald-500 text-white" : "bg-blue-600 hover:bg-blue-700 text-white"
        )}
      >
        {status === 'loading' ? 'Sending...' : status === 'success' ? 'Message Sent!' : 'Send Message'}
        <Send className="w-4 h-4" />
      </button>
      {status === 'success' && (
        <p className="text-emerald-400 text-center text-sm font-medium animate-pulse">
          {config?.successMessage || 'Thank you! Your message has been sent.'}
        </p>
      )}
      {status === 'error' && <p className="text-red-400 text-center text-sm">Something went wrong. Please try again.</p>}
    </form>
  );
}
