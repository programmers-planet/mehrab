import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Settings, 
  Briefcase, 
  GraduationCap,
  MessageSquare, 
  FileText, 
  LogOut, 
  Home,
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Upload,
  Loader2,
  Tag,
  Layout,
  Menu,
  Eye,
  EyeOff,
  Globe,
  Palette,
  Type,
  User,
  Award,
  BarChart3,
  Image,
  ShieldCheck,
  Lock,
  Layers,
  Box,
  PlusCircle,
  Columns,
  Presentation
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, getDocs, doc, updateDoc, setDoc, deleteDoc, addDoc, onSnapshot, query, orderBy, serverTimestamp, where } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';

// Image Upload Helper using ImgBB
function ImageUpload({ 
  onUploadSuccess, 
  currentImage, 
  label = "Upload Image",
  aspectRatio = "aspect-square"
}: { 
  onUploadSuccess: (url: string) => void, 
  currentImage?: string,
  label?: string,
  aspectRatio?: string
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const IMGBB_API_KEY = (import.meta as any).env.VITE_IMGBB_API_KEY;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!IMGBB_API_KEY) {
      alert('ImgBB API Key is missing. Please add VITE_IMGBB_API_KEY to your environment variables.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.success) {
        onUploadSuccess(result.data.url);
      } else {
        throw new Error(result.error?.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload image. Please check your API key or connection.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">{label}</label>
      <div 
        className={`relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-white/10 hover:border-brand-pink/50 transition-all ${aspectRatio} flex flex-col items-center justify-center bg-black/40`}
        onClick={() => fileInputRef.current?.click()}
      >
        {currentImage ? (
          <>
            <img src={currentImage} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500" />
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
              <Upload className="text-white" size={32} />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-500">
            {uploading ? <Loader2 className="animate-spin text-brand-pink" size={32} /> : <Upload size={32} />}
            <span className="text-xs font-bold uppercase tracking-widest">{uploading ? 'Uploading...' : 'Choose File'}</span>
          </div>
        )}
        
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          accept="image/*" 
          onChange={handleUpload}
          disabled={uploading}
        />
      </div>
    </div>
  );
}

// Multiple Image Upload Helper for Gallery
function GalleryUpload({ 
  onUploadSuccess, 
  currentImages = [], 
  label = "Project Gallery (Multiple Photos)"
}: { 
  onUploadSuccess: (urls: string[]) => void, 
  currentImages?: string[],
  label?: string
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const IMGBB_API_KEY = (import.meta as any).env.VITE_IMGBB_API_KEY;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (!IMGBB_API_KEY) {
      alert('ImgBB API Key is missing. Please add VITE_IMGBB_API_KEY to your environment variables.');
      return;
    }

    setUploading(true);
    const uploadedUrls: string[] = [...(currentImages || [])];

    try {
      for (let i = 0; i < files.length; i++) {
        const formData = new FormData();
        formData.append('image', files[i]);

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();
        if (result.success) {
          uploadedUrls.push(result.data.url);
        }
      }
      onUploadSuccess(uploadedUrls);
    } catch (err) {
      console.error('Gallery Upload error:', err);
      alert('Failed to upload some images. Please check your connection.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    const updated = currentImages.filter((_, i) => i !== index);
    onUploadSuccess(updated);
  };

  return (
    <div className="space-y-4">
      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">{label}</label>
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
        {currentImages && currentImages.map((img, idx) => (
          <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-white/5">
            <img src={img} className="w-full h-full object-cover" />
            <button 
              type="button"
              onClick={() => removeImage(idx)}
              className="absolute top-2 right-2 p-1.5 bg-brand-red text-white rounded-full opacity-0 group-hover:opacity-100 transition-all scale-90 hover:scale-100 shadow-xl"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
        <button 
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="aspect-square rounded-xl border-2 border-dashed border-white/10 hover:border-brand-pink/50 transition-all flex flex-col items-center justify-center bg-black/40 gap-2 group"
        >
          {uploading ? (
            <Loader2 className="animate-spin text-brand-pink" size={24} />
          ) : (
            <>
              <Plus className="text-gray-500 group-hover:text-brand-pink transition-colors" size={24} />
              <span className="text-[8px] font-black uppercase tracking-widest text-gray-500 text-center px-2">Add Photos</span>
            </>
          )}
        </button>
      </div>
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        multiple 
        onChange={handleUpload}
      />
    </div>
  );
}

// Video Upload Helper using Cloudinary (or suggested service)
function VideoUpload({ 
  onUploadSuccess, 
  currentVideo, 
  label = "Upload Project Video"
}: { 
  onUploadSuccess: (url: string) => void, 
  currentVideo?: string,
  label?: string
}) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // These should be set in .env or Settings
  const CLOUD_NAME = (import.meta as any).env.VITE_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = (import.meta as any).env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (limit to e.g. 50MB for free tiers)
    if (file.size > 50 * 1024 * 1024) {
      alert('File is too large. Please keep videos under 50MB or use a YouTube link.');
      return;
    }

    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      alert('Cloudinary configuration is missing. Please add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to your environment variables for direct file uploads. Alternatively, you can paste a video URL below.');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);

    try {
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.secure_url) {
        onUploadSuccess(result.secure_url);
      } else {
        throw new Error(result.error?.message || 'Upload failed');
      }
    } catch (err) {
      console.error('Upload error:', err);
      alert('Failed to upload video. Please check your Cloudinary settings or try a smaller file.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">{label}</label>
      <div className="flex flex-col gap-4">
        <div 
          className="relative group cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-white/10 hover:border-brand-pink/50 transition-all aspect-video flex flex-col items-center justify-center bg-black/40"
          onClick={() => fileInputRef.current?.click()}
        >
          {currentVideo ? (
            <video 
              src={currentVideo} 
              className="w-full h-full object-cover"
              onMouseOver={e => (e.target as HTMLVideoElement).play()}
              onMouseOut={e => (e.target as HTMLVideoElement).pause()}
              muted
              loop
            />
          ) : (
            <div className="flex flex-col items-center gap-3 text-gray-500">
              {uploading ? <Loader2 className="animate-spin text-brand-pink" size={32} /> : <Upload size={32} />}
              <div className="text-center">
                <span className="text-xs font-bold uppercase tracking-widest block">{uploading ? 'Processing Video...' : 'Select Video File'}</span>
                <span className="text-[10px] opacity-40 mt-1 block">MP4, WebM up to 50MB</span>
              </div>
            </div>
          )}
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="video/*" 
            onChange={handleUpload}
            disabled={uploading}
          />
        </div>
        
        <div className="relative">
          <input 
            type="text"
            placeholder="Or paste YouTube / Vimeo / MP4 URL here..."
            value={currentVideo || ''}
            onChange={(e) => onUploadSuccess(e.target.value)}
            className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 text-xs outline-none focus:border-brand-pink transition-all"
          />
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [adminConfig, setAdminConfig] = useState<any>({
    primaryColor: '#ec4899',
    secondaryColor: '#dc2626',
    adminEmail: 'mehrabhossain211@gmail.com'
  });
  const [customSections, setCustomSections] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubAdmin = onSnapshot(doc(db, 'config', 'admin'), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setAdminConfig(data);
        
        if (data.primaryColor) {
          document.documentElement.style.setProperty('--color-brand-pink', data.primaryColor);
        }
        if (data.secondaryColor) {
          document.documentElement.style.setProperty('--color-brand-red', data.secondaryColor);
        }
      }
    });

    const q = query(collection(db, 'customSections'), orderBy('order', 'asc'));
    const unsubSections = onSnapshot(q, (snapshot) => {
      setCustomSections(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubAdmin();
      unsubSections();
    };
  }, []);

  const menuItems = [
    { id: 'overview', icon: <LayoutDashboard size={20} />, label: 'Overview' },
    { id: 'site', icon: <Settings size={20} />, label: 'Site Config' },
    { id: 'hero', icon: <Home size={20} />, label: 'Hero Section' },
    { id: 'about', icon: <FileText size={20} />, label: 'About Me' },
    { id: 'section-builder', icon: <Layers size={20} />, label: 'Section Builder' },
    // Custom Sections Added Dynamically
    ...customSections.map(s => ({
      id: `section-item-${s.id}`,
      label: s.title,
      icon: s.layout === 'slider' ? <Presentation size={20} /> : <Columns size={20} />,
      isCustom: true
    })),
    { id: 'services', icon: <Settings size={20} />, label: 'Services' },
    { id: 'portfolio', icon: <Briefcase size={20} />, label: 'Projects' },
    { id: 'education', icon: <GraduationCap size={20} />, label: 'Education' },
    { id: 'pages', icon: <Settings size={20} />, label: 'Page Content' },
    { id: 'navigation', icon: <Menu size={20} />, label: 'Navigation' },
    { id: 'categories', icon: <Tag size={20} />, label: 'Categories' },
    { id: 'testimonials', icon: <MessageSquare size={20} />, label: 'Reviews' },
    { id: 'blog', icon: <FileText size={20} />, label: 'Blog Posts' },
    { id: 'design', icon: <Palette size={20} />, label: 'Design & Fonts' },
    { id: 'messages', icon: <MessageSquare size={20} />, label: 'Messages' },
    { id: 'admin-settings', icon: <ShieldCheck size={20} />, label: 'Credentials & Security' },
  ];

  return (
    <div className="min-h-screen bg-dark-surface text-white flex">
      {/* Sidebar */}
      <aside className="w-72 border-r border-white/5 p-8 flex flex-col gap-10 sticky top-0 h-screen overflow-hidden">
        <div className="text-xl font-display font-black italic text-gradient tracking-tight text-center">
          {adminConfig.cmsTitle || 'SHAED.DEV CMS'}
        </div>

        <nav className="flex flex-col gap-1 flex-grow overflow-y-auto pr-2 custom-scrollbar">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-4 px-6 py-3.5 rounded-xl font-bold transition-all ${
                activeTab === item.id 
                ? 'bg-brand-pink text-white shadow-lg glow-shadow' 
                : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon} <span className="text-sm truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-4 border-t border-white/5">
          <button 
            onClick={() => auth.signOut().then(() => navigate('/'))}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-xl font-bold text-brand-red hover:bg-brand-red/10 transition-all"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-grow p-12 overflow-y-auto">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-4xl font-display font-bold capitalize">
              {activeTab.startsWith('section-item-') 
                ? customSections.find(s => `section-item-${s.id}` === activeTab)?.title || 'Custom Section'
                : activeTab.replace('-', ' ')}
            </h2>
            <p className="text-gray-500 text-sm mt-1">Manage your website {activeTab} content</p>
          </div>
          <div className="flex items-center gap-4 bg-white/5 p-3 pr-6 rounded-2xl border border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gradient flex items-center justify-center font-bold">
              {auth.currentUser?.email?.[0].toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold truncate max-w-[150px]">{auth.currentUser?.email}</span>
              <span className="text-[10px] uppercase tracking-widest text-brand-pink font-black">Super Admin</span>
            </div>
          </div>
        </header>

        <div className="max-w-6xl pb-20">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'site' && <SiteTab />}
          {activeTab === 'hero' && <HeroTab />}
          {activeTab === 'about' && <AboutTab />}
          {activeTab === 'section-builder' && <SectionBuilderTab />}
          
          {/* Handle Dynamic Custom Section Content */}
          {activeTab.startsWith('section-item-') && (
            <CustomSectionItemManager sectionId={activeTab.replace('section-item-', '')} />
          )}

          {activeTab === 'services' && <ListManager collectionName="services" title="Service" />}
          {activeTab === 'portfolio' && <ListManager collectionName="projects" title="Project" categoryDefault="Web Development" useDynamicCategories={true} />}
          {activeTab === 'education' && <ListManager collectionName="education" title="Education Qualification" />}
          {activeTab === 'pages' && <PagesTab />}
          {activeTab === 'navigation' && <NavigationTab />}
          {activeTab === 'categories' && <ListManager collectionName="categories" title="Category" />}
          {activeTab === 'testimonials' && <ListManager collectionName="testimonials" title="Review" />}
          {activeTab === 'blog' && <ListManager collectionName="blog" title="Blog Post" useDynamicCategories={true} />}
          {activeTab === 'design' && <DesignTab />}
          {activeTab === 'messages' && <MessagesTab />}
          {activeTab === 'admin-settings' && <AdminSettingsTab />}
        </div>
      </main>
    </div>
  );
}

function PagesTab() {
  const [data, setData] = useState<any>({
    site: {
      logoText: "SHAHED.DEV",
      logoImage: "",
      tagline: "Building the future with AI & Code",
      contact: {
        email: "shahed.dev@gmail.com",
        phone: "+880 1234 567 890",
        whatsapp: "+880 1234 567 890",
        address: "Dhaka, Bangladesh"
      },
      socialLinks: []
    },
    portfolio: {
      title: "Full",
      highlight: "Portfolio",
      description: "Explore my complete collection of projects..."
    },
    blog: {
      title: "Tech",
      highlight: "Insights",
      description: "Diving deep into AI, automation, and the future of technology."
    }
  });
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('site');

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'pages'), (snapshot) => {
      if (snapshot.exists()) {
        const remoteData = snapshot.data();
        setData((prev: any) => ({
          ...prev,
          ...remoteData
        }));
      }
    });
    return unsub;
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'pages'), data);
      alert('Professional site configuration updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/pages');
    } finally {
      setLoading(false);
    }
  };

  const SectionButton = ({ id, label, icon }: { id: string, label: string, icon: any }) => (
    <button
      type="button"
      onClick={() => setActiveSection(id)}
      className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-bold text-sm transition-all border ${
        activeSection === id 
        ? 'bg-gradient text-white border-transparent glow-shadow' 
        : 'bg-black/20 border-white/5 text-gray-500 hover:border-white/20'
      }`}
    >
      {icon} {label}
    </button>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-4 mb-8">
        <SectionButton id="site" label="Identity" icon={<Settings size={18} />} />
        <SectionButton id="portfolio" label="Portfolio Page" icon={<Briefcase size={18} />} />
        <SectionButton id="blog" label="Blog Page" icon={<FileText size={18} />} />
      </div>

      <form onSubmit={handleSave} className="space-y-12">
        {/* Site Identity Section */}
        {activeSection === 'site' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass p-12 rounded-[3.5rem] border border-white/5 space-y-12">
            <div className="space-y-8">
              <h3 className="text-2xl font-display font-bold mb-4">Site Identity</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Logo Text / Name</label>
                  <input 
                    value={data.site.logoText} 
                    onChange={e => setData({...data, site: {...data.site, logoText: e.target.value}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <ImageUpload 
                    label="Site Logo Image (Optional - Overrides Text)"
                    currentImage={data.site.logoImage}
                    onUploadSuccess={(url) => setData({...data, site: {...data.site, logoImage: url}})}
                    aspectRatio="aspect-video"
                  />
                </div>
                <div className="md:col-span-3 space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Main Tagline</label>
                  <input 
                    value={data.site.tagline} 
                    onChange={e => setData({...data, site: {...data.site, tagline: e.target.value}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-8 border-t border-white/5">
              <h3 className="text-2xl font-display font-bold mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Email Address</label>
                  <input 
                    value={data.site.contact?.email || ''} 
                    onChange={e => setData({...data, site: {...data.site, contact: {...data.site.contact, email: e.target.value}}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Phone Number</label>
                  <input 
                    value={data.site.contact?.phone || ''} 
                    onChange={e => setData({...data, site: {...data.site, contact: {...data.site.contact, phone: e.target.value}}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">WhatsApp Number</label>
                  <input 
                    value={data.site.contact?.whatsapp || ''} 
                    onChange={e => setData({...data, site: {...data.site, contact: {...data.site.contact, whatsapp: e.target.value}}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Location / Address</label>
                  <input 
                    value={data.site.contact?.address || ''} 
                    onChange={e => setData({...data, site: {...data.site, contact: {...data.site.contact, address: e.target.value}}})}
                    className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-8 border-t border-white/5">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-display font-bold mb-4">Social Links</h3>
                <button 
                  type="button"
                  onClick={() => {
                    const newSocials = [...(data.site.socialLinks || [])];
                    newSocials.push({ platform: '', url: '', icon: '' });
                    setData({...data, site: {...data.site, socialLinks: newSocials}});
                  }}
                  className="px-6 py-2 bg-brand-pink/20 hover:bg-brand-pink/30 text-brand-pink rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                  Add Social Link
                </button>
              </div>
              
              <div className="space-y-6">
                {(data.site.socialLinks || []).map((social: any, idx: number) => (
                  <div key={idx} className="p-8 rounded-3xl bg-white/5 border border-white/10 space-y-6 relative group">
                    <button 
                      type="button"
                      onClick={() => {
                        const newSocials = data.site.socialLinks.filter((_: any, i: number) => i !== idx);
                        setData({...data, site: {...data.site, socialLinks: newSocials}});
                      }}
                      className="absolute top-4 right-4 p-2 bg-red-500/10 text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={16} />
                    </button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Platform Name</label>
                        <input 
                          value={social.platform} 
                          onChange={e => {
                            const newSocials = [...data.site.socialLinks];
                            newSocials[idx].platform = e.target.value;
                            setData({...data, site: {...data.site, socialLinks: newSocials}});
                          }}
                          placeholder="e.g. Github"
                          className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Profile URL</label>
                        <input 
                          value={social.url} 
                          onChange={e => {
                            const newSocials = [...data.site.socialLinks];
                            newSocials[idx].url = e.target.value;
                            setData({...data, site: {...data.site, socialLinks: newSocials}});
                          }}
                          placeholder="https://..."
                          className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Icon (FontAwesome Class)</label>
                        <input 
                          value={social.faIcon || ''} 
                          onChange={e => {
                            const newSocials = [...data.site.socialLinks];
                            newSocials[idx].faIcon = e.target.value;
                            setData({...data, site: {...data.site, socialLinks: newSocials}});
                          }}
                          placeholder="e.g. fa-brands fa-github"
                          className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-mono text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Icon Base Color (Hex)</label>
                        <div className="flex gap-4">
                          <input 
                            type="color"
                            value={social.color || '#9ca3af'}
                            onChange={e => {
                              const newSocials = [...data.site.socialLinks];
                              newSocials[idx].color = e.target.value;
                              setData({...data, site: {...data.site, socialLinks: newSocials}});
                            }}
                            className="w-14 h-14 rounded-xl bg-black/40 border border-white/10 p-1 cursor-pointer"
                          />
                          <input 
                            value={social.color || '#9ca3af'}
                            onChange={e => {
                              const newSocials = [...data.site.socialLinks];
                              newSocials[idx].color = e.target.value;
                              setData({...data, site: {...data.site, socialLinks: newSocials}});
                            }}
                            className="flex-1 h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                          />
                        </div>
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Icon Hover Color (Hex)</label>
                        <div className="flex gap-4">
                          <input 
                            type="color"
                            value={social.hoverColor || '#ff0080'}
                            onChange={e => {
                              const newSocials = [...data.site.socialLinks];
                              newSocials[idx].hoverColor = e.target.value;
                              setData({...data, site: {...data.site, socialLinks: newSocials}});
                            }}
                            className="w-14 h-14 rounded-xl bg-black/40 border border-white/10 p-1 cursor-pointer"
                          />
                          <input 
                            value={social.hoverColor || '#ff0080'}
                            onChange={e => {
                              const newSocials = [...data.site.socialLinks];
                              newSocials[idx].hoverColor = e.target.value;
                              setData({...data, site: {...data.site, socialLinks: newSocials}});
                            }}
                            className="flex-1 h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* PNG Upload removed as per request */}
                  </div>
                ))}
                {(!data.site.socialLinks || data.site.socialLinks.length === 0) && (
                  <div className="py-12 text-center border-2 border-dashed border-white/10 rounded-[2rem]">
                    <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">No social links added yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Portfolio Page Config */}
        {activeSection === 'portfolio' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass p-12 rounded-[3.5rem] border border-white/5 space-y-8">
            <h3 className="text-2xl font-display font-bold mb-4">Portfolio Page Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Prefix Title</label>
                <input 
                  value={data.portfolio.title} 
                  onChange={e => setData({...data, portfolio: {...data.portfolio, title: e.target.value}})}
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all"
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Highlighted Text</label>
                <input 
                  value={data.portfolio.highlight} 
                  onChange={e => setData({...data, portfolio: {...data.portfolio, highlight: e.target.value}})}
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all text-brand-pink"
                />
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Hero Description</label>
              <textarea 
                rows={3}
                value={data.portfolio.description} 
                onChange={e => setData({...data, portfolio: {...data.portfolio, description: e.target.value}})}
                className="w-full bg-black/40 border border-white/10 rounded-3xl p-8 outline-none focus:border-brand-pink transition-all resize-none leading-relaxed"
              />
            </div>
          </motion.div>
        )}

        {/* Blog Page Config */}
        {activeSection === 'blog' && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass p-12 rounded-[3.5rem] border border-white/5 space-y-8">
            <h3 className="text-2xl font-display font-bold mb-4">Blog Page Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Prefix Title</label>
                <input 
                  value={data.blog.title} 
                  onChange={e => setData({...data, blog: {...data.blog, title: e.target.value}})}
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-red transition-all"
                />
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Highlighted Text</label>
                <input 
                  value={data.blog.highlight} 
                  onChange={e => setData({...data, blog: {...data.blog, highlight: e.target.value}})}
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-red transition-all text-brand-red"
                />
              </div>
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Hero Description</label>
              <textarea 
                rows={3}
                value={data.blog.description} 
                onChange={e => setData({...data, blog: {...data.blog, description: e.target.value}})}
                className="w-full bg-black/40 border border-white/10 rounded-3xl p-8 outline-none focus:border-brand-red transition-all resize-none leading-relaxed"
              />
            </div>
          </motion.div>
        )}

        <button 
          type="submit" disabled={loading}
          className="w-full h-16 bg-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.01] transition-all glow-shadow sticky bottom-4 z-10"
        >
          <Save size={22} /> {loading ? 'Updating Page Config...' : 'Apply Content Changes'}
        </button>
      </form>
    </div>
  );
}

function NavigationTab() {
  const [links, setLinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'navigation'), (snapshot) => {
      if (snapshot.exists()) setLinks(snapshot.data().links || []);
      else {
        // Seed default links if none exist
        const defaults = [
          { name: 'Home', href: '/' },
          { name: 'About', href: '#about' },
          { name: 'Services', href: '#services' },
          { name: 'Portfolio', href: '/portfolio' },
          { name: 'Blog', href: '/blog' },
          { name: 'Contact', href: '#contact' },
        ];
        setLinks(defaults);
      }
    });
    return unsub;
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'navigation'), { links });
      alert('Navigation updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/navigation');
    } finally {
      setLoading(false);
    }
  };

  const addLink = () => {
    setLinks([...links, { name: 'New Link', href: '#' }]);
  };

  const removeLink = (index: number) => {
    const newLinks = links.filter((_, i) => i !== index);
    setLinks(newLinks);
  };

  const updateLink = (index: number, field: string, value: string) => {
    const newLinks = [...links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    setLinks(newLinks);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-display font-bold">Navigation Menu</h2>
          <p className="text-gray-500">Manage your site's header navigation links</p>
        </div>
        <button 
          onClick={addLink}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-bold flex items-center gap-2 transition-all"
        >
          <Plus size={18} /> Add Menu Item
        </button>
      </div>

      <div className="space-y-4">
        {links.map((link, idx) => (
          <div key={idx} className="glass p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row gap-6 items-end">
            <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Label Name</label>
                <input 
                  value={link.name} 
                  onChange={e => updateLink(idx, 'name', e.target.value)}
                  className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Href / URL (use # for anchors)</label>
                <input 
                  value={link.href} 
                  onChange={e => updateLink(idx, 'href', e.target.value)}
                  className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all"
                />
              </div>
            </div>
            <button 
              onClick={() => removeLink(idx)}
              className="w-full md:w-12 h-12 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all"
            >
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>

      <button 
        onClick={handleSave}
        disabled={loading}
        className="w-full h-16 bg-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.01] transition-all glow-shadow sticky bottom-4 z-10"
      >
        <Save size={22} /> {loading ? 'Saving Menu...' : 'Apply Navigation Changes'}
      </button>
    </div>
  );
}

function OverviewTab() {
  const [counts, setCounts] = useState({ services: 0, projects: 0, messages: 0 });
  const [dbStatus, setDbStatus] = useState<'checking' | 'active' | 'error'>('checking');
  const IMGBB_API_KEY = (import.meta as any).env.VITE_IMGBB_API_KEY;
  const CLOUD_NAME = (import.meta as any).env.VITE_CLOUDINARY_CLOUD_NAME;
  const UPLOAD_PRESET = (import.meta as any).env.VITE_CLOUDINARY_UPLOAD_PRESET;

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const paths = ['services', 'projects', 'messages'];
        const newCounts: any = {};
        for (const p of paths) {
          const s = await getDocs(collection(db, p));
          newCounts[p] = s.size;
        }
        setCounts(newCounts);
        setDbStatus('active');
      } catch (err) {
        console.error("DB Status Error:", err);
        setDbStatus('error');
      }
    };
    fetchCounts();
  }, []);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Active Services', val: counts.services, color: 'text-brand-pink' },
          { label: 'Live Projects', val: counts.projects, color: 'text-brand-red' },
          { label: 'Inquiries', val: counts.messages, color: 'text-brand-pink' },
        ].map((stat, idx) => (
          <div key={idx} className="glass p-8 rounded-[2rem] border border-white/5 space-y-4 hover:border-white/10 transition-all">
            <p className="text-gray-500 text-xs font-black uppercase tracking-widest leading-none">{stat.label}</p>
            <p className={`text-6xl font-display font-bold ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* System Status */}
        <div className="glass p-10 rounded-[3rem] border border-white/5 space-y-6">
          <div>
            <h4 className="text-2xl font-bold">System Status</h4>
            <p className="text-gray-500 text-sm">Real-time configuration check</p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm font-bold">ImgBB API Config</span>
              {IMGBB_API_KEY ? (
                <span className="text-[10px] px-3 py-1 bg-green-500/20 text-green-400 rounded-full font-black uppercase tracking-widest">Active</span>
              ) : (
                <span className="text-[10px] px-3 py-1 bg-brand-red/20 text-brand-red rounded-full font-black uppercase tracking-widest">Not Found</span>
              )}
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm font-bold">Cloudinary Video API</span>
              {CLOUD_NAME && UPLOAD_PRESET ? (
                <span className="text-[10px] px-3 py-1 bg-green-500/20 text-green-400 rounded-full font-black uppercase tracking-widest">Active</span>
              ) : (
                <span className="text-[10px] px-3 py-1 bg-amber-500/20 text-amber-500 rounded-full font-black uppercase tracking-widest">Link Only</span>
              )}
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
              <span className="text-sm font-bold">Database Connection</span>
              {dbStatus === 'active' ? (
                <span className="text-[10px] px-3 py-1 bg-green-500/20 text-green-400 rounded-full font-black uppercase tracking-widest">Connected</span>
              ) : dbStatus === 'checking' ? (
                <span className="text-[10px] px-3 py-1 bg-white/10 text-white rounded-full font-black uppercase tracking-widest animate-pulse">Checking...</span>
              ) : (
                <span className="text-[10px] px-3 py-1 bg-brand-red/20 text-brand-red rounded-full font-black uppercase tracking-widest">Error</span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass p-10 rounded-[3rem] border border-white/5 flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <h4 className="text-2xl font-bold">Quick Actions</h4>
            <p className="text-gray-500 text-sm">Common management shortcuts</p>
          </div>
          <div className="flex gap-4">
            <button className="flex-grow px-6 py-4 glass rounded-xl text-sm font-bold hover:bg-white/5 transition-all">Export JSON</button>
            <button 
              onClick={() => window.open('/', '_blank')}
              className="flex-grow px-6 py-4 bg-white text-black rounded-xl text-sm font-bold hover:bg-gray-200 transition-all"
            >
              Live Preview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SiteTab() {
  const [data, setData] = useState<any>({
    logoText: "SHAED.DEV",
    email: "shahed@example.com",
    github: "",
    linkedin: "",
    facebook: "",
    location: "Dhaka, Bangladesh"
  });
  const [sectionConfig, setSectionConfig] = useState<any>({
    about: true,
    services: true,
    portfolio: true,
    testimonials: true,
    blog: true,
    contact: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubSite = onSnapshot(doc(db, 'config', 'site'), (snapshot) => {
      if (snapshot.exists()) setData(snapshot.data());
    });
    
    const unsubSections = onSnapshot(doc(db, 'config', 'sections'), (snapshot) => {
      if (snapshot.exists()) setSectionConfig(prev => ({ ...prev, ...snapshot.data() }));
    });

    return () => {
      unsubSite();
      unsubSections();
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await Promise.all([
        setDoc(doc(db, 'config', 'site'), data),
        setDoc(doc(db, 'config', 'sections'), sectionConfig)
      ]);
      alert('Settings updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config');
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setSectionConfig((prev: any) => ({
      ...prev,
      [section]: prev[section] === false ? true : false
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-10">
      <div className="glass p-10 rounded-[3rem] border border-white/5 space-y-10">
        <div>
          <h3 className="text-xl font-display font-black uppercase tracking-tight text-white italic mb-8">Base Configuration</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Logo Text</label>
              <input 
                value={data.logoText} onChange={e => setData({...data, logoText: e.target.value})}
                className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-bold"
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Contact Email</label>
              <input 
                value={data.email} onChange={e => setData({...data, email: e.target.value})}
                className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-bold"
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Location</label>
              <input 
                value={data.location} onChange={e => setData({...data, location: e.target.value})}
                className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-bold"
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">GitHub URL</label>
              <input 
                value={data.github} onChange={e => setData({...data, github: e.target.value})}
                className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="glass p-10 rounded-[3rem] border border-white/5 space-y-8">
        <div>
          <h3 className="text-xl font-display font-black uppercase tracking-tight text-white italic mb-2">Section Orchestration</h3>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Enable or disable standard layout modules on the homepage.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { id: 'about', label: 'About Me', icon: <User size={20} /> },
            { id: 'services', label: 'Services', icon: <Settings size={20} /> },
            { id: 'portfolio', label: 'Portfolio', icon: <Briefcase size={20} /> },
            { id: 'testimonials', label: 'Reviews', icon: <MessageSquare size={20} /> },
            { id: 'blog', label: 'Blog Feed', icon: <FileText size={20} /> },
            { id: 'contact', label: 'Contact Hub', icon: <Home size={20} /> }
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => toggleSection(sec.id)}
              className={`p-6 rounded-[2rem] border transition-all flex flex-col gap-4 items-start ${
                sectionConfig[sec.id] !== false 
                ? 'bg-brand-pink/10 border-brand-pink/30 text-white' 
                : 'bg-white/5 border-white/5 text-gray-500 opacity-50'
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${sectionConfig[sec.id] !== false ? 'bg-brand-pink text-white' : 'bg-white/5 text-gray-500'}`}>
                {sec.icon}
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-widest">{sec.label}</p>
                <p className="text-[10px] font-bold mt-1 uppercase opacity-60">
                  {sectionConfig[sec.id] !== false ? 'Visible on Home' : 'Hidden from site'}
                </p>
              </div>
              <div className={`mt-2 h-1.5 w-full rounded-full overflow-hidden bg-black/40`}>
                <motion.div 
                  initial={false}
                  animate={{ width: sectionConfig[sec.id] !== false ? '100%' : '0%' }}
                  className="h-full bg-brand-pink"
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      <button 
        type="submit" disabled={loading}
        className="w-full h-16 bg-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.01] transition-all glow-shadow sticky bottom-4 z-10"
      >
        <Save size={22} /> {loading ? 'Updating Identity...' : 'Apply Global Changes'}
      </button>
    </form>
  );
}

function HeroTab() {
  const [data, setData] = useState<any>({
    title: "Hi, I'm",
    name: "Shahed Afridi",
    description: "I create powerful automation systems...",
    image: "",
    buttons: [
      { label: 'View Portfolio', url: '#portfolio', primary: true },
      { label: 'Download CV', url: '#', primary: false }
    ],
    showSocials: true,
    phrases: [],
    stats: [],
    badge1: { label: 'Industry Expert', sublabel: 'AI Strategist' },
    badge2: { label: 'Full Stack', sublabel: 'Web Developer' }
  });
  const [newPhrase, setNewPhrase] = useState('');
  const [newStat, setNewStat] = useState({ label: '', value: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'hero'), (snapshot) => {
      if (snapshot.exists()) setData(snapshot.data());
    });
    return unsub;
  }, []);

  const addPhrase = () => {
    if (!newPhrase.trim()) return;
    setData({ ...data, phrases: [...(data.phrases || []), newPhrase.trim()] });
    setNewPhrase('');
  };

  const removePhrase = (idx: number) => {
    const updated = data.phrases.filter((_: any, i: number) => i !== idx);
    setData({ ...data, phrases: updated });
  };

  const addStat = () => {
    if (!newStat.label.trim() || !newStat.value.trim()) return;
    setData({ ...data, stats: [...(data.stats || []), { ...newStat }] });
    setNewStat({ label: '', value: '' });
  };

  const removeStat = (idx: number) => {
    const updated = (data.stats || []).filter((_: any, i: number) => i !== idx);
    setData({ ...data, stats: updated });
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'hero'), data);
      alert('Hero content saved!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/hero');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4">
      {/* Visual Identity Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 bg-white/5 p-8 rounded-[2.5rem] border border-white/5 backdrop-blur-md">
        <div>
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tight">Hero <span className="text-gradient">Experience</span></h2>
          <p className="text-gray-500 mt-1 font-medium">Control the narrative of your landing page's primary section.</p>
        </div>
        <button 
          onClick={handleSave} disabled={loading}
          className="px-8 h-14 bg-white text-black rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:scale-[1.03] transition-all active:scale-95 shadow-2xl group"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} className="group-hover:rotate-12 transition-transform" />}
          {loading ? 'Publishing...' : 'Publish Portolio'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Profile & Identity Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <Image size={24} />
            </div>
            <h3 className="text-lg font-display font-black tracking-tight uppercase">Identity & Portrait</h3>
          </div>
          
          <div className="space-y-8">
            <ImageUpload 
              label="Portrait Image"
              currentImage={data.image}
              onUploadSuccess={(url) => setData({...data, image: url})}
              aspectRatio="aspect-square"
            />
            
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Greeting Headline</label>
                <input 
                  value={data.title} onChange={e => setData({...data, title: e.target.value})}
                  placeholder="e.g. Hi, I'm"
                  className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all font-display font-bold"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Your Full Name</label>
                <input 
                  value={data.name} onChange={e => setData({...data, name: e.target.value})}
                  placeholder="Shahed Afridi"
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-display font-black text-2xl"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Effects Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <Type size={24} />
            </div>
            <div>
              <h3 className="text-lg font-display font-black tracking-tight uppercase">Dynamic Phrases</h3>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-black">Animated wiping text sequence</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex gap-2">
              <input 
                value={newPhrase} 
                onChange={e => setNewPhrase(e.target.value)}
                placeholder="e.g. AI Prompt Engineer"
                className="flex-1 h-11 bg-black/40 border border-white/10 rounded-xl px-4 text-xs outline-none focus:border-brand-pink transition-all"
                onKeyDown={e => e.key === 'Enter' && addPhrase()}
              />
              <button 
                type="button"
                onClick={addPhrase} 
                className="px-5 bg-white text-black rounded-xl text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
              {(data.phrases || []).map((phrase: string, idx: number) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-xl border border-white/10 group animate-in fade-in zoom-in duration-300">
                  <span className="text-[10px] font-bold text-gray-300">{phrase}</span>
                  <button onClick={() => removePhrase(idx)} className="text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={12} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Global Statistics Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <BarChart3 size={24} />
            </div>
            <div>
              <h3 className="text-lg font-display font-black tracking-tight uppercase">Hero Statistics</h3>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-black">Display metrics below bio</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-2">
              <input 
                value={newStat.value} 
                onChange={e => setNewStat({...newStat, value: e.target.value})}
                placeholder="Value (e.g. 50+)"
                className="h-11 bg-black/40 border border-white/10 rounded-xl px-4 text-xs outline-none focus:border-brand-pink transition-all font-black text-brand-pink"
              />
              <div className="flex gap-2">
                <input 
                  value={newStat.label} 
                  onChange={e => setNewStat({...newStat, label: e.target.value})}
                  placeholder="Label (Projects)"
                  className="flex-1 h-11 bg-black/40 border border-white/10 rounded-xl px-4 text-xs outline-none focus:border-brand-pink transition-all"
                  onKeyDown={e => e.key === 'Enter' && addStat()}
                />
                <button 
                  type="button"
                  onClick={addStat} 
                  className="p-3 bg-white text-black rounded-xl transition-all hover:scale-110 active:scale-95"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(data.stats || []).map((stat: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 group transition-all hover:border-brand-pink/30 shadow-lg">
                  <div className="flex flex-col">
                    <span className="text-lg font-black text-brand-pink leading-none">{stat.value}</span>
                    <span className="text-[8px] font-black uppercase tracking-widest text-gray-500 mt-1">{stat.label}</span>
                  </div>
                  <button onClick={() => removeStat(idx)} className="text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bio & Buttons Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <Layout size={24} />
            </div>
            <h3 className="text-lg font-display font-black tracking-tight uppercase">Bio & Actions</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Hero Description</label>
              <textarea 
                rows={3}
                value={data.description} onChange={e => setData({...data, description: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-xs outline-none focus:border-brand-pink transition-all resize-none leading-relaxed text-gray-300"
              />
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Call to Action Buttons</label>
                <button 
                  type="button"
                  onClick={() => setData({...data, buttons: [...(data.buttons || []), { label: '', url: '', primary: false }]})}
                  className="text-brand-pink font-black text-[9px] uppercase tracking-[0.2em] hover:opacity-70 transition-all font-mono"
                >
                  [ Add Button ]
                </button>
              </div>
              <div className="space-y-3">
                {(data.buttons || []).map((btn: any, idx: number) => (
                  <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/10 flex flex-col gap-3 relative group">
                    <button 
                      type="button"
                      onClick={() => setData({...data, buttons: data.buttons.filter((_: any, i: number) => i !== idx)})}
                      className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-lg scale-75"
                    >
                      <Trash2 size={10} />
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        value={btn.label} onChange={e => {
                          const newBtns = [...data.buttons];
                          newBtns[idx].label = e.target.value;
                          setData({...data, buttons: newBtns});
                        }}
                        placeholder="Label"
                        className="h-10 bg-black/40 border border-white/10 rounded-lg px-3 text-[10px] font-bold outline-none focus:border-brand-pink"
                      />
                      <input 
                        value={btn.url} onChange={e => {
                          const newBtns = [...data.buttons];
                          newBtns[idx].url = e.target.value;
                          setData({...data, buttons: newBtns});
                        }}
                        placeholder="URL"
                        className="h-10 bg-black/40 border border-white/10 rounded-lg px-3 text-[10px] font-mono outline-none focus:border-brand-pink"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Social Links Visibility Toggle */}
          <div className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/10 mt-2 group hover:border-brand-pink/30 transition-all">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl transition-all ${data.showSocials ? 'bg-brand-pink/10 text-brand-pink' : 'bg-gray-800 text-gray-500'}`}>
                <Globe size={18} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-white">Social Links Visibility</p>
                <p className="text-[8px] text-gray-500 uppercase tracking-widest font-black">Show "Find me on" in Hero</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setData({...data, showSocials: !data.showSocials})}
              className={`w-12 h-7 rounded-full relative transition-all duration-300 ${data.showSocials ? 'bg-brand-pink shadow-[0_0_15px_rgba(255,54,124,0.4)]' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all duration-300 ${data.showSocials ? 'left-6' : 'left-1'} shadow-sm`} />
            </button>
          </div>
        </div>

        {/* Floating Identity Fragments */}
        <div className="lg:col-span-2 glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <Award size={24} />
            </div>
            <div>
              <h3 className="text-lg font-display font-black tracking-tight uppercase">Floating Identity Fragments</h3>
              <p className="text-[9px] text-gray-500 uppercase tracking-widest font-black">Status indicators around portrait</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-6 bg-black/20 rounded-2xl border border-white/10 space-y-4 relative group">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-pink animate-pulse" />
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Badge 01 (Top-Left)</label>
              </div>
              <div className="space-y-3">
                <input 
                  value={data.badge1?.label || ''} 
                  onChange={e => setData({...data, badge1: {...data.badge1, label: e.target.value}})}
                  placeholder="e.g. Industry Expert"
                  className="w-full h-10 bg-black/40 border border-white/10 rounded-lg px-4 text-xs outline-none focus:border-brand-pink transition-all font-bold"
                />
                <input 
                  value={data.badge1?.sublabel || ''} 
                  onChange={e => setData({...data, badge1: {...data.badge1, sublabel: e.target.value}})}
                  placeholder="e.g. AI Strategist"
                  className="w-full h-10 bg-black/40 border border-white/10 rounded-lg px-4 text-[10px] outline-none focus:border-brand-pink transition-all text-gray-500"
                />
              </div>
            </div>

            <div className="p-6 bg-black/20 rounded-2xl border border-white/10 space-y-4 relative group">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Badge 02 (Bottom-Right)</label>
              </div>
              <div className="space-y-3">
                <input 
                  value={data.badge2?.label || ''} 
                  onChange={e => setData({...data, badge2: {...data.badge2, label: e.target.value}})}
                  placeholder="e.g. Full Stack"
                  className="w-full h-10 bg-black/40 border border-white/10 rounded-lg px-4 text-xs outline-none focus:border-brand-red/50 transition-all font-bold"
                />
                <input 
                  value={data.badge2?.sublabel || ''} 
                  onChange={e => setData({...data, badge2: {...data.badge2, sublabel: e.target.value}})}
                  placeholder="e.g. Web Developer"
                  className="w-full h-10 bg-black/40 border border-white/10 rounded-lg px-4 text-[10px] outline-none focus:border-brand-red/50 transition-all text-gray-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AboutTab() {
  const [data, setData] = useState<any>({
    title: "Passionate developer based in Bangladesh",
    bio: "I bridge the gap between complex tech and user-centric design...",
    image: "",
    experience: "2+",
    projectsCount: "50+"
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'about'), (snapshot) => {
      if (snapshot.exists()) setData(snapshot.data());
    });
    return unsub;
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'about'), data);
      alert('About section updated!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/about');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="glass p-12 rounded-[3.5rem] border border-white/5 space-y-10">
      <div className="space-y-4">
        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Header Title</label>
        <input 
          value={data.title} onChange={e => setData({...data, title: e.target.value})}
          className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-bold"
        />
      </div>
      <div className="space-y-4">
        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Full Bio</label>
        <textarea 
          rows={6}
          value={data.bio} onChange={e => setData({...data, bio: e.target.value})}
          className="w-full bg-black/40 border border-white/10 rounded-3xl p-8 outline-none focus:border-brand-pink transition-all resize-none leading-relaxed"
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <ImageUpload 
          label="Profile Picture"
          currentImage={data.image}
          onUploadSuccess={(url) => setData({...data, image: url})}
          aspectRatio="aspect-square"
        />
        <div className="space-y-6">
          <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10 space-y-6">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black uppercase tracking-widest text-brand-pink">Dynamic Stats / Facts</label>
            </div>
            
            <AboutFactsManager />
          </div>
        </div>
      </div>
      <button 
        type="submit" disabled={loading}
        className="w-full h-16 bg-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.01] transition-all glow-shadow"
      >
        <Save size={22} /> {loading ? 'Saving...' : 'Update About Content'}
      </button>
    </form>
  );
}

