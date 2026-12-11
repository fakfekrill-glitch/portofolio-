import { PortfolioData } from './types';

export const initialPortfolioData: PortfolioData = {
  profile: {
    fullName: "Dalu Raziq Hidayatullah",
    firstName: "DALU",
    lastName: "RAZIQ",
    title: "Android Kernel Developer · POCO X3 Pro",
    device: "POCO X3 Pro (vayu / bhima)",
    soc: "Qualcomm Snapdragon 860 (SM8150)",
    kernelVersion: "Linux 4.14.x Modified Downstream",
    bio: "Android custom kernel developer focused on the POCO X3 Pro (vayu/bhima, Snapdragon 860). My work covers downstream kernel compilation, ReSukiSU and SuSFS namespace isolation, eBPF networking hooks, CPU governor and zRAM tuning, AnyKernel3 packaging, and crash analysis through ramoops/pstore.",
    email: "daluraziq1@gmail.com",
    photoPath: "/images/profile.jpg",
    location: "Surabaya, Indonesia",
    discordId: "582206666431266816",
    discordTag: "pushygamertag27",
    github: "fakfekrill-glitch",
    instagram: "rzq.punk",
    facebook: "Pushy",
    facebookUrl: "https://www.facebook.com/share/1JBvzZ7Nq5/",
    steamUrl: "https://steamcommunity.com/profiles/76561199395613672/"
  },
  certificates: [
    {
      id: "cert-1",
      title: "Systems & Technology Competency Certificate",
      issuer: "National Competency Standardization Board",
      date: "2024",
      image: "/certificates/certificate.png",
      description: "Verified assessment covering computing fundamentals, hardware systems maintenance, and software engineering practice."
    },
    {
      id: "cert-2",
      title: "Network & Operating System Security Training",
      issuer: "Cyber Research & Technology Academy",
      date: "2023",
      image: "/certificates/certificate1.png",
      description: "Completed coursework on operating system hardening, firmware vulnerability review, and kernel-level privilege isolation."
    },
    {
      id: "cert-3",
      title: "Software Engineering & Algorithm Logic Certificate",
      issuer: "Applied Technology Education Committee",
      date: "2023",
      image: "/certificates/certificate2.png",
      description: "Certification focused on algorithm design, memory management, and runtime execution efficiency."
    }
  ],
  projects: [
    {
      id: "proj-1",
      title: "RE404 Kernel (POCO X3 Pro · vayu/bhima)",
      category: "Android Kernel",
      version: "Linux 4.14.356 (SM8150)",
      date: "2026",
      description: "Modified downstream kernel build for the POCO X3 Pro with native ReSukiSU/BakaSU hooks, SuSFS v1.5.5 stealth mount isolation for banking-app compatibility, and active eBPF subsystem support.",
      image: "/projects/Screenshot_2026-07-15_15-57-23.png",
      tags: ["POCO X3 Pro", "KernelSU", "SuSFS", "eBPF", "SM8150"],
      proofUrl: "https://github.com/fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified",
      githubRepo: "fakfekrill-glitch/xiaomi_sm8150_kernel_e404_modified"
    },
    {
      id: "proj-2",
      title: "Clang & LLVM Cross-Compilation Pipeline",
      category: "Toolchain & LLVM",
      version: "Neutron Clang / ThinLTO",
      date: "2026",
      description: "Automated ARM64 cross-compilation pipeline built with Neutron/AOSP Clang, LLD linker, and ThinLTO flags to reduce instruction overhead and catch stack-size warnings.",
      image: "/projects/Screenshot_2022-11-04_11_41_37.png",
      tags: ["Clang", "LLVM", "ThinLTO", "ARM64"],
      proofUrl: "https://github.com/fakfekrill-glitch"
    },
    {
      id: "proj-3",
      title: "RAMoops & Console Crash Forensics",
      category: "Hardware & Debugging",
      version: "pstore / ramoops-0",
      date: "2026",
      description: "Root-cause debugging of non-GKI 4.14 kernel panics and userspace pointer dereference faults via console-ramoops and pstore logs on Snapdragon 860.",
      image: "/projects/Screenshot_2022-11-10_11_00_12.png",
      tags: ["RAMoops", "Kernel Panic", "Pstore", "SM8150"],
      proofUrl: "https://github.com/fakfekrill-glitch"
    },
    {
      id: "proj-4",
      title: "AnyKernel3 Automated Boot Packaging",
      category: "Deployment",
      version: "AnyKernel3 v3.0",
      date: "2026",
      description: "Flashable boot-patching script for TWRP and OrangeFox recovery that swaps zImage-dtb and DTBO blobs while keeping vendor ramdisk configurations intact.",
      image: "/projects/Screenshot_2022-11-01_08_57_50.png",
      tags: ["AnyKernel3", "TWRP", "OrangeFox", "DTBO"],
      proofUrl: "https://github.com/fakfekrill-glitch"
    },
    {
      id: "proj-5",
      title: "Thermal Profiling, Fast Charging & zRAM Tuning",
      category: "Android Kernel",
      version: "EAS / Schedutil / 6000mA",
      date: "2026",
      description: "Tuned Energy Aware Scheduling curves, vote-override charging limits, and LZ4 zRAM compression parameters to maintain consistent sustained performance on POCO X3 Pro.",
      image: "/projects/48e7412c-cdb2-405e-9a78-b18bab37eb1a.png",
      tags: ["EAS", "Schedutil", "Charging", "zRAM"],
      proofUrl: "https://github.com/fakfekrill-glitch"
    }
  ],
  arsenal: [
    {
      category: "Kernel Architecture & C",
      iconName: "Cpu",
      description: "Low-level C systems programming and Linux 4.14 kernel maintenance for Android downstream trees.",
      skills: ["C (Kernel Space)", "Linux Kernel 4.14.x", "Device Tree (DTS/DTBO)", "Kconfig & Makefile", "eBPF Subsystem"]
    },
    {
      category: "Root System & Stealth Isolation",
      iconName: "ShieldAlert",
      description: "Kernel-level root hooks and mount namespace hiding to pass runtime integrity verification.",
      skills: ["KernelSU Native", "ReSukiSU / BakaSU", "SuSFS Mount Hiding", "Namespace Isolation", "SELinux Policies"]
    },
    {
      category: "Toolchains & Cross-Compilation",
      iconName: "Terminal",
      description: "Compiler pipeline management and optimization flags tuned for ARM64 Kryo-485 hardware.",
      skills: ["Neutron / AOSP Clang", "LLVM & LLD Linker", "ThinLTO Linking", "Polly Vectorizer", "GCC Binutils"]
    },
    {
      category: "Packaging & Crash Forensics",
      iconName: "Wrench",
      description: "Boot image flashing workflows and hardware diagnostics for Xiaomi vayu/bhima recovery setups.",
      skills: ["AnyKernel3 Scripting", "TWRP & OrangeFox", "Fastboot & EDL", "Console RAMoops", "Qualcomm SM8150 Spec"]
    }
  ],
  lastUpdated: new Date().toISOString()
};
