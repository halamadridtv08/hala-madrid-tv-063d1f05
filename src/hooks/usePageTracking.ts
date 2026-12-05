import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { articleKeyFromPath } from '@/lib/analyticsMetrics';
import { useAuth } from '@/contexts/AuthContext';

const SUPABASE_URL = "https://qjnppcfbywfazwolfppo.supabase.co";

// Generate or get existing visitor ID
const getVisitorId = (): string => {
  const key = 'hala_madrid_visitor_id';
  let visitorId = localStorage.getItem(key);
  
  if (!visitorId) {
    visitorId = `v_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem(key, visitorId);
  }
  
  return visitorId;
};

// Generate session ID (new per browser session)
const getSessionId = (): string => {
  const key = 'hala_madrid_session_id';
  let sessionId = sessionStorage.getItem(key);
  
  if (!sessionId) {
    sessionId = `s_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    sessionStorage.setItem(key, sessionId);
  }
  
  return sessionId;
};

// Detect device type
const getDeviceType = (): string => {
  const ua = navigator.userAgent;
  if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile';
  return 'desktop';
};

// Detect browser
const getBrowser = (): string => {
  const ua = navigator.userAgent;
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Chrome') && !ua.includes('Edg')) return 'Chrome';
  if (ua.includes('Safari') && !ua.includes('Chrome')) return 'Safari';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
  return 'Other';
};

// Get country code from GeoIP Edge Function
const getCountryCode = async (): Promise<string | null> => {
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/geo-lookup`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.country_code || null;
  } catch (error) {
    console.error('Error getting country code:', error);
    return null;
  }
};

export const usePageTracking = () => {
  const location = useLocation();
  const lastPathRef = useRef<string>('');
  const { isAdmin, isModerator } = useAuth();

  useEffect(() => {
    if (isAdmin || isModerator || location.pathname.startsWith('/admin')) return;
    const trackClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest('a,button,[role="button"]');
      if (!target) return;
      const href = target.getAttribute('href');
      let destination: string | null = null;
      if (href) {
        const url = new URL(href, window.location.href);
        if (url.origin === window.location.origin) destination = articleKeyFromPath(url.pathname);
      }
      const key = destination || articleKeyFromPath(location.pathname);
      if (!key) return;
      void supabase.rpc('record_article_click', {
        p_article_key: key,
        p_event_type: destination ? 'open' : href ? 'link' : 'button',
        p_visitor_id: getVisitorId(),
      }).then(({ error }) => { if (error) console.error('Error tracking article click:', error); });
    };
    document.addEventListener('click', trackClick, true);
    return () => document.removeEventListener('click', trackClick, true);
  }, [location.pathname, isAdmin, isModerator]);

  useEffect(() => {
    const trackPageView = async () => {
      // Skip tracking for admins and moderators
      if (isAdmin || isModerator || location.pathname.startsWith('/admin')) {
        return;
      }

      // Avoid tracking the same page twice in a row
      if (location.pathname === lastPathRef.current) return;
      lastPathRef.current = location.pathname;

      const visitorId = getVisitorId();
      const sessionId = getSessionId();
      const deviceType = getDeviceType();
      const browser = getBrowser();

      // Get user ID if logged in
      const { data: { user } } = await supabase.auth.getUser();
      const userId = user?.id || null;

      // Get page title
      const pageTitle = document.title;

      // Get country code from GeoIP (non-blocking)
      const countryCode = await getCountryCode();

      // Track page view
      const { error } = await supabase.from('page_views').insert({
        page_path: location.pathname,
        page_title: pageTitle,
        visitor_id: visitorId,
        user_id: userId,
        referrer: document.referrer || null,
        user_agent: navigator.userAgent,
        device_type: deviceType,
        browser: browser,
        session_id: sessionId,
        country: countryCode,
      });

      if (error) {
        console.error('Error tracking page view:', error);
      }

    };

    // Small delay to ensure page title is updated
    const timeoutId = setTimeout(trackPageView, 100);
    
    return () => clearTimeout(timeoutId);
  }, [location.pathname, isAdmin, isModerator]);
};

export default usePageTracking;