function AboutFactsManager() {
  const [facts, setFacts] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'aboutFacts'), orderBy('order', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setFacts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  const handleAdd = async () => {
    try {
      await addDoc(collection(db, 'aboutFacts'), {
        label: 'New Stat',
        value: '0',
        order: facts.length,
        isPublished: true,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'aboutFacts');
    }
  };

  const handleUpdate = async (id: string, field: string, val: any) => {
    try {
      await updateDoc(doc(db, 'aboutFacts', id), { [field]: val });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `aboutFacts/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this fact?')) return;
    try {
      await deleteDoc(doc(db, 'aboutFacts', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `aboutFacts/${id}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {facts.map((fact) => (
          <div key={fact.id} className="flex flex-col gap-4 p-5 bg-black/40 border border-white/10 rounded-2xl group hover:border-brand-pink/30 transition-all">
            <div className="flex items-center gap-4">
              <input 
                value={fact.value} 
                onChange={e => handleUpdate(fact.id, 'value', e.target.value)}
                placeholder="Value (e.g. 10+)" 
                className="w-24 h-10 bg-black/40 border border-white/10 rounded-xl px-3 text-sm font-black text-brand-pink focus:border-brand-pink outline-none"
              />
              <input 
                value={fact.label} 
                onChange={e => handleUpdate(fact.id, 'label', e.target.value)}
                placeholder="Label (e.g. Projects)" 
                className="flex-1 h-10 bg-black/40 border border-white/10 rounded-xl px-3 text-xs uppercase tracking-widest font-bold text-gray-400 focus:border-brand-pink outline-none"
              />
              <button 
                onClick={() => handleUpdate(fact.id, 'isPublished', !fact.isPublished)}
                className={`p-2 rounded-lg transition-all ${fact.isPublished ? 'text-brand-pink bg-brand-pink/10' : 'text-gray-600 bg-white/5'}`}
                title={fact.isPublished ? 'Published' : 'Hidden'}
              >
                {fact.isPublished ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
              <button onClick={() => handleDelete(fact.id)} className="p-2 text-gray-600 hover:text-brand-red transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-600">Color</label>
                <input 
                  type="color"
                  value={fact.color || '#ec4899'}
                  onChange={e => handleUpdate(fact.id, 'color', e.target.value)}
                  className="w-6 h-6 rounded-md bg-transparent cursor-pointer border-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-[8px] font-black uppercase tracking-widest text-gray-600">Order</label>
                <input 
                  type="number"
                  value={fact.order || 0}
                  onChange={e => handleUpdate(fact.id, 'order', parseInt(e.target.value))}
                  className="w-12 h-8 bg-black/40 border border-white/10 rounded-lg px-2 text-[10px] outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <button 
        type="button"
        onClick={handleAdd}
        className="w-full h-12 bg-white/5 border border-dashed border-white/20 rounded-2xl flex items-center justify-center gap-3 text-gray-500 hover:text-white hover:border-brand-pink/50 hover:bg-brand-pink/5 transition-all text-[10px] font-black uppercase tracking-[0.2em]"
      >
        <Plus size={16} /> Add New Fact
      </button>
    </div>
  );
}

function ListManager({ 
  collectionName, 
  title, 
  categoryDefault = '',
  useDynamicCategories = false
}: { 
  collectionName: string, 
  title: string, 
  categoryDefault?: string,
  useDynamicCategories?: boolean
}) {
  const [items, setItems] = useState<any[]>([]);
  const [dynamicCategories, setDynamicCategories] = useState<any[]>([]);
  const [isEditing, setIsEditing] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => {
      // If ordering fails (e.g. index missing), fallback to simple query
      onSnapshot(collection(db, collectionName), (snapshot) => {
        setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
    });
    return unsub;
  }, [collectionName]);

  useEffect(() => {
    if (useDynamicCategories) {
      const unsub = onSnapshot(collection(db, 'categories'), (snapshot) => {
        setDynamicCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      });
      return unsub;
    }
  }, [useDynamicCategories]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item? This action is permanent.')) return;
    try {
      await deleteDoc(doc(db, collectionName, id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${collectionName}/${id}`);
    }
  }

  const togglePublish = async (item: any) => {
    try {
      await updateDoc(doc(db, collectionName, item.id), {
        isPublished: !item.isPublished
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${collectionName}/${item.id}`);
    }
  };

  const handleSave = async (e: any) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const data: any = Object.fromEntries(formData);
    
    // Add non-form data from state
    if (isEditing.image) data.image = isEditing.image;
    if (isEditing.videoUrl) data.videoUrl = isEditing.videoUrl;
    if (isEditing.gallery) data.gallery = isEditing.gallery;
    data.isPublished = isEditing.isPublished !== undefined ? isEditing.isPublished : true;
    data.showInHome = isEditing.showInHome !== undefined ? isEditing.showInHome : true;
    if (data.order) data.order = Number(data.order);
    
    try {
      if (isEditing.id) {
        await updateDoc(doc(db, collectionName, isEditing.id), data);
      } else {
        data.createdAt = serverTimestamp();
        await addDoc(collection(db, collectionName), data);
      }
      setIsEditing(null);
      alert(`${title} saved successfully!`);
    } catch (err) {
      console.error(`Error saving ${collectionName}:`, err);
      // Try to give a more readable error if it's a rule violation
      if (err instanceof Error && err.message.includes('permission-denied')) {
        alert(`Access Denied: You don't have permission to save this. Check if all required fields are provided.`);
      } else {
        alert(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
      handleFirestoreError(err, OperationType.WRITE, collectionName);
    } finally {
      setLoading(false);
    }
  };

  const defaultCategories = ["Web Development", "AI", "IoT", "Automation", "Mobile Apps", "UI/UX Design"];
  const displayCategories = useDynamicCategories && dynamicCategories.length > 0 
    ? dynamicCategories.map(c => c.title || c.name).filter(Boolean)
    : defaultCategories;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/5">
        <div>
          <h4 className="text-xl font-bold">{title} Management</h4>
          <p className="text-gray-500 text-sm">Organize your {collectionName} here</p>
        </div>
        <button 
          onClick={() => setIsEditing({ 
            category: categoryDefault
          })}
          className="px-6 py-3 bg-white text-black rounded-xl font-bold flex items-center gap-2 hover:bg-gray-200 transition-all shadow-xl"
        >
          <Plus size={20} /> New {title}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="glass p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between group hover:border-brand-pink/30 transition-all overflow-hidden relative">
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-start">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
                   {item.image ? (
                     <img src={item.image} className="w-full h-full object-cover" />
                   ) : (
                     <Briefcase size={24} className="text-gray-600"/>
                   )}
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => togglePublish(item)} 
                    title={item.isPublished === false ? "Publish" : "Unpublish"}
                    className={`p-2 transition-colors rounded-lg ${item.isPublished === false ? 'text-amber-500 bg-amber-500/10 hover:bg-amber-500/20' : 'text-green-500 bg-green-500/10 hover:bg-green-500/20'}`}
                  >
                    {item.isPublished === false ? <EyeOff size={16}/> : <Eye size={16}/>}
                  </button>
                  <button 
                    onClick={async () => {
                      try {
                        await updateDoc(doc(db, collectionName, item.id), {
                          showInHome: item.showInHome === false ? true : false
                        });
                      } catch (err) {
                        handleFirestoreError(err, OperationType.UPDATE, `${collectionName}/${item.id}`);
                      }
                    }} 
                    title={item.showInHome === false ? "Show in Home" : "Hide from Home"}
                    className={`p-2 transition-colors rounded-lg ${item.showInHome === false ? 'text-gray-500 bg-white/5 hover:bg-white/10' : 'text-brand-pink bg-brand-pink/10 hover:bg-brand-pink/20'}`}
                  >
                    <Home size={16}/>
                  </button>
                  <button onClick={() => setIsEditing(item)} className="p-2 text-gray-400 hover:text-white transition-colors bg-white/5 rounded-lg"><Edit2 size={16}/></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-gray-400 hover:text-brand-red transition-colors bg-white/5 rounded-lg"><Trash2 size={16}/></button>
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-lg leading-tight group-hover:text-brand-pink transition-colors">{item.title || item.name}</h4>
                  {item.isPublished === false && (
                    <span className="text-[10px] px-2 py-0.5 bg-white/5 text-gray-500 rounded font-black uppercase tracking-widest border border-white/5">Draft</span>
                  )}
                </div>
                <div className="inline-block px-3 py-1 bg-brand-pink/10 text-brand-pink text-[9px] font-black uppercase tracking-widest mt-2 rounded-full border border-brand-pink/20">
                  {item.category || item.role}
                </div>
              </div>
              <p className="text-gray-500 text-xs line-clamp-3 leading-relaxed">
                {item.description || item.content || item.excerpt}
              </p>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 backdrop-blur-xl"
              onClick={() => setIsEditing(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="relative w-full max-w-2xl glass p-10 md:p-14 rounded-[3.5rem] border border-white/20 shadow-2xl my-auto"
            >
              <h3 className="text-3xl font-display font-bold mb-10 text-gradient">{isEditing.id ? 'Modify' : 'Add New'} {title}</h3>
              <form onSubmit={handleSave} className="space-y-8">
                {collectionName === 'projects' ? (
                  <div className="space-y-10">
                    {/* Basic Info Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-px bg-white/10" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-pink">Basic Information</h4>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Project Title</label>
                          <input 
                            name="title" 
                            defaultValue={isEditing.title} 
                            required 
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Live Project URL (Optional)</label>
                          <input 
                            name="projectLink" 
                            defaultValue={isEditing.projectLink} 
                            placeholder="https://example.com"
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Metadata Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-px bg-white/10" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-pink">Project Details</h4>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Author</label>
                          <input 
                            name="author" 
                            defaultValue={isEditing.author || 'Shahed Afridi'} 
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</label>
                          <select 
                            name="category"
                            value={isEditing.category || displayCategories[0]}
                            onChange={(e) => setIsEditing({...isEditing, category: e.target.value})}
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink appearance-none cursor-pointer font-bold"
                          >
                            {displayCategories.map(cat => (
                              <option key={cat} value={cat} className="bg-dark-surface">{cat}</option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Tech Stack</label>
                          <input 
                            name="techStack" 
                            defaultValue={isEditing.techStack} 
                            placeholder="React, Firebase..."
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Home Display Order</label>
                          <input 
                            name="order" 
                            type="number"
                            defaultValue={isEditing.order || 0} 
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Media Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-px bg-white/10" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-pink">Media Showcase</h4>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        <ImageUpload 
                          label="Main Cover Image"
                          currentImage={isEditing.image}
                          onUploadSuccess={(url) => setIsEditing({...isEditing, image: url})}
                          aspectRatio="aspect-video"
                        />
                        <VideoUpload 
                          label="Project Demo Video"
                          currentVideo={isEditing.videoUrl}
                          onUploadSuccess={(url) => setIsEditing({...isEditing, videoUrl: url})}
                        />
                      </div>
                      <GalleryUpload 
                        currentImages={isEditing.gallery}
                        onUploadSuccess={(urls) => setIsEditing({...isEditing, gallery: urls})}
                      />
                    </div>

                    {/* Content Section */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-px bg-white/10" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-pink">Content & Description</h4>
                        <div className="h-px flex-1 bg-white/10" />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Brief Summary</label>
                        <textarea 
                          name="description" 
                          defaultValue={isEditing.description} 
                          required 
                          rows={3} 
                          className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 outline-none focus:border-brand-pink resize-none leading-relaxed text-sm"
                        />
                      </div>
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Detailed Content (Markdown Supported)</label>
                        <textarea 
                          name="content" 
                          defaultValue={isEditing.content} 
                          placeholder="Describe your project development process, features, etc..."
                          rows={10} 
                          className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 outline-none focus:border-brand-pink resize-y leading-relaxed text-sm font-mono"
                        />
                      </div>
                    </div>

                    {/* Visibility Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between p-6 bg-white/5 rounded-[2rem] border border-white/10">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl ${isEditing.isPublished !== false ? 'text-green-500 bg-green-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                            {isEditing.isPublished !== false ? <Eye size={24} /> : <EyeOff size={24} />}
                          </div>
                          <div>
                            <p className="text-sm font-bold uppercase tracking-widest">Public Visibility</p>
                            <p className="text-xs text-gray-500">Toggle to publish or draft this project</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsEditing({...isEditing, isPublished: isEditing.isPublished !== false ? false : true})}
                          className={`w-16 h-9 rounded-full relative transition-all duration-300 ${isEditing.isPublished !== false ? 'bg-green-500' : 'bg-gray-700'}`}
                        >
                          <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full transition-all duration-300 ${isEditing.isPublished !== false ? 'left-8.5' : 'left-1.5'}`} />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between p-6 bg-white/5 rounded-[2rem] border border-white/10">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-xl ${isEditing.showInHome !== false ? 'text-brand-pink bg-brand-pink/10' : 'text-gray-500 bg-white/5'}`}>
                            <Home size={24} />
                          </div>
                          <div>
                            <p className="text-sm font-bold uppercase tracking-widest">Show on Home</p>
                            <p className="text-xs text-gray-500">Toggle to display on landing page</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsEditing({...isEditing, showInHome: isEditing.showInHome !== false ? false : true})}
                          className={`w-16 h-9 rounded-full relative transition-all duration-300 ${isEditing.showInHome !== false ? 'bg-brand-pink' : 'bg-gray-700'}`}
                        >
                          <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full transition-all duration-300 ${isEditing.showInHome !== false ? 'left-8.5' : 'left-1.5'}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={`${(collectionName === 'categories' || collectionName === 'education') ? 'block' : 'grid grid-cols-1 md:grid-cols-2'} gap-10`}>
                      {(collectionName !== 'categories' && collectionName !== 'education') && (
                        <ImageUpload 
                          label="Item Preview Image"
                          currentImage={isEditing.image}
                          onUploadSuccess={(url) => setIsEditing({...isEditing, image: url})}
                          aspectRatio={collectionName === 'portfolio' ? 'aspect-video' : 'aspect-square'}
                        />
                      )}

                      <div className="space-y-6 flex-grow">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                            {collectionName === 'testimonials' ? 'Client Name' : 
                             collectionName === 'categories' ? 'Category Name' :
                             collectionName === 'education' ? 'Degree/Exam Title' :
                             (collectionName === 'blog' ? 'Article Title' : 'Project Title')}
                          </label>
                          <input 
                            name={collectionName === 'testimonials' ? 'name' : 'title'} 
                            defaultValue={isEditing.name || isEditing.title} 
                            required 
                            className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink font-bold transition-all"
                          />
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isEditing.isPublished !== false ? 'text-green-500 bg-green-500/10' : 'text-amber-500 bg-amber-500/10'}`}>
                              {isEditing.isPublished !== false ? <Eye size={18} /> : <EyeOff size={18} />}
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase tracking-widest">Publish Status</p>
                              <p className="text-[10px] text-gray-500">Public site</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsEditing({...isEditing, isPublished: isEditing.isPublished !== false ? false : true})}
                            className={`w-14 h-8 rounded-full relative transition-all duration-300 ${isEditing.isPublished !== false ? 'bg-green-500' : 'bg-gray-700'}`}
                          >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all duration-300 ${isEditing.isPublished !== false ? 'left-7' : 'left-1'}`} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                          <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${isEditing.showInHome !== false ? 'text-brand-pink bg-brand-pink/10' : 'text-gray-500 bg-white/5'}`}>
                              <Home size={18} />
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase tracking-widest">Show Home</p>
                              <p className="text-[10px] text-gray-500">Landing page</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsEditing({...isEditing, showInHome: isEditing.showInHome !== false ? false : true})}
                            className={`w-14 h-8 rounded-full relative transition-all duration-300 ${isEditing.showInHome !== false ? 'bg-brand-pink' : 'bg-gray-700'}`}
                          >
                            <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all duration-300 ${isEditing.showInHome !== false ? 'left-7' : 'left-1'}`} />
                          </button>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Home Display Order</label>
                            <input 
                              name="order" 
                              type="number"
                              defaultValue={isEditing.order || 0} 
                              className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink font-bold transition-all text-sm"
                            />
                        </div>

                        {(collectionName === 'blog' && useDynamicCategories) ? (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</label>
                              <select 
                                name="category"
                                value={isEditing.category || displayCategories[0]}
                                onChange={(e) => setIsEditing({...isEditing, category: e.target.value})}
                                className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink appearance-none cursor-pointer font-bold"
                              >
                                {displayCategories.map(cat => (
                                  <option key={cat} value={cat} className="bg-dark-surface">{cat}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                        ) : (
                          <>
                            {(collectionName === 'blog' && !useDynamicCategories) && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</label>
                                <input name="category" defaultValue={isEditing.category} required className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink"/>
                              </div>
                            )}
                            {collectionName === 'blog' && (
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Publish Date</label>
                                  <input name="date" defaultValue={isEditing.date} required className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink"/>
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Tags (comma separated)</label>
                                  <input name="blogTags" defaultValue={isEditing.blogTags || isEditing.tags} placeholder="AI, Automation, Tech" className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink"/>
                                </div>
                              </div>
                            )}
                            {collectionName === 'testimonials' && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Client Role</label>
                                <input name="role" defaultValue={isEditing.role} required className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink"/>
                              </div>
                            )}
                            {collectionName === 'services' && (
                              <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Icon Identifier (Lucide/FA)</label>
                                <input name="icon" defaultValue={isEditing.icon} required className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink"/>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {collectionName !== 'blog' && (
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                          {collectionName === 'testimonials' ? 'Testimonial Text' : 
                           collectionName === 'education' ? 'Institution & Result' : 'General Description'}
                        </label>
                        <textarea 
                          name={collectionName === 'testimonials' ? 'content' : 'description'} 
                          defaultValue={isEditing.content || isEditing.description} 
                          required 
                          rows={4} 
                          className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 outline-none focus:border-brand-pink resize-none leading-relaxed text-sm"
                        />
                      </div>
                    )}

                    {collectionName === 'blog' && (
                      <div className="space-y-4">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">
                          Full Article Content (Markdown Content)
                        </label>
                        <textarea 
                          name="content" 
                          defaultValue={isEditing.content} 
                          placeholder="Write your article here using markdown..."
                          rows={12} 
                          className="w-full bg-black/40 border border-white/10 rounded-3xl p-6 outline-none focus:border-brand-pink resize-y leading-relaxed text-sm font-mono"
                        />
                      </div>
                    )}
                  </>
                )}

                <div className="flex gap-4 pt-6">
                  <button type="submit" disabled={loading} className="flex-grow h-16 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-3 active:scale-95 transition-all shadow-xl hover:bg-gray-200">
                    <Save size={20} /> {loading ? 'Saving to Cloud...' : 'Publish Item'}
                  </button>
                  <button type="button" onClick={() => setIsEditing(null)} className="h-16 px-10 glass text-white rounded-2xl font-bold hover:bg-white/5 transition-all">
                    Discard
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DesignTab() {
  const [data, setData] = useState<any>({
    googleFonts: "Inter:wght@400;500;600;700&family=Space+Grotesk:wght@300;500;700",
    primaryFont: "'Space Grotesk', sans-serif",
    secondaryFont: "'Inter', sans-serif",
    sections: {
      hero: {
        titleSize: "clamp(2.5rem, 8vw, 5rem)",
        titleColor: "#ffffff",
        nameSize: "clamp(3rem, 10vw, 6rem)",
        nameColor: "#ff0080",
        descSize: "1.25rem",
        descColor: "#9ca3af"
      },
      about: {
        titleSize: "3.5rem",
        titleColor: "#ffffff",
        bioSize: "1.1rem",
        bioColor: "#9ca3af"
      },
      portfolio: {
        titleSize: "3.5rem",
        titleColor: "#ffffff",
        itemTitleSize: "1.5rem",
        itemTitleColor: "#ffffff",
        itemDescSize: "0.9rem",
        itemDescColor: "#9ca3af"
      },
      global: {
        bodySize: "1rem",
        bodyColor: "#9ca3af",
        accentColor: "#ff0080"
      }
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'design'), (snapshot) => {
      if (snapshot.exists()) {
        const remoteData = snapshot.data();
        setData((prev: any) => ({
          ...prev,
          ...remoteData,
          sections: {
            ...prev.sections,
            ...remoteData.sections
          }
        }));
      }
    });
    return unsub;
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'design'), data);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/design');
    } finally {
      setLoading(false);
    }
  };

  const DesignInput = ({ label, value, onChange, type = "text", placeholder, hint }: any) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center px-1">
        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">{label}</label>
        {hint && <span className="text-[9px] text-gray-600 italic">{hint}</span>}
      </div>
      <div className="flex gap-2 group">
        {type === 'color' ? (
          <div className="relative flex items-center gap-3 w-full">
            <div className="relative w-12 h-12 shrink-0 group">
              <input 
                type="color" 
                value={value || '#ffffff'} 
                onChange={e => onChange(e.target.value)}
                className="w-full h-full rounded-xl bg-black/40 border border-white/10 p-1 cursor-pointer absolute inset-0 opacity-0 z-10"
              />
              <div 
                className="w-full h-full rounded-xl border border-white/20 shadow-inner group-hover:border-brand-pink/50 transition-all transform group-hover:scale-105" 
                style={{ backgroundColor: value || '#ffffff' }}
              />
            </div>
            <input 
              value={value || ''} 
              onChange={e => onChange(e.target.value)}
              className="flex-1 h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all text-sm font-mono uppercase focus:ring-1 focus:ring-brand-pink/30"
              placeholder="#HEXCODE"
            />
          </div>
        ) : (
          <div className="flex-1 relative">
            <input 
              value={value || ''} 
              onChange={e => onChange(e.target.value)}
              className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all text-sm font-medium focus:ring-1 focus:ring-brand-pink/30"
              placeholder={placeholder || 'e.g. 1.2rem'}
            />
            {!value && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-gray-700 pointer-events-none">Default</div>}
          </div>
        )}
      </div>
    </div>
  );

  const DesignCard = ({ title, icon, description, children, fullWidth = false }: any) => (
    <div className={`glass p-8 md:p-10 rounded-[3rem] border border-white/5 space-y-8 relative overflow-hidden group shadow-2xl transition-all hover:border-white/10 ${fullWidth ? 'col-span-full' : ''}`}>
      <div className="absolute top-0 right-0 w-48 h-48 bg-brand-pink/5 blur-[70px] -mr-24 -mt-24 pointer-events-none group-hover:bg-brand-pink/10 transition-colors duration-700" />
      <div className="flex items-start gap-5 border-b border-white/5 pb-8">
        <div className="w-14 h-14 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink shrink-0 shadow-inner">
          {icon}
        </div>
        <div>
          <h3 className="text-2xl font-display font-black tracking-tight text-white">{title}</h3>
          <p className="text-gray-500 text-[10px] uppercase tracking-widest font-black mt-1 opacity-80">{description}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
        {children}
      </div>
    </div>
  );

  return (
    <div className="space-y-10 pb-32 max-w-7xl mx-auto px-4">
      {/* Header with Save Button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-14 bg-white/5 p-10 rounded-[3rem] border border-white/5 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-brand-pink/5 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <h2 className="text-5xl font-display font-black text-white leading-tight">Visual <span className="text-gradient">Style Guide</span></h2>
          <p className="text-gray-400 mt-2 font-medium max-w-md">Fine-tune your website's typography, colors, and layout scale with professional defaults.</p>
        </div>
        <button 
          onClick={handleSave} disabled={loading}
          className="px-12 h-20 bg-white text-black rounded-[2rem] font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:scale-[1.03] transition-all active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.1)] group relative overflow-hidden z-10"
        >
          {loading ? <Loader2 className="animate-spin" size={24} /> : <Save size={24} className="group-hover:rotate-12 transition-transform" />}
          <span className="text-sm">{loading ? 'Publishing Changes...' : 'Save & Publish Styles'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {/* Step 1: Typography */}
        <DesignCard 
          title="Master Typography" 
          icon={<Type size={28} />} 
          description="Global Font Collections & Aliases"
          fullWidth
        >
          <div className="col-span-full space-y-4 bg-black/40 p-8 rounded-[2.5rem] border border-white/5 relative group">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-brand-pink flex items-center gap-2">
                <Globe size={14} /> Google Fonts Collection
              </label>
              <span className="text-[9px] text-gray-600 bg-white/5 px-3 py-1 rounded-full border border-white/5 font-bold">Recommended: Use standard variable fonts</span>
            </div>
            <input 
              value={data.googleFonts}
              onChange={e => setData({...data, googleFonts: e.target.value})}
              className="w-full h-14 bg-black/60 border border-white/10 rounded-2xl px-6 outline-none focus:border-brand-pink transition-all font-mono text-xs text-brand-pink placeholder-gray-800"
              placeholder="e.g. Inter:wght@400;700&family=Space+Grotesk:wght@300;700"
            />
            <p className="text-[10px] text-gray-500 italic mt-3 leading-relaxed flex items-start gap-2">
              <span className="shrink-0 w-4 h-4 bg-white/5 rounded flex items-center justify-center text-[8px] font-black not-italic border border-white/10">i</span>
              <span>Go to fonts.google.com &rarr; Select fonts &rarr; Copy the 'family' string from the provided URL.</span>
            </p>
          </div>
          
          <DesignInput 
            label="Heading Font Index" 
            value={data.primaryFont} 
            placeholder="'Space Grotesk', sans-serif"
            hint="Used for Large Titles"
            onChange={(v: string) => setData({...data, primaryFont: v})}
          />
          <DesignInput 
            label="Base Body Font" 
            value={data.secondaryFont} 
            placeholder="'Inter', sans-serif"
            hint="Used for Bio & Content"
            onChange={(v: string) => setData({...data, secondaryFont: v})}
          />
          <DesignInput 
            label="Theme Accent Color" 
            type="color"
            value={data.sections.global.accentColor} 
            hint="Primary Brand Color"
            onChange={(v: string) => setData({...data, sections: {...data.sections, global: {...data.sections.global, accentColor: v}}})}
          />
        </DesignCard>

        {/* Step 2: Hero Layout */}
        <DesignCard title="Hero Experience" icon={<Layout size={28} />} description="Landing Page Introduction Scale">
          <DesignInput 
            label="Greeting Size" 
            value={data.sections.hero.titleSize} 
            placeholder="clamp(2.5rem, 8vw, 5rem)"
            hint="e.g. 5rem or 64px"
            onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, titleSize: v}}})} 
          />
          <DesignInput label="Greeting Color" type="color" value={data.sections.hero.titleColor} onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, titleColor: v}}})} />
          <div className="hidden lg:block"></div>
          <DesignInput 
            label="Name Text Size" 
            value={data.sections.hero.nameSize} 
            placeholder="clamp(3rem, 10vw, 6rem)"
            hint="e.g. 6rem or 80px"
            onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, nameSize: v}}})} 
          />
          <DesignInput label="Name Text Color" type="color" value={data.sections.hero.nameColor} onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, nameColor: v}}})} />
          <div className="hidden lg:block"></div>
          <DesignInput 
            label="Bio Description Size" 
            value={data.sections.hero.descSize} 
            placeholder="1.25rem"
            hint="Default: 1.25rem"
            onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, descSize: v}}})} 
          />
          <DesignInput label="Bio Text Color" type="color" value={data.sections.hero.descColor} onChange={(v: string) => setData({...data, sections: {...data.sections, hero: {...data.sections.hero, descColor: v}}})} />
        </DesignCard>

        {/* Step 3: About Section */}
        <DesignCard title="About Me Scale" icon={<User size={28} />} description="Personal Bio & About Heading Scale">
          <DesignInput 
            label="Section Title Size" 
            value={data.sections.about.titleSize} 
            placeholder="2.5rem"
            hint="About Heading"
            onChange={(v: string) => setData({...data, sections: {...data.sections, about: {...data.sections.about, titleSize: v}}})} 
          />
          <DesignInput label="Title Color" type="color" value={data.sections.about.titleColor} onChange={(v: string) => setData({...data, sections: {...data.sections, about: {...data.sections.about, titleColor: v}}})} />
          <div className="hidden lg:block"></div>
          <DesignInput 
            label="Bio Font Size" 
            value={data.sections.about.bioSize} 
            placeholder="1.125rem"
            hint="Personal Bio Text"
            onChange={(v: string) => setData({...data, sections: {...data.sections, about: {...data.sections.about, bioSize: v}}})} 
          />
          <DesignInput label="Bio Text Color" type="color" value={data.sections.about.bioColor} onChange={(v: string) => setData({...data, sections: {...data.sections, about: {...data.sections.about, bioColor: v}}})} />
        </DesignCard>

        {/* Step 4: Content Scale */}
        <DesignCard title="Content & Global" icon={<Palette size={28} />} description="Section Headings & Card Typography">
          <DesignInput 
            label="Section Title Size" 
            value={data.sections.portfolio.titleSize} 
            placeholder="3.5rem"
            hint="About, Works, Services"
            onChange={(v: string) => setData({...data, sections: {...data.sections, portfolio: {...data.sections.portfolio, titleSize: v}}})} 
          />
          <DesignInput label="Section Title Color" type="color" value={data.sections.portfolio.titleColor} onChange={(v: string) => setData({...data, sections: {...data.sections, portfolio: {...data.sections.portfolio, titleColor: v}}})} />
          <div className="hidden lg:block"></div>
          <DesignInput 
            label="Card Heading Size" 
            value={data.sections.portfolio.itemTitleSize} 
            placeholder="1.5rem"
            hint="Project & Blog Titles"
            onChange={(v: string) => setData({...data, sections: {...data.sections, portfolio: {...data.sections.portfolio, itemTitleSize: v}}})} 
          />
          <DesignInput label="Card Heading Color" type="color" value={data.sections.portfolio.itemTitleColor} onChange={(v: string) => setData({...data, sections: {...data.sections, portfolio: {...data.sections.portfolio, itemTitleColor: v}}})} />
          <div className="hidden lg:block"></div>
          <DesignInput 
            label="Global Body Size" 
            value={data.sections.global.bodySize} 
            placeholder="1rem"
            hint="Standard text size"
            onChange={(v: string) => setData({...data, sections: {...data.sections, global: {...data.sections.global, bodySize: v}}})} 
          />
          <DesignInput label="Global Body Color" type="color" value={data.sections.global.bodyColor} onChange={(v: string) => setData({...data, sections: {...data.sections, global: {...data.sections.global, bodyColor: v}}})} />
        </DesignCard>
      </div>

      {/* Persistence Note */}
      <div className="p-8 text-center border-2 border-dashed border-white/5 rounded-[3rem] mt-10">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-700">Design settings are stored in real-time. Hit Publish to reflect across all connected apps.</p>
      </div>
    </div>
  );
}

