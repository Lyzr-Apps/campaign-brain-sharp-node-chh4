'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { FiHome, FiEdit3, FiShield, FiBarChart2, FiMenu, FiX, FiClock, FiCheck, FiAlertTriangle, FiLoader, FiChevronRight, FiTarget, FiActivity, FiRefreshCw, FiSend } from 'react-icons/fi'
import { BsWhatsapp, BsFacebook, BsGlobe, BsLightbulb, BsExclamationTriangle, BsShieldCheck, BsChatLeftText, BsMegaphone, BsBarChartLine } from 'react-icons/bs'
import { HiOutlineDocumentText, HiOutlineSparkles, HiOutlineFlag } from 'react-icons/hi'

// --- CONSTANTS ---

const AGENT_CONTENT_ID = '69a03d91cda89b242450414f'
const AGENT_CRISIS_ID = '69a03d92cda89b2424504151'
const AGENT_STRATEGY_ID = '69a03d927549c200e00d2ee6'
const DEFAULT_WHATSAPP_NUMBER = '+254792617783'
const AGENT_WHATSAPP_ID = '69a04b6e5ce275397f9b8a6c'

const PILLARS = [
  { value: 'economic', label: 'A) Economic Empowerment & Blue Economy' },
  { value: 'education', label: 'B) Education & Youth Development' },
  { value: 'healthcare', label: 'C) Healthcare & Social Welfare' },
  { value: 'infrastructure', label: 'D) Infrastructure & Connectivity' },
  { value: 'culture', label: 'E) Cultural Heritage & Tourism' },
  { value: 'governance', label: 'F) Governance & Accountability' },
]

const OBJECTIVES = [
  { value: 'engagement', label: 'Engagement' },
  { value: 'narrative_control', label: 'Narrative Control' },
  { value: 'mobilization', label: 'Mobilization' },
  { value: 'rebuttal', label: 'Rebuttal' },
]

type NavScreen = 'dashboard' | 'content' | 'crisis' | 'strategy' | 'whatsapp'

// --- INTERFACES ---

interface ContentResponse {
  platform?: string
  pillar?: string
  tone_level?: string
  objective?: string
  post_text?: string
  recommended_time?: string
  strategic_reasoning?: string
  hashtags?: string
  call_to_action?: string
  whatsapp_status?: string
}

interface CrisisResponse {
  attack_type?: string
  threat_level?: string
  response_strategy?: string
  drafted_response?: string
  strategic_reasoning?: string
  key_talking_points?: string
  do_not_say?: string
  recommended_platform?: string
}

interface StrategyResponse {
  performance_summary?: string
  platform_analysis?: string
  pillar_effectiveness?: string
  top_insights?: string
  risks_identified?: string
  strategic_recommendations?: string
  priority_actions?: string
  content_mix_suggestion?: string
  timing_recommendations?: string
}

interface WhatsAppResponse {
  action?: string
  recipient?: string
  message_content?: string
  delivery_status?: string
  language?: string
  strategic_note?: string
  interpretation?: string
  recommended_action?: string
}

// --- SAMPLE DATA ---

const SAMPLE_CONTENT: ContentResponse = {
  platform: 'WhatsApp',
  pillar: 'Economic Empowerment & Blue Economy',
  tone_level: 'Inspirational & Authoritative',
  objective: 'Engagement',
  post_text: 'Lamu\'s waters hold the key to our prosperity. Hon. Wakili Thomas Maguathi\'s Blue Economy initiative will create 5,000 new jobs for our fishermen, establish modern fish processing facilities, and open direct export channels to international markets. Our ancestors built Lamu\'s legacy through maritime trade -- it\'s time we reclaim that heritage with modern tools and sustainable practices. Together, we chart a course toward economic independence.',
  recommended_time: 'Tuesday 7:00 AM EAT - Peak morning engagement window for WhatsApp status views',
  strategic_reasoning: 'Oh look, the Blue Economy narrative resonates with a *coastal community*. Shocking, truly. But here\'s the thing -- leading with "5,000 jobs" isn\'t just good messaging, it\'s practically the only number anyone will remember from this entire campaign. The historical maritime trade callback is the cherry on top: you\'re essentially telling voters "your ancestors were brilliant traders and you deserve to be too." Try attacking *that* without sounding like you hate Lamu\'s heritage. Exactly. You can\'t.',
  hashtags: '#LamuRising #BlueEconomy #Maguathi2027 #LamuCounty #FishingCommunity',
  call_to_action: 'Share this with 3 fishermen in your community and ask: What would 5,000 new jobs mean for Lamu? Forward to your family WhatsApp groups.',
}

const SAMPLE_CRISIS: CrisisResponse = {
  attack_type: 'Misinformation',
  threat_level: 'High',
  response_strategy: 'Correct',
  drafted_response: 'We appreciate the community\'s vigilance in questioning claims about our candidate. The allegation that Hon. Maguathi has no development record in Lamu is factually incorrect. As documented in the County Assembly Hansard (2017-2022), Hon. Maguathi sponsored 12 bills including the Lamu Fisher-folk Protection Act and the Youth Enterprise Fund Amendment. These are matters of public record, verifiable by any citizen. We welcome fact-based discourse and invite all parties to reference official records rather than unverified social media claims.',
  strategic_reasoning: 'Ah yes, the classic "he\'s done nothing" attack -- the political equivalent of closing your eyes and insisting the sun doesn\'t exist. The beauty of this response is weaponized transparency: we\'re not just denying the claim, we\'re giving people the exact Hansard reference so they can verify it themselves. Nothing says "your attack is pathetic" quite like calmly reciting a bibliography. The "we welcome fact-based discourse" line is chef\'s kiss -- it\'s the political equivalent of holding the door open for someone who just tried to slam it in your face.',
  key_talking_points: '1. 12 bills sponsored in County Assembly (2017-2022)\n2. Lamu Fisher-folk Protection Act -- direct community impact\n3. Youth Enterprise Fund Amendment -- youth empowerment focus\n4. All records publicly verifiable in County Assembly Hansard\n5. Campaign welcomes fact-based engagement and scrutiny',
  do_not_say: 'Unless you want to gift-wrap ammunition for the opposition: Do NOT attack the source personally (tempting, I know). Do NOT say "fake news" or "lies" -- "factually incorrect" hits harder and doesn\'t make you sound like you\'re arguing on Twitter at 2 AM. Absolutely do NOT threaten legal action -- nothing screams "I\'m rattled" louder than a candidate hiding behind lawyers. And for the love of all things strategic, do NOT match their emotional tone. You\'re a senator, not a WhatsApp group admin.',
  recommended_platform: 'Facebook - for maximum reach and shareability of the factual correction, with WhatsApp forward for community-level distribution',
}

