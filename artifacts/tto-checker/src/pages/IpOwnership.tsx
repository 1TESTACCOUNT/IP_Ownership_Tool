import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCreateIpSession, useCaptureEmail } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, RotateCcw } from 'lucide-react';

const QUESTIONS: Record<string, { title: string, options: { label: string, value: string, next?: string, outcome?: string }[] }> = {
  q0: {
    title: "What's your status?",
    options: [
      { label: "Undergraduate", value: "undergrad", next: "undergrad_q1" },
      { label: "Postgraduate taught (Masters, etc.)", value: "pgt", next: "pgt_q1" },
      { label: "Postgraduate research (PhD/Doctoral)", value: "pgr", next: "pgr_q1" },
      { label: "Staff — academic (teaching and/or research)", value: "staff_academic", next: "staff_acad_q1" },
      { label: "Staff — professional/technical", value: "staff_prof", next: "staff_prof_q1" },
      { label: "Visiting, honorary, or associate", value: "visiting", next: "visiting_q1" },
    ]
  },
  staff_acad_q1: {
    title: "Did this arise from your normal duties, or duties you were specifically assigned expecting an invention might result?",
    options: [
      { label: "Yes", value: "yes", outcome: "institutional_claim" },
      { label: "No", value: "no", next: "staff_acad_q2" },
      { label: "Not sure", value: "not_sure", next: "staff_acad_q2" }
    ]
  },
  staff_acad_q2: {
    title: "Is this connected to your research/teaching area, or genuinely unrelated to your role?",
    options: [
      { label: "Connected to my role", value: "connected", outcome: "institutional_claim_broad" },
      { label: "Unrelated to my role", value: "unrelated", next: "staff_acad_q3" }
    ]
  },
  staff_acad_q3: {
    title: "Did you use significant university resources, equipment, or facilities beyond normal provision?",
    options: [
      { label: "Yes", value: "yes", outcome: "resource_use" },
      { label: "No", value: "no", outcome: "likely_yours_staff" }
    ]
  },
  staff_prof_q1: {
    title: "Was creating or improving things like this part of what you're employed to do (e.g. a technician developing lab equipment, a research software engineer building tools)?",
    options: [
      { label: "Yes", value: "yes", outcome: "institutional_claim_prof" },
      { label: "No", value: "no", next: "staff_acad_q2" },
      { label: "Not sure", value: "not_sure", next: "staff_acad_q2" }
    ]
  },
  undergrad_q1: {
    title: "Was this created as part of a sponsored project, industry placement, or formal collaboration?",
    options: [
      { label: "Yes", value: "yes", outcome: "sponsored_agreement" },
      { label: "No", value: "no", next: "undergrad_q2" }
    ]
  },
  undergrad_q2: {
    title: "Did you use significant university resources, equipment, or facilities beyond what's normally provided to all students?",
    options: [
      { label: "Yes", value: "yes", outcome: "resource_use_student" },
      { label: "No", value: "no", outcome: "likely_yours_undergrad" },
      { label: "Not sure", value: "not_sure", outcome: "likely_yours_undergrad" }
    ]
  },
  pgt_q1: {
    title: "Was this created as part of a sponsored project, industry placement, or formal collaboration?",
    options: [
      { label: "Yes", value: "yes", outcome: "sponsored_agreement" },
      { label: "No", value: "no", next: "pgt_q2" }
    ]
  },
  pgt_q2: {
    title: "Did you use significant university resources, equipment, or facilities beyond what's normally provided to all students?",
    options: [
      { label: "Yes", value: "yes", outcome: "resource_use_student" },
      { label: "No", value: "no", next: "pgt_q3" },
      { label: "Not sure", value: "not_sure", next: "pgt_q3" }
    ]
  },
  pgt_q3: {
    title: "Was a member of staff a genuine co-inventor, not just a supervisor giving guidance?",
    options: [
      { label: "Yes", value: "yes", outcome: "joint_ownership_pgt" },
      { label: "No", value: "no", outcome: "likely_yours_pgt" }
    ]
  },
  pgr_q1: {
    title: "Did you sign a specific IP agreement or undertaking when you registered as a research student (separate from general terms and conditions)?",
    options: [
      { label: "Yes", value: "yes", outcome: "signed_undertaking" },
      { label: "No", value: "no", next: "pgr_q2" },
      { label: "Not sure", value: "not_sure", next: "pgr_q2" }
    ]
  },
  pgr_q2: {
    title: "Who funds your studentship?",
    options: [
      { label: "University / UKRI standard studentship", value: "ukri_standard", next: "pgr_q3" },
      { label: "Industry-sponsored or CASE studentship", value: "industry_case", outcome: "industry_studentship" },
      { label: "Charity-funded", value: "charity", next: "pgr_q3" },
      { label: "Self-funded", value: "self", next: "pgr_q3" }
    ]
  },
  pgr_q3: {
    title: "Did your supervisor or another staff member substantially contribute to inventing this — not just supervise or advise?",
    options: [
      { label: "Yes", value: "yes", outcome: "joint_ownership_pgr" },
      { label: "No, solely me", value: "no", next: "pgr_q4" }
    ]
  },
  pgr_q4: {
    title: "Did you use significant university resources, equipment, or funding beyond what's provided to a standard research student?",
    options: [
      { label: "Yes", value: "yes", outcome: "resource_use_pgr" },
      { label: "No", value: "no", outcome: "likely_yours_pgr" }
    ]
  },
  visiting_q1: {
    title: "Do you have a specific agreement covering your time there (honorary contract, visiting researcher agreement, MTA, etc.)?",
    options: [
      { label: "Yes", value: "yes", outcome: "check_agreement_visiting" },
      { label: "No", value: "no", outcome: "no_agreement_visiting" },
      { label: "Not sure", value: "not_sure", outcome: "no_agreement_visiting" }
    ]
  }
};

