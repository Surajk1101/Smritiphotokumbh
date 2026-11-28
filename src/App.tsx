import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { ShopInfo, GalleryItem } from './types/studio';
import { FontPairId } from './types/typography';
import {
  defaultShopInfo,
  studioServices,
  galleryItems,
  studioPackages,
} from './data/studioData';
import {
  SamriddhiTopPost,
  fetchTopSamriddhiPosts,
  getCachedTopSamriddhiPosts,
} from './services/instagramService';
import { StudioNavbar } from './components/studio/StudioNavbar';
import { StudioHero } from './components/studio/StudioHero';
import { YouTubeShowcase } from './components/studio/YouTubeShowcase';
import { InstagramProfileBanner } from './components/studio/InstagramProfileBanner';
import { StudioServices } from './components/studio/StudioServices';
import { StudioGallery } from './components/studio/StudioGallery';
import { PrintEstimator } from './components/studio/PrintEstimator';
import { StudioPackages } from './components/studio/StudioPackages';
import { StudioAbout } from './components/studio/StudioAbout';
import { StudioContact } from './components/studio/StudioContact';
import { StudioFooter } from './components/studio/StudioFooter';
import { ShopSettingsModal } from './components/studio/ShopSettingsModal';

export default function App() {
  // Brand typography font pairing (Default: Playfair Display + Inter per user request)
  const [fontPair, setFontPair] = useState<FontPairId>(() => {
    try {
      const saved = localStorage.getItem('smriti_font_pair') as FontPairId;
      if (
        saved &&
        ['playfair-inter', 'cinzel-lato', 'outfit-jakarta'].includes(saved)
      ) {
        return saved;
      }
      return 'playfair-inter';
    } catch {
      return 'playfair-inter';
    }
  });

  // Apply font attribute immediately to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-font', fontPair);
    try {
      localStorage.setItem('smriti_font_pair', fontPair);
    } catch (e) {
      console.warn('Failed to save font pair', e);
    }
  }, [fontPair]);

  // Load shop info from localStorage or use defaults
  const [shopInfo, setShopInfo] = useState<ShopInfo>(() => {
    try {
      const saved = localStorage.getItem('smriti_shop_info_v5') || localStorage.getItem('smriti_shop_info_v4') || localStorage.getItem('smriti_shop_info_v3') || localStorage.getItem('smriti_shop_info_v2') || localStorage.getItem('smriti_shop_info');
      if (saved) {
        const parsed = JSON.parse(saved);
        // If it was the old placeholder number or address, upgrade to user's real location & phone
        if (parsed.phone?.includes('94520') || parsed.address?.includes('Shop No. 12') || parsed.email?.includes('surajk220299')) {
          return {
            ...parsed,
            phone: defaultShopInfo.phone,
            whatsapp: defaultShopInfo.whatsapp,
            address: defaultShopInfo.address,
            city: defaultShopInfo.city,
            state: defaultShopInfo.state,
            email: defaultShopInfo.email,
            instagram: defaultShopInfo.instagram,
            tagline: defaultShopInfo.tagline,
            youtubeVideoId: defaultShopInfo.youtubeVideoId,
            youtubeUrl: defaultShopInfo.youtubeUrl,
          };
        }
        parsed.tagline = defaultShopInfo.tagline;
        if (!parsed.email || parsed.email.includes('surajk220299')) {
          parsed.email = defaultShopInfo.email;
        }
        if (!parsed.instagram) {
          parsed.instagram = defaultShopInfo.instagram;
        }
        if (!parsed.instagramFilms) {
          parsed.instagramFilms = defaultShopInfo.instagramFilms;
        }
        if (!parsed.youtubeVideoId || parsed.youtubeVideoId === '3J2LdMhqS5U') {
          parsed.youtubeVideoId = defaultShopInfo.youtubeVideoId;
          parsed.youtubeUrl = defaultShopInfo.youtubeUrl;
        }
        return parsed;
      }
      return defaultShopInfo;
    } catch {
      return defaultShopInfo;
    }
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedInquiryService, setSelectedInquiryService] = useState('Wedding Photography');
  const [topSamriddhiPosts, setTopSamriddhiPosts] = useState<SamriddhiTopPost[]>(() =>
    getCachedTopSamriddhiPosts()
  );
  const [isSyncingSamriddhi, setIsSyncingSamriddhi] = useState(false);

  const syncSamriddhiTop10 = useCallback(
    async (forceRefresh = false) => {
      setIsSyncingSamriddhi(true);
      try {
        const res = await fetchTopSamriddhiPosts(
          forceRefresh,
          shopInfo.instagramAccessToken,
          shopInfo.instagramUserId
        );
        if (res.success && res.posts.length > 0) {
          setTopSamriddhiPosts(res.posts.slice(0, 10));
        }
      } catch {
        // Keep existing cached Top 10 on transient network errors
      } finally {
        setIsSyncingSamriddhi(false);
      }
    },
    [shopInfo.instagramAccessToken, shopInfo.instagramUserId]
  );

  // Automatic initial sync + periodic 15-minute auto-refresh for Top 10 @samriddhi.photo posts
  useEffect(() => {
    syncSamriddhiTop10(false);
    const interval = window.setInterval(() => {
      syncSamriddhiTop10(true);
    }, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [syncSamriddhiTop10]);

  // Merge live Top 10 @samriddhi.photo posts into Portfolio Gallery while keeping @molshreefilms & curated items
  const dynamicGalleryItems: GalleryItem[] = useMemo(() => {
    if (topSamriddhiPosts.length === 0) return galleryItems;

    const samriddhiItems: GalleryItem[] = topSamriddhiPosts.slice(0, 10).map((post) => {
      const statsLabel =
        post.viewCount > 0
          ? `${post.likeCount} Likes • ${post.viewCount} Views`
          : `${post.likeCount} Likes`;
      return {
        id: `g-top-${post.shortcode}`,
        title: post.title,
        category: 'Top 10 @samriddhi.photo',
        imageUrl: post.imageUrl,
        location: `Top #${post.rank} • @samriddhi.photo (${statsLabel})`,
        description: post.caption || 'Top liked & viewed post from @samriddhi.photo.',
        featured: post.rank <= 3,
        instagramUrl: post.permalink,
        aspectRatio: post.aspect === 'aspect-[3/4]' ? 'aspect-[3/4]' : post.aspect === 'aspect-[3/2]' ? 'aspect-[3/2]' : 'aspect-square',
        account: 'samriddhi',
        objectPosition: 'object-center',
      };
    });

    const nonSamriddhiStaticItems = galleryItems.filter(
      (item) =>
        item.account === 'molshree' ||
        (!item.instagramUrl && !item.location.toLowerCase().includes('samriddhi'))
    );

    return [...samriddhiItems, ...nonSamriddhiStaticItems];
  }, [topSamriddhiPosts]);

  // Persist shop details changes
  useEffect(() => {
    try {
      localStorage.setItem('smriti_shop_info_v5', JSON.stringify(shopInfo));
      localStorage.setItem('smriti_shop_info_v4', JSON.stringify(shopInfo));
      localStorage.setItem('smriti_shop_info_v3', JSON.stringify(shopInfo));
      localStorage.setItem('smriti_shop_info_v2', JSON.stringify(shopInfo));
      localStorage.setItem('smriti_shop_info', JSON.stringify(shopInfo));
    } catch (e) {
      console.warn('Failed to save shop info to localStorage', e);
    }
  }, [shopInfo]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookClick = (serviceName?: string) => {
    if (serviceName) {
      setSelectedInquiryService(serviceName);
    }
    scrollToSection('contact');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0C0E] text-[#C5CAD6] selection:bg-[#E5A93C] selection:text-[#0B0C0E] transition-colors">
      {/* 1. Studio Header & Navigation */}
      <StudioNavbar
        shopInfo={shopInfo}
        onOpenSettings={() => setSettingsOpen(true)}
        onBookClick={() => handleBookClick()}
        fontPair={fontPair}
        onSelectFontPair={setFontPair}
      />

      {/* 2. Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <StudioHero
          shopInfo={shopInfo}
          onBookClick={() => handleBookClick()}
          onExploreGallery={() => scrollToSection('gallery')}
        />

        {/* Featured YouTube Channel Showcase (User's Video) */}
        <YouTubeShowcase
          shopInfo={shopInfo}
          onBookClick={() => handleBookClick('YouTube Video Production Inquiry')}
        />

        {/* Instagram Profile Banner & Best Pictures (Auto-Synced Top 10 @samriddhi.photo) */}
        <InstagramProfileBanner
          shopInfo={shopInfo}
          onBookClick={() => handleBookClick('Instagram Style Photography Inquiry')}
          onOpenSettings={() => setSettingsOpen(true)}
          topSamriddhiPosts={topSamriddhiPosts}
          isSyncingSamriddhi={isSyncingSamriddhi}
          onRefreshSamriddhi={() => syncSamriddhiTop10(true)}
        />

        {/* Studio Services & Capabilities */}
        <StudioServices
          services={studioServices}
          shopInfo={shopInfo}
          onSelectService={(serviceTitle) => handleBookClick(serviceTitle)}
        />

        {/* Curated Portfolio Gallery */}
        <StudioGallery
          items={dynamicGalleryItems}
          onBookItem={(itemTitle) => handleBookClick(itemTitle)}
        />

        {/* Interactive Framing & Print Estimator */}
        <PrintEstimator
          shopInfo={shopInfo}
          onOrderFrame={(summary) => handleBookClick(summary)}
        />

        {/* Packages & Pricing */}
        <StudioPackages
          packages={studioPackages}
          shopInfo={shopInfo}
          onSelectPackage={(pkgName) => handleBookClick(`Package: ${pkgName}`)}
        />

        {/* About Studio */}
        <StudioAbout
          shopInfo={shopInfo}
        />

        {/* Contact & Direct Booking */}
        <StudioContact
          shopInfo={shopInfo}
          initialService={selectedInquiryService}
        />
      </main>

      {/* 3. Footer */}
      <StudioFooter
        shopInfo={shopInfo}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* 4. Shop Settings & Inquiries Modal */}
      <ShopSettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        shopInfo={shopInfo}
        onSave={(updated) => setShopInfo(updated)}
        onRefreshInstagram={() => syncSamriddhiTop10(true)}
        fontPair={fontPair}
        onSelectFontPair={setFontPair}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
    </div>
  );
}