const SAMPLE_STRATEGY: StrategyResponse = {
  performance_summary: '## Overall Campaign Health: Strong (No Thanks to the Governance Pillar)\n\nSurprise, surprise -- the campaign is doing well when it actually posts content people care about. **67% engagement growth** in 2 weeks across all platforms. WhatsApp forwards are crushing Facebook shares 3:1, which tells you everything you need to know about where Lamu voters actually live digitally. Total reach hit **45,000 unique contacts** with a 23% interaction rate. Not bad for a campaign that was posting governance content into the void for two weeks straight.',
  platform_analysis: '### WhatsApp\n- **Status views**: 12,400 average per post\n- **Forward rate**: 34% (excellent)\n- **Best performing content**: Voice notes and infographics\n\n### Facebook\n- **Page reach**: 28,600 weekly\n- **Engagement rate**: 8.2% (above political average of 3-5%)\n- **Best performing content**: Video testimonials and community event photos',
  pillar_effectiveness: '1. **Blue Economy** -- 42% of all interactions. Genuinely shocking that a coastal community cares about fishing and maritime trade. Who could have predicted this.\n2. **Education & Youth** -- 28%. The youth are engaged, probably because they\'re the only demographic that actually reads campaign content instead of just forwarding it blindly.\n3. **Healthcare** -- 15% and growing. People care about not dying. Revolutionary insight.\n4. **Infrastructure** -- 10%. "We\'ll build roads" has been every politician\'s promise since roads were invented. Need actual visuals of current progress or this stays dead.\n5. **Cultural Heritage** -- 8%. Lamu is literally a UNESCO World Heritage Site and we\'re getting 8%. That\'s an embarrassment, not a strategy.\n6. **Governance** -- 5%. At this point, posting governance content is performance art. Nobody is reading it. Reframe as accountability stories or stop wasting bandwidth.',
  top_insights: '- Morning posts (6-8 AM) outperform evening posts by 2.5x on WhatsApp\n- Community-sourced testimonials generate 4x more forwards than campaign-produced content\n- Swahili-language content receives 60% higher engagement than English-only posts\n- Photo carousels with data overlays are the most saved content type on Facebook',
  risks_identified: '**High Priority (a.k.a. Things That Should Be Keeping You Up at Night):**\n- Opposition is throwing money at Facebook ads targeting youth. Because apparently their strategy is "if you can\'t out-message them, outspend them." Classic.\n- Misinformation about the Blue Economy initiative has infiltrated 3 community WhatsApp groups. The lies are traveling at the speed of forward buttons.\n\n**Medium Priority (a.k.a. Problems Pretending to Be Minor):**\n- Content fatigue on governance pillar. People aren\'t tired of governance content -- they never started caring about it in the first place. There\'s a difference.\n- A competitor is now copying our fishery messaging. Imitation is flattery, but also annoying. Time to stay two steps ahead.',
  strategic_recommendations: '1. **Double down on Blue Economy content** -- it is the campaign\'s strongest differentiator\n2. **Launch a "Voices of Lamu" series** -- community testimonial videos in Swahili\n3. **Increase Swahili-first content** from 40% to 70% of all posts\n4. **Develop counter-narrative toolkit** for grassroots volunteers to address misinformation\n5. **Create shareable infographic series** on development record achievements',
  priority_actions: '- [ ] Produce 5 Swahili video testimonials this week\n- [ ] Brief volunteer network on misinformation response protocol\n- [ ] Schedule Blue Economy content series for next 2 weeks\n- [ ] Design 3 data-driven infographics on development track record\n- [ ] Set up Facebook ad monitoring dashboard for opposition spend tracking',
  content_mix_suggestion: '**Recommended Weekly Content Mix:**\n- 40% Blue Economy & Economic Empowerment\n- 25% Education & Youth stories\n- 15% Healthcare & Social Welfare\n- 10% Community testimonials (cross-pillar)\n- 10% Governance accountability updates\n\n**Format Distribution:**\n- 35% Short video / voice notes\n- 25% Infographics with data\n- 20% Photo + text posts\n- 15% Community-sourced content\n- 5% Long-form analysis',
  timing_recommendations: '**WhatsApp Optimal Windows:**\n- Monday-Friday: 6:00-8:00 AM EAT (highest open rate)\n- Saturday: 9:00-11:00 AM EAT (weekend engagement peak)\n- Avoid posting after 9 PM -- low visibility\n\n**Facebook Optimal Windows:**\n- Weekdays: 12:00-2:00 PM EAT (lunch break browsing)\n- Evenings: 7:00-9:00 PM EAT (evening scroll)\n- Sunday: 10:00 AM-12:00 PM (community engagement peak)',
}

const SAMPLE_WHATSAPP: WhatsAppResponse = {
  action: 'Send Message',
  recipient: '+254792617783',
  message_content: 'Habari ndugu zangu wa Lamu! Hon. Wakili Thomas Maguathi anawakumbusha kuhusu mkutano wa hadhara kesho saa 4 asubuhi huko Mokowe. Tukutane tujadili mustakabali wa Blue Economy na jinsi tutakavyounda ajira 5,000 kwa wavuvi wetu. Karibuni sana! #LamuRising #Maguathi2027',
  delivery_status: 'Delivered',
  language: 'Swahili with Kiamu elements',
  strategic_note: 'Oh, look at that -- a community rally reminder that actually sounds like it was written by someone who has set foot in Lamu. The Kiamu-inflected Swahili hits the authenticity button perfectly. Sending at this hour ensures maximum WhatsApp visibility before the evening scroll. The Blue Economy hook is doing heavy lifting as usual, because apparently "5,000 jobs" is the campaign equivalent of a golden retriever -- everybody loves it and nobody can resist sharing it.',
  interpretation: 'Rally mobilization message targeting the Mokowe community with Blue Economy economic messaging.',
  recommended_action: 'Follow up with a voice note version in Kiamu dialect 2 hours before the event for maximum grassroots impact.',
}

// --- HELPERS ---

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1 font-serif">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1 font-serif">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2 font-serif">{line.slice(2)}</h2>
        if (line.startsWith('- [ ] '))
          return (
            <li key={i} className="ml-4 list-none text-sm flex items-start gap-2">
              <span className="mt-0.5 w-4 h-4 border border-border rounded flex-shrink-0" />
              <span>{formatInline(line.slice(6))}</span>
            </li>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function parseAgentResult(raw: unknown): Record<string, unknown> {
  if (!raw) return {}
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as Record<string, unknown>
    } catch {
      return { text: raw }
    }
  }
  if (typeof raw === 'object') return raw as Record<string, unknown>
  return {}
}

function getThreatLevelColor(level: string): string {
  const l = (level ?? '').toLowerCase()
  if (l === 'critical') return 'bg-red-600 text-white'
  if (l === 'high') return 'bg-orange-500 text-white'
  if (l === 'medium') return 'bg-yellow-500 text-yellow-900'
  return 'bg-green-500 text-white'
}

// --- ERROR BOUNDARY ---

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2 font-serif">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- SIDEBAR COMPONENT ---

