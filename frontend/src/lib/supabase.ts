import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Replace these with your actual Supabase project URL and anon key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

// Debug: Log environment variables (only in development, remove in production)
if (import.meta.env.DEV) {
  console.log('Supabase Config Check:');
  console.log('VITE_SUPABASE_URL:', SUPABASE_URL ? 'Set' : 'Missing', SUPABASE_URL?.substring(0, 30) + '...');
  console.log('VITE_SUPABASE_ANON_KEY:', SUPABASE_ANON_KEY ? 'Set' : 'Missing', SUPABASE_ANON_KEY?.substring(0, 20) + '...');
  console.log('Has placeholder URL?', SUPABASE_URL?.includes('your-project'));
  console.log('Has placeholder key?', SUPABASE_ANON_KEY?.includes('your-anon-key'));
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper function to check if Supabase is configured
function isSupabaseConfigured(): { configured: boolean; reason?: string } {
  // Get the raw env values for better debugging
  const rawUrl = import.meta.env.VITE_SUPABASE_URL;
  const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  
  console.log('Environment Variable Check:');
  console.log('Raw VITE_SUPABASE_URL:', rawUrl ? `"${rawUrl}"` : 'undefined');
  console.log('Raw VITE_SUPABASE_ANON_KEY:', rawKey ? `"${rawKey.substring(0, 20)}..."` : 'undefined');
  console.log('SUPABASE_URL value:', SUPABASE_URL ? `"${SUPABASE_URL}"` : 'undefined');
  console.log('SUPABASE_ANON_KEY length:', SUPABASE_ANON_KEY?.length || 0);
  
  if (!rawUrl || rawUrl.trim() === '') {
    return { configured: false, reason: 'VITE_SUPABASE_URL is missing or empty in .env file' };
  }
  if (!SUPABASE_URL || SUPABASE_URL.trim() === '') {
    return { configured: false, reason: 'VITE_SUPABASE_URL is not being read correctly' };
  }
  // Check for various placeholder patterns
  const placeholderPatterns = [
    'your-project',
    'your-project-id',
    'xxxxx',
    'example',
    'placeholder',
    'https://your-project.supabase.co',
    'https://xxxxx.supabase.co'
  ];
  const hasPlaceholder = placeholderPatterns.some(pattern => 
    SUPABASE_URL.toLowerCase().includes(pattern.toLowerCase())
  );
  if (hasPlaceholder) {
    return { 
      configured: false, 
      reason: `VITE_SUPABASE_URL still contains placeholder text. Current value: "${SUPABASE_URL.substring(0, 50)}..."` 
    };
  }
  if (!rawKey || rawKey.trim() === '') {
    return { configured: false, reason: 'VITE_SUPABASE_ANON_KEY is missing or empty in .env file' };
  }
  if (!SUPABASE_ANON_KEY || SUPABASE_ANON_KEY.trim() === '') {
    return { configured: false, reason: 'VITE_SUPABASE_ANON_KEY is not being read correctly' };
  }
  // Check for placeholder patterns in key
  const keyPlaceholderPatterns = [
    'your-anon-key',
    'your-anon-key-here',
    'example',
    'placeholder',
    'xxxxx'
  ];
  const hasKeyPlaceholder = keyPlaceholderPatterns.some(pattern => 
    SUPABASE_ANON_KEY.toLowerCase().includes(pattern.toLowerCase())
  );
  if (hasKeyPlaceholder) {
    return { 
      configured: false, 
      reason: `VITE_SUPABASE_ANON_KEY still contains placeholder text. Please replace with your actual Supabase anon key.` 
    };
  }
  if (SUPABASE_ANON_KEY.length < 50) {
    return { configured: false, reason: `VITE_SUPABASE_ANON_KEY appears to be invalid (length: ${SUPABASE_ANON_KEY.length}, expected > 50)` };
  }
  // Validate URL format
  if (!SUPABASE_URL.startsWith('https://') || !SUPABASE_URL.includes('.supabase.co')) {
    return { configured: false, reason: `VITE_SUPABASE_URL format appears invalid. Should be: https://xxxxx.supabase.co` };
  }
  return { configured: true };
}

// Auth functions
export async function signUp(email: string, password: string) {
  try {
    // Check if Supabase is configured
    const configCheck = isSupabaseConfigured();
    if (!configCheck.configured) {
      const errorMsg = `Supabase is not configured: ${configCheck.reason}. Please check your .env file in the frontend directory and restart the dev server.`;
      console.error('Configuration Error:', errorMsg);
      console.error('Current values:', {
        url: SUPABASE_URL?.substring(0, 50),
        keyLength: SUPABASE_ANON_KEY?.length
      });
      throw new Error(errorMsg);
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });
    return { data, error };
  } catch (err: any) {
    console.error('SignUp error:', err);
    // If it's a network/fetch error, provide helpful message
    if (err.message?.includes('fetch') || err.toString().includes('fetch')) {
      throw new Error('Unable to connect to Supabase. Please check your .env file configuration and ensure your Supabase project is active.');
    }
    throw err;
  }
}

