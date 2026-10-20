import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle, Share2, Copy, Check, ExternalLink,
  BookOpen, Sparkles, Code2, ArrowLeft, Shield
} from 'lucide-react';
import SwaggerUIBundle from 'swagger-ui-dist/swagger-ui-bundle';
import 'swagger-ui-dist/swagger-ui.css';
import AdminLayout from '@/components/layout/AdminLayout';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import spec from '../../../supabase/functions/_shared/openapi.json';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

const OPENAPI_JSON_URL = `${SUPABASE_URL}/functions/v1/api-docs?format=json`;
const PETSTORE_SWAGGER_URL = `https://petstore.swagger.io/?url=${encodeURIComponent(OPENAPI_JSON_URL)}`;
const SCALAR_ONLINE_URL = `https://api-reference.scalar.com/?url=${encodeURIComponent(OPENAPI_JSON_URL)}`;

export default function ApiDocs() {
  const { user, isLoading } = useAuth();
  const swaggerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'swagger' | 'pretty-swag' | 'share'>('swagger');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'swagger' && swaggerRef.current) {
      swaggerRef.current.innerHTML = '';
      SwaggerUIBundle({
        domNode: swaggerRef.current,
        spec: { ...spec, servers: [{ url: `${SUPABASE_URL}/functions/v1`, description: 'Production Edge Functions' }] },
        deepLinking: true,
        docExpansion: 'list',
        defaultModelsExpandDepth: 1,
        tryItOutEnabled: true,
        persistAuthorization: true,
        requestInterceptor: async (req: any) => {
          const { data } = await supabase.auth.getSession();
          if (data.session?.access_token && !req.headers.Authorization) {
            req.headers.Authorization = `Bearer ${data.session.access_token}`;
          }
          req.headers.apikey = ANON_KEY;
          return req;
        },
      });
    }
  }, [activeTab]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLink(label);
    toast.success(`Copied ${label} to clipboard!`);
    setTimeout(() => setCopiedLink(null), 2500);
  };

  const shareableLinks = [
    {
      title: 'Online Swagger UI (Petstore)',
      desc: 'Instant interactive Swagger UI powered by Swagger Petstore — opens anywhere without logging in.',
      url: PETSTORE_SWAGGER_URL,
      badge: 'Recommended for sharing'
    },
    {
      title: 'Pretty-Swag Static HTML',
      desc: 'Self-contained, offline-ready Pretty-Swag generated HTML file hosted in this application.',
      url: `${window.location.origin}/pretty-swag.html`,
      badge: 'Offline & lightweight'
    },
    {
      title: 'Modern Scalar API Reference',
      desc: 'Modern, high-performance API documentation UI with live search and code snippets.',
      url: SCALAR_ONLINE_URL,
      badge: 'Modern UI'
    },
    {
      title: 'Public OpenAPI 3.0 Specification (JSON)',
      desc: 'Raw OpenAPI 3.0.3 spec URL ready for importing into Postman, Insomnia, or custom tooling.',
      url: OPENAPI_JSON_URL,
      badge: 'CORS Enabled'
    }
  ];

  const content = (
    <div className="space-y-4">
      {/* Header and Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-primary" /> RYDEX API Documentation
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Explore and test the Edge Functions & database actions powering the RYDEX platform
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border self-start md:self-auto">
          <button
            onClick={() => setActiveTab('swagger')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'swagger'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" /> Swagger UI
          </button>
          <button
            onClick={() => setActiveTab('pretty-swag')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'pretty-swag'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Pretty-Swag
          </button>
          <button
            onClick={() => setActiveTab('share')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              activeTab === 'share'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" /> Share Links
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400">
        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="text-xs space-y-0.5">
          <p className="font-semibold">Interactive Live Environment</p>
          <p className="text-muted-foreground">
            {user ? (
              <>Signed in as <strong className="text-foreground">{user.name}</strong> ({user.role}). Your authorization token is attached automatically to requests in Swagger UI.</>
            ) : (
              <>You are viewing the public documentation. To test protected admin endpoints, click &quot;Authorize&quot; and provide a valid bearer token or sign in.</>
            )}
          </p>
        </div>
      </div>

      {/* Tab 1: Swagger UI */}
      {activeTab === 'swagger' && (
        <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
          <div ref={swaggerRef} className="p-2" />
        </div>
      )}

      {/* Tab 2: Pretty-Swag HTML View */}
      {activeTab === 'pretty-swag' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-muted/40 rounded-xl border border-border text-xs">
            <span className="text-muted-foreground">
              Displaying single-file static <strong>pretty-swag.html</strong> document.
            </span>
            <a
              href="/pretty-swag.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              Open Fullscreen <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden h-[750px]">
            <iframe
              src="/pretty-swag.html"
              title="Pretty-Swag API Documentation"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

      {/* Tab 3: Shareable URLs */}
      {activeTab === 'share' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {shareableLinks.map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-2xl bg-card border border-border shadow-sm flex flex-col justify-between hover:border-primary/40 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-foreground">{item.title}</h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                    {item.badge}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
                <div className="p-2.5 rounded-lg bg-muted/60 font-mono text-[11px] text-muted-foreground break-all select-all border border-border/60">
                  {item.url}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4">
                <button
                  onClick={() => copyToClipboard(item.url, item.title)}
                  className="flex-1 py-2 px-3 rounded-lg text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
                >
                  {copiedLink === item.title ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy Link
                    </>
                  )}
                </button>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 rounded-lg text-xs font-semibold bg-muted hover:bg-muted/80 text-foreground transition-colors flex items-center gap-1"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  // If user is authenticated and part of admin portal, wrap inside AdminLayout
  if (!isLoading && user) {
    return <AdminLayout>{content}</AdminLayout>;
  }

  // If unauthenticated or guest, render a clean standalone view with top header
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top Navbar */}
      <header className="h-16 border-b border-border bg-card/80 backdrop-blur sticky top-0 z-30 px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 font-black text-lg text-foreground hover:opacity-90">
          <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-black">
            R
          </div>
          <span>RYDEX Docs</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="text-xs font-semibold px-3.5 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5"
          >
            <Shield className="w-3.5 h-3.5" /> Admin Sign In
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        {content}
      </main>
    </div>
  );
}