function Sidebar({
  activeScreen,
  onNavigate,
  collapsed,
  onToggle,
}: {
  activeScreen: NavScreen
  onNavigate: (screen: NavScreen) => void
  collapsed: boolean
  onToggle: () => void
}) {
  const navItems: { screen: NavScreen; icon: React.ReactNode; label: string; desc: string }[] = [
    { screen: 'dashboard', icon: <FiHome className="w-5 h-5" />, label: 'Dashboard', desc: 'Campaign Overview' },
    { screen: 'content', icon: <FiEdit3 className="w-5 h-5" />, label: 'Content Studio', desc: 'Generate Content' },
    { screen: 'crisis', icon: <FiShield className="w-5 h-5" />, label: 'Rapid Response', desc: 'Crisis Management' },
    { screen: 'strategy', icon: <FiBarChart2 className="w-5 h-5" />, label: 'Strategy & Analytics', desc: 'Performance Analysis' },
    { screen: 'whatsapp', icon: <BsWhatsapp className="w-5 h-5" />, label: 'WhatsApp HQ', desc: 'Message Commander' },
  ]

  return (
    <div
      className={cn(
        'fixed left-0 top-0 h-full z-40 flex flex-col border-r border-border/40 bg-secondary/60 backdrop-blur-sm transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/30">
        {!collapsed && (
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <HiOutlineFlag className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif font-bold text-sm text-foreground leading-tight truncate">LAMUSTRAT-27</h1>
              <p className="text-[10px] text-muted-foreground leading-tight truncate">Campaign Engine</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <HiOutlineFlag className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Toggle */}
      <div className="px-2 pt-2">
        <button
          onClick={onToggle}
          className="w-full p-1.5 rounded-md hover:bg-muted transition-colors flex items-center justify-center"
        >
          {collapsed ? <FiMenu className="w-4 h-4" /> : <FiX className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.screen}
            onClick={() => onNavigate(item.screen)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-200',
              activeScreen === item.screen
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-foreground/70 hover:bg-muted hover:text-foreground'
            )}
          >
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-medium leading-tight truncate">{item.label}</p>
                <p
                  className={cn(
                    'text-[10px] leading-tight truncate',
                    activeScreen === item.screen ? 'text-primary-foreground/70' : 'text-muted-foreground'
                  )}
                >
                  {item.desc}
                </p>
              </div>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-border/30">
          <div className="text-[10px] text-muted-foreground text-center leading-relaxed font-sans">
            Hon. Wakili Thomas Maguathi
            <br />
            Lamu County Senate Campaign
          </div>
        </div>
      )}
    </div>
  )
}

// --- DASHBOARD SCREEN ---