const OUTCOMES = {
  institutional_claim: {
    title: "Your university likely owns this",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "Your university likely owns this by default under UK employment law (Patents Act 1977, s.39). Check your contract and IP policy for the revenue-share scheme you're entitled to as inventor."
  },
  institutional_claim_prof: {
    title: "Your university likely owns this",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "Technical/professional staff inventions are commonly claimed by the university if connected to your job description — check it specifically, not just the general policy."
  },
  institutional_claim_broad: {
    title: "University likely has a claim",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "'Normal duties' is interpreted broadly by courts and by most university policies — if it's in your field, assume institutional interest unless confirmed otherwise. Get this reviewed by your TTO before assuming it's yours."
  },
  resource_use: {
    title: "Resource use may bring this within university policy",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Significant resource use can bring even unrelated personal projects within many universities' IP policies. Check your policy's resource-use clause."
  },
  likely_yours_staff: {
    title: "This may fall outside the university's claim",
    color: "bg-emerald-50 border-emerald-200 text-emerald-950",
    body: "Genuinely unrelated, on your own time, without institutional resources — this looks like it may fall outside the university's claim. Still worth confirming in writing rather than assuming."
  },
  sponsored_agreement: {
    title: "Check the specific agreement first",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "Sponsored or placement agreements often assign IP rights to the sponsor or university regardless of general policy — check that specific agreement first, it overrides the default."
  },
  resource_use_student: {
    title: "Resource use may trigger a university claim",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Significant resource use can trigger a university claim even for undergraduates under many policies. Check the 'significant use of resources' clause in your institution's IP policy."
  },
  likely_yours_undergrad: {
    title: "You most likely retain ownership",
    color: "bg-emerald-50 border-emerald-200 text-emerald-950",
    body: "You most likely retain ownership as an undergraduate under most UK university policies — but these genuinely vary between institutions, so confirm yours specifically before relying on this."
  },
  joint_ownership_pgt: {
    title: "Joint ownership is likely",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Joint ownership with staff is likely here, since their contribution is owned by the university under their employment terms. Worth clarifying explicitly."
  },
  likely_yours_pgt: {
    title: "You most likely retain ownership",
    color: "bg-emerald-50 border-emerald-200 text-emerald-950",
    body: "You most likely retain ownership as a postgraduate taught student under most UK university policies — but these genuinely vary between institutions, so confirm yours specifically before relying on this."
  },
  signed_undertaking: {
    title: "That specific document governs",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "Many universities require PhD students to sign an IP undertaking at registration, assigning inventions on terms similar to staff. That specific document governs — go and re-read exactly what you signed before assuming the general policy applies."
  },
  industry_studentship: {
    title: "Check your studentship agreement — it overrides general policy",
    color: "bg-rose-50 border-rose-200 text-rose-950",
    body: "These almost always have IP terms already agreed with the sponsor as part of the funding agreement — this overrides general university policy. Check your studentship agreement, not the IP policy."
  },
  joint_ownership_pgr: {
    title: "Joint ownership with the university is likely",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Joint ownership with staff is likely, since their contribution is owned by the university under employment terms. This needs clarifying explicitly, ideally before you publish."
  },
  resource_use_pgr: {
    title: "Extra resource use may bring this within university policy",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Significant extra resource use can bring PhD student inventions within many universities' IP claims, similar to staff. Check your specific policy."
  },
  likely_yours_pgr: {
    title: "You may retain more rights than expected",
    color: "bg-emerald-50 border-emerald-200 text-emerald-950",
    body: "Without a signed undertaking, sponsor agreement, staff co-invention, or significant extra resources, you may retain more rights than you'd expect as an independent PhD researcher — but this varies a lot by institution. Confirm it in writing rather than assuming."
  },
  check_agreement_visiting: {
    title: "That agreement governs — check its IP clause",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "That specific agreement governs, not general staff or student policy. Get a copy from HR or your host department and check its IP clause first."
  },
  no_agreement_visiting: {
    title: "No employment relationship — but check access conditions",
    color: "bg-amber-50 border-amber-200 text-amber-950",
    body: "Without an employment relationship, the default employee-invention rule doesn't automatically apply to you. But you may still be bound by conditions of access to resources or facilities — check with your host department and the TTO before assuming you own this outright."
  }
};

