"use client";

import Link from "next/link";
import { Search, Menu, X, ChevronDown, User, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import { generateSlug, getArticleUrl } from "@/lib/api";
import HeaderLogo from "./HeaderLogo";
import LanguageSelector from "./LanguageSelector";
import { usePathname } from "next/navigation";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userInitials, setUserInitials] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  const pathname = usePathname();

  // Handle Search Fetching
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const fetchSearch = async () => {
      setIsSearching(true);
      const { data } = await supabase
        .from('articles')
        .select('id, title, subheadline, cover_image, category, published_at')
        .ilike('title', `%${searchQuery}%`)
        .order('published_at', { ascending: false })
        .limit(4);
      if (data) setSearchResults(data);
      setIsSearching(false);
    };
    const timer = setTimeout(fetchSearch, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, supabase]);

  // Click outside to close search
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    async function checkAuthAndSub() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUser(user);
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (data?.is_subscribed) {
          setIsSubscribed(true);
        }
        
        let nameToUse = data?.full_name || data?.username || user.user_metadata?.full_name || user.user_metadata?.name || user.email;
        if (nameToUse) {
           // Basic logic to get "AS" from "Anuj Sachan"
           const parts = nameToUse.split(/[\s_@.-]+/).filter(Boolean);
           if (parts.length >= 2) {
             setUserInitials((parts[0][0] + parts[parts.length - 1][0]).toUpperCase());
           } else if (parts.length === 1) {
             setUserInitials(parts[0].substring(0, 2).toUpperCase());
           }
        }
      }
    }
    checkAuthAndSub();
  }, []);

  const handleSubscribeClick = async (e: React.MouseEvent) => {
    if (!user) {
      // Allow the Link to naturally redirect to /login if we change the href below
      return;
    }
    
    e.preventDefault();
    if (isSubscribed) return;

    setLoading(true);
    // In a real app, this would open a payment gateway. For now, just update DB.
    const { error } = await supabase
      .from('profiles')
      .update({ is_subscribed: true })
      .eq('id', user.id);
      
    if (!error) {
      setIsSubscribed(true);
    }
    setLoading(false);
  };

  const topCategories = ["Latest", "India", "World", "Politics"];
  const dropdownCategories = [
    "Business",
    "Economy",
    "Technology",
    "Sports",
    "Lifestyle",
    "Entertainment",
    "Automobile",
    "International",
    "Education",
    "Health",
    "Startups",
    "Markets",
    "Gadgets"
  ];

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <header className={`border-b border-gray-200 dark:border-outline sticky top-0 z-50 ${isMobileMenuOpen ? "bg-white dark:bg-midnight" : "bg-white dark:bg-midnight/95 backdrop-blur-md"}`}>
      <div className="w-full px-4 lg:px-8">
        {/* Top Header */}
        <div className="flex justify-between items-center py-4">
          {/* Mobile Menu Icon */}
          <div className="flex-1 flex justify-start lg:hidden">
            <button 
              className="p-2 -ml-2 text-gray-700 dark:text-copy hover:text-black dark:hover:text-white"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
          </div>

          {/* Logo */}
          <div className="flex-shrink-0 flex justify-center lg:justify-start">
            <Link href="/" className="hover:opacity-90 transition-opacity flex items-center">
              <HeaderLogo />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex flex-1 justify-center mx-8">
            <ul className="flex items-center space-x-6 text-sm font-semibold tracking-wide capitalize text-gray-700 dark:text-copy font-inter">
              {topCategories.map((cat) => (
                <li key={cat}>
                  <Link href={`/${cat.toLowerCase()}`} className="hover:text-[#472066] dark:hover:text-mint transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact" className="hover:text-[#472066] dark:hover:text-mint transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex-1 lg:flex-none flex items-center justify-end space-x-2 md:space-x-4">
            {/* Search Bar Container */}
            <div className="relative hidden sm:block" ref={searchContainerRef}>
              {isSearchOpen ? (
                <div className="flex items-center border border-[#472066] dark:border-lilac rounded-full px-3 py-1.5 bg-white dark:bg-midnight w-[250px] transition-all">
                  <Search size={16} className="text-gray-400 dark:text-muted mr-2" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search news..." 
                    className="w-full bg-transparent outline-none text-sm font-inter"
                    autoFocus
                  />
                  <button onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }} className="text-gray-400 dark:text-muted hover:text-gray-600 ml-1">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2 text-gray-700 dark:text-copy hover:text-black dark:hover:text-white transition-colors"
                >
                  <Search size={20} />
                </button>
              )}

              {/* Search Results Dropdown */}
              {isSearchOpen && searchQuery.trim() !== "" && (
                <div className="absolute top-full right-0 mt-3 w-[350px] bg-white dark:bg-midnight border border-gray-200 dark:border-outline shadow-xl rounded-lg overflow-hidden z-[100] font-inter">
                  <div className="p-3 bg-gray-50 dark:bg-panel border-b border-gray-100 dark:border-outline text-xs font-semibold text-gray-500 dark:text-muted flex justify-between items-center">
                    <span>SEARCH RESULTS</span>
                    {isSearching && <Loader2 size={14} className="animate-spin text-[#472066]" />}
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {searchResults.length > 0 ? (
                      searchResults.map((article) => (
                        <Link 
                          key={article.id} 
                          href={getArticleUrl(article.category, article.title)}
                          onClick={() => { setIsSearchOpen(false); setSearchQuery(""); }}
                          className="flex items-start p-3 border-b border-gray-100 dark:border-outline hover:bg-gray-50 dark:hover:bg-raised transition-colors gap-3"
                        >
                          <div className="w-16 h-12 relative flex-shrink-0 bg-gray-200 dark:bg-raised rounded overflow-hidden">
                            {article.cover_image ? (
                               <Image src={article.cover_image} alt={article.title} fill className="object-cover" />
                            ) : (
                               <div className="absolute inset-0 flex items-center justify-center text-[8px] text-gray-400 dark:text-muted">No Img</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-gray-900 dark:text-white leading-tight mb-1 truncate">{article.title}</h4>
                            <p className="text-xs text-gray-500 dark:text-muted line-clamp-1">{article.subheadline}</p>
                          </div>
                        </Link>
                      ))
                    ) : (
                      !isSearching && (
                        <div className="p-6 text-center text-sm text-gray-500 dark:text-muted">
                          No articles found matching "{searchQuery}"
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <LanguageSelector />
            <Link href="/profile" className="hidden md:flex w-8 h-8 md:w-10 md:h-10 items-center justify-center text-gray-700 dark:text-copy hover:text-[#472066] dark:hover:text-mint transition-colors border-2 border-gray-300 dark:border-outline rounded-full hover:border-[#472066] dark:hover:border-mint bg-gray-50 dark:bg-panel overflow-hidden font-bold text-xs md:text-sm">
              {userInitials ? (
                userInitials
              ) : (
                <User size={16} className="md:w-5 md:h-5" />
              )}
            </Link>
            <Link
              href={user ? "#" : "/login"}
              onClick={handleSubscribeClick}
              className={`hidden lg:flex text-xs md:text-sm font-semibold px-3 py-2 md:px-5 transition-colors shadow-sm rounded-md ${
                isSubscribed 
                  ? "bg-green-600 text-white cursor-default" 
                  : loading 
                    ? "bg-gray-400 text-white cursor-not-allowed" 
                    : "bg-[#febf2c] text-[#472066] hover:bg-[#e6ab20]"
              }`}
            >
              {isSubscribed ? "Subscribed" : loading ? "Wait..." : "Subscribe"}
            </Link>
          </div>
        </div>
        
        {/* Secondary Category Navigation */}
        <div className="hidden lg:flex items-center justify-between border-t border-gray-100 dark:border-outline py-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center space-x-6 text-sm font-semibold text-gray-700 dark:text-copy">
            <Link href="/india" className={`group relative hover:text-[#472066] dark:hover:text-mint border-b-2 pb-1 transition-colors ${pathname === '/india' ? 'border-[#472066] dark:border-lilac text-[#472066] dark:text-lilac' : 'border-transparent hover:border-[#472066] dark:hover:border-mint'}`}>
              <span className="absolute -left-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 text-[#472066] dark:text-mint">›</span>
              India
            </Link>
            <Link href="/world" className={`group relative hover:text-[#472066] dark:hover:text-mint border-b-2 pb-1 transition-colors ${pathname === '/world' ? 'border-[#472066] dark:border-lilac text-[#472066] dark:text-lilac' : 'border-transparent hover:border-[#472066] dark:hover:border-mint'}`}>
              <span className="absolute -left-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 text-[#472066] dark:text-mint">›</span>
              World
            </Link>
            {dropdownCategories.map((cat) => {
              const isActive = pathname === `/${cat.toLowerCase()}`;
              return (
                <Link key={cat} href={`/${cat.toLowerCase()}`} className={`group relative hover:text-[#472066] dark:hover:text-mint border-b-2 pb-1 transition-colors whitespace-nowrap ${isActive ? 'border-[#472066] dark:border-lilac text-[#472066] dark:text-lilac' : 'border-transparent hover:border-[#472066] dark:hover:border-mint'}`}>
                  <span className="absolute -left-3 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300 text-[#472066] dark:text-mint">›</span>
                  {cat}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-white dark:bg-midnight z-[100] lg:hidden overflow-y-auto font-inter">
          <div className="p-4 border-b border-gray-200 dark:border-outline flex justify-between items-center bg-[#FAFAFA] dark:bg-panel">
            <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>
              <HeaderLogo />
            </Link>
            <button 
              className="p-2 text-gray-700 dark:text-copy hover:text-black dark:hover:text-white"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X size={28} />
            </button>
          </div>
          
          <div className="p-4">
            <div className="mb-6 relative">
              <input type="text" placeholder="Search news..." className="w-full border border-gray-300 dark:border-outline p-3 pl-10 rounded-lg focus:outline-none focus:border-[#472066] dark:border-lilac" />
              <Search size={18} className="absolute left-3 top-3.5 text-gray-400 dark:text-muted" />
            </div>

            <ul className="space-y-4 text-lg font-bold capitalize">
              {/* User Profile in Mobile Menu */}
              <li className="mb-6">
                <Link href={user ? "/profile" : "/login"} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-panel rounded-lg border border-gray-100 dark:border-outline text-gray-700 dark:text-copy" onClick={() => setIsMobileMenuOpen(false)}>
                  <div className="w-10 h-10 flex items-center justify-center bg-white dark:bg-midnight border-2 border-gray-300 dark:border-outline rounded-full text-sm font-bold">
                    {userInitials ? userInitials : <User size={20} />}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold">{user ? "My Profile" : "Login / Register"}</span>
                    <span className="text-xs text-gray-500 dark:text-muted font-normal normal-case">{user ? user.email : "Manage your account"}</span>
                  </div>
                </Link>
              </li>
              <li className="mb-6">
                <Link
                  href={user ? "#" : "/login"}
                  onClick={(e) => {
                    handleSubscribeClick(e);
                    if (user && !isSubscribed) setIsMobileMenuOpen(false);
                  }}
                  className={`flex justify-center items-center text-base font-semibold px-4 py-3 rounded-lg w-full transition-colors shadow-sm ${
                    isSubscribed 
                      ? "bg-green-600 text-white cursor-default" 
                      : loading 
                        ? "bg-gray-400 text-white cursor-not-allowed" 
                        : "bg-[#febf2c] text-[#472066] hover:bg-[#e6ab20]"
                  }`}
                >
                  {isSubscribed ? "Subscribed" : loading ? "Wait..." : "Subscribe for Updates"}
                </Link>
              </li>
              {topCategories.map((cat) => (
                <li key={cat}>
                  <Link href={`/${cat.toLowerCase()}`} className="group inline-flex items-center pb-2 border-b border-gray-100 dark:border-outline text-gray-900 dark:text-white w-full hover:text-[#472066] dark:hover:text-mint transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-300 ease-out text-[#472066] dark:text-mint opacity-0 group-hover:opacity-100 mr-0 group-hover:mr-2">›</span>
                    {cat}
                  </Link>
                </li>
              ))}
              <li className="pt-4 pb-2 text-gray-400 dark:text-muted text-sm tracking-wider">ALL CATEGORIES</li>
              {dropdownCategories.map((cat) => (
                <li key={cat}>
                  <Link href={`/${cat.toLowerCase()}`} className="group inline-flex items-center pb-2 border-b border-gray-100 dark:border-outline text-gray-600 dark:text-muted hover:text-[#472066] dark:hover:text-mint w-full transition-colors" onClick={() => setIsMobileMenuOpen(false)}>
                    <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-300 ease-out text-[#472066] dark:text-mint opacity-0 group-hover:opacity-100 mr-0 group-hover:mr-2">›</span>
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
