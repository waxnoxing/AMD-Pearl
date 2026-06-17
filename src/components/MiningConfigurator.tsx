import React, { useState, useMemo } from 'react';
import { 
  Copy, 
  Check, 
  Sliders, 
  Cpu, 
  Wallet, 
  HardDrive, 
  Flame, 
  Zap, 
  TrendingUp, 
  Sparkles,
  HelpCircle,
  ShieldCheck,
  Gauge,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Slider } from './ui/slider';

export default function MiningConfigurator() {
  // Config States - walletAddress starts empty as requested
  const [walletAddress, setWalletAddress] = useState('');
  const [workerName, setWorkerName] = useState('rig01');
  const [gpuLimit, setGpuLimit] = useState(70); // percentage, default 70%
  const [poolAddress, setPoolAddress] = useState('stratum+tcp://us2.alphapool.tech:5566');
  const [password, setPassword] = useState('x');
  const [minSclk, setMinSclk] = useState(1000); 

  // Copy status indicators
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({});

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  // SCLK calculations
  const maxSclk = useMemo(() => {
    return Math.round(2100 * (gpuLimit / 100));
  }, [gpuLimit]);

  // Estimated stats based on GPU limit percentage
  const stats = useMemo(() => {
    const ratio = gpuLimit / 100;
    const power = Math.round(220 * Math.pow(ratio, 1.8)); // Power drops exponentially
    const temp = Math.round(50 + 28 * ratio); // Temperature drops linearly
    const hashRate = Math.round(100 * Math.pow(ratio, 0.7)); // Hashrate drops slower than power
    const efficiency = Math.round((hashRate / power) * 300); // Efficiency score

    // Determine optimization tier
    let tier = "Optimal Efficiency";
    let tierColor = "text-emerald-400 border-emerald-500/30 bg-emerald-950/30";
    if (gpuLimit > 85) {
      tier = "Max Performance / High Heat";
      tierColor = "text-red-400 border-red-500/30 bg-red-950/30";
    } else if (gpuLimit < 60) {
      tier = "Low Power / Reduced Hashrate";
      tierColor = "text-amber-400 border-amber-500/30 bg-amber-950/30";
    }

    return { power, temp, hashRate, efficiency, tier, tierColor };
  }, [gpuLimit]);

  // Validation states
  const isWalletValid = useMemo(() => {
    return walletAddress.startsWith('prl') && walletAddress.length >= 30;
  }, [walletAddress]);

  const isWalletEmpty = useMemo(() => {
    return walletAddress.trim() === '';
  }, [walletAddress]);

  // Dynamic wallet placeholder for command text copy
  const walletDisp = useMemo(() => {
    return isWalletValid ? walletAddress : '<MASUKKAN_WALLET_PRL_DI_KIRI>';
  }, [walletAddress, isWalletValid]);

  // Plain text commands for copy functionality
  const step1Text = `apt update && apt install -y screen`;
  const step2Text = `rocm-smi --setperflevel manual --autorespond y\nrocm-smi --setextremum min sclk ${minSclk} --autorespond y\nrocm-smi --setextremum max sclk ${maxSclk} --autorespond y`;
  const step3Text = `cd /root\ncurl -L -o alpha-miner-amd https://github.com/AlphaMine-Tech/alpha-miner/releases/download/amd-v1.0.0/alpha-miner-amd\necho "4d240e0cecc133ee4c19d615d162ca589b1e653e0d23cf50d67922e1a1c70ef6  alpha-miner-amd" | sha256sum -c\nchmod +x alpha-miner-amd`;
  const step4Text = `#!/bin/bash\nrocm-smi --setextremum max sclk ${maxSclk} --autorespond y\nrocm-smi --setextremum min sclk ${minSclk} --autorespond y\nrocm-smi --setperflevel manual --autorespond y\necho "GPU limit ${gpuLimit}% applied. Starting miner..."\n/root/alpha-miner-amd \\\n  --pool ${poolAddress} \\\n  --address ${walletDisp} \\\n  --worker ${workerName} \\\n  --password "${password}"`;
  const step5Text = `screen -dmS cupangs bash /root/start-mining.sh`;

  // Generate Segmented Gauge Bars (15 segments total)
  const segments = Array.from({ length: 15 }, (_, i) => {
    const threshold = 50 + (i * (50 / 14)); // Maps 0-14 segments to 50%-100%
    const isActive = gpuLimit >= threshold;
    return { isActive, index: i };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-7xl mx-auto px-4 py-6 relative z-10">
      
      {/* LEFT COLUMN: Settings Panel & Tuning HUD (5 cols) */}
      <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
        
        {/* HUD Header Status */}
        <div className="flex justify-between items-center bg-zinc-950/90 border border-zinc-900 px-4 py-3 rounded-xl backdrop-blur-md shadow-lg hover-glow animate-slide-up stagger-1">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
            <span className="text-[11px] uppercase tracking-wider font-extrabold text-zinc-400">Tuning HUD Status</span>
          </div>
          <div className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold transition-all duration-300 ${stats.tierColor}`}>
            {stats.tier}
          </div>
        </div>

        {/* 1. Configuration Panel */}
        <Card className="border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border-t border-t-zinc-800 relative group overflow-hidden hover-glow animate-slide-up stagger-2">
          {/* Top colored accent line */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-red-600 via-rose-500 to-red-700"></div>
          
          <CardHeader className="pb-3 pt-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-red-950/40 text-red-500 border border-red-500/20 group-hover:scale-105 transition-transform duration-300">
                <Wallet className="h-4 w-4" />
              </div>
              <div>
                <CardTitle className="text-md font-black text-zinc-100 tracking-wide uppercase">Konfigurasi Wallet &amp; Rig</CardTitle>
                <CardDescription className="text-xs text-zinc-500">Sesuaikan target mining address server Anda</CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-1">
            
            {/* Wallet Input */}
            <div className="space-y-2 relative">
              <div className="flex justify-between items-center text-[11px] font-bold tracking-wider text-zinc-400 uppercase">
                <span>Wallet Address (PRL)</span>
                {isWalletEmpty ? (
                  <span className="text-amber-400 animate-pulse text-[10px] font-bold">Wajib diisi!</span>
                ) : isWalletValid ? (
                  <span className="text-emerald-400 flex items-center gap-1 text-[10px]">
                    <ShieldCheck className="h-3 w-3" /> Validated
                  </span>
                ) : (
                  <span className="text-red-400 text-[10px] font-bold">Wajib diawali &apos;prl&apos;</span>
                )}
              </div>
              <div className="relative group/input">
                <div className="absolute left-3 top-2.5 text-zinc-500 group-focus-within/input:text-red-500 transition-colors">
                  <Wallet className="h-4 w-4" />
                </div>
                <Input 
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  placeholder="Masukkan address prl1..."
                  className={`pl-9 bg-zinc-900/60 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-red-600/30 focus-visible:border-red-600/60 text-xs font-mono h-9.5 rounded-lg transition-all duration-300 ${
                    isWalletEmpty 
                      ? 'border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.1)] focus-visible:border-amber-500' 
                      : !isWalletValid 
                        ? 'border-red-900/50 focus-visible:border-red-500' 
                        : 'border-zinc-850'
                  }`}
                />
                <div className="absolute right-3 top-3">
                  <div className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                    isWalletEmpty 
                      ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.7)] animate-pulse' 
                      : isWalletValid 
                        ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]' 
                        : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.7)]'
                  }`}></div>
                </div>
              </div>
            </div>

            {/* Grid for Worker Name & Password */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                  <HardDrive className="h-3 w-3 text-zinc-500" />
                  <span>Worker Name</span>
                </div>
                <Input 
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                  placeholder="rig01"
                  className="bg-zinc-900/60 border-zinc-850 text-zinc-100 focus-visible:ring-red-600/30 focus-visible:border-red-600/60 text-xs h-9.5 rounded-lg font-semibold"
                />
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase">Password</div>
                <Input 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="x"
                  className="bg-zinc-900/60 border-zinc-850 text-zinc-100 focus-visible:ring-red-600/30 focus-visible:border-red-600/60 text-xs h-9.5 rounded-lg"
                />
              </div>
            </div>

            {/* Pool Settings */}
            <div className="space-y-2.5 pt-3 border-t border-zinc-900">
              <div className="text-[11px] font-bold tracking-wider text-zinc-400 uppercase flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-zinc-500" />
                <span>Pilih Stratum Pool Address</span>
              </div>
              <div className="space-y-2">
                {[
                  { region: 'US East (US-1)', value: 'stratum+tcp://us1.alphapool.tech:5566' },
                  { region: 'US West (US-2)', value: 'stratum+tcp://us2.alphapool.tech:5566' },
                  { region: 'EU Central (EU-1)', value: 'stratum+tcp://eu1.alphapool.tech:5566' },
                  { region: 'EU West (EU-2)', value: 'stratum+tcp://eu2.alphapool.tech:5566' },
                  { region: 'Singapore (SG-1)', value: 'stratum+tcp://sg1.alphapool.tech:5566' }
                ].map((pool) => {
                  const isSelected = poolAddress === pool.value;
                  return (
                    <button
                      type="button"
                      key={pool.value}
                      onClick={() => setPoolAddress(pool.value)}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all duration-300 flex justify-between items-center cursor-pointer select-none ${
                        isSelected 
                          ? 'border-red-500/80 bg-red-950/20 text-zinc-100 shadow-[0_0_12px_rgba(239,68,68,0.15)]' 
                          : 'border-zinc-850 bg-zinc-900/40 text-zinc-400 hover:border-zinc-750 hover:bg-zinc-900/60'
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className={`font-bold ${isSelected ? 'text-red-400' : 'text-zinc-300'}`}>{pool.region}</span>
                        <span className="font-mono text-[10px] text-zinc-500 break-all">{pool.value}</span>
                      </div>
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center shrink-0 transition-colors duration-300 ${
                        isSelected ? 'border-red-500 bg-red-600 text-zinc-100' : 'border-zinc-700'
                      }`}>
                        {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-zinc-100" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Advanced Tuning Console */}
        <Card className="border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] border-t border-t-zinc-850 relative group overflow-hidden hover-glow animate-slide-up stagger-3">
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-red-600 via-rose-500 to-red-700"></div>

          <CardHeader className="pb-2 pt-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-950/40 text-red-500 border border-red-500/20">
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <CardTitle className="text-md font-black text-zinc-100 tracking-wide uppercase">GPU Engine Limiter</CardTitle>
                  <CardDescription className="text-xs text-zinc-500">Geser untuk memodifikasi batas atas SCLK</CardDescription>
                </div>
              </div>
              {/* Dial Value Display */}
              <div className="relative group/value cursor-pointer flex items-center justify-center">
                <div className="absolute -inset-2.5 bg-red-600/20 rounded-full blur-[10px] opacity-70 animate-pulse"></div>
                <div className="relative z-10 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-red-500/40 text-red-400 text-sm font-black font-mono tracking-wider flex items-center gap-1 select-none">
                  <span>{gpuLimit}</span>
                  <span className="text-[10px] text-zinc-500">%</span>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-4">
            
            {/* Custom High-Tech Segmented Speedometer Gauge */}
            <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-4 space-y-4">
              <div className="flex justify-between items-center text-xs font-semibold text-zinc-400">
                <span>GPU Clock Speedometer</span>
                <span className="text-red-400 font-bold tracking-wide flex items-center gap-1">
                  <Gauge className="h-3.5 w-3.5 text-red-500 animate-pulse" /> {maxSclk} MHz / 2100 MHz
                </span>
              </div>

              {/* Segmented LED light bars */}
              <div className="flex gap-1.5 justify-between py-1">
                {segments.map((seg) => (
                  <div 
                    key={seg.index} 
                    className={`h-6.5 w-full rounded-sm transition-all duration-350 ${
                      seg.isActive 
                        ? seg.index > 11 
                          ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.7)]' 
                          : seg.index > 7 
                            ? 'bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.7)]' 
                            : 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.7)]'
                        : 'bg-zinc-850'
                    }`}
                  />
                ))}
              </div>

              {/* Custom styled slider */}
              <div className="py-2">
                <Slider 
                  value={[gpuLimit]}
                  onValueChange={(val) => setGpuLimit(val[0])}
                  min={50}
                  max={100}
                  step={1}
                  className="[&_[data-slot=slider-range]]:bg-gradient-to-r [&_[data-slot=slider-range]]:from-emerald-500 [&_[data-slot=slider-range]]:to-red-600 [&_[data-slot=slider-thumb]]:border-red-500 [&_[data-slot=slider-thumb]]:bg-zinc-100 [&_[data-slot=slider-thumb]]:shadow-[0_0_10px_rgba(220,38,38,0.6)] [&_[data-slot=slider-thumb]]:scale-110 [&_[data-slot=slider-track]]:bg-zinc-800"
                />
              </div>

              <div className="flex justify-between text-[10px] text-zinc-500 font-bold font-mono uppercase tracking-wider">
                <span>50% (Eco)</span>
                <span>70% (Tuned)</span>
                <span>85% (Aggressive)</span>
                <span>100% (Stock)</span>
              </div>
            </div>

            {/* Estimated System Impact Metrics Grid */}
            <div className="space-y-3 pt-1">
              <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-red-500 animate-spin-slow" />
                <span>Estimasi Telemetri Sistem</span>
              </h4>
              
              <div className="grid grid-cols-2 gap-3.5 text-xs">
                
                {/* Wattage card */}
                <div className="bg-zinc-900/50 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-yellow-500/20 transition-colors duration-300">
                  <div className="flex justify-between items-center text-zinc-500 font-semibold uppercase tracking-wider text-[10px]">
                    <span>Konsumsi Daya</span>
                    <Zap className="h-3.5 w-3.5 text-yellow-500" />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-xl font-black text-zinc-100">{stats.power}W</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-1 py-0.5 rounded border border-emerald-950">
                      -{Math.round(100 - (stats.power/220)*100)}%
                    </span>
                  </div>
                </div>

                {/* Thermal Card */}
                <div className="bg-zinc-900/50 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-orange-500/20 transition-colors duration-300">
                  <div className="flex justify-between items-center text-zinc-500 font-semibold uppercase tracking-wider text-[10px]">
                    <span>Suhu Inti GPU</span>
                    <Flame className="h-3.5 w-3.5 text-orange-500" />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-xl font-black text-zinc-100">~{stats.temp}°C</span>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/40 px-1 py-0.5 rounded border border-emerald-950">
                      -{78 - stats.temp}°C
                    </span>
                  </div>
                </div>

                {/* Hashrate Card */}
                <div className="bg-zinc-900/50 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-blue-500/20 transition-colors duration-300">
                  <div className="flex justify-between items-center text-zinc-500 font-semibold uppercase tracking-wider text-[10px]">
                    <span>Kinerja Hashrate</span>
                    <TrendingUp className="h-3.5 w-3.5 text-blue-400" />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-xl font-black text-zinc-100">{stats.hashRate}%</span>
                    <span className="text-[10px] text-zinc-500 font-semibold">Max SCLK</span>
                  </div>
                </div>

                {/* Efficiency Index */}
                <div className="bg-zinc-900/50 border border-zinc-900 p-3.5 rounded-xl flex flex-col justify-between hover:border-emerald-500/20 transition-colors duration-300">
                  <div className="flex justify-between items-center text-zinc-500 font-semibold uppercase tracking-wider text-[10px]">
                    <span>Skor Efisiensi</span>
                    <Cpu className="h-3.5 w-3.5 text-emerald-400 animate-pulse" />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-1.5">
                    <span className="text-xl font-black text-emerald-400">+{Math.round((stats.efficiency - 136) / 1.36)}%</span>
                    <span className="text-[10px] text-zinc-500 font-semibold">Mhz/Watt</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick tips panel */}
            <div className="flex gap-3 p-3.5 bg-red-950/15 border border-red-500/10 rounded-xl text-[11px] text-zinc-400 leading-relaxed shadow-inner">
              <div className="text-red-500 shrink-0 mt-0.5">
                <Info className="h-4.5 w-4.5" />
              </div>
              <div>
                <span className="font-extrabold text-zinc-200">Rekomendasi Panel Tuning:</span> Batas SCLK optimal berkisar pada <span className="font-extrabold text-red-400">70% - 75% (1400 - 1575 MHz)</span>. Suhu akan turun rata-rata <span className="font-semibold text-zinc-300">12°C</span> dengan efisiensi daya rig naik hingga <span className="font-semibold text-emerald-400">~22%</span> dibanding kondisi stock.
              </div>
            </div>

          </CardContent>
        </Card>
      </div>

      {/* RIGHT COLUMN: Guide Steps & Copy Terminal Widgets (7 cols) */}
      <div className="lg:col-span-7 space-y-6">
        
        {/* Title bar */}
        <div className="flex items-center justify-between border-b border-zinc-900 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="h-8 w-1 bg-red-600 rounded-full"></div>
            <div>
              <h2 className="text-lg font-black text-zinc-100 uppercase tracking-widest flex items-center gap-2">
                <span>Panduan Instalasi &amp; Eksekusi</span>
              </h2>
              <p className="text-xs text-zinc-500">Salin skrip perintah di bawah secara berurutan ke VPS Linux Anda</p>
            </div>
          </div>
        </div>

        {/* Global Warning Banner for empty wallet */}
        {!isWalletValid && (
          <div className="bg-amber-950/40 border border-amber-500/30 text-amber-300 px-4.5 py-3.5 rounded-xl text-xs flex gap-3 items-center shadow-lg animate-pulse hover-glow animate-slide-up stagger-1">
            <span className="text-lg shrink-0">⚠️</span>
            <div>
              <span className="font-bold text-amber-400">Wallet Address Belum Diisi / Tidak Valid!</span> Masukkan alamat wallet PRL Anda yang sah (diawali dengan &apos;prl&apos;) pada panel konfigurasi kiri terlebih dahulu agar berkas dan skrip eksekusi ter-generate dengan benar.
            </div>
          </div>
        )}

        {/* STEP 1 */}
        <div className="group/step relative pl-4 border-l border-zinc-900 hover:border-red-600/40 transition-colors duration-300 py-1">
          {/* Glowing step identifier node */}
          <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-zinc-900 border border-zinc-700 group-hover/step:bg-red-500 group-hover/step:border-red-400 transition-colors duration-300"></div>
          
          <Card className="border-zinc-900 bg-zinc-950/40 backdrop-blur-sm shadow-md hover:border-zinc-800 transition-all duration-300 overflow-hidden relative hover-glow animate-slide-up stagger-2">
            {/* Step count watermark */}
            <div className="absolute right-4 bottom-[-10px] text-7xl font-black text-zinc-900/15 pointer-events-none select-none font-mono">01</div>
            
            <CardHeader className="pb-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Langkah 1</span>
                  <CardTitle className="text-md font-extrabold mt-0.5 text-zinc-200">Instalasi Screen Terminal</CardTitle>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-zinc-900 text-zinc-500 border border-zinc-850">Terminal Tool</span>
              </div>
              <CardDescription className="text-xs text-zinc-400 pr-12">
                Pasang utilitas Linux <code className="text-red-400 font-semibold font-mono bg-zinc-900/60 px-1 py-0.5 rounded">screen</code> agar jalannya penambangan tidak terputus saat koneksi SSH/Putty Anda terputus.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {/* Terminal Container */}
              <div className="rounded-lg border border-zinc-850 overflow-hidden shadow-inner bg-zinc-900/60">
                {/* Terminal Header */}
                <div className="bg-zinc-950 border-b border-zinc-850 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-[10px] font-bold font-mono text-zinc-500">bash — root@vps</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-600">utf-8</span>
                </div>
                {/* Code viewport */}
                <div className="p-4 font-mono text-xs text-zinc-300 overflow-x-auto relative group/code bg-zinc-950/20">
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">1</span>
                    <span>{step1Text}</span>
                  </div>
                  <Button 
                    onClick={() => handleCopy(step1Text, 'step1')}
                    size="sm"
                    className="absolute right-3 top-3 h-7 w-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 hover:text-red-500 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step1'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* STEP 2 */}
        <div className="group/step relative pl-4 border-l border-zinc-900 hover:border-red-600/40 transition-colors duration-300 py-1">
          <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-zinc-900 border border-zinc-700 group-hover/step:bg-red-500 group-hover/step:border-red-400 transition-colors duration-300"></div>

          <Card className="border-zinc-900 bg-zinc-950/40 backdrop-blur-sm shadow-md hover:border-zinc-800 transition-all duration-300 overflow-hidden relative hover-glow animate-slide-up stagger-3">
            <div className="absolute right-4 bottom-[-10px] text-7xl font-black text-zinc-900/15 pointer-events-none select-none font-mono">02</div>

            <CardHeader className="pb-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Langkah 2</span>
                  <CardTitle className="text-md font-extrabold mt-0.5 text-zinc-200">Limitasi Frekuensi GPU ROCm ({gpuLimit}%)</CardTitle>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-zinc-900 text-red-400 border border-red-500/20">ROCm Tuning</span>
              </div>
              <CardDescription className="text-xs text-zinc-400 pr-12">
                Atur level performance AMD GPU ke manual dan limit batas atas clock menjadi <span className="text-red-400 font-bold">{maxSclk} MHz</span>. Perintah di bawah ter-update otomatis ketika Anda mengubah slider di panel kiri.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-zinc-850 overflow-hidden shadow-inner bg-zinc-900/60">
                <div className="bg-zinc-950 border-b border-zinc-850 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-[10px] font-bold font-mono text-zinc-500">rocm-smi console</span>
                  </div>
                  <span className="text-[10px] font-mono text-red-500/70 font-semibold animate-pulse">Live Sync</span>
                </div>
                
                {/* Code viewport with real-time highlighted variables */}
                <div className="p-4 font-mono text-xs text-zinc-300 overflow-x-auto relative group/code bg-zinc-950/20 leading-relaxed">
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">1</span>
                    <span className="text-zinc-500"># 1. Pindah ke mode manual</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">2</span>
                    <span>rocm-smi --setperflevel <span className="text-red-400 font-bold">manual</span> --autorespond y</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">3</span>
                    <span className="text-zinc-500"># 2. Set batas bawah SCLK</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">4</span>
                    <span>rocm-smi --setextremum min sclk <span className="text-amber-400 font-bold">{minSclk}</span> --autorespond y</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">5</span>
                    <span className="text-zinc-500"># 3. Set batas atas SCLK = {gpuLimit}%</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">6</span>
                    <span>rocm-smi --setextremum max sclk <span className="text-red-500 font-black scale-105 inline-block animate-pulse-slow shadow-red-500/20">{maxSclk}</span> --autorespond y</span>
                  </div>

                  <Button 
                    onClick={() => handleCopy(step2Text, 'step2')}
                    size="sm"
                    className="absolute right-3 top-3 h-7 w-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 hover:text-red-500 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step2'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* STEP 3 */}
        <div className="group/step relative pl-4 border-l border-zinc-900 hover:border-red-600/40 transition-colors duration-300 py-1">
          <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-zinc-900 border border-zinc-700 group-hover/step:bg-red-500 group-hover/step:border-red-400 transition-colors duration-300"></div>

          <Card className="border-zinc-900 bg-zinc-950/40 backdrop-blur-sm shadow-md hover:border-zinc-800 transition-all duration-300 overflow-hidden relative hover-glow animate-slide-up stagger-4">
            <div className="absolute right-4 bottom-[-10px] text-7xl font-black text-zinc-900/15 pointer-events-none select-none font-mono">03</div>

            <CardHeader className="pb-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Langkah 3</span>
                  <CardTitle className="text-md font-extrabold mt-0.5 text-zinc-200">Download &amp; Verifikasi Hash Miner</CardTitle>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-zinc-900 text-zinc-550 border border-zinc-850">Alpha Miner</span>
              </div>
              <CardDescription className="text-xs text-zinc-400 pr-12">
                Download binary dari repositori rilis resmi, lakukan pencocokan sidik jari berkas SHA-256 untuk memverifikasi keutuhan file, lalu berikan hak akses eksekusi.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-zinc-850 overflow-hidden shadow-inner bg-zinc-900/60">
                <div className="bg-zinc-950 border-b border-zinc-850 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-[10px] font-bold font-mono text-zinc-500">get-miner — root@vps</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-650">SHA256 Match</span>
                </div>
                <div className="p-4 font-mono text-xs text-zinc-300 overflow-x-auto relative group/code bg-zinc-950/20 leading-relaxed max-h-56 overflow-y-auto">
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">1</span>
                    <span>cd /root</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">2</span>
                    <span className="text-zinc-500"># Download Alpha Miner AMD v1.0.0</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">3</span>
                    <span className="whitespace-pre-wrap">curl -L -o alpha-miner-amd https://github.com/AlphaMine-Tech/alpha-miner/releases/download/amd-v1.0.0/alpha-miner-amd</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">4</span>
                    <span className="text-zinc-500"># Verifikasi integritas file SHA256</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">5</span>
                    <span className="whitespace-pre-wrap">echo &quot;<span className="text-yellow-500">4d240e0cecc133ee4c19d615d162ca589b1e653e0d23cf50d67922e1a1c70ef6</span>  alpha-miner-amd&quot; | sha256sum -c</span>
                  </div>
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">6</span>
                    <span>chmod +x alpha-miner-amd</span>
                  </div>

                  <Button 
                    onClick={() => handleCopy(step3Text, 'step3')}
                    size="sm"
                    className="absolute right-3 top-3 h-7 w-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 hover:text-red-500 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step3'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* STEP 4 */}
        <div className="group/step relative pl-4 border-l border-zinc-900 hover:border-red-600/40 transition-colors duration-300 py-1">
          <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-zinc-900 border border-zinc-700 group-hover/step:bg-red-500 group-hover/step:border-red-400 transition-colors duration-300"></div>

          <Card className="border-red-500/20 bg-zinc-950/80 backdrop-blur-xl shadow-2xl overflow-hidden relative hover-glow animate-slide-up stagger-5">
            <div className="absolute right-4 bottom-[-10px] text-7xl font-black text-zinc-900/10 pointer-events-none select-none font-mono">04</div>
            {/* Top glowing bar */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-red-600 via-rose-500 to-red-600"></div>

            <CardHeader className="pb-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Langkah 4</span>
                    <span className="px-1.5 py-0.5 rounded text-[8px] bg-red-950/40 border border-red-500/20 font-bold text-red-400 uppercase tracking-wider">Rekomendasi</span>
                  </div>
                  <CardTitle className="text-md font-extrabold mt-0.5 text-zinc-200">Menyusun Script Shell Otomatis (start-mining.sh)</CardTitle>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-zinc-900 text-zinc-400 border border-zinc-850">Shell Script</span>
              </div>
              <CardDescription className="text-xs text-zinc-400 pr-12">
                Buat berkas script eksekusi di <code className="text-zinc-300 font-mono">/root/start-mining.sh</code>. Berkas ini secara dinamis mengganti address wallet, nama worker, dan limit GPU Anda.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              
              {/* Terminal Viewport */}
              <div className="rounded-lg border border-zinc-850 overflow-hidden shadow-2xl bg-zinc-900/60">
                <div className="bg-zinc-950 border-b border-zinc-850 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-[10px] font-bold font-mono text-zinc-400">/root/start-mining.sh</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-600">Nano Editor</span>
                </div>
                
                <div className="p-4 font-mono text-[11px] text-zinc-300 overflow-x-auto relative group/code bg-zinc-950/30 leading-relaxed max-h-72 overflow-y-auto">
                  <div><span className="text-zinc-500 select-none mr-3"> 1</span><span className="text-red-400/80">#!/bin/bash</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 2</span><span>rocm-smi --setextremum max sclk <span className="text-red-400 font-bold">{maxSclk}</span> --autorespond y</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 3</span><span>rocm-smi --setextremum min sclk <span className="text-amber-400 font-bold">{minSclk}</span> --autorespond y</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 4</span><span>rocm-smi --setperflevel <span className="text-red-400 font-bold">manual</span> --autorespond y</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 5</span><span>echo &quot;GPU limit {gpuLimit}% applied. Starting miner...&quot;</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 6</span><span>/root/alpha-miner-amd \</span></div>
                  <div><span className="text-zinc-500 select-none mr-3"> 7</span><span>  --pool <span className="text-zinc-400 font-semibold">{poolAddress}</span> \</span></div>
                  <div>
                    <span className="text-zinc-500 select-none mr-3"> 8</span>
                    <span>  --address {isWalletValid ? (
                      <span className="text-sky-400 font-bold underline decoration-sky-600/50 break-all select-all">{walletAddress}</span>
                    ) : (
                      <span className="text-red-500 font-black animate-pulse border border-red-500/20 px-1 py-0.5 rounded bg-red-950/40 text-[10px]">{`<MASUKKAN_WALLET_PRL_DI_KIRI>`}</span>
                    )} \</span>
                  </div>
                  <div><span className="text-zinc-500 select-none mr-3"> 9</span><span>  --worker <span className="text-emerald-400 font-black">{workerName}</span> \</span></div>
                  <div><span className="text-zinc-500 select-none mr-3">10</span><span>  --password &quot;<span className="text-zinc-400">{password}</span>&quot;</span></div>

                  <div className="absolute right-3 top-3">
                    <Button 
                      onClick={() => handleCopy(step4Text, 'step4')}
                      size="sm"
                      title="Salin Isi Script"
                      className="h-7.5 w-7.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 hover:text-red-500 text-zinc-400 rounded-md transition-colors"
                    >
                      {copiedStates['step4'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Manual create via shell guide */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Metode Penulisan Manual terminal:</span>
                <div className="relative group/code">
                  <pre className="bg-zinc-900/60 border border-zinc-900 rounded-lg p-3 text-[11px] font-mono text-zinc-400 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {`nano /root/start-mining.sh\n# [Lakukan Klik Kanan / Paste script di atas, kemudian simpan berkas]\nchmod +x /root/start-mining.sh`}
                  </pre>
                  <Button 
                    onClick={() => handleCopy(`nano /root/start-mining.sh\nchmod +x /root/start-mining.sh`, 'step4_manual')}
                    size="sm"
                    className="absolute right-2 top-2 h-7 w-7 bg-zinc-900 border border-zinc-855 hover:bg-zinc-950 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step4_manual'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* STEP 5 */}
        <div className="group/step relative pl-4 border-l border-zinc-900 hover:border-red-600/40 transition-colors duration-300 py-1">
          <div className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-zinc-900 border border-zinc-700 group-hover/step:bg-red-500 group-hover/step:border-red-400 transition-colors duration-300"></div>

          <Card className="border-zinc-900 bg-zinc-950/40 backdrop-blur-sm shadow-md hover:border-zinc-800 transition-all duration-300 overflow-hidden relative hover-glow animate-slide-up stagger-6">
            <div className="absolute right-4 bottom-[-10px] text-7xl font-black text-zinc-900/15 pointer-events-none select-none font-mono">05</div>

            <CardHeader className="pb-2.5">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">Langkah 5</span>
                  <CardTitle className="text-md font-extrabold mt-0.5 text-zinc-200">Mengeksekusi Miner di Screen</CardTitle>
                </div>
                <span className="px-2 py-0.5 rounded text-[9px] font-bold font-mono bg-zinc-900 text-zinc-550 border border-zinc-850">Jalankan</span>
              </div>
              <CardDescription className="text-xs text-zinc-400 pr-12">
                Aktifkan sesi penambangan latar belakang di dalam wadah screen bernama <code className="text-zinc-300 font-mono">cupangs</code> agar eksekusi script terus berjalan secara independen.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-zinc-850 overflow-hidden shadow-inner bg-zinc-900/60">
                <div className="bg-zinc-950 border-b border-zinc-850 px-3.5 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/80"></div>
                    <span className="ml-2 text-[10px] font-bold font-mono text-zinc-500">run-mining — root@vps</span>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-650">Execution</span>
                </div>
                <div className="p-4 font-mono text-xs text-zinc-300 overflow-x-auto relative group/code bg-zinc-950/20">
                  <div className="flex">
                    <span className="text-zinc-600 select-none mr-3">1</span>
                    <span>{step5Text}</span>
                  </div>
                  <Button 
                    onClick={() => handleCopy(step5Text, 'step5')}
                    size="sm"
                    className="absolute right-3 top-3 h-7 w-7 bg-zinc-900 border border-zinc-800 hover:bg-zinc-950 hover:text-red-500 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step5'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>

              {/* Manual alternative execution */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Atau manual:</span>
                <div className="relative group/code">
                  <pre className="bg-zinc-900/60 border border-zinc-900 rounded-lg p-3 text-[11px] font-mono text-zinc-300 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                    {`screen -S cupangs\n./alpha-miner-amd --pool ${poolAddress} --address ${isWalletValid ? walletAddress : '<MASUKKAN_WALLET_PRL_DI_KIRI>'} --worker ${workerName} --password "${password}"\n# Tekan Ctrl+A lalu D untuk detach`}
                  </pre>
                  <Button 
                    onClick={() => handleCopy(`screen -S cupangs\n./alpha-miner-amd --pool ${poolAddress} --address ${isWalletValid ? walletAddress : '<MASUKKAN_WALLET_PRL_DI_KIRI>'} --worker ${workerName} --password "${password}"\n# Tekan Ctrl+A lalu D untuk detach`, 'step5_manual')}
                    size="sm"
                    className="absolute right-2 top-2 h-7 w-7 bg-zinc-900 border border-zinc-850 hover:bg-zinc-955 text-zinc-400 rounded-md transition-colors"
                  >
                    {copiedStates['step5_manual'] ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              </div>

              {/* Utility hotkeys box */}
              <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl space-y-2.5 text-xs shadow-inner hover-glow">
                <h5 className="font-extrabold text-zinc-200 flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-red-500 animate-pulse" />
                  <span>Kombinasi Tombol Pintas Sesi Screen (Penting)</span>
                </h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                  <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900/50 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Mengecek Log Miner</span>
                    <span className="mt-1.5 text-[11px] font-semibold text-zinc-300 font-mono bg-zinc-900 px-2 py-1 rounded inline-block w-fit">screen -r cupangs</span>
                  </div>
                  
                  <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900/50 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Detaching Screen</span>
                    <span className="mt-1.5 text-[11px] font-semibold text-zinc-300 font-mono bg-zinc-900 px-2 py-1 rounded inline-block w-fit">CTRL + A + D</span>
                  </div>

                  <div className="bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-900/50 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Stop Tambang</span>
                    <span className="mt-1.5 text-[11px] font-semibold text-zinc-300 font-mono bg-zinc-900 px-2 py-1 rounded inline-block w-fit">CTRL + C <span className="text-[10px] text-zinc-500 font-normal">(di dalam screen)</span></span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
