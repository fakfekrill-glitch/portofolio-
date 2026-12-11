'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  ShieldAlert,
  Terminal,
  Wrench,
  Award,
  Camera,
  Mail,
  ExternalLink,
  ZoomIn,
  Copy,
  Check,
  Send,
  CheckCircle2,
  Lock,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import DiscordActivity from '@/components/DiscordActivity';
import LightboxModal from '@/components/LightboxModal';
import AestheticBanner from '@/components/AestheticBanner';
import ScrollableReadmeWindow from '@/components/ScrollableReadmeWindow';
import { usePortfolioData } from '@/lib/portfolioStore';
import { ProjectProofItem, CertificateItem } from '@/lib/types';

const CustomInstagram = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line></svg>
);

const CustomGithub = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.2c3-.3 6-1.5 6-6.5a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 5 3 6.2 6 6.5a4.8 4.8 0 0 0-1 3.2v4"></path></svg>
);

const CustomSteam = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M12.001 0C5.373 0 .001 5.373.001 12c0 4.965 3.02 9.213 7.377 11.02l3.435-4.945c-.114-.347-.174-.72-.174-1.107 0-1.966 1.595-3.56 3.56-3.56.362 0 .71.06 1.038.16l3.456-2.467c.023-.122.036-.247.036-.374 0-1.774-1.438-3.213-3.212-3.213-1.774 0-3.213 1.44-3.213 3.213 0 .29.045.57.12.834L8.88 14.35a3.57 3.57 0 0 0-4.126-.724L2.3 17.152A11.95 11.95 0 0 1 .001 12C.001 5.373 5.373 0 12.001 0Zm3.56 10.574c-1.18 0-2.136.956-2.136 2.136 0 1.18.956 2.136 2.136 2.136 1.18 0 2.136-.956 2.136-2.136 0-1.18-.956-2.136-2.136-2.136Zm0 3.388c-.69 0-1.252-.56-1.252-1.252 0-.69.56-1.252 1.252-1.252.69 0 1.252.56 1.252 1.252 0 .69-.562 1.252-1.252 1.252ZM5.987 14.79c-.615 0-1.132.426-1.256.998L3.24 15.26c-.014-.085-.022-.172-.022-.258 0-.927.75-1.677 1.677-1.677.927 0 1.678.75 1.678 1.677 0 .093-.01.186-.026.276l-1.423.41a1.297 1.297 0 0 1 .862-1.304Zm2.228 2.264c.294.767.102 1.645-.55 2.203-.657.563-1.61.632-2.344.175L2.846 20.31a2.696 2.696 0 0 0 3.894-3.24l1.475-.014Z"/></svg>
);

const CustomFacebook = ({ size = 18 }: { size?: number }) => (
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);

const HARDWARE_SPECS = [
  {
    label: 'Target Hardware',
    detail: 'POCO X3 Pro (vayu / bhima) running Qualcomm Snapdragon 860 (SM8150).'
  },
  {
    label: 'Root & Isolation',
    detail: 'ReSukiSU native hooks with SuSFS mount namespace hiding for runtime app integrity.'
  },
  {
    label: 'Networking & Tracing',
    detail: 'Active eBPF subsystem for socket filtering and packet tracing in kernel space.'
  },
  {
    label: 'Recovery Packaging',
    detail: 'Flashable AnyKernel3 packages compatible with TWRP and OrangeFox recovery.'
  }
];