export async function signIn(email: string, password: string) {
  try {
    // Check if Supabase is configured
    const configCheck = isSupabaseConfigured();
    if (!configCheck.configured) {
      const errorMsg = `Supabase is not configured: ${configCheck.reason}. Please check your .env file in the frontend directory and restart the dev server.`;
      console.error('Configuration Error:', errorMsg);
      console.error('Current values:', {
        url: SUPABASE_URL?.substring(0, 50),
        keyLength: SUPABASE_ANON_KEY?.length
      });
      throw new Error(errorMsg);
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  } catch (err: any) {
    console.error('SignIn error:', err);
    // If it's a network/fetch error, provide helpful message
    if (err.message?.includes('fetch') || err.toString().includes('fetch')) {
      throw new Error('Unable to connect to Supabase. Please check your .env file configuration and ensure your Supabase project is active.');
    }
    throw err;
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export function onAuthStateChange(callback: (user: any) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
}

export interface ConsentPolicy {
  id: string;
  user_id: string;
  transactions: boolean;
  location: boolean;
  behavior: boolean;
  policy_hash: string;
  created_at: string;
}

export interface AuditLog {
  id: number;
  created_at: string;
  user_id: string;
  action: string;
  payload: any;
}

export interface Decision {
  id: number;
  created_at: string;
  user_id: string;
  status: string;
  probability: number;
  trust_index: number;
  model_version: string;
}

// Consent policies
export async function getLatestConsent(userId: string): Promise<ConsentPolicy | null> {
  const { data, error } = await supabase
    .from('consent_policies')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  
  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    console.error('Error fetching consent:', error);
    return null;
  }
  
  return data;
}

export async function saveConsent(
  userId: string,
  transactions: boolean,
  location: boolean,
  behavior: boolean,
  policyHash: string
): Promise<ConsentPolicy | null> {
  const { data, error } = await supabase
    .from('consent_policies')
    .insert({
      user_id: userId,
      transactions,
      location,
      behavior,
      policy_hash: policyHash,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error saving consent:', error);
    return null;
  }
  
  return data;
}

// Audit logs
export async function logAuditEvent(
  userId: string,
  action: string,
  payload: any
): Promise<void> {
  const { error } = await supabase
    .from('audit_logs')
    .insert({
      user_id: userId,
      action,
      payload,
    });
  
  if (error) {
    console.error('Error logging audit event:', error);
  }
}

export async function getAuditLogs(limit: number = 50): Promise<AuditLog[]> {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  
  if (error) {
    console.error('Error fetching audit logs:', error);
    return [];
  }
  
  return data || [];
}

// Decisions
export async function saveDecision(
  userId: string,
  status: string,
  probability: number,
  trustIndex: number,
  modelVersion: string = 'v1.0-mock'
): Promise<Decision | null> {
  const { data, error } = await supabase
    .from('decisions')
    .insert({
      user_id: userId,
      status,
      probability,
      trust_index: trustIndex,
      model_version: modelVersion,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error saving decision:', error);
    return null;
  }
  
  return data;
}

export async function getDecisionsSummary(): Promise<{
  total: number;
  approvals: number;
  denials: number;
  approvalRate: number;
}> {
  const { data, error } = await supabase
    .from('decisions')
    .select('status');
  
  if (error) {
    console.error('Error fetching decisions:', error);
    return { total: 0, approvals: 0, denials: 0, approvalRate: 0 };
  }
  
  const total = data?.length || 0;
  const approvals = data?.filter(d => d.status === 'approved').length || 0;
  const denials = total - approvals;
  const approvalRate = total > 0 ? approvals / total : 0;
  
  return { total, approvals, denials, approvalRate };
}

export async function getBiasAlertsCount(): Promise<number> {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('payload')
    .eq('action', 'fairness_replay');
  
  if (error) {
    console.error('Error fetching bias alerts:', error);
    return 0;
  }
  
  const alerts = data?.filter(log => log.payload?.alert === true).length || 0;
  return alerts;
}