function DashboardScreen({
  onNavigate,
  sampleOn,
}: {
  onNavigate: (s: NavScreen) => void
  sampleOn: boolean
}) {
  const cards: { screen: NavScreen; icon: React.ReactNode; title: string; desc: string; color: string }[] = [
    {
      screen: 'content',
      icon: <FiEdit3 className="w-6 h-6" />,
      title: 'Content Studio',
      desc: 'Generate platform-optimized campaign content and send directly via WhatsApp. Create posts with precise tone calibration across strategic pillars.',
      color: 'from-primary/20 to-primary/5',
    },
    {
      screen: 'crisis',
      icon: <FiShield className="w-6 h-6" />,
      title: 'Rapid Response',
      desc: 'Analyze attacks and criticisms in real-time. Get AI-drafted responses with strategic talking points and risk-calibrated communication guidance.',
      color: 'from-orange-500/15 to-orange-500/5',
    },
    {
      screen: 'strategy',
      icon: <FiBarChart2 className="w-6 h-6" />,
      title: 'Strategy & Analytics',
      desc: 'Deep-dive into campaign performance metrics. Get AI-powered insights on content effectiveness, platform optimization, and strategic pivots.',
      color: 'from-accent/20 to-accent/5',
    },
    {
      screen: 'whatsapp',
      icon: <BsWhatsapp className="w-6 h-6" />,
      title: 'WhatsApp HQ',
      desc: 'Send and receive campaign instructions via WhatsApp. Compose messages in English, Swahili, or Kiamu dialect with strategic AI guidance.',
      color: 'from-green-600/15 to-green-500/5',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3 py-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-2">
          <HiOutlineFlag className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-3xl font-bold font-serif tracking-wide text-foreground">
          LAMUSTRAT-27 Campaign Strategy Engine
        </h1>
        <p className="text-muted-foreground font-sans text-base max-w-xl mx-auto">
          Hon. Wakili Thomas Maguathi -- Lamu County Senate
        </p>
        <p className="text-muted-foreground/70 font-sans text-sm max-w-lg mx-auto">
          AI-powered campaign intelligence with sharp wit -- content creation, crisis response, and strategic analysis served with a side of sarcasm.
        </p>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <Card
            key={card.screen}
            className="shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group border-border/40"
            onClick={() => onNavigate(card.screen)}
          >
            <CardHeader className="pb-3">
              <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center mb-2 bg-gradient-to-br', card.color)}>
                {card.icon}
              </div>
              <CardTitle className="font-serif text-lg">{card.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground font-sans leading-relaxed">{card.desc}</p>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" className="w-full justify-between group-hover:bg-primary/5 text-sm font-sans">
                Open
                <FiChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Separator className="bg-border/30" />

      {/* Campaign Pillars */}
      <div>
        <h2 className="text-lg font-serif font-semibold mb-4 flex items-center gap-2">
          <FiTarget className="w-5 h-5 text-primary" />
          Campaign Pillars
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PILLARS.map((pillar, idx) => (
            <Card key={pillar.value} className="shadow-md border-border/30">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-primary font-sans">{String.fromCharCode(65 + idx)}</span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium font-sans leading-snug">{pillar.label.slice(3)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {sampleOn && (
        <Card className="shadow-md border-accent/30 bg-accent/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-sans flex items-center gap-2">
              <BsLightbulb className="w-4 h-4 text-accent" />
              Sample Data Active
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground font-sans">
              Navigate to any screen to see sample agent responses pre-populated. Toggle off to interact with live AI agents.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// --- CONTENT STUDIO SCREEN ---

function ContentStudioScreen({
  sampleOn,
  activeAgentId,
  setActiveAgentId,
}: {
  sampleOn: boolean
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [platform, setPlatform] = useState('whatsapp')
  const [pillar, setPillar] = useState('')
  const [objective, setObjective] = useState('')
  const [context, setContext] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<ContentResponse | null>(null)
  const [approved, setApproved] = useState(false)
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_WHATSAPP_NUMBER)
  const [sending, setSending] = useState(false)
  const [sendStatus, setSendStatus] = useState<'idle' | 'sent' | 'failed'>('idle')
  const [sendMessage, setSendMessage] = useState('')

  const handleSendWhatsApp = useCallback(async () => {
    const contentToSend = result?.post_text || (sampleOn ? SAMPLE_CONTENT.post_text : '')
    if (!contentToSend) {
      setSendStatus('failed')
      setSendMessage('No content to send.')
      return
    }
    if (!whatsappNumber.trim()) {
      setSendStatus('failed')
      setSendMessage('Please enter a WhatsApp number.')
      return
    }
    setSending(true)
    setSendStatus('idle')
    setSendMessage('')
    setActiveAgentId(AGENT_CONTENT_ID)

    const message = `Send the following message via WhatsApp to the number ${whatsappNumber}:\n\n${contentToSend}`

    try {
      const res = await callAIAgent(message, AGENT_CONTENT_ID)
      if (res.success) {
        const parsed = parseAgentResult(res.response?.result)
        const status = (parsed?.whatsapp_status as string) || ''
        if (status.toLowerCase().includes('fail')) {
          setSendStatus('failed')
          setSendMessage(status)
        } else {
          setSendStatus('sent')
          setSendMessage(status || 'Message sent successfully via WhatsApp.')
        }
      } else {
        setSendStatus('failed')
        setSendMessage(res.error ?? 'Failed to send via WhatsApp. Please try again.')
      }
    } catch {
      setSendStatus('failed')
      setSendMessage('Network error while sending WhatsApp message.')
    } finally {
      setSending(false)
      setActiveAgentId(null)
    }
  }, [result, sampleOn, whatsappNumber, setActiveAgentId])

  const handleGenerate = useCallback(async () => {
    if (!pillar || !objective) {
      setError('Please select a strategic pillar and objective.')
      return
    }
    setLoading(true)
    setError('')
    setApproved(false)
    setResult(null)
    setActiveAgentId(AGENT_CONTENT_ID)

    const platformLabel =
      platform === 'whatsapp' ? 'WhatsApp' : platform === 'facebook' ? 'Facebook' : 'Both WhatsApp and Facebook'
    const pillarLabel = PILLARS.find((p) => p.value === pillar)?.label ?? pillar
    const objectiveLabel = OBJECTIVES.find((o) => o.value === objective)?.label ?? objective

    const message = `Generate campaign content with the following parameters:\nPlatform: ${platformLabel}\nStrategic Pillar: ${pillarLabel}\nObjective: ${objectiveLabel}\nContext: ${context || 'No additional context provided'}`

    try {
      const res = await callAIAgent(message, AGENT_CONTENT_ID)
      if (res.success && res.response?.result) {
        const parsed = parseAgentResult(res.response.result)
        setResult(parsed as ContentResponse)
      } else {
        setError(res.error ?? res.response?.message ?? 'Failed to generate content. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [platform, pillar, objective, context, setActiveAgentId])

  const currentResult = sampleOn && !result ? SAMPLE_CONTENT : result

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif tracking-wide flex items-center gap-3">
          <FiEdit3 className="w-6 h-6 text-primary" />
          Content Studio
        </h1>
        <p className="text-muted-foreground font-sans text-sm mt-1">
          Generate platform-optimized campaign content with strategic precision and a sharp tongue behind the scenes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <Card className="lg:col-span-2 shadow-lg border-border/40">
          <CardHeader>
            <CardTitle className="text-base font-serif">Content Parameters</CardTitle>
            <CardDescription className="font-sans text-xs">Configure your content generation settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Platform</Label>
              <RadioGroup value={platform} onValueChange={setPlatform} className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="whatsapp" id="plt-wa" />
                  <Label htmlFor="plt-wa" className="font-sans text-sm flex items-center gap-1.5 cursor-pointer">
                    <BsWhatsapp className="w-4 h-4 text-green-600" /> WhatsApp
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="facebook" id="plt-fb" />
                  <Label htmlFor="plt-fb" className="font-sans text-sm flex items-center gap-1.5 cursor-pointer">
                    <BsFacebook className="w-4 h-4 text-blue-600" /> Facebook
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="both" id="plt-both" />
                  <Label htmlFor="plt-both" className="font-sans text-sm flex items-center gap-1.5 cursor-pointer">
                    <BsGlobe className="w-4 h-4" /> Both
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Strategic Pillar *</Label>
              <Select value={pillar} onValueChange={setPillar}>
                <SelectTrigger className="font-sans text-sm">
                  <SelectValue placeholder="Select a pillar..." />
                </SelectTrigger>
                <SelectContent>
                  {PILLARS.map((p) => (
                    <SelectItem key={p.value} value={p.value} className="font-sans text-sm">
                      {p.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Objective *</Label>
              <Select value={objective} onValueChange={setObjective}>
                <SelectTrigger className="font-sans text-sm">
                  <SelectValue placeholder="Select an objective..." />
                </SelectTrigger>
                <SelectContent>
                  {OBJECTIVES.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="font-sans text-sm">
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Context (optional)</Label>
              <Textarea
                placeholder="Current events, opponent actions, local news..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={4}
                className="font-sans text-sm resize-none"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={loading} className="w-full font-sans">
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <HiOutlineSparkles className="w-4 h-4 mr-2" /> Generate Content
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {error && (
            <Card className="border-destructive/50 bg-destructive/5 shadow-md">
              <CardContent className="p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive font-sans">{error}</p>
              </CardContent>
            </Card>
          )}

          {loading && (
            <Card className="shadow-lg border-border/40">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3">
                <FiLoader className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground font-sans">Generating campaign content...</p>
                <p className="text-xs text-muted-foreground/60 font-sans">Agent: LAMUSTRAT-27 Content Generator</p>
              </CardContent>
            </Card>
          )}

          {!loading && currentResult && (
            <Card className="shadow-lg border-border/40">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <CardTitle className="text-base font-serif">Generated Draft</CardTitle>
                  <div className="flex items-center gap-2 flex-wrap">
                    {currentResult.platform && (
                      <Badge variant="secondary" className="font-sans text-xs">
                        {currentResult.platform}
                      </Badge>
                    )}
                    {currentResult.pillar && (
                      <Badge className="font-sans text-xs bg-primary/10 text-primary border-primary/20">
                        {currentResult.pillar}
                      </Badge>
                    )}
                    {currentResult.tone_level && (
                      <Badge variant="outline" className="font-sans text-xs">
                        {currentResult.tone_level}
                      </Badge>
                    )}
                  </div>
                </div>
                {currentResult.objective && (
                  <CardDescription className="font-sans text-xs">Objective: {currentResult.objective}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Post text */}
                {currentResult.post_text && (
                  <div className="rounded-lg bg-muted/50 p-4 border border-border/30">
                    <p className="text-xs font-medium text-muted-foreground font-sans mb-2 uppercase tracking-wider">
                      Post Content
                    </p>
                    <div className="font-sans text-sm leading-relaxed whitespace-pre-wrap">{currentResult.post_text}</div>
                  </div>
                )}

                {/* CTA */}
                {currentResult.call_to_action && (
                  <div className="rounded-lg bg-accent/5 p-3 border border-accent/20">
                    <p className="text-xs font-medium text-accent font-sans mb-1 uppercase tracking-wider flex items-center gap-1.5">
                      <BsMegaphone className="w-3 h-3" /> Call to Action
                    </p>
                    <p className="font-sans text-sm">{currentResult.call_to_action}</p>
                  </div>
                )}

                {/* Hashtags */}
                {currentResult.hashtags && (
                  <div>
                    <p className="text-xs font-medium text-muted-foreground font-sans mb-1.5 uppercase tracking-wider">
                      Hashtags
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {currentResult.hashtags
                        .split(/\s+/)
                        .filter(Boolean)
                        .map((tag, i) => (
                          <Badge key={i} variant="secondary" className="font-sans text-xs font-normal">
                            {tag}
                          </Badge>
                        ))}
                    </div>
                  </div>
                )}

                {/* Recommended Time */}
                {currentResult.recommended_time && (
                  <div className="flex items-start gap-2">
                    <FiClock className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground font-sans uppercase tracking-wider">
                        Recommended Time
                      </p>
                      <p className="text-sm font-sans">{currentResult.recommended_time}</p>
                    </div>
                  </div>
                )}

                <Separator className="bg-border/30" />

                {/* Strategic Reasoning */}
                {currentResult.strategic_reasoning && (
                  <Accordion type="single" collapsible>
                    <AccordionItem value="reasoning" className="border-border/30">
                      <AccordionTrigger className="text-sm font-sans font-medium py-2">
                        Strategic Reasoning
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="font-sans">{renderMarkdown(currentResult.strategic_reasoning)}</div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
              </CardContent>
              <CardFooter className="flex flex-col gap-3 pt-2">
                <div className="flex gap-3 w-full">
                  <Button
                    variant={approved ? 'default' : 'outline'}
                    className="flex-1 font-sans"
                    onClick={() => setApproved(!approved)}
                  >
                    {approved ? (
                      <>
                        <FiCheck className="w-4 h-4 mr-2" /> Approved
                      </>
                    ) : (
                      <>
                        <FiCheck className="w-4 h-4 mr-2" /> Approve
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 font-sans"
                    onClick={() => {
                      setResult(null)
                      setApproved(false)
                      setSendStatus('idle')
                      setSendMessage('')
                    }}
                  >
                    <FiRefreshCw className="w-4 h-4 mr-2" /> Regenerate
                  </Button>
                </div>

                {/* WhatsApp Send Section - shown after approval */}
                {approved && (
                  <div className="w-full space-y-3 pt-2 border-t border-border/30">
                    <div className="flex items-center gap-2">
                      <BsWhatsapp className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <p className="text-sm font-medium font-sans">Send via WhatsApp</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        value={whatsappNumber}
                        onChange={(e) => setWhatsappNumber(e.target.value)}
                        placeholder="+254..."
                        className="font-sans text-sm flex-1"
                      />
                      <Button
                        onClick={handleSendWhatsApp}
                        disabled={sending}
                        className="font-sans bg-green-600 hover:bg-green-700 text-white flex-shrink-0"
                      >
                        {sending ? (
                          <>
                            <FiLoader className="w-4 h-4 mr-2 animate-spin" /> Sending...
                          </>
                        ) : (
                          <>
                            <FiSend className="w-4 h-4 mr-2" /> Send
                          </>
                        )}
                      </Button>
                    </div>
                    {sendStatus === 'sent' && (
                      <div className="flex items-start gap-2 rounded-lg bg-green-50 border border-green-200 p-3">
                        <FiCheck className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-green-700 font-sans">{sendMessage}</p>
                      </div>
                    )}
                    {sendStatus === 'failed' && (
                      <div className="flex items-start gap-2 rounded-lg bg-destructive/5 border border-destructive/20 p-3">
                        <FiAlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-destructive font-sans">{sendMessage}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardFooter>
            </Card>
          )}

          {!loading && !currentResult && !error && (
            <Card className="shadow-lg border-border/30 border-dashed">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center">
                  <HiOutlineDocumentText className="w-7 h-7 text-muted-foreground/50" />
                </div>
                <p className="text-sm text-muted-foreground font-sans">
                  Configure your content parameters and click Generate to create campaign content.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// --- RAPID RESPONSE SCREEN ---

function RapidResponseScreen({
  sampleOn,
  activeAgentId,
  setActiveAgentId,
}: {
  sampleOn: boolean
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [criticism, setCriticism] = useState('')
  const [source, setSource] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<CrisisResponse | null>(null)
  const [responseApproved, setResponseApproved] = useState(false)

  const handleAnalyze = useCallback(async () => {
    if (!criticism.trim()) {
      setError('Please describe the criticism or attack to analyze.')
      return
    }
    setLoading(true)
    setError('')
    setResponseApproved(false)
    setResult(null)
    setActiveAgentId(AGENT_CRISIS_ID)

    const message = `Analyze and respond to the following criticism/attack:\n${criticism}\nSource: ${source || 'Unknown'}`

    try {
      const res = await callAIAgent(message, AGENT_CRISIS_ID)
      if (res.success && res.response?.result) {
        const parsed = parseAgentResult(res.response.result)
        setResult(parsed as CrisisResponse)
      } else {
        setError(res.error ?? res.response?.message ?? 'Failed to analyze. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [criticism, source, setActiveAgentId])

  const currentResult = sampleOn && !result ? SAMPLE_CRISIS : result

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif tracking-wide flex items-center gap-3">
          <FiShield className="w-6 h-6 text-orange-600" />
          Rapid Response
        </h1>
        <p className="text-muted-foreground font-sans text-sm mt-1">
          Analyze threats with withering clarity and draft responses that are dignified in public, devastating in strategy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <Card className="lg:col-span-2 shadow-lg border-border/40">
          <CardHeader>
            <CardTitle className="text-base font-serif">Threat Analysis</CardTitle>
            <CardDescription className="font-sans text-xs">Paste or describe the criticism/attack</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Criticism / Attack *</Label>
              <Textarea
                placeholder="Paste or describe the criticism, social media attack, or negative messaging..."
                value={criticism}
                onChange={(e) => setCriticism(e.target.value)}
                rows={8}
                className="font-sans text-sm resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Source (optional)</Label>
              <Input
                placeholder="e.g., Facebook post, WhatsApp group, rally speech..."
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="font-sans text-sm"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full font-sans bg-orange-600 hover:bg-orange-700 text-white"
            >
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <BsShieldCheck className="w-4 h-4 mr-2" /> Analyze & Respond
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {error && (
            <Card className="border-destructive/50 bg-destructive/5 shadow-md">
              <CardContent className="p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive font-sans">{error}</p>
              </CardContent>
            </Card>
          )}

          {loading && (
            <Card className="shadow-lg border-border/40">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3">
                <FiLoader className="w-8 h-8 animate-spin text-orange-600" />
                <p className="text-sm text-muted-foreground font-sans">Analyzing threat and drafting response...</p>
                <p className="text-xs text-muted-foreground/60 font-sans">Agent: LAMUSTRAT-27 Crisis Strategist</p>
              </CardContent>
            </Card>
          )}

          {!loading && currentResult && (
            <ScrollArea className="h-[calc(100vh-14rem)]">
              <div className="space-y-4 pr-3">
                {/* Threat Assessment */}
                <Card className="shadow-lg border-border/40">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <CardTitle className="text-base font-serif">Threat Assessment</CardTitle>
                      {currentResult.threat_level && (
                        <Badge className={cn('font-sans text-xs font-semibold', getThreatLevelColor(currentResult.threat_level))}>
                          {currentResult.threat_level} Threat
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      {currentResult.attack_type && (
                        <Badge variant="outline" className="font-sans text-xs">
                          <BsExclamationTriangle className="w-3 h-3 mr-1" />
                          {currentResult.attack_type}
                        </Badge>
                      )}
                      {currentResult.response_strategy && (
                        <Badge variant="secondary" className="font-sans text-xs">
                          Strategy: {currentResult.response_strategy}
                        </Badge>
                      )}
                      {currentResult.recommended_platform && (
                        <Badge variant="outline" className="font-sans text-xs">
                          <BsGlobe className="w-3 h-3 mr-1" />
                          Platform
                        </Badge>
                      )}
                    </div>
                    {currentResult.recommended_platform && (
                      <p className="text-xs text-muted-foreground font-sans">{currentResult.recommended_platform}</p>
                    )}
                  </CardContent>
                </Card>

                {/* Drafted Response */}
                {currentResult.drafted_response && (
                  <Card className="shadow-lg border-primary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2">
                        <BsChatLeftText className="w-4 h-4 text-primary" />
                        Drafted Response
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="font-sans text-sm leading-relaxed whitespace-pre-wrap">
                        {currentResult.drafted_response}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Key Talking Points */}
                {currentResult.key_talking_points && (
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2">
                        <BsLightbulb className="w-4 h-4 text-accent" />
                        Key Talking Points
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="font-sans">{renderMarkdown(currentResult.key_talking_points)}</div>
                    </CardContent>
                  </Card>
                )}

                {/* Do Not Say */}
                {currentResult.do_not_say && (
                  <Card className="shadow-md border-destructive/30 bg-destructive/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2 text-destructive">
                        <FiAlertTriangle className="w-4 h-4" />
                        Do NOT Say
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="font-sans text-sm text-destructive/80">
                        {renderMarkdown(currentResult.do_not_say)}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Strategic Reasoning */}
                {currentResult.strategic_reasoning && (
                  <Accordion type="single" collapsible>
                    <AccordionItem value="reasoning" className="border-border/30">
                      <AccordionTrigger className="text-sm font-sans font-medium py-2">
                        Strategic Reasoning
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="font-sans">{renderMarkdown(currentResult.strategic_reasoning)}</div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button
                    variant={responseApproved ? 'default' : 'outline'}
                    className="flex-1 font-sans"
                    onClick={() => setResponseApproved(!responseApproved)}
                  >
                    {responseApproved ? (
                      <>
                        <FiCheck className="w-4 h-4 mr-2" /> Response Approved
                      </>
                    ) : (
                      <>
                        <FiCheck className="w-4 h-4 mr-2" /> Approve Response
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 font-sans"
                    onClick={() => {
                      setResult(null)
                      setResponseApproved(false)
                    }}
                  >
                    <FiRefreshCw className="w-4 h-4 mr-2" /> Request Revision
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}

          {!loading && !currentResult && !error && (
            <Card className="shadow-lg border-border/30 border-dashed">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                  <FiShield className="w-7 h-7 text-orange-500/50" />
                </div>
                <p className="text-sm text-muted-foreground font-sans">
                  Paste any criticism, attack, or negative messaging to get an AI-powered crisis response strategy.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// --- STRATEGY & ANALYTICS SCREEN ---

function StrategyScreen({
  sampleOn,
  activeAgentId,
  setActiveAgentId,
}: {
  sampleOn: boolean
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [analyticsData, setAnalyticsData] = useState('')
  const [focusAreas, setFocusAreas] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<StrategyResponse | null>(null)

  const handleAnalyze = useCallback(async () => {
    if (!analyticsData.trim()) {
      setError('Please provide engagement data or performance metrics to analyze.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    setActiveAgentId(AGENT_STRATEGY_ID)

    const message = `Analyze the following campaign performance data and provide strategic recommendations:\n${analyticsData}\nFocus Areas: ${focusAreas || 'General analysis'}`

    try {
      const res = await callAIAgent(message, AGENT_STRATEGY_ID)
      if (res.success && res.response?.result) {
        const parsed = parseAgentResult(res.response.result)
        setResult(parsed as StrategyResponse)
      } else {
        setError(res.error ?? res.response?.message ?? 'Failed to analyze. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [analyticsData, focusAreas, setActiveAgentId])

  const currentResult = sampleOn && !result ? SAMPLE_STRATEGY : result

  const sections: { key: keyof StrategyResponse; title: string; icon: React.ReactNode; warn?: boolean }[] = [
    { key: 'performance_summary', title: 'Performance Summary', icon: <BsBarChartLine className="w-4 h-4 text-primary" /> },
    { key: 'platform_analysis', title: 'Platform Analysis', icon: <BsGlobe className="w-4 h-4 text-blue-600" /> },
    { key: 'pillar_effectiveness', title: 'Pillar Effectiveness', icon: <FiTarget className="w-4 h-4 text-accent" /> },
    { key: 'top_insights', title: 'Top Insights', icon: <BsLightbulb className="w-4 h-4 text-yellow-600" /> },
    { key: 'risks_identified', title: 'Risks Identified', icon: <FiAlertTriangle className="w-4 h-4 text-destructive" />, warn: true },
    { key: 'strategic_recommendations', title: 'Strategic Recommendations', icon: <HiOutlineSparkles className="w-4 h-4 text-primary" /> },
    { key: 'priority_actions', title: 'Priority Actions', icon: <FiCheck className="w-4 h-4 text-green-600" /> },
    { key: 'content_mix_suggestion', title: 'Content Mix Suggestion', icon: <FiEdit3 className="w-4 h-4 text-purple-600" /> },
    { key: 'timing_recommendations', title: 'Timing Recommendations', icon: <FiClock className="w-4 h-4 text-blue-500" /> },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif tracking-wide flex items-center gap-3">
          <FiBarChart2 className="w-6 h-6 text-accent" />
          Strategy & Analytics
        </h1>
        <p className="text-muted-foreground font-sans text-sm mt-1">
          Data-driven strategy served with brutally honest commentary and zero sugarcoating.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <Card className="lg:col-span-2 shadow-lg border-border/40">
          <CardHeader>
            <CardTitle className="text-base font-serif">Performance Data</CardTitle>
            <CardDescription className="font-sans text-xs">Provide engagement data for analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Engagement Data / Metrics *</Label>
              <Textarea
                placeholder="Paste engagement metrics, post performance data, follower growth stats, platform analytics..."
                value={analyticsData}
                onChange={(e) => setAnalyticsData(e.target.value)}
                rows={10}
                className="font-sans text-sm resize-none"
              />
            </div>
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Focus Areas (optional)</Label>
              <Input
                placeholder="e.g., WhatsApp engagement, youth outreach, content timing..."
                value={focusAreas}
                onChange={(e) => setFocusAreas(e.target.value)}
                className="font-sans text-sm"
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleAnalyze}
              disabled={loading}
              className="w-full font-sans bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" /> Analyzing...
                </>
              ) : (
                <>
                  <FiActivity className="w-4 h-4 mr-2" /> Analyze Performance
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {error && (
            <Card className="border-destructive/50 bg-destructive/5 shadow-md">
              <CardContent className="p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive font-sans">{error}</p>
              </CardContent>
            </Card>
          )}

          {loading && (
            <Card className="shadow-lg border-border/40">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3">
                <FiLoader className="w-8 h-8 animate-spin text-accent" />
                <p className="text-sm text-muted-foreground font-sans">Analyzing campaign performance...</p>
                <p className="text-xs text-muted-foreground/60 font-sans">Agent: LAMUSTRAT-27 Strategy Advisor</p>
              </CardContent>
            </Card>
          )}

          {!loading && currentResult && (
            <ScrollArea className="h-[calc(100vh-14rem)]">
              <div className="space-y-4 pr-3">
                {sections.map((section) => {
                  const value = currentResult?.[section.key]
                  if (!value) return null
                  return (
                    <Card
                      key={section.key}
                      className={cn('shadow-md border-border/40', section.warn && 'border-destructive/30 bg-destructive/5')}
                    >
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-sans flex items-center gap-2">
                          {section.icon}
                          {section.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="font-sans">{renderMarkdown(String(value))}</div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </ScrollArea>
          )}

          {!loading && !currentResult && !error && (
            <Card className="shadow-lg border-border/30 border-dashed">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <FiBarChart2 className="w-7 h-7 text-accent/50" />
                </div>
                <p className="text-sm text-muted-foreground font-sans">
                  Provide your campaign engagement data and performance metrics for AI-powered strategic analysis.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// --- WHATSAPP SCREEN ---

function WhatsAppScreen({
  sampleOn,
  activeAgentId,
  setActiveAgentId,
}: {
  sampleOn: boolean
  activeAgentId: string | null
  setActiveAgentId: (id: string | null) => void
}) {
  const [mode, setMode] = useState<'send' | 'compose' | 'interpret'>('send')
  const [phoneNumber, setPhoneNumber] = useState(DEFAULT_WHATSAPP_NUMBER)
  const [messageText, setMessageText] = useState('')
  const [instructionText, setInstructionText] = useState('')
  const [language, setLanguage] = useState('auto')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<WhatsAppResponse | null>(null)

  const handleExecute = useCallback(async () => {
    if (mode === 'send' && !messageText.trim()) {
      setError('Please enter a message to send.')
      return
    }
    if (mode === 'compose' && !instructionText.trim()) {
      setError('Please describe the message you want composed.')
      return
    }
    if (mode === 'interpret' && !instructionText.trim()) {
      setError('Please paste the WhatsApp instruction to interpret.')
      return
    }
    if ((mode === 'send' || mode === 'compose') && !phoneNumber.trim()) {
      setError('Please enter a recipient phone number.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    setActiveAgentId(AGENT_WHATSAPP_ID)

    let message = ''
    if (mode === 'send') {
      message = `Send the following message via WhatsApp to ${phoneNumber}:\n\n${messageText}\n\nLanguage preference: ${language === 'auto' ? 'Match recipient language' : language}`
    } else if (mode === 'compose') {
      message = `Compose and send a campaign message via WhatsApp to ${phoneNumber} based on these instructions:\n\n${instructionText}\n\nLanguage preference: ${language === 'auto' ? 'Choose the most effective language for the audience' : language}`
    } else {
      message = `Interpret the following WhatsApp instruction/message and recommend the appropriate campaign action:\n\n${instructionText}`
    }

    try {
      const res = await callAIAgent(message, AGENT_WHATSAPP_ID)
      if (res.success && res.response?.result) {
        const parsed = parseAgentResult(res.response.result)
        setResult(parsed as WhatsAppResponse)
      } else {
        setError(res.error ?? res.response?.message ?? 'Failed to process. Please try again.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [mode, phoneNumber, messageText, instructionText, language, setActiveAgentId])

  const currentResult = sampleOn && !result ? SAMPLE_WHATSAPP : result

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif tracking-wide flex items-center gap-3">
          <BsWhatsapp className="w-6 h-6 text-green-600" />
          WhatsApp HQ
        </h1>
        <p className="text-muted-foreground font-sans text-sm mt-1">
          Campaign messaging command center -- send, compose, and interpret WhatsApp communications with strategic AI guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <Card className="lg:col-span-2 shadow-lg border-border/40">
          <CardHeader>
            <CardTitle className="text-base font-serif">Message Command</CardTitle>
            <CardDescription className="font-sans text-xs">Choose a mode and configure your message</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label className="font-sans text-sm font-medium">Mode</Label>
              <RadioGroup value={mode} onValueChange={(v) => setMode(v as 'send' | 'compose' | 'interpret')} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="send" id="mode-send" />
                  <Label htmlFor="mode-send" className="font-sans text-sm cursor-pointer flex items-center gap-1.5">
                    <FiSend className="w-3.5 h-3.5 text-green-600" /> Send Message
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="compose" id="mode-compose" />
                  <Label htmlFor="mode-compose" className="font-sans text-sm cursor-pointer flex items-center gap-1.5">
                    <FiEdit3 className="w-3.5 h-3.5 text-primary" /> Compose & Send
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="interpret" id="mode-interpret" />
                  <Label htmlFor="mode-interpret" className="font-sans text-sm cursor-pointer flex items-center gap-1.5">
                    <BsChatLeftText className="w-3.5 h-3.5 text-accent" /> Interpret Instructions
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {(mode === 'send' || mode === 'compose') && (
              <div className="space-y-2">
                <Label className="font-sans text-sm font-medium">Recipient Number *</Label>
                <Input
                  placeholder="+254..."
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="font-sans text-sm"
                />
              </div>
            )}

            {mode === 'send' && (
              <div className="space-y-2">
                <Label className="font-sans text-sm font-medium">Message *</Label>
                <Textarea
                  placeholder="Type the message to send via WhatsApp..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={6}
                  className="font-sans text-sm resize-none"
                />
              </div>
            )}

            {(mode === 'compose' || mode === 'interpret') && (
              <div className="space-y-2">
                <Label className="font-sans text-sm font-medium">
                  {mode === 'compose' ? 'Composition Instructions *' : 'Instruction to Interpret *'}
                </Label>
                <Textarea
                  placeholder={
                    mode === 'compose'
                      ? 'Describe what message you want composed... e.g., "Send a rally reminder for tomorrow at Mokowe in Swahili"'
                      : 'Paste the WhatsApp message or instruction to interpret...'
                  }
                  value={instructionText}
                  onChange={(e) => setInstructionText(e.target.value)}
                  rows={6}
                  className="font-sans text-sm resize-none"
                />
              </div>
            )}

            {mode !== 'interpret' && (
              <div className="space-y-2">
                <Label className="font-sans text-sm font-medium">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="font-sans text-sm">
                    <SelectValue placeholder="Select language..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto" className="font-sans text-sm">Auto-detect</SelectItem>
                    <SelectItem value="english" className="font-sans text-sm">English</SelectItem>
                    <SelectItem value="swahili" className="font-sans text-sm">Swahili</SelectItem>
                    <SelectItem value="kiamu" className="font-sans text-sm">Kiamu (Lamu Dialect)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button
              onClick={handleExecute}
              disabled={loading}
              className="w-full font-sans bg-green-600 hover:bg-green-700 text-white"
            >
              {loading ? (
                <>
                  <FiLoader className="w-4 h-4 mr-2 animate-spin" />
                  {mode === 'send' ? 'Sending...' : mode === 'compose' ? 'Composing...' : 'Interpreting...'}
                </>
              ) : (
                <>
                  <BsWhatsapp className="w-4 h-4 mr-2" />
                  {mode === 'send' ? 'Send Message' : mode === 'compose' ? 'Compose & Send' : 'Interpret'}
                </>
              )}
            </Button>
          </CardFooter>
        </Card>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {error && (
            <Card className="border-destructive/50 bg-destructive/5 shadow-md">
              <CardContent className="p-4 flex items-start gap-3">
                <FiAlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <p className="text-sm text-destructive font-sans">{error}</p>
              </CardContent>
            </Card>
          )}

          {loading && (
            <Card className="shadow-lg border-border/40">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3">
                <FiLoader className="w-8 h-8 animate-spin text-green-600" />
                <p className="text-sm text-muted-foreground font-sans">
                  {mode === 'send' ? 'Sending message...' : mode === 'compose' ? 'Composing and sending...' : 'Interpreting instructions...'}
                </p>
                <p className="text-xs text-muted-foreground/60 font-sans">Agent: LAMUSTRAT-27 WhatsApp Commander</p>
              </CardContent>
            </Card>
          )}

          {!loading && currentResult && (
            <ScrollArea className="h-[calc(100vh-14rem)]">
              <div className="space-y-4 pr-3">
                {/* Status Card */}
                <Card className="shadow-lg border-green-600/20">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <CardTitle className="text-base font-serif flex items-center gap-2">
                        <BsWhatsapp className="w-4 h-4 text-green-600" />
                        {currentResult.action || 'WhatsApp Action'}
                      </CardTitle>
                      {currentResult.delivery_status && (
                        <Badge
                          className={cn(
                            'font-sans text-xs font-semibold',
                            (currentResult.delivery_status ?? '').toLowerCase().includes('deliver')
                              ? 'bg-green-500 text-white'
                              : (currentResult.delivery_status ?? '').toLowerCase().includes('fail')
                              ? 'bg-red-500 text-white'
                              : 'bg-yellow-500 text-yellow-900'
                          )}
                        >
                          {currentResult.delivery_status}
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {currentResult.recipient && (
                        <Badge variant="outline" className="font-sans text-xs">
                          To: {currentResult.recipient}
                        </Badge>
                      )}
                      {currentResult.language && (
                        <Badge variant="secondary" className="font-sans text-xs">
                          {currentResult.language}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                </Card>

                {/* Message Content */}
                {currentResult.message_content && (
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2">
                        <BsChatLeftText className="w-4 h-4 text-green-600" />
                        Message Content
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                        <p className="font-sans text-sm leading-relaxed whitespace-pre-wrap">{currentResult.message_content}</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Interpretation */}
                {currentResult.interpretation && (
                  <Card className="shadow-md border-border/40">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2">
                        <BsLightbulb className="w-4 h-4 text-accent" />
                        Interpretation
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="font-sans">{renderMarkdown(currentResult.interpretation)}</div>
                    </CardContent>
                  </Card>
                )}

                {/* Recommended Action */}
                {currentResult.recommended_action && (
                  <Card className="shadow-md border-primary/20 bg-primary/5">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-sans flex items-center gap-2">
                        <FiTarget className="w-4 h-4 text-primary" />
                        Recommended Action
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="font-sans">{renderMarkdown(currentResult.recommended_action)}</div>
                    </CardContent>
                  </Card>
                )}

                {/* Strategic Note */}
                {currentResult.strategic_note && (
                  <Accordion type="single" collapsible>
                    <AccordionItem value="note" className="border-border/30">
                      <AccordionTrigger className="text-sm font-sans font-medium py-2">
                        Strategic Note
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="font-sans">{renderMarkdown(currentResult.strategic_note)}</div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
              </div>
            </ScrollArea>
          )}

          {!loading && !currentResult && !error && (
            <Card className="shadow-lg border-border/30 border-dashed">
              <CardContent className="p-12 flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center">
                  <BsWhatsapp className="w-7 h-7 text-green-500/50" />
                </div>
                <p className="text-sm text-muted-foreground font-sans">
                  Choose a mode, configure your message, and let the WhatsApp Commander handle the rest.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// --- AGENT STATUS PANEL ---

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const agents = [
    { id: AGENT_CONTENT_ID, name: 'LAMUSTRAT-27 Content Generator', purpose: 'Sarcastic content creation + WhatsApp delivery' },
    { id: AGENT_CRISIS_ID, name: 'LAMUSTRAT-27 Crisis Strategist', purpose: 'Witty threat analysis & response drafting' },
    { id: AGENT_STRATEGY_ID, name: 'LAMUSTRAT-27 Strategy Advisor', purpose: 'Ironic analytics & strategic guidance' },
    { id: AGENT_WHATSAPP_ID, name: 'LAMUSTRAT-27 WhatsApp Commander', purpose: 'WhatsApp messaging & instruction interpretation' },
  ]

  return (
    <Card className="shadow-md border-border/30">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-sans font-medium text-muted-foreground uppercase tracking-wider">
          AI Agents
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {agents.map((agent) => (
            <div key={agent.id} className="flex items-center gap-2.5 py-1.5">
              <div
                className={cn(
                  'w-2 h-2 rounded-full flex-shrink-0 transition-colors duration-300',
                  activeAgentId === agent.id ? 'bg-green-500 animate-pulse' : 'bg-muted-foreground/30'
                )}
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium font-sans truncate">{agent.name}</p>
                <p className="text-[10px] text-muted-foreground font-sans truncate">{agent.purpose}</p>
              </div>
              {activeAgentId === agent.id && (
                <Badge variant="outline" className="text-[9px] font-sans px-1.5 py-0 h-4 bg-green-500/10 text-green-700 border-green-500/20">
                  Active
                </Badge>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// --- MAIN PAGE ---

export default function Page() {
  const [activeScreen, setActiveScreen] = useState<NavScreen>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [sampleOn, setSampleOn] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const handleNavigate = useCallback((screen: NavScreen) => {
    setActiveScreen(screen)
    setMobileSidebarOpen(false)
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Mobile sidebar overlay */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/30 z-30 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar - visible on desktop, toggled on mobile */}
        <div className={cn('hidden lg:block', mobileSidebarOpen && '!block')}>
          <Sidebar
            activeScreen={activeScreen}
            onNavigate={handleNavigate}
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
        </div>

        {/* Main content area */}
        <div className={cn('transition-all duration-300', sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64')}>
          {/* Top bar */}
          <div className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm border-b border-border/30">
            <div className="flex items-center justify-between px-4 py-3 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  className="lg:hidden p-1.5 rounded-md hover:bg-muted transition-colors"
                  onClick={() => setMobileSidebarOpen(true)}
                >
                  <FiMenu className="w-5 h-5" />
                </button>
                <h2 className="text-sm font-medium font-sans text-muted-foreground">
                  {activeScreen === 'dashboard' && 'Campaign Dashboard'}
                  {activeScreen === 'content' && 'Content Studio'}
                  {activeScreen === 'crisis' && 'Rapid Response'}
                  {activeScreen === 'strategy' && 'Strategy & Analytics'}
                  {activeScreen === 'whatsapp' && 'WhatsApp HQ'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs font-sans text-muted-foreground cursor-pointer select-none">
                  Sample Data
                </Label>
                <Switch id="sample-toggle" checked={sampleOn} onCheckedChange={setSampleOn} />
              </div>
            </div>
          </div>

          {/* Page content */}
          <div className="p-4 lg:p-8 max-w-6xl mx-auto">
            {activeScreen === 'dashboard' && (
              <DashboardScreen onNavigate={handleNavigate} sampleOn={sampleOn} />
            )}
            {activeScreen === 'content' && (
              <ContentStudioScreen
                sampleOn={sampleOn}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}
            {activeScreen === 'crisis' && (
              <RapidResponseScreen
                sampleOn={sampleOn}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}
            {activeScreen === 'strategy' && (
              <StrategyScreen
                sampleOn={sampleOn}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}
            {activeScreen === 'whatsapp' && (
              <WhatsAppScreen
                sampleOn={sampleOn}
                activeAgentId={activeAgentId}
                setActiveAgentId={setActiveAgentId}
              />
            )}

            <Separator className="my-8 bg-border/20" />

            {/* Agent Status */}
            <AgentStatusPanel activeAgentId={activeAgentId} />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