export default function HomePage() {
  const { data } = usePortfolioData();
  const { profile, certificates, projects, arsenal } = data;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalData, setModalData] = useState<{
    imageSrc: string;
    title: string;
    subtitle?: string;
    description?: string;
    tags?: string[];
    proofUrl?: string;
    readmeContent?: string;
    githubRepo?: string;
  }>({
    imageSrc: '',
    title: '',
    subtitle: '',
    description: '',
    tags: [],
    proofUrl: '',
    readmeContent: '',
    githubRepo: ''
  });

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
    trap_website: ''
  });
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [cardViewModes, setCardViewModes] = useState<Record<string, 'photo' | 'readme'>>({});
  const [wibTime, setWibTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setWibTime(
        now.toLocaleTimeString('en-GB', {
          timeZone: 'Asia/Jakarta',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyEmail = () => {
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    }
  };

  const handleOpenCertificate = (cert: CertificateItem) => {
    setModalData({
      imageSrc: cert.image,
      title: cert.title,
      subtitle: `${cert.issuer} · ${cert.date}`,
      description: cert.description || 'Verified technical competency and systems engineering credential.',
      tags: ['Certificate', cert.date],
      proofUrl: cert.credentialUrl || ''
    });
    setModalOpen(true);
  };

  const handleOpenProject = (proj: ProjectProofItem) => {
    setModalData({
      imageSrc: proj.image,
      title: proj.title,
      subtitle: `${proj.category} · ${proj.version} · ${proj.date}`,
      description: proj.description,
      tags: proj.tags,
      proofUrl: proj.proofUrl || '',
      readmeContent: proj.readmeContent || '',
      githubRepo: proj.githubRepo || ''
    });
    setModalOpen(true);
  };

  const handleOpenProfilePhoto = () => {
    setModalData({
      imageSrc: profile.photoPath,
      title: `${profile.fullName} (${'PeterMandi'})`,
      subtitle: `${profile.title} · ${profile.device}`,
      description: `${profile.bio} Focused on Qualcomm Snapdragon 860 (SM8150) Linux kernel builds.`,
      tags: ['Profile Photo', profile.device, profile.soc],
      proofUrl: ''
    });
    setModalOpen(true);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    setSending(true);
    setSendSuccess(false);
    setSendError(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState)
      });
      const json = await res.json();

      if (res.ok && json.success) {
        setSendSuccess(true);
        setFormState({ name: '', email: '', message: '', trap_website: '' });
      } else {
        setSendError(json.error || 'Unable to send your message.');
      }
    } catch {
      setSendError('Network connection dropped. Please check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const filteredProjects =
    selectedCategory === 'All'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const categories = [
    'All',
    'Android Kernel',
    'Root & SuSFS',
    'Toolchain & LLVM',
    'Deployment',
    'Hardware & Debugging'
  ];

  return (
    <div className="relative min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans overflow-x-hidden transition-colors duration-200">
      <AestheticBanner />

      <LightboxModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        imageSrc={modalData.imageSrc}
        title={modalData.title}
        subtitle={modalData.subtitle}
        description={modalData.description}
        tags={modalData.tags}
        proofUrl={modalData.proofUrl}
        readmeContent={modalData.readmeContent}
        githubRepo={modalData.githubRepo}
      />

      <div className="relative z-10">
        {/* =======================================================
            SECTION 1: HERO & PROFILE (Asymmetric 5:7 Split)
            ======================================================= */}
        <section
          id="about"
          className="pt-24 sm:pt-28 md:pt-32 pb-16 sm:pb-24 max-w-7xl mx-auto px-4 sm:px-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Full-Resolution Uncropped Profile Portrait + Discord Activity Below */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 space-y-5"
            >
              <div className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl p-4 sm:p-5 shadow-md">
                <button
                  type="button"
                  onClick={handleOpenProfilePhoto}
                  aria-label={`Inspect full resolution profile photo of ${profile.fullName}`}
                  className="relative w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-slate-800 flex items-center justify-center group"
                >
                  <img
                    src={profile.photoPath}
                    alt={`${profile.fullName} portrait`}
                    width={3000}
                    height={4000}
                    fetchPriority="high"
                    className="w-full h-auto max-h-[620px] object-contain rounded-xl group-hover:scale-[1.01] transition-transform duration-300"
                  />
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white border border-slate-700 flex items-center gap-1.5 text-xs font-mono opacity-90 group-hover:opacity-100 transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Inspect Full Photo</span>
                  </span>
                </button>

                {/* Identity Strip below portrait */}
                <div className="mt-4 pt-1 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold tracking-wide">
                      PeterMandi · Maintainer
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                      {profile.fullName}
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-950 text-emerald-800 dark:text-emerald-400 border border-emerald-700/30 dark:border-emerald-500/40 shrink-0">
                    vayu / bhima
                  </span>
                </div>

                {/* Hardware Target Metadata */}
                <dl className="mt-3.5 pt-3.5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <dt className="text-[11px] text-slate-600 dark:text-slate-400 uppercase tracking-wider">Target Device</dt>
                    <dd className="text-slate-900 dark:text-slate-100 font-semibold mt-0.5">{profile.device}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-600 dark:text-slate-400 uppercase tracking-wider">SoC Architecture</dt>
                    <dd className="text-slate-900 dark:text-slate-100 font-semibold mt-0.5">{profile.soc}</dd>
                  </div>
                </dl>
              </div>

              {/* Real-time Discord Lanyard Presence Card Directly Below Profile Photo */}
              <div id="discord-presence">
                <DiscordActivity discordId={profile.discordId} />
              </div>
            </motion.div>

            {/* Right Column: Commanding Headline, Location Telemetry, Bio, & Hardware Spec Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-6 lg:pt-2"
            >
              {/* Headline (Direct role line, no decorative pill capsule above H1 per R-09) */}
              <div>
                <p className="font-mono text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 font-semibold tracking-wide">
                  {profile.title}
                </p>
                <h1 className="text-[clamp(2.1rem,4.5vw,3.75rem)] font-black tracking-tight text-slate-900 dark:text-white mt-2 leading-[1.08]">
                  Kernel Engineering &amp; <br className="hidden sm:inline" />
                  <span className="text-emerald-700 dark:text-emerald-400">Low-Level System Tuning.</span>
                </h1>
              </div>

              {/* Grounded Location & Kernel Baseline Strip */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-slate-600 dark:text-slate-400 border-l-2 border-emerald-700 dark:border-emerald-400 pl-3">
                <span className="font-semibold text-slate-800 dark:text-slate-200">{profile.location}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">WIB {wibTime || '21:24:00'}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.kernelVersion}</span>
              </div>

              {/* Primary Bio */}
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed font-sans max-w-2xl">
                {profile.bio}
              </p>

              {/* Architectural Spec Table (clean horizontal dividers, avoids box-in-box clutter) */}
              <div className="pt-2">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2 pb-3 border-b border-slate-300 dark:border-slate-800">
                  <Terminal className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Kernel Work Scope &amp; Target Architecture</span>
                </h2>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-b border-slate-300 dark:border-slate-800">
                  {HARDWARE_SPECS.map((spec) => (
                    <div key={spec.label} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                      <dt className="sm:col-span-4 font-mono text-xs font-bold text-slate-900 dark:text-slate-100">
                        {spec.label}
                      </dt>
                      <dd className="sm:col-span-8 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-sans">
                        {spec.detail}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Action Controls */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <a
                  href="#projects"
                  className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-mono text-xs sm:text-sm font-bold transition-colors shadow-sm flex items-center justify-center min-h-[46px]"
                >
                  Browse Project Proof
                </a>

                <a
                  href="#contact"
                  className="px-5 py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-500 dark:border-slate-600 text-slate-900 dark:text-slate-100 font-mono text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 min-h-[46px]"
                >
                  <Mail className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  <span>Contact Dalu</span>
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-4 py-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 font-mono text-xs font-medium transition-colors flex items-center justify-center gap-1.5 min-h-[46px]"
                  aria-label="Copy contact email address"
                  title="Copy email address"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span className="truncate">{copiedEmail ? 'Email copied' : profile.email}</span>
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* =======================================================
            SECTION 2: ENGINEERING STACK (Asymmetric 4:8 Split)
            ======================================================= */}
        <section
          id="arsenal"
          className="py-16 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 transition-colors"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Sticky Intro */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-4 lg:sticky lg:top-28 space-y-3"
              >
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                  02 / Subsystem Stack
                </p>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                  Kernel &amp; Toolchain Domains
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  Hands-on experience maintaining Linux 4.14 downstream trees for Qualcomm Snapdragon 860, integrating kernel-space root isolation, compiler tuning, and crash diagnostics.
                </p>
              </motion.div>

              {/* Right 2x2 Architectural Grid */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                {arsenal.map((item, idx) => {
                  const icons = [Cpu, ShieldAlert, Terminal, Wrench];
                  const IconComponent = icons[idx % icons.length];

                  return (
                    <motion.div
                      key={item.category}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-5 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-700/30 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
                            <IconComponent className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                            0{idx + 1}
                          </span>
                        </div>
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 font-mono">
                          {item.category}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 leading-relaxed font-sans">
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
                        {item.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 text-[11px] font-mono bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded border border-slate-300 dark:border-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================
            SECTION 3: PROJECT DOCUMENTATION & LIVE PROOF
            ======================================================= */}
        <section id="projects" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 border-t border-slate-200 dark:border-slate-800">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 border-b border-slate-300 dark:border-slate-800 pb-6"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 uppercase tracking-wider font-semibold">
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>03 / Project Proof ({projects.length})</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                Build Releases &amp; Kernel Patches
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1.5 max-w-2xl">
                Compilation outputs, flashable zip releases, SuSFS stealth mount isolation, pstore crash dumps, and live GitHub repository README documentation.
              </p>
            </div>

            <div className="text-xs font-mono text-slate-600 dark:text-slate-400 hidden sm:block">
              Scroll live READMEs inline or open full proof modal
            </div>
          </motion.div>

          {/* Accessible Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex overflow-x-auto no-scrollbar gap-2 mb-8 py-1 -mx-4 px-4 sm:mx-0 sm:px-0"
          >
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono transition-colors shrink-0 whitespace-nowrap min-h-[44px] border ${
                    isSelected
                      ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-500 font-bold'
                      : 'bg-white dark:bg-slate-900 border-slate-400 dark:border-slate-600 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Empty State if category has 0 projects (R-27) */}
          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
              <p className="text-sm font-mono text-slate-700 dark:text-slate-300">
                No documented builds found in category &ldquo;{selectedCategory}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-mono font-bold min-h-[44px]"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, idx) => {
                const isSvg = project.image?.startsWith('data:image/svg+xml');
                const isManualPhoto = Boolean(project.image && !isSvg);
                const hasReadme = Boolean(
                  project.readmeContent ||
                    project.githubRepo ||
                    project.proofUrl?.includes('github.com') ||
                    isSvg
                );
                const currentMode = cardViewModes[project.id] || (isManualPhoto ? 'photo' : 'readme');
                // Flagship variation: widen the primary kernel repo when showing All
                const isFlagship = selectedCategory === 'All' && idx === 0 && filteredProjects.length > 2;

                return (
                  <article
                    key={project.id}
                    className={`bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex flex-col justify-between shadow-sm ${
                      isFlagship ? 'md:col-span-2' : ''
                    }`}
                  >
                    <div>
                      {/* Preview Media Header */}
                      <div
                        className={`relative bg-slate-950 overflow-hidden ${
                          isFlagship ? 'h-[260px] sm:h-[310px]' : 'aspect-video'
                        }`}
                      >
                        {currentMode === 'readme' || !isManualPhoto ? (
                          <div className="w-full h-full relative">
                            <ScrollableReadmeWindow
                              githubRepo={project.githubRepo}
                              proofUrl={project.proofUrl}
                              initialContent={project.readmeContent}
                              maxHeight={isFlagship ? 'max-h-[225px] sm:max-h-[275px]' : 'max-h-[195px]'}
                              showExpandButton={true}
                              onExpand={() => handleOpenProject(project)}
                              className="w-full h-full border-0 rounded-none"
                            />
                            {isManualPhoto && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCardViewModes((prev) => ({ ...prev, [project.id]: 'photo' }))
                                }
                                className="absolute top-2.5 right-16 px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-slate-900 text-slate-100 hover:bg-slate-800 border border-slate-600 shadow"
                              >
                                Photo Proof
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="w-full h-full relative">
                            <button
                              type="button"
                              onClick={() => handleOpenProject(project)}
                              aria-label={`Inspect photo proof for ${project.title}`}
                              className="w-full h-full block relative group"
                            >
                              <img
                                src={project.image}
                                alt={project.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                              />
                              <span className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-slate-900/90 text-white border border-slate-700 opacity-90 group-hover:opacity-100 transition-opacity">
                                <ZoomIn className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                              </span>
                            </button>

                            {hasReadme && (
                              <button
                                type="button"
                                onClick={() =>
                                  setCardViewModes((prev) => ({ ...prev, [project.id]: 'readme' }))
                                }
                                className="absolute top-2.5 right-2.5 px-2.5 py-1 rounded text-[11px] font-mono font-bold bg-slate-950/90 text-emerald-400 hover:text-emerald-300 border border-emerald-500/50 shadow"
                              >
                                Scroll README
                              </button>
                            )}
                          </div>
                        )}

                        {/* Category Label */}
                        <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-950/90 text-emerald-400 border border-emerald-500/40 pointer-events-none">
                          {project.category}
                        </div>
                      </div>

                      {/* Card Details */}
                      <div className="p-5">
                        <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-600 dark:text-slate-400 mb-1.5">
                          <span>{project.version}</span>
                          <span>{project.date}</span>
                        </div>
                        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-100 leading-snug">
                          <button
                            type="button"
                            onClick={() => handleOpenProject(project)}
                            className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                          >
                            {project.title}
                          </button>
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed font-sans">
                          {project.description}
                        </p>
                      </div>
                    </div>

                    {/* Footer Tags & Explicit Action Trigger */}
                    <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 3).map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 text-[11px] bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 rounded border border-slate-300 dark:border-slate-700"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenProject(project)}
                        className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold inline-flex items-center gap-1 py-1.5 px-2 -mr-2 rounded-lg min-h-[36px]"
                      >
                        <span>Inspect Proof</span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* =======================================================
            SECTION 4: CERTIFICATES & VERIFIED CREDENTIALS
            ======================================================= */}
        <section
          id="certificates"
          className="py-16 sm:py-24 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 transition-colors"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-12 border-b border-slate-300 dark:border-slate-800 pb-6"
            >
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-700 dark:text-emerald-400 uppercase tracking-wider font-semibold">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  <span>04 / Verified Credentials ({certificates.length})</span>
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
                  Certificates
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1.5">
                  Competency assessments and technical training records in systems engineering and software security.
                </p>
              </div>
            </motion.div>

            {certificates.length === 0 ? (
              <div className="rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-10 text-center text-sm font-mono text-slate-700 dark:text-slate-300">
                No certificates uploaded yet. Add credentials from the Admin Dashboard.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {certificates.map((cert) => (
                  <article
                    key={cert.id}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => handleOpenCertificate(cert)}
                        aria-label={`Inspect certificate image: ${cert.title}`}
                        className="relative aspect-[4/3] w-full block bg-slate-900 overflow-hidden group"
                      >
                        <img
                          src={cert.image}
                          alt={cert.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-950/90 text-slate-100 border border-slate-700">
                          {cert.date}
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-slate-900/90 text-white border border-slate-700 opacity-90 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                        </span>
                      </button>

                      <div className="p-5">
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 leading-snug">
                          <button
                            type="button"
                            onClick={() => handleOpenCertificate(cert)}
                            className="text-left hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                          >
                            {cert.title}
                          </button>
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1.5">{cert.issuer}</p>
                        {cert.description && (
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                            {cert.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 flex items-center justify-between text-xs font-mono">
                      <button
                        type="button"
                        onClick={() => handleOpenCertificate(cert)}
                        className="w-full flex items-center justify-between text-emerald-700 dark:text-emerald-400 font-semibold hover:underline py-1"
                      >
                        <span>View Full Certificate</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* =======================================================
            SECTION 5: DIRECT CONTACT & CHANNELS
            ======================================================= */}
        <section id="contact" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 border-t border-slate-200 dark:border-slate-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-xs font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
                  05 / Direct Contact
                </p>
                <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight mt-2">
                  Get in Touch
                </h2>
                <p className="text-sm text-slate-700 dark:text-slate-300 mt-2.5 leading-relaxed">
                  Want to discuss POCO X3 Pro custom kernels, SuSFS patch testing, or open-source collaboration? Reach out via email or send a message directly.
                </p>
              </div>

              {/* Primary Email Card */}
              <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 flex items-center justify-between gap-4 shadow-sm">
                <div className="min-w-0">
                  <span className="text-[11px] font-mono uppercase text-slate-600 dark:text-slate-400 block">
                    Primary Email
                  </span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-mono text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors truncate block"
                  >
                    {profile.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy primary email address"
                  className="px-3.5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-xs font-mono font-bold flex items-center gap-1.5 shrink-0 transition-colors min-h-[44px]"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Verified Social Channels */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={`https://github.com/${profile.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex items-center gap-3 group min-h-[56px]"
                >
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <CustomGithub size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">GitHub</p>
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate">@{profile.github}</p>
                  </div>
                </a>

                <a
                  href={`https://instagram.com/${profile.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex items-center gap-3 group min-h-[56px]"
                >
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <CustomInstagram size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Instagram</p>
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate">@{profile.instagram}</p>
                  </div>
                </a>

                <a
                  href={profile.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex items-center gap-3 group min-h-[56px]"
                >
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <CustomFacebook size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Facebook</p>
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate">{profile.facebook}</p>
                  </div>
                </a>

                <a
                  href={profile.steamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-emerald-700 dark:hover:border-emerald-500 transition-colors flex items-center gap-3 group min-h-[56px]"
                >
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <CustomSteam size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Steam</p>
                    <p className="text-xs font-mono font-bold text-slate-900 dark:text-slate-100 truncate">Sagiri</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Column: Accessible Contact Form */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-2xl p-6 sm:p-8 shadow-sm">
              <h3 className="font-mono text-base font-bold text-slate-900 dark:text-white mb-1.5">
                Send a Direct Message
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-sans mb-6">
                Protected by origin verification and per-IP rate limiting (max 4 messages per minute).
              </p>

              <form onSubmit={handleSendMessage} className="space-y-4">
                <div style={{ display: 'none' }} aria-hidden="true">
                  <label htmlFor="trap_website">Website</label>
                  <input
                    id="trap_website"
                    type="text"
                    name="trap_website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.trap_website}
                    onChange={(e) => setFormState({ ...formState, trap_website: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="email@example.com"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg px-3.5 py-2.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    value={formState.message}
                    onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                    placeholder="Write your question, kernel feedback, or collaboration details..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-500 dark:border-slate-600 rounded-lg p-3.5 text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 font-sans resize-y"
                  />
                </div>

                {sendSuccess && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-700/40 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 text-xs font-mono flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                    <span>Message delivered! Thank you for reaching out to Dalu Raziq (PeterMandi).</span>
                  </div>
                )}

                {sendError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-700/40 dark:border-rose-600 text-rose-800 dark:text-rose-200 text-xs font-mono flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-400" aria-hidden="true" />
                    <span>{sendError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-500 dark:hover:bg-emerald-400 disabled:opacity-50 text-white dark:text-slate-950 font-mono text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 shadow-sm min-h-[46px]"
                >
                  {sending ? (
                    <span>Sending message...</span>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* =======================================================
            FOOTER
            ======================================================= */}
        <footer className="border-t border-slate-200 dark:border-slate-800 py-10 bg-white dark:bg-slate-950 text-xs font-mono text-slate-600 dark:text-slate-400 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="text-slate-900 dark:text-slate-200 font-bold">{profile.fullName}</span> · PeterMandi
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                Qualcomm Snapdragon 860 (vayu / bhima) · {profile.location}
              </p>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 text-slate-700 dark:text-slate-300">
              <a href="#about" className="hover:text-emerald-700 dark:hover:text-emerald-400 py-1 transition-colors">About</a>
              <a href="#arsenal" className="hover:text-emerald-700 dark:hover:text-emerald-400 py-1 transition-colors">Stack</a>
              <a href="#projects" className="hover:text-emerald-700 dark:hover:text-emerald-400 py-1 transition-colors">Projects</a>
              <a href="#certificates" className="hover:text-emerald-700 dark:hover:text-emerald-400 py-1 transition-colors">Certificates</a>
              <a href="/admin" className="text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 font-bold py-1">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Admin Deck</span>
              </a>
            </nav>
          </div>
        </footer>
      </div>
    </div>
  );
}