function MessagesTab() {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('timestamp', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  const clearMessages = async () => {
    if (!confirm('Clear all message history? This cannot be undone.')) return;
    for (const m of messages) {
       await deleteDoc(doc(db, 'messages', m.id));
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-4">
        <div>
          <h4 className="text-xl font-bold">Client Inquiries</h4>
          <p className="text-gray-500 text-sm">Real-time messages from your contact form</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearMessages} className="text-brand-red text-xs font-black uppercase tracking-widest hover:underline">
            Clear All History
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6">
        {messages.length === 0 ? (
          <div className="glass p-20 text-center rounded-[3rem] border border-white/5 flex flex-col items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-gray-700">
              <MessageSquare size={40} />
            </div>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No active inquiries</p>
          </div>
        ) : (
          messages.map((msg) => (
            <motion.div 
              layout
              key={msg.id} 
              className="glass p-10 rounded-[2.5rem] border border-white/5 hover:border-brand-pink/30 hover:bg-white/[0.04] transition-all group relative overflow-hidden"
            >
              <div className="flex justify-between items-start relative z-10">
                <div className="space-y-1">
                  <h4 className="text-2xl font-bold tracking-tight">{msg.name}</h4>
                  <p className="text-brand-pink font-bold">{msg.email}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.2em] bg-white/5 px-4 py-2 rounded-full border border-white/5">
                    {msg.timestamp?.toDate().toLocaleString() || 'Recent'}
                  </span>
                </div>
              </div>
              <div className="mt-8 p-8 bg-black/40 rounded-3xl border border-white/5 text-gray-300 leading-relaxed relative z-10">
                {msg.message}
              </div>
              
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-pink/5 blur-[80px] -z-10 group-hover:bg-brand-pink/10 transition-all" />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

function AdminSettingsTab() {
  const [data, setData] = useState({
    adminEmail: '',
    primaryColor: '#ec4899',
    secondaryColor: '#dc2626',
    cmsTitle: 'SHAED.DEV CMS'
  });
  const [loading, setLoading] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passData, setPassData] = useState({ new: '', confirm: '' });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'admin'), (snapshot) => {
      if (snapshot.exists()) setData(prev => ({ ...prev, ...snapshot.data() }));
    });
    return unsub;
  }, []);

  const handleSaveConfig = async () => {
    setLoading(true);
    try {
      await setDoc(doc(db, 'config', 'admin'), data, { merge: true });
      alert('Admin settings updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'config/admin');
    } finally {
      setLoading(false);
    }
  };

  const handlePassUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passData.new !== passData.confirm) return alert("Passwords don't match");
    
    setPassLoading(true);
    try {
      const { updatePassword } = await import('firebase/auth');
      const user = auth.currentUser;
      if (!user) return;

      if (user.providerData.some(p => p.providerId === 'password')) {
        await updatePassword(user, passData.new);
        alert('Password updated successfully!');
        setPassData({ new: '', confirm: '' });
      } else {
        alert('Your account uses Google Login. You manage your password through Google Account settings OR you can setup a password account.');
      }
    } catch (err: any) {
      if (err.code === 'auth/requires-recent-login') {
        alert('Please logout and login again to change your security settings.');
      } else {
        alert('Error: ' + err.message);
      }
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 bg-white/5 p-8 rounded-[2.5rem] border border-white/5 backdrop-blur-md">
        <div>
          <h2 className="text-3xl font-display font-black text-white uppercase tracking-tight">System <span className="text-gradient">Control</span></h2>
          <p className="text-gray-500 mt-1 font-medium italic">Configure core administrator credentials and dashboard appearance.</p>
        </div>
        <button 
          onClick={handleSaveConfig} disabled={loading}
          className="px-8 h-14 bg-white text-black rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:scale-[1.03] transition-all active:scale-95 shadow-2xl group"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} className="group-hover:rotate-12 transition-transform" />}
          {loading ? 'Publishing...' : 'Save Configuration'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Visual Identity Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink">
              <Palette size={24} />
            </div>
            <h3 className="text-lg font-display font-black tracking-tight uppercase">Dashboard Branding</h3>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">CMS Panel Title</label>
              <input 
                value={data.cmsTitle} 
                onChange={e => setData({...data, cmsTitle: e.target.value})}
                className="w-full h-12 bg-black/40 border border-white/10 rounded-xl px-4 outline-none focus:border-brand-pink transition-all font-display font-bold italic"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Primary Color</label>
                <div className="flex gap-3">
                  <input 
                    type="color"
                    value={data.primaryColor}
                    onChange={e => setData({...data, primaryColor: e.target.value})}
                    className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 p-1 cursor-pointer"
                  />
                  <input 
                    value={data.primaryColor}
                    onChange={e => setData({...data, primaryColor: e.target.value})}
                    className="flex-1 h-12 bg-black/40 border border-white/10 rounded-xl px-4 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Secondary Color</label>
                <div className="flex gap-3">
                  <input 
                    type="color"
                    value={data.secondaryColor}
                    onChange={e => setData({...data, secondaryColor: e.target.value})}
                    className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 p-1 cursor-pointer"
                  />
                  <input 
                    value={data.secondaryColor}
                    onChange={e => setData({...data, secondaryColor: e.target.value})}
                    className="flex-1 h-12 bg-black/40 border border-white/10 rounded-xl px-4 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {['#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#dc2626'].map(c => (
                <button 
                  key={c}
                  onClick={() => setData({...data, primaryColor: c})}
                  className="w-6 h-6 rounded-full border border-white/10 hover:scale-125 transition-all"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Security & Access Card */}
        <div className="glass p-8 rounded-[2.5rem] border border-white/5 space-y-8">
          <div className="flex items-center gap-4 border-b border-white/5 pb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-red/10 flex items-center justify-center text-brand-red">
              <ShieldCheck size={24} />
            </div>
            <h3 className="text-lg font-display font-black tracking-tight uppercase">Access Control</h3>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Authorized Admin Gmail</label>
              <div className="relative">
                <input 
                  value={data.adminEmail} 
                  onChange={e => setData({...data, adminEmail: e.target.value})}
                  placeholder="e.g. admin@gmail.com"
                  className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl pl-12 pr-6 outline-none focus:border-brand-pink transition-all font-bold"
                />
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={20} />
              </div>
              <p className="text-[8px] text-gray-500 uppercase tracking-widest font-black ml-2">* Changing this will restrict access to the new email address.</p>
            </div>

            <div className="pt-6 border-t border-white/5">
              <form onSubmit={handlePassUpdate} className="space-y-4">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-1">Update Security Key</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="relative">
                    <input 
                      type="password"
                      placeholder="New Key"
                      value={passData.new}
                      onChange={e => setPassData({...passData, new: e.target.value})}
                      className="w-full h-12 bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 outline-none focus:border-brand-red transition-all font-mono text-sm"
                    />
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                  </div>
                  <div className="relative">
                    <input 
                      type="password"
                      placeholder="Confirm Key"
                      value={passData.confirm}
                      onChange={e => setPassData({...passData, confirm: e.target.value})}
                      className="w-full h-12 bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 outline-none focus:border-brand-red transition-all font-mono text-sm"
                    />
                    <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600" size={16} />
                  </div>
                  <button 
                    type="submit"
                    disabled={passLoading}
                    className="h-12 bg-brand-red text-white rounded-xl font-bold uppercase tracking-widest text-[10px] hover:brightness-110 transition-all flex items-center justify-center gap-2"
                  >
                    {passLoading ? <Loader2 className="animate-spin" size={16} /> : <ShieldCheck size={16} />}
                    Update Key
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 bg-brand-pink/5 border border-brand-pink/10 rounded-[2rem] flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-brand-pink/10 flex items-center justify-center text-brand-pink flex-shrink-0">
          <Globe size={32} />
        </div>
        <div>
          <h4 className="text-sm font-black uppercase tracking-widest text-white">Full Identity Control</h4>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed mb-4">
            To use a custom **Email & Password** instead of Google Login:
          </p>
          <ol className="text-xs text-gray-500 space-y-2 list-decimal ml-4">
            <li>Go to <a href="https://console.firebase.google.com/project/gen-lang-client-0157099592/authentication/providers" target="_blank" className="text-brand-pink hover:underline">Firebase Console</a></li>
            <li>In **Authentication {' > '} Sign-in method**, click **Add new provider** and select **Email/Password**.</li>
            <li>Enable it and save.</li>
            <li>Go to the **Users** tab and click **Add user** to create your custom login.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

function SectionBuilderTab() {
  const [sections, setSections] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'customSections'), orderBy('order', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      setSections(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, []);

  const handleAddSection = async () => {
    try {
      await addDoc(collection(db, 'customSections'), {
        title: 'New Section',
        subtitle: '',
        slug: 'new-section-' + Date.now(),
        layout: 'grid',
        cardType: 'popup',
        position: 'after-portfolio', // Default position
        showInHome: true,
        showViewMore: false,
        viewMoreLabel: 'Explore Collection',
        order: sections.length,
        isPublished: true,
        pageSettings: {
          theme: 'dark',
          headerVisible: true,
          customCss: ''
        },
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'customSections');
    }
  };

  const handleUpdateSection = async (id: string, updates: any) => {
    try {
      await updateDoc(doc(db, 'customSections', id), updates);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `customSections/${id}`);
    }
  };

  const handleDeleteSection = async (id: string) => {
    if (!confirm('Are you sure? This will delete the section definition.')) return;
    try {
      await deleteDoc(doc(db, 'customSections', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `customSections/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center bg-white/5 p-8 rounded-[2rem] border border-white/10">
        <div>
          <h3 className="text-xl font-display font-black uppercase tracking-tight text-white italic">Section Architecture</h3>
          <p className="text-xs text-gray-500 mt-2 font-bold uppercase tracking-widest leading-relaxed">
            BUILD CUSTOM LAYOUTS, DEDICATED PAGES, AND INTERACTIVE CONTENT MODULES.
          </p>
        </div>
        <button 
          onClick={handleAddSection}
          className="h-14 px-8 bg-gradient text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center gap-3"
        >
          <PlusCircle size={18} /> New Architecture
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {sections.map((section) => (
          <div key={section.id} className="glass p-8 rounded-[2.5rem] border border-white/10 space-y-8">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div className="flex-1 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Section Title</label>
                    <input 
                      value={section.title}
                      onChange={e => handleUpdateSection(section.id, { title: e.target.value })}
                      className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 text-sm font-bold focus:border-brand-pink outline-none transition-all text-white"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Slug (URL)</label>
                    <input 
                      value={section.slug}
                      onChange={e => handleUpdateSection(section.id, { slug: e.target.value })}
                      className="w-full h-14 bg-black/40 border border-white/10 rounded-2xl px-6 text-sm font-mono focus:border-brand-pink outline-none transition-all text-white"
                    />
                    {section.slug && (
                      <p className="text-[10px] text-brand-pink font-bold mt-2 ml-2">
                         PREVIEW URL: {window.location.origin}/section/{section.slug}
                      </p>
                    )}
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-brand-pink ml-2">Anchor ID (#)</label>
                    <input 
                      value={section.elementId || ''}
                      onChange={e => handleUpdateSection(section.id, { elementId: e.target.value })}
                      placeholder="e.g. custom-section"
                      className="w-full h-14 bg-black/60 border border-brand-pink/30 rounded-2xl px-6 text-sm text-brand-pink placeholder:text-gray-700 focus:border-brand-pink outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Layout</label>
                    <select 
                      value={section.layout}
                      onChange={e => handleUpdateSection(section.id, { layout: e.target.value })}
                      className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-[10px] font-black uppercase tracking-widest outline-none focus:border-brand-pink text-white"
                    >
                      <option value="grid">Bento Grid</option>
                      <option value="slider">Premium Slider</option>
                      <option value="list">Editorial List</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Interaction</label>
                    <select 
                      value={section.cardType}
                      onChange={e => handleUpdateSection(section.id, { cardType: e.target.value })}
                      className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-[10px] font-black uppercase tracking-widest outline-none focus:border-brand-pink text-white"
                    >
                      <option value="popup">Modal View</option>
                      <option value="page">Inner Page</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Position (Home)</label>
                    <select 
                      value={section.position || 'after-portfolio'}
                      onChange={e => handleUpdateSection(section.id, { position: e.target.value })}
                      className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-[10px] font-black uppercase tracking-widest outline-none focus:border-brand-pink text-white"
                    >
                      <option value="after-hero">After Hero</option>
                      <option value="after-about">After About</option>
                      <option value="after-services">After Services</option>
                      <option value="after-portfolio">After Portfolio</option>
                      <option value="after-testimonials">After Testimonials</option>
                      <option value="after-blog">After Blog</option>
                    </select>
                  </div>
                  <div className="flex items-end gap-3 pb-2">
                    <button 
                      onClick={() => handleUpdateSection(section.id, { showInHome: !section.showInHome })}
                      className={`h-14 flex-1 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${section.showInHome ? 'bg-brand-pink/20 text-brand-pink border border-brand-pink/20' : 'bg-white/5 text-gray-500 border border-white/5'}`}
                    >
                      {section.showInHome ? <Eye size={16} /> : <EyeOff size={16} />} 
                      Home
                    </button>
                    <button 
                      onClick={() => handleUpdateSection(section.id, { isPublished: !section.isPublished })}
                      className={`h-14 flex-1 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${section.isPublished ? 'bg-green-500/20 text-green-500 border border-green-500/20' : 'bg-white/5 text-gray-500 border border-white/5'}`}
                    >
                      {section.isPublished ? 'Live' : 'Draft'}
                    </button>
                  </div>
                </div>

                {/* Page Specialization */}
                <div className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2 text-brand-pink text-[10px] font-black uppercase tracking-widest">
                    <Settings size={14} /> Page Specialization Settings
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="flex items-center justify-between p-4 bg-black/40 rounded-2xl border border-white/5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Header Visibility</span>
                      <button 
                        onClick={() => handleUpdateSection(section.id, { pageSettings: { ...section.pageSettings, headerVisible: !section.pageSettings?.headerVisible } })}
                        className={`w-12 h-6 rounded-full relative transition-all ${section.pageSettings?.headerVisible ? 'bg-brand-pink' : 'bg-gray-700'}`}
                      >
                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${section.pageSettings?.headerVisible ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <select 
                        value={section.pageSettings?.theme || 'dark'}
                        onChange={e => handleUpdateSection(section.id, { pageSettings: { ...section.pageSettings, theme: e.target.value } })}
                        className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-[10px] font-black uppercase tracking-widest text-white"
                      >
                        <option value="dark">Cinematic Dark</option>
                        <option value="light">Studio Light</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-white/5">
                    <div className="flex items-center gap-4">
                      <div className="space-y-3 flex-1">
                        <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Show "View More" Button</label>
                        <div className="flex items-center gap-3">
                          <button 
                            onClick={() => handleUpdateSection(section.id, { showViewMore: !section.showViewMore })}
                            className={`w-12 h-6 rounded-full relative transition-all ${section.showViewMore ? 'bg-brand-pink' : 'bg-gray-700'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${section.showViewMore ? 'right-1' : 'left-1'}`} />
                          </button>
                          <span className="text-[10px] font-bold text-gray-500 uppercase">{section.showViewMore ? 'Enabled' : 'Disabled'}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Button Label</label>
                      <input 
                        value={section.viewMoreLabel || ''}
                        onChange={e => handleUpdateSection(section.id, { viewMoreLabel: e.target.value })}
                        placeholder="e.g. View All Projects"
                        className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-sm font-bold text-white focus:border-brand-pink outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-row md:flex-col gap-3 justify-center">
                 <button onClick={() => handleDeleteSection(section.id)} className="p-4 bg-brand-red/10 text-brand-red rounded-2xl hover:bg-brand-red transition-all hover:text-white">
                  <Trash2 size={24} />
                 </button>
              </div>
            </div>

            <div className="pt-8 border-t border-white/5">
              <CustomSectionItemManager sectionId={section.id} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomSectionItemManager({ sectionId }: { sectionId: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [newItemData, setNewItemData] = useState<any>({
    title: '',
    subtitle: '',
    description: '',
    image: '',
    content: '',
    link: '',
    buttonLabel: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'customItems'), 
      where('sectionId', '==', sectionId),
      orderBy('order', 'asc')
    );
    const unsub = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsub;
  }, [sectionId]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'customItems'), {
        ...newItemData,
        sectionId,
        order: items.length,
        isPublished: true,
        createdAt: serverTimestamp()
      });
      setShowAdd(false);
      setNewItemData({ title: '', subtitle: '', description: '', image: '', content: '', link: '', buttonLabel: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'customItems');
    }
  };

  const handleUpdateItem = async (itemId: string, updates: any) => {
    try {
      await updateDoc(doc(db, 'customItems', itemId), updates);
      setEditingItem(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `customItems/${itemId}`);
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Delete this item?')) return;
    try {
      await deleteDoc(doc(db, 'customItems', itemId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `customItems/${itemId}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-brand-pink flex items-center gap-2">
          <Box size={14} /> Elements / Cards
        </h4>
        <button 
          onClick={() => setShowAdd(!showAdd)}
          className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white flex items-center gap-2 transition-colors"
        >
          {showAdd ? 'Cancel' : <><PlusCircle size={14} /> Add Content</>}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAddItem} className="bg-white/5 p-8 rounded-3xl border border-white/10 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Element Title</label>
                <input 
                  value={newItemData.title}
                  onChange={e => setNewItemData({...newItemData, title: e.target.value})}
                  required 
                  className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Subtitle / Label</label>
                <input 
                  value={newItemData.subtitle}
                  onChange={e => setNewItemData({...newItemData, subtitle: e.target.value})}
                  className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Quick Description</label>
                <textarea 
                  value={newItemData.description}
                  onChange={e => setNewItemData({...newItemData, description: e.target.value})}
                  rows={3} 
                  className="w-full bg-black border border-white/10 rounded-xl p-4 text-sm resize-none text-white font-medium focus:border-brand-pink outline-none transition-all" 
                />
              </div>
              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl border border-white/5">
                <button 
                  type="button"
                  onClick={() => setNewItemData({...newItemData, showInHome: newItemData.showInHome === false ? true : false})}
                  className={`w-12 h-6 rounded-full relative transition-all ${newItemData.showInHome !== false ? 'bg-brand-pink' : 'bg-gray-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${newItemData.showInHome !== false ? 'right-1' : 'left-1'}`} />
                </button>
                <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Show on Home Page</span>
              </div>
            </div>
            
            <div className="space-y-6">
              <ImageUpload 
                onUploadSuccess={(url) => setNewItemData({...newItemData, image: url})} 
                currentImage={newItemData.image}
                label="Cover Image"
                aspectRatio="aspect-video"
              />
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Action Link / URL</label>
                <input 
                  value={newItemData.link}
                  onChange={e => setNewItemData({...newItemData, link: e.target.value})}
                  placeholder="https://..."
                  className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-xs text-white focus:border-brand-pink outline-none transition-all" 
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Button Label</label>
                <input 
                  value={newItemData.buttonLabel}
                  onChange={e => setNewItemData({...newItemData, buttonLabel: e.target.value})}
                  placeholder="e.g. Learn More"
                  className="w-full h-12 bg-black border border-white/10 rounded-xl px-4 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Deep Details (Markdown/HTML)</label>
            <textarea 
              value={newItemData.content}
              onChange={e => setNewItemData({...newItemData, content: e.target.value})}
              rows={6} 
              className="w-full bg-black border border-white/10 rounded-xl p-4 text-sm font-mono text-white focus:border-brand-pink outline-none transition-all" 
              placeholder="Detailed content for popup or inner page..." 
            />
          </div>

          <button type="submit" className="w-full h-14 bg-gradient text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:scale-[1.02] active:scale-95 transition-all shadow-xl">
            Register Element
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.id} className="bg-black/20 border border-white/5 rounded-2xl p-4 group relative overflow-hidden transition-all hover:border-brand-pink/20">
            {item.image && (
              <img src={item.image} className="w-full h-32 object-cover rounded-xl mb-4 opacity-50 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all" />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h5 className="text-[10px] font-black uppercase tracking-widest text-white truncate">{item.title}</h5>
                {!item.isPublished && <span className="text-[8px] bg-brand-red/20 text-brand-red px-1.5 rounded uppercase">Hidden</span>}
              </div>
              <p className="text-[8px] text-gray-500 uppercase tracking-widest font-bold">{item.subtitle || 'NO LABEL'}</p>
            </div>
            
            <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                type="button"
                onClick={() => handleUpdateItem(item.id, { isPublished: !item.isPublished })}
                className={`p-2 rounded-lg transition-all ${item.isPublished ? 'bg-brand-pink/20 text-brand-pink' : 'bg-white/10 text-gray-400'}`}
                title={item.isPublished ? 'Published' : 'Hidden'}
              >
                {item.isPublished ? <Eye size={14} /> : <EyeOff size={14} />}
              </button>
              <button 
                type="button"
                onClick={() => handleUpdateItem(item.id, { showInHome: item.showInHome === false ? true : false })}
                className={`p-2 rounded-lg transition-all ${item.showInHome !== false ? 'bg-blue-500/20 text-blue-400' : 'bg-white/10 text-gray-400'}`}
                title={item.showInHome !== false ? 'Shown on Home' : 'Hidden from Home'}
              >
                <Home size={14} />
              </button>
              <button 
                type="button"
                onClick={() => setEditingItem(item)} 
                className="p-2 bg-black/80 rounded-lg text-white hover:text-brand-pink transition-colors"
              >
                <Edit2 size={14} />
              </button>
              <button 
                type="button"
                onClick={() => handleDeleteItem(item.id)} 
                className="p-2 bg-black/80 rounded-lg text-white hover:text-brand-red transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-sm">
          <div className="max-w-2xl w-full glass p-10 rounded-[3rem] border border-white/10 space-y-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
            <h3 className="text-xl font-display font-black italic text-gradient uppercase">Edit Content Element</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 overflow-y-auto max-h-[60vh] pr-4 custom-scrollbar">
              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Title</label>
                  <input 
                    value={editingItem.title} 
                    onChange={e => setEditingItem({...editingItem, title: e.target.value})}
                    className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Subtitle</label>
                  <input 
                    value={editingItem.subtitle} 
                    onChange={e => setEditingItem({...editingItem, subtitle: e.target.value})}
                    className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Deep Content (Markdown/HTML)</label>
                  <textarea 
                    value={editingItem.content} 
                    onChange={e => setEditingItem({...editingItem, content: e.target.value})}
                    rows={8}
                    className="w-full bg-black border border-white/10 rounded-3xl p-6 text-sm font-mono text-white focus:border-brand-pink outline-none transition-all" 
                  />
                </div>
                <div className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10">
                  <button 
                    type="button"
                    onClick={() => setEditingItem({...editingItem, showInHome: editingItem.showInHome === false ? false : true})}
                    className={`w-12 h-6 rounded-full relative transition-all ${editingItem.showInHome !== false ? 'bg-brand-pink' : 'bg-gray-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${editingItem.showInHome !== false ? 'right-1' : 'left-1'}`} />
                  </button>
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Visible on Homepage</span>
                </div>
              </div>

              <div className="space-y-6">
                <ImageUpload 
                  onUploadSuccess={(url) => setEditingItem({...editingItem, image: url})} 
                  currentImage={editingItem.image}
                  label="Featured Image"
                  aspectRatio="aspect-square"
                />
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Action Link</label>
                  <input 
                    value={editingItem.link || ''} 
                    onChange={e => setEditingItem({...editingItem, link: e.target.value})}
                    className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-xs text-white focus:border-brand-pink outline-none transition-all" 
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Button Text</label>
                  <input 
                    value={editingItem.buttonLabel || ''} 
                    onChange={e => setEditingItem({...editingItem, buttonLabel: e.target.value})}
                    className="w-full h-14 bg-black border border-white/10 rounded-2xl px-6 text-sm text-white focus:border-brand-pink outline-none transition-all" 
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-4 pt-6 border-t border-white/5">
                <button 
                  onClick={() => handleUpdateItem(editingItem.id, editingItem)}
                  className="flex-1 h-14 bg-brand-pink text-white rounded-2xl font-black uppercase"
                >Save Changes</button>
                <button 
                  onClick={() => setEditingItem(null)}
                  className="px-8 h-14 border border-white/10 text-gray-500 rounded-2xl"
                >Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