export default function IpOwnership() {
  const [history, setHistory] = useState<string[]>(['q0']);
  const [answerValues, setAnswerValues] = useState<string[]>([]);
  const [outcomeKey, setOutcomeKey] = useState<string | null>(null);

  const createIpSession = useCreateIpSession();
  const captureEmail = useCaptureEmail();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [isFooterExpanded, setIsFooterExpanded] = useState(false);

  const sessionLogged = useRef<boolean>(false);

  useEffect(() => {
    if (outcomeKey && !sessionLogged.current && answerValues.length > 0) {
      sessionLogged.current = true;
      const apiStatus = answerValues[0] as any;
      
      let finalOutcome = outcomeKey;
      if (outcomeKey === 'institutional_claim_prof') {
        finalOutcome = 'institutional_claim';
      }

      createIpSession.mutate({
        data: {
          userStatus: apiStatus,
          answerPath: answerValues.join(' > '),
          outcome: finalOutcome
        }
      });
    }
  }, [outcomeKey, answerValues, createIpSession]);

  const handleAnswer = (value: string, next?: string, outcome?: string) => {
    const newAnswers = [...answerValues, value];
    setAnswerValues(newAnswers);

    if (outcome) {
      setOutcomeKey(outcome);
    } else if (next) {
      setHistory(prev => [...prev, next]);
    }
  };

  const goBack = () => {
    if (history.length <= 1 && !outcomeKey) return;

    if (outcomeKey) {
      setOutcomeKey(null);
      setAnswerValues(prev => prev.slice(0, -1));
      return;
    }

    setHistory(prev => prev.slice(0, -1));
    setAnswerValues(prev => prev.slice(0, -1));
  };

  const startOver = () => {
    setHistory(['q0']);
    setAnswerValues([]);
    setOutcomeKey(null);
    setEmail('');
    setEmailSent(false);
    sessionLogged.current = false;
  };

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !outcomeKey) return;

    let finalOutcome = outcomeKey;
    if (outcomeKey === 'institutional_claim_prof') {
      finalOutcome = 'institutional_claim';
    }

    captureEmail.mutate({
      data: {
        email,
        sessionOutcome: finalOutcome,
        answerPath: answerValues.join(' > ')
      }
    }, {
      onSuccess: () => {
        setEmailSent(true);
        toast({ title: "Sent — check your inbox." });
      }
    });
  };

  const getProgressWidth = () => {
    if (outcomeKey) return '100%';
    if (answerValues.length === 0) return '0%';
    
    const currentRoute = answerValues[0];
    let maxDepth = 4;
    if (currentRoute === 'undergrad') maxDepth = 3;
    else if (currentRoute === 'pgt') maxDepth = 4;
    else if (currentRoute === 'pgr') maxDepth = 5;
    else if (currentRoute === 'staff_academic' || currentRoute === 'staff_prof') maxDepth = 4;
    else if (currentRoute === 'visiting') maxDepth = 2;

    const currentDepth = history.length - 1;
    return `${(currentDepth / maxDepth) * 100}%`;
  };
  
  const renderOutcome = () => {
    if (!outcomeKey) return null;
    const outcomeData = OUTCOMES[outcomeKey as keyof typeof OUTCOMES];
    if (!outcomeData) return null;

    return (
      <motion.div
        key="outcome"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl mx-auto space-y-8"
      >
        <div className={`p-8 rounded-xl border shadow-sm ${outcomeData.color} flex flex-col items-start gap-4`} data-testid="card-outcome">
          <h2 className="text-xl font-semibold tracking-tight">{outcomeData.title}</h2>
          <div className="space-y-4 text-[15px] leading-relaxed opacity-90">
            <p>{outcomeData.body}</p>
          </div>
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={startOver}
              className="bg-white/50 hover:bg-white border-black/10 text-black shadow-none font-medium gap-2"
              data-testid="button-start-over"
            >
              <RotateCcw className="w-4 h-4" />
              Start over
            </Button>
          </div>
        </div>

        <div className="bg-white border rounded-xl p-8 shadow-sm space-y-8">
          <div className="space-y-4">
            <h3 className="text-[15px] font-medium text-slate-900">
              Want this sent to you, plus next steps for your specific situation?
            </h3>
            {emailSent ? (
              <div className="text-[14px] text-emerald-700 bg-emerald-50 px-4 py-3 rounded-lg border border-emerald-100 flex items-center gap-2 font-medium">
                Sent — check your inbox.
              </div>
            ) : (
              <form onSubmit={handleEmailSubmit} className="flex gap-3 max-w-md">
                <Input
                  type="email"
                  placeholder="name@university.ac.uk"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="flex-1"
                  data-testid="input-email"
                />
                <Button 
                  type="submit" 
                  disabled={captureEmail.isPending}
                  data-testid="button-submit-email"
                >
                  {captureEmail.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send it to me'}
                </Button>
              </form>
            )}
          </div>
          
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[14px] text-slate-600">Want the full picture? IP for Innovators covers this in detail.</p>
            <Button variant="ghost" className="text-teal-700 hover:text-teal-800 hover:bg-teal-50 -ml-3 sm:ml-0 font-medium" asChild>
              <a href="#" target="_blank" rel="noopener noreferrer">Get on the waitlist &rarr;</a>
            </Button>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderQuestion = () => {
    if (outcomeKey) return renderOutcome();

    const currentNodeId = history[history.length - 1];
    const question = QUESTIONS[currentNodeId];
    if (!question) return null;

    return (
      <motion.div
        key={`q-${currentNodeId}`}
        initial={{ opacity: 0, x: 15 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -15 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-2xl mx-auto space-y-6"
      >
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 leading-snug">
          {question.title}
        </h2>
        <div className="space-y-3">
          {question.options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => handleAnswer(opt.value, opt.next, opt.outcome)}
              className="w-full text-left p-4 rounded-xl border bg-white hover:border-teal-600 hover:bg-teal-50/50 hover:shadow-sm transition-all duration-200 text-[15px] font-medium text-slate-700 hover:text-teal-900 flex items-center justify-between group"
              data-testid={`option-${currentNodeId}-${opt.value}`}
            >
              {opt.label}
              <span className="text-teal-600 opacity-0 group-hover:opacity-100 transition-opacity">&rarr;</span>
            </button>
          ))}
        </div>
        {history.length > 1 && (
          <div className="pt-4">
            <button
              onClick={goBack}
              className="text-[14px] text-slate-500 hover:text-slate-900 flex items-center gap-1.5 font-medium transition-colors"
              data-testid="button-back"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 selection:bg-teal-100 selection:text-teal-900">
      
      {/* Top Bar */}
      <header className="px-6 py-5 border-b bg-white">
        <div className="font-semibold tracking-tight text-slate-900 flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-teal-700" />
          IP Ownership
        </div>
      </header>

      <div className="h-1 w-full bg-slate-200 overflow-hidden">
        <motion.div 
          className="h-full bg-teal-600"
          initial={{ width: '0%' }}
          animate={{ width: getProgressWidth() }}
          transition={{ ease: "easeInOut", duration: 0.3 }}
        />
      </div>

      <main className="flex-1 flex flex-col items-center justify-center p-6 sm:p-12 w-full">
        {!outcomeKey && (
          <div className="mb-12 text-center space-y-3 max-w-2xl mx-auto">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Who owns my IP?
            </h1>
            <p className="text-[16px] text-slate-500 font-medium">
              A quick check for students, researchers, and staff at UK universities. Free, no sign-up required.
            </p>
          </div>
        )}

        <div className="w-full flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            {renderQuestion()}
          </AnimatePresence>
        </div>
      </main>

      <footer className="px-6 py-8 border-t bg-white text-center">
        <div className="max-w-2xl mx-auto space-y-4 text-[13px] text-slate-500 leading-relaxed">
          <p>
            This is general guidance based on common UK university IP policy patterns, not a ruling on your specific case and not legal advice. IP policies vary significantly between institutions — always confirm with your own university's policy and your technology transfer office before relying on this.
          </p>
          <div>
            <button 
              onClick={() => setIsFooterExpanded(!isFooterExpanded)}
              className="underline underline-offset-2 hover:text-slate-800"
            >
              About this tool
            </button>
            <AnimatePresence>
              {isFooterExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="pt-3">
                    Built by someone working in university research commercialisation. Not a substitute for professional advice.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </footer>
    </div>
  );
}
