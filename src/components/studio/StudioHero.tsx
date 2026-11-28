import React, { useState } from 'react';
import { Play, Camera, Phone, Star, ShieldCheck, Sparkles, Image as ImageIcon, ArrowDown, ChevronLeft, ChevronRight, Instagram } from 'lucide-react';
import { ShopInfo } from '../../types/studio';
import { parseInstagram } from '../../utils/instagram';

interface StudioHeroProps {
  shopInfo: ShopInfo;
  onBookClick: () => void;
  onExploreGallery: () => void;
}

export const StudioHero: React.FC<StudioHeroProps> = ({
  shopInfo,
  onBookClick,
  onExploreGallery,
}) => {
  const cleanPhone = shopInfo.phone.replace(/[^0-9+]/g, '');
  const insta = parseInstagram(shopInfo.instagram);
  const filmsInsta = parseInstagram(shopInfo.instagramFilms || 'https://www.instagram.com/molshreefilms');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const showcasePhotos = [
    {
      src: '/images/instagram_featured_post.jpg',
      label: 'Instagram Featured Photo',
      shortLabel: 'Featured Post',
      title: 'Royal Marriage Ceremony & Couple Session',
      desc: 'Featured photograph from our official Instagram post (@samriddhi.photo) — authentic wedding celebration, candid couple emotions, and traditional ceremony.',
      postUrl: 'https://www.instagram.com/p/DWFFe1sE_3F/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-[3/4]',
    },
    {
      src: '/images/instagram_reel_jyoti_rohit.jpg',
      label: 'Wedding Reel — Molshree Films',
      shortLabel: 'Jyoti & Rohit Reel',
      title: 'Jyoti Weds Rohit — Kumauni Wedding Reel',
      desc: 'Authentic wedding reel from Molshree Films (@molshreefilms) — "Jyoti weds Rohit.! We capture your precious movements & turns into memories. #weddingshoot #kumaunishadi".',
      postUrl: 'https://www.instagram.com/reel/DexBz_dzKi7/',
      isInstagramBest: true,
      isReel: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-[3/4]',
    },
    {
      src: '/images/instagram_post_maternity.jpg',
      label: 'Maternity Shoot — Molshree Films',
      shortLabel: 'Maternity Shoot',
      title: 'Maternity Shoot — "I Can\'t Wait to Meet You"',
      desc: 'Authentic maternity photoshoot from Molshree Films (@molshreefilms) — "I can\'t wait to meet you. Meternity shoot #mternityshoot #motherhoodjourney #babyinmybelly", capturing the radiant beauty, grace, and emotion of motherhood.',
      postUrl: 'https://www.instagram.com/p/Dd4X99ITwaE/',
      isInstagramBest: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_post_baby_birthday.jpg',
      label: 'Baby Birthday Shoot',
      shortLabel: 'Baby Birthday',
      title: 'Baby Birthday & Milestone Shoot — Molshree Films',
      desc: 'Authentic baby birthday & milestone photoshoot from Molshree Films (@molshreefilms) — "Birthday shoot ❤️ #birthdayvibes #photography #babyshoot #prebirthdayshoot", capturing angelic milestone smiles.',
      postUrl: 'https://www.instagram.com/p/Ddejb4hzHx3/',
      isInstagramBest: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_post_birthday_dxcb.jpg',
      label: 'Ayansh Birthday Celebration',
      shortLabel: 'Ayansh Birthday',
      title: 'Ayansh Birthday Celebration Shoot — Molshree Films',
      desc: 'Authentic birthday celebration photoshoot from Molshree Films (@molshreefilms) — "Ayansh birthday celebration #birthdayboy #birthdayphotoshoot #photographer", capturing joyous childhood smiles and festive balloon decor.',
      postUrl: 'https://www.instagram.com/p/DXCbShbkycz/',
      isInstagramBest: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_post_pooja_haldi.jpg',
      label: 'Haldi of Pooja Ceremony',
      shortLabel: 'Haldi Pooja',
      title: 'Haldi of Pooja — Bride Shoot & Haldi Ceremony',
      desc: 'Authentic haldi ceremony photoshoot from Molshree Films (@molshreefilms) — "Haldi of Pooja #brideshoot #haldiceremony #weddingshoot", capturing golden turmeric rituals, radiant smiles, and festive family joy.',
      postUrl: 'https://www.instagram.com/p/DXMm3_hE3wx/',
      isInstagramBest: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_post_ddoe7ip.jpg',
      label: 'Bride & Sister',
      shortLabel: 'Bride Sister',
      title: 'Two Sides One Story — Bride & Sister Portrait',
      desc: 'Authentic wedding photoshoot from our Instagram post (@samriddhi.photo) — bride and sister candid portrait, wedding inspirations, and timeless moments.',
      postUrl: 'https://www.instagram.com/p/DdOE7ipAetG/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-[3/2]',
    },
    {
      src: '/images/instagram_post_mehndi.jpg',
      label: 'Bridal Mehndi & Henna Art',
      shortLabel: 'Bridal Henna',
      title: 'Bridal Mehndi Art & Henna Photosession',
      desc: 'Authentic mehndi photoshoot from our Instagram post (@samriddhi.photo) — intricate bridal henna art, floral jewelry, and festive celebration.',
      postUrl: 'https://www.instagram.com/p/Dc8c4VZgWBv/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_candid_bride_smile.jpg',
      label: 'Candid Bridal Smile',
      shortLabel: 'Candid Smile',
      title: 'Joyful Candid Bride & Radiant Smile',
      desc: 'Authentic candid bridal portrait from our official Instagram (@samriddhi.photo) — capturing timeless raw emotions, joyful bridal smile, and fine-art wedding storytelling.',
      postUrl: 'https://www.instagram.com/p/Ddd_90CAStm/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-[3/4]',
    },
    {
      src: '/images/instagram_heritage_couple.jpg',
      label: 'Royal Marriage Ceremony',
      shortLabel: 'Royal Couple',
      title: 'Royal Marriage Ceremony & Couple Portraiture',
      desc: 'Authentic royal couple photoshoot from our official Instagram post (@samriddhi.photo) — exquisite bridal lehenga, royal groom sherwani, and heritage wedding memories.',
      postUrl: 'https://www.instagram.com/p/DWFHOuQk-_A/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-[3/4]',
    },
    {
      src: '/images/instagram_post_bride_groom.jpg',
      label: 'Bride & Groom Story',
      shortLabel: 'Bride & Groom',
      title: 'Two Sides One Story — Bride & Groom Couple Session',
      desc: 'Authentic wedding photoshoot from our Instagram post (@samriddhi.photo) — bride and groom portrait, wedding inspirations, and timeless couple goals.',
      postUrl: 'https://www.instagram.com/p/Dc6Lvk4gcKU/',
      isInstagramBest: true,
      account: 'samriddhi' as const,
      aspectClass: 'aspect-square',
    },
    {
      src: '/images/instagram_post_ashmit_bride.jpg',
      label: 'Bridal Moments Session',
      shortLabel: 'Ashmit Bride',
      title: 'Ashmit the Bride — Graceful Bridal Moments',
      desc: 'Authentic bridal shoot from Molshree Films (@molshreefilms) — "Ashmit the bride: Sometimes it\'s just not an image!!", capturing radiant bridal beauty, candid emotion, and fine-art framing.',
      postUrl: 'https://www.instagram.com/p/Ddjvn01zU0r/',
      isInstagramBest: true,
      account: 'molshree' as const,
      aspectClass: 'aspect-square',
    },
  ];

  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50 text-slate-900 border-b border-slate-200">
      {/* Background Graphic & Atmosphere featuring the Best Instagram Photo */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <img
          src="/images/instagram_post_bride_groom.jpg"
          alt="Smriti Photo Kumbh - Best Photography of Instagram @samriddhi.photo"
          className="w-full h-full object-cover object-center scale-105 filter blur-[3px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/80 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-20 pb-18 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headline & Value Proposition */}
          <div className="lg:col-span-7 space-y-7 text-left">
            
            {/* Studio Badge */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Professional Photography &amp; Video Studio in {shopInfo.city}</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.15] font-['Outfit'] text-slate-900">
                Capturing Life&apos;s Special Moments into{' '}
                <span className="text-amber-600 inline-block font-black">
                  Beautiful Photos &amp; Films
                </span>
              </h1>
              <div className="space-y-3 max-w-2xl">
                <p className="text-xl sm:text-2xl text-slate-700 font-semibold tracking-tight font-['Outfit'] leading-snug">
                  Wedding Photography • Family Portraits • 4K Drone Video • Custom Photo Framing
                </p>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                  <span className="text-amber-800 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 font-bold">Weddings &amp; Pre-Weddings</span>
                  <span className="text-amber-500">•</span>
                  <span>Haldi &amp; Mehndi</span>
                  <span className="text-amber-500">•</span>
                  <span>Studio Portraits</span>
                  <span className="text-amber-500">•</span>
                  <span>4K Drone Video</span>
                  <span className="text-amber-500">•</span>
                  <span className="text-amber-800 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 font-bold">Custom Photo Framing</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                onClick={onBookClick}
                id="hero-btn-book-session"
                className="px-6 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-amber-500 hover:bg-amber-400 shadow-xs hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2"
              >
                <Camera className="w-4 h-4 text-slate-950" />
                <span>Book a Shoot</span>
              </button>

              <a
                href={shopInfo.youtubeUrl}
                id="hero-btn-watch-film"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 hover:scale-[1.02] transition-all flex items-center gap-2 shadow-xs"
              >
                <div className="w-5 h-5 rounded-full bg-red-600 flex items-center justify-center text-white shrink-0 shadow-xs">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </div>
                <span>Watch Video</span>
              </a>

              <a
                href={insta.url}
                id="hero-btn-instagram"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-pink-700 bg-pink-50 hover:bg-pink-100 border border-pink-200 hover:scale-[1.02] transition-all flex items-center gap-2 group shadow-xs"
                title={`Follow ${insta.handle} on Instagram`}
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Instagram className="w-3 h-3" />
                </div>
                <span className="font-bold text-pink-800">{insta.handle}</span>
              </a>

              <a
                href={filmsInsta.url}
                id="hero-btn-instagram-films"
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:scale-[1.02] transition-all flex items-center gap-2 group shadow-xs"
                title={`Follow ${filmsInsta.handle} on Instagram (Films & Cinema)`}
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 flex items-center justify-center text-white shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  <Instagram className="w-3 h-3" />
                </div>
                <span className="font-bold text-rose-800">{filmsInsta.handle}</span>
              </a>

              <button
                onClick={onExploreGallery}
                id="hero-btn-view-gallery"
                className="px-4 py-3.5 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 hover:text-slate-900 hover:bg-slate-100 bg-white border border-slate-300 transition-colors flex items-center gap-2 shadow-xs"
              >
                <ImageIcon className="w-4 h-4 text-amber-600" />
                <span>Sample Photos</span>
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center gap-6 sm:gap-8 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="font-bold text-slate-900">4.9 / 5 Rating</span>
                <span>(1000+ Happy Customers)</span>
              </div>

              <a
                href={insta.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-pink-700 hover:text-pink-800 font-medium transition-colors"
              >
                <Instagram className="w-4 h-4 text-pink-600" />
                <span>{insta.handle} &amp; {filmsInsta.handle}</span>
              </a>

              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span className="text-slate-700">Edited Photos &amp; Quick Previews</span>
              </div>

              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-600" />
                <span className="text-slate-700">4K Cameras &amp; Flying Drone</span>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Featured Card & Direct Preview */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl p-2.5 bg-white border border-slate-200 shadow-xl">
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex flex-col group shadow-inner">
                
                {/* Top Bar: Distinction between real Instagram post vs Studio Portfolio */}
                <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 z-10">
                  {showcasePhotos[activePhotoIdx].isInstagramBest ? (
                    <a
                      href={showcasePhotos[activePhotoIdx].postUrl || insta.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`px-3 py-1 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs ${
                        showcasePhotos[activePhotoIdx].account === 'molshree' || showcasePhotos[activePhotoIdx].postUrl?.includes('molshreefilms')
                          ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-700'
                          : 'bg-pink-50 hover:bg-pink-100 border-pink-200 text-pink-700'
                      }`}
                    >
                      <Instagram className={`w-3.5 h-3.5 ${showcasePhotos[activePhotoIdx].account === 'molshree' || showcasePhotos[activePhotoIdx].postUrl?.includes('molshreefilms') ? 'text-rose-600' : 'text-pink-600'}`} />
                      <span>{showcasePhotos[activePhotoIdx].account === 'molshree' || showcasePhotos[activePhotoIdx].postUrl?.includes('molshreefilms') ? filmsInsta.handle : insta.handle}</span>
                      <span className="opacity-40">•</span>
                      <span className="text-[11px] font-medium">{showcasePhotos[activePhotoIdx].account === 'molshree' || showcasePhotos[activePhotoIdx].postUrl?.includes('molshreefilms') ? 'Molshree Films' : 'Instagram Post'}</span>
                    </a>
                  ) : (
                    <div className="bg-slate-100 px-3 py-1 rounded-full border border-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5 shadow-xs">
                      <Camera className="w-3.5 h-3.5 text-amber-600" />
                      <span>Studio Gallery</span>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500 text-[11px]">{showcasePhotos[activePhotoIdx].shortLabel || showcasePhotos[activePhotoIdx].label}</span>
                    </div>
                  )}

                  {/* Photo Switcher Navigation Controls */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setActivePhotoIdx((prev) => (prev === 0 ? showcasePhotos.length - 1 : prev - 1))}
                      aria-label="Previous photo"
                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-slate-950 border border-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePhotoIdx((prev) => (prev === showcasePhotos.length - 1 ? 0 : prev + 1))}
                      aria-label="Next photo"
                      className="w-7 h-7 rounded-full bg-slate-100 hover:bg-amber-500 text-slate-700 hover:text-slate-950 border border-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Photo Display Stage (Cleanly fits photo in full frame without cropping heads or faces) */}
                <div className={`relative w-full ${showcasePhotos[activePhotoIdx].aspectClass || 'aspect-square'} max-h-[580px] bg-slate-950 overflow-hidden flex items-center justify-center transition-[aspect-ratio] duration-300`}>
                  {/* Subtle blurred ambient backdrop */}
                  <img
                    src={showcasePhotos[activePhotoIdx].src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover filter blur-xl opacity-20 scale-110 pointer-events-none"
                  />
                  {/* Foreground crisp photo fitted 100% properly */}
                  <img
                    key={showcasePhotos[activePhotoIdx].src}
                    src={showcasePhotos[activePhotoIdx].src}
                    alt={`Smriti Photo Kumbh - ${showcasePhotos[activePhotoIdx].title}`}
                    className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.01]"
                    referrerPolicy="no-referrer"
                  />
                  {'isReel' in showcasePhotos[activePhotoIdx] && showcasePhotos[activePhotoIdx].isReel && (
                    <a
                      href={showcasePhotos[activePhotoIdx].postUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Watch Instagram Reel"
                      className="absolute inset-0 z-20 flex items-center justify-center bg-black/15 hover:bg-black/25 transition-colors"
                    >
                      <div className="w-14 h-14 rounded-full bg-black/65 backdrop-blur-xs border border-white/50 flex items-center justify-center text-white shadow-xl hover:scale-110 hover:bg-amber-500 hover:text-slate-950 transition-all">
                        <Play className="w-6 h-6 ml-0.5 fill-current" />
                      </div>
                    </a>
                  )}
                </div>

                {/* Card Details Section Below Photo (No overlap on the picture) */}
                <div className="p-4 sm:p-5 bg-white border-t border-slate-200 text-left space-y-3">
                  {/* Thumbnail switcher pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                    {showcasePhotos.map((photo, idx) => (
                      <button
                        key={photo.src}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                          activePhotoIdx === idx
                            ? 'bg-amber-500 text-slate-950 shadow-xs font-bold'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                        }`}
                      >
                        {photo.shortLabel || photo.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-700 text-xs font-bold uppercase tracking-wider">
                        {shopInfo.city} • Professional Studio
                      </span>
                      {showcasePhotos[activePhotoIdx].isInstagramBest && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-pink-50 text-pink-700 border border-pink-200">
                          <Instagram className="w-2.5 h-2.5" />
                          <span>{'isReel' in showcasePhotos[activePhotoIdx] && showcasePhotos[activePhotoIdx].isReel ? 'Instagram Reel' : 'Instagram Post'}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug font-['Outfit']">
                      {showcasePhotos[activePhotoIdx].title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      {showcasePhotos[activePhotoIdx].desc}
                    </p>
                  </div>
                  
                  <div className="pt-1.5 flex items-center justify-between gap-2 border-t border-slate-200">
                    {showcasePhotos[activePhotoIdx].isInstagramBest ? (
                      <a
                        href={showcasePhotos[activePhotoIdx].postUrl || insta.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 hover:text-pink-800 transition-colors bg-pink-50 hover:bg-pink-100 px-3 py-1.5 rounded-lg border border-pink-200 shadow-xs"
                        title="View official post on Instagram"
                      >
                        <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        <span>{'isReel' in showcasePhotos[activePhotoIdx] && showcasePhotos[activePhotoIdx].isReel ? 'Watch Reel on Instagram' : 'View on Instagram'}</span>
                      </a>
                    ) : (
                      <a
                        href={insta.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 transition-colors bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs"
                        title="Visit @samriddhi.photo on Instagram"
                      >
                        <Instagram className="w-3.5 h-3.5 text-pink-600" />
                        <span>Visit {insta.handle}</span>
                      </a>
                    )}
                    <a
                      href={`tel:${cleanPhone}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 px-3.5 py-1.5 rounded-lg transition-colors shadow-xs shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Studio</span>
                    </a>
                  </div>
                </div>

              </div>

              {/* Mini Feature Highlights Below Card */}
              <div className="grid grid-cols-3 gap-2 mt-2 pt-1 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-base font-black text-amber-700">15+</div>
                  <div className="text-[10px] text-slate-600 font-medium">Years in Business</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-base font-black text-amber-700">10k+</div>
                  <div className="text-[10px] text-slate-600 font-medium">Happy Families</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-base font-black text-amber-700">4K</div>
                  <div className="text-[10px] text-slate-600 font-medium">Video &amp; Drone</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Subtle Scroll Down Prompt */}
      <div className="text-center pb-6">
        <a
          href="#youtube-showcase"
          className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-amber-700 transition-colors"
        >
          <span>See our YouTube Video &amp; Work</span>
          <ArrowDown className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
};
