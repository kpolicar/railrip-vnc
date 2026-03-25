const en = {
  // Navbar
  nav: {
    howItWorks: 'How It Works',
    useCases: 'Use Cases',
    tryIt: 'Try It',
    pricing: 'Pricing',
    docs: 'Docs',
    discord: 'Discord',
    signIn: 'Sign In',
    getApiKey: 'Get API Key',
    backToHome: 'Back to home',
  },

  // Footer
  footer: {
    tagline: "World's first anticheat bypass as a service.",
    apiReference: 'API Reference',
    github: 'GitHub',
    termsOfService: 'Terms of Service',
    privacyPolicy: 'Privacy Policy',
    contact: 'Contact',
    copyright: '© 2026 RailRip. All rights reserved.',
  },

  // Home page
  home: {
    title: 'RailRip — Anticheat Bypass as a Service',
  },

  // Hero
  hero: {
    badge: 'Now in Public Beta',
    titlePart1: 'Bypass ',
    titleEvery: 'every',
    titlePart2: ' anticheat',
    titlePart3: 'from the cloud.',
    subtitle:
      'Build hacks, exploits, aimbots, and game bots — no injected DLLs, no kernel drivers. Reverse-engineered VNC protocols. One API. Zero footprint on the end user\'s machine.',
    ctaStart: 'Start for Free →',
    ctaSeeHow: 'See How It Works',
  },

  // Result Section
  result: {
    label: 'The Result',
    title: 'Zero footprint.',
    titleHighlight: 'Full control.',
    subtitle:
      'The end user never runs any illegitimate software on their machine. All cheat logic executes in our cloud — completely invisible to any anticheat.',
    backedByResearch: 'Backed by academic research:',
    bibAuthor: 'Poličar, K. J.',
    bibYear: '(2022).',
    bibTitle:
      'Exploiting third-party software to bypass anti-cheat detection systems through network-driven development.',
    bibSource: 'Diploma thesis. University of Primorska, FAMNIT, Koper.',
    userMachine: "User's Machine",
    userMachineSub: 'Game client + TightVNC server + EasyAntiCheat',
    vpnTunnel: 'VPN tunnel + VNC input',
    railripCloud: 'Cloud',
    railripCloudSub: 'Your cheat software + packet sniffer + TightVNC client',
    gameTraffic: 'Game traffic (rerouted)',
    gameServer: 'Game Server',
    gameServerSub: 'All traffic passes through RailRip — fully transparent',
    weHandleHardParts: 'We handle the hard parts',
    weHandleDesc1:
      'RailRip provides reverse-engineered networking protocols for VNC software interaction. We manage traffic rerouting, packet management, mouse & keyboard input manipulation, and video stream delivery — so you can focus purely on your cheat logic. Your exploit or hack runs',
    serverSide: 'server-side',
    weHandleDesc1b:
      'in our cloud — no injected DLLs, no kernel-level drivers, no detectable Win32 API calls.',
    weHandleDesc2: 'Users can also',
    bringOwnHardware: 'bring their own hardware',
    weHandleDesc2b:
      '— in that case, we stream all necessary data directly to their servers, giving full flexibility on deployment.',
    featureTrafficTitle: 'Traffic Rerouting',
    featureTrafficDesc:
      'Automatic VPN tunneling and network rerouting for seamless packet flow.',
    featurePacketTitle: 'Packet Management',
    featurePacketDesc:
      'Intercept, inspect, and manipulate game network packets in real time.',
    featureInputTitle: 'Input Injection',
    featureInputDesc:
      "Mouse & keyboard input manipulation sent back to the user's game client.",
    featureVideoTitle: 'Video Streaming',
    featureVideoDesc:
      "Receive the game's video stream for computer vision and analysis.",
  },

  // How It Works
  howItWorks: {
    label: 'How It Works',
    title: 'Three steps to',
    titleHighlight: 'undetectable',
    titleEnd: 'automation.',
    subtitle: 'From deployment to interaction, everything stays in the cloud.',
    step1Title: 'Deploy Your Software',
    step1Desc:
      'Upload your bot, cheat, or analysis tool to the RailRip cloud. It runs in an isolated container separate from the game.',
    step2Title: 'Subscribe to Events',
    step2Desc:
      'Choose which data streams you need. Subscribe to real-time packet flows, video frames, audio, or all of them at once.',
    step3Title: 'React & Interact',
    step3Desc:
      'Process the incoming data and respond: inject packets, send mouse/keyboard inputs, or manipulate game traffic on the fly.',
    tagPacket: 'Packet Stream',
    tagVideo: 'Video/Image Stream',
    tagAudio: 'Audio Stream',
    tagInput: 'Input Injection',
  },

  // Audience
  audience: {
    label: 'Who Is It For',
    title: 'Built for',
    titleHighlight: 'cheat developers',
    subtitle:
      "If you're tired of fighting anticheat updates, RailRip gives you a plug-and-play bypass so you can focus on what you do best — writing cheat logic.",
    cheatDevTitle: 'Cheat Developers',
    cheatDevDesc:
      'You want a reliable, ready-made anticheat bypass without having to reverse-engineer kernel drivers, maintain injected DLLs, or worry about signature detection. RailRip is a fully server-side, drop-in alternative to detectable Win32 API hacks — the entire bypass layer runs in our cloud. You just write your exploit or hack logic against our API. Ship faster, update less.',
    warningTitle: 'Inherent network delay',
    warningDesc:
      "Because all traffic routes through the cloud, expect 10-30ms additional latency. Best suited for cheats where sub-10ms reaction time isn't critical.",
    worksAgainst: 'Works against',
    plugPlayTitle: 'Plug-and-Play Integration',
    plugPlayDesc:
      'Effortless migration for commonly used Win32 APIs and popular packet sniffing libraries.',
    codeComment: '# Swap the namespace — your code stays the same',
    codeComment2: '# Your existing code runs completely unchanged:',
    codeFilename: 'bot.py — drop-in replacements',
  },

  // Ship to Users
  shipToUsers: {
    label: 'Ship to Users',
    title: 'Getting your users',
    titleHighlight: 'connected',
    subtitle:
      'Your end users just need a VNC client and an internet connection. We provide open-source installation scripts you can ship alongside your product.',
    step1Title: 'Download a VNC Client',
    step1Desc:
      'Users install any supported VNC client to connect to the cloud session where your cheat runs.',
    step2Title: 'Auto-Configure VPN',
    step2Desc:
      'Windows users are automatically configured with a built-in VPN connection to our servers, rerouting all game traffic transparently.',
    step3Title: 'Installation Scripts',
    step3Desc:
      'We provide fully open-source installation scripts that you can ship to your users. They auto-configure the VNC client to connect to our service — inspect and modify them freely.',
  },

  // Use Cases
  useCases: {
    label: 'Capabilities',
    title: 'Three sources.',
    titleHighlight: 'Endless possibilities.',
    subtitle:
      'Combine information sources with interaction methods to build anything from simple bots to sophisticated game automation.',
    infoSourcesLabel: 'Information Sources',
    interactionLabel: 'Interaction Methods',
    netPacketsTitle: 'Network Packets',
    netPacketsDesc:
      'Intercept and read all game network traffic in real-time. Parse protocols, extract positions, inventories, and game state.',
    videoTitle: 'Video/Image Stream',
    videoDesc:
      'Live video feed of the game screen. Run computer vision, OCR, object detection, or pixel analysis pipelines.',
    audioTitle: 'Audio Stream',
    audioDesc:
      'Capture game audio for analysis. Detect sound cues, footsteps, voice chat, or any audio-based triggers.',
    packetManipTitle: 'Packet Manipulation',
    packetManipDesc:
      'Modify outgoing packets, inject custom packets, or drop specific traffic. Full control over the network layer.',
    mouseKeyTitle: 'Mouse & Keyboard Input',
    mouseKeyDesc:
      'Send mouse clicks, movements, and keyboard inputs through VNC. Indistinguishable from real user input at the OS level.',
  },

  // Demo Section
  demo: {
    label: 'Example',
    title: 'See it in',
    titleHighlight: 'action',
    subtitle:
      "Subscribe to game events, detect the player's movement, and inject corrective mouse input — all through the RailRip API.",
    codeFilename: 'cheat.py — RailRip SDK',
    gameTitle: 'Road Runner',
  },

  // Case Study
  caseStudy: {
    label: 'Case Studies',
    title: 'Proven in',
    titleHighlight: 'production.',
    subtitle:
      'Real projects built on RailRip, running in production with zero detections.',
    oryxDesc:
      'A fully automated trade mission bot for Albion Online. Uses packet sniffing to read market data and trade routes, then injects mouse inputs to navigate the game world and execute trades.',
    inkyDesc:
      'A maging bot for Dofus that uses computer vision to read item stats and rune results from the screen, then sends precise mouse inputs to automate the maging process.',
    uptime: 'Uptime',
    detections: 'Detections',
  },

  // Pricing
  pricing: {
    label: 'Pricing',
    title: 'Simple, transparent',
    titleHighlight: 'pricing',
    subtitle: 'Try for free, scale when you need to. No hidden fees.',
    popular: 'Popular',
    free: 'Free',
    forever: 'forever',
    standard: 'Standard',
    perConnection: 'per connection/month',
    enterprise: 'Enterprise',
    custom: 'Custom',
    negotiable: 'negotiable',
    getStarted: 'Get Started',
    getStartedArrow: 'Get Started →',
    contactUs: 'Contact Us',
    feat1Hour: '1 hour per day',
    featPacketSniffing: 'Packet sniffing',
    featInputInjection: 'Input injection',
    featCommunitySupport: 'Community support',
    featUnlimited: 'Unlimited requests',
    featAllStreams: 'All data streams',
    featPriority: 'Priority support',
    featVolume: 'Volume discounts',
    featDedicated: 'Dedicated infrastructure',
    featBYOH: 'Bring your own hardware',
    featDirectSupport: 'Direct engineering support',
  },

  // TryIt Widget
  tryit: {
    runInstaller: 'Run the installer',
    pasteInTerminal: '— paste into any terminal',
    watchStream: 'Watch the stream',
    watchStreamDesc: 'frames appear in the',
    liveTab: 'Live',
    tabOnceConnected: 'tab once connected',
    note: 'This creates a temporary demo session. No account needed. Session expires in 5 minutes.',
    openPowerShell: 'Open PowerShell',
    openPowerShellDesc: 'press',
    openPowerShellDesc2: 'then select',
    terminal: 'Terminal',
    openCmd: 'Open Command Prompt',
    openCmdDesc: 'press',
    openCmdDesc2: 'type',
    openCmdDesc3: 'hit Enter',
    macComingSoon: 'macOS support coming soon',
    macJoinDiscord: 'Join our',
    macNotified: 'to get notified when it drops.',
    waitingConnection: 'Waiting for connection...',
    streaming: 'Streaming',
    remaining: 'remaining',
    streamEnded: 'Stream ended',
  },

  // Login page
  login: {
    heroTitle1: 'Your cloud.',
    heroTitle2: 'Their',
    heroTitle2Accent: 'anticheat',
    heroTitle3: 'Your win.',
    heroDesc:
      'Sign in to manage your API keys, monitor usage, view session logs, and configure your RailRip deployment.',
    perkKeys: 'API key management',
    perkAnalytics: 'Real-time session analytics',
    perkDocs: 'Full documentation access',
    terms: 'Terms',
    privacy: 'Privacy',
    welcomeBack: 'Welcome back',
    noAccount: "Don't have an account?",
    createOneFree: 'Create one free →',
    errorInvalid:
      'Invalid credentials. Please check your email and password and try again.',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    rememberMe: 'Remember me',
    forgotPassword: 'Forgot password?',
    signingIn: 'Signing in…',
    signInArrow: 'Sign In →',
    or: 'or',
    newToRailrip: 'New to RailRip?',
    createFreeAccount: 'Create a free account',
  },

  // Register page
  register: {
    heroTitle1: 'Get started in',
    heroTitle2: 'minutes.',
    heroDesc:
      'Create your free RailRip account and start building anticheat-bypassed cheats today. No card charge until you upgrade — your free tier activates immediately.',
    perk1: '1,000 free API requests per hour, forever',
    perk2: 'Full packet stream + input injection on free tier',
    perk3: "Zero illegitimate software on your users' machines",
    perk4: 'Scale to standard billing automatically as you grow',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign in',
    accountDetails: 'Account Details',
    paymentDetails: 'Payment Details',
    step1of2: 'Step 1 of 2',
    createAccount: 'Create your account',
    step1Desc: 'Start your free trial — no charge required to get started.',
    emailLabel: 'Email address',
    emailPlaceholder: 'you@example.com',
    emailError: 'Please enter a valid email address.',
    passwordLabel: 'Password',
    passwordPlaceholder: 'At least 8 characters',
    passwordError: 'Password must be at least 8 characters.',
    userCountLabel: 'Expected active user count',
    userCountPlaceholder: 'Select expected users...',
    userCountOption1: '1 - 10 users (hobby / testing)',
    userCountOption2: '10 - 100 users (small release)',
    userCountOption3: '100 - 1,000 users (growing product)',
    userCountOption4: '1,000 - 10,000 users (large deployment)',
    userCountOption5: '10,000+ users (enterprise)',
    userCountHelp: 'Helps us allocate cloud resources for your sessions.',
    userCountError: 'Please select an expected user count.',
    continue: 'Continue →',
    agreeTerms: 'By continuing you agree to our',
    termsOfService: 'Terms of Service',
    and: 'and',
    privacyPolicy: 'Privacy Policy',
    step2of2: 'Step 2 of 2',
    activateTrial: 'Activate free trial',
    step2Desc:
      "Your card is saved for future billing. You won't be charged today.",
    trialBannerTitle: 'Free trial — no charge today',
    trialBannerDesc:
      'You get full access for free during your trial. After the trial, Standard plan is €5 per user / month.',
    trialBannerSecure: 'Secured with 256-bit TLS encryption',
    debitAccepted: 'Debit cards accepted',
    cardholderName: 'Cardholder name',
    cardholderPlaceholder: 'Name as on card',
    cardholderError: 'Please enter the cardholder name.',
    cardNumber: 'Card number',
    cardNumberPlaceholder: '1234 5678 9012 3456',
    cardNumberError: 'Please enter a valid 16-digit card number.',
    expiry: 'Expiry',
    expiryPlaceholder: 'MM / YY',
    expiryError: 'Invalid expiry date.',
    cvc: 'CVC',
    cvcError: 'Invalid CVC.',
    registerButton: 'Register & activate free trial',
    step2Note:
      "We're in market research. No payment will be taken — we're collecting payment intent only, not storing card details.",
    successTitle: "You're on the waiting list.",
    successDesc:
      "We're being selective about who we let in. You've been added to our waiting list — monitor your email for an update from us.",
    successNote:
      'No payment was taken. We only recorded your intent — your card details have not been stored.',
  },

  // Docs page
  docs: {
    restrictedAccess: 'Restricted Access',
    title: 'Documentation is for paying customers only',
    desc: 'The',
    descBold: 'RailRip API documentation',
    descEnd:
      'is exclusively available to active subscribers. Upgrade your plan to unlock full technical documentation, code samples, and integration guides.',
    getApiAccess: 'Get API Access',
    learnMore: 'Learn More',
  },

  // ToS page
  tos: {
    title: 'Terms of',
    titleAccent: 'Service',
    effectiveDate: 'Effective date:',
    effectiveDateValue: '1 January 2025',
    lastUpdated: 'Last updated:',
    lastUpdatedValue: '1 June 2025',
    infoBox:
      'These Terms govern your use of the RailRip platform and API. By accessing or using our services, you agree to be bound by these Terms. If you do not agree, do not use our services.',
    s1Title: '1. Service Description',
    s1Content:
      'RailRip ("we", "us", "our") provides an API-based service that enables remote execution of software on our cloud infrastructure, delivered to end users via encrypted VPN and VNC tunnelling technology. The service is intended for software developers and integrators.',
    s2Title: '2. Eligibility & Account',
    s2Content:
      'You must be at least 18 years old and legally capable of entering into a binding contract to use this service. You are responsible for maintaining the confidentiality of your API key and account credentials. You must notify us immediately of any unauthorised use.',
    s3Title: '3. Acceptable Use',
    s3Intro: 'You agree not to use RailRip to:',
    s3Li1: 'Violate any applicable local, national, or European Union law or regulation;',
    s3Li2: 'Distribute malicious software or conduct cyberattacks against any third party;',
    s3Li3: 'Infringe the intellectual property rights of any person or entity;',
    s3Li4: 'Harass, harm, or threaten any individual;',
    s3Li5: 'Attempt to reverse-engineer, decompile, or circumvent our infrastructure.',
    s3Outro:
      'We reserve the right to suspend or terminate your account immediately for any breach of this section.',
    s4Title: '4. Subscription & Payment',
    s4Content:
      'Subscriptions are billed monthly or annually as chosen at registration. All prices are stated in EUR and inclusive of applicable VAT for EU customers. Recurring payments are processed automatically at the start of each billing period. You may cancel your subscription at any time; cancellation takes effect at the end of the current period with no partial refunds unless required by law.',
    s5Title: '5. Refund Policy',
    s5Content:
      'Under EU consumer law, if you are a consumer (not purchasing for business purposes) you have a 14-day right of withdrawal from the date of purchase, provided you have not made significant use of the service. Requests must be submitted via our support channel within this period.',
    s6Title: '6. Limitation of Liability',
    s6Content:
      'To the maximum extent permitted by applicable law, RailRip shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of, or inability to use, the service. Our total aggregate liability to you shall not exceed the amount paid by you to RailRip in the three months preceding the event giving rise to the claim.',
    s7Title: '7. Service Availability',
    s7Content:
      'We target 99.5% monthly uptime but do not provide a guaranteed SLA on Standard plans. Planned maintenance will be announced at least 24 hours in advance. We reserve the right to modify, suspend, or discontinue any aspect of the service with reasonable notice.',
    s8Title: '8. Governing Law',
    s8Content:
      'These Terms are governed by the laws of the European Union and the member state in which RailRip is registered. Any disputes shall be subject to the exclusive jurisdiction of the competent courts of that member state. EU consumers retain the right to bring proceedings before the courts of their country of domicile and to use the EU Online Dispute Resolution platform at',
    s9Title: '9. Amendments',
    s9Content:
      'We may update these Terms from time to time. Material changes will be notified by email or via a notice in your dashboard at least 30 days before taking effect. Continued use of the service after the effective date constitutes acceptance.',
    s10Title: '10. Contact',
    s10Content: 'For questions regarding these Terms please contact us at',
    footerHome: 'Home',
    footerPrivacy: 'Privacy Policy',
    footerDocs: 'Docs',
    footerGetStarted: 'Get Started',
    footerCopyright: '© 2025 RailRip. All rights reserved.',
  },

  // Privacy page
  privacy: {
    title: 'Privacy',
    titleAccent: 'Policy',
    effectiveDate: 'Effective date:',
    effectiveDateValue: '1 January 2025',
    lastUpdated: 'Last updated:',
    lastUpdatedValue: '1 June 2025',
    infoBox:
      'RailRip is committed to protecting your personal data in accordance with the EU General Data Protection Regulation (GDPR, Regulation (EU) 2016/679). This policy explains what data we collect, why, and your rights.',
    s1Title: '1. Data Controller',
    s1Content:
      'The data controller responsible for your personal data is RailRip (contact:',
    s1Content2:
      '). For data protection queries or to exercise your rights, please use this address.',
    s2Title: '2. Data We Collect',
    s2Intro: 'We collect only the minimum data necessary to provide our service:',
    s2AccountData: 'Account data',
    s2AccountDataDesc: '— email address, password hash, plan details, billing address;',
    s2PaymentData: 'Payment data',
    s2PaymentDataDesc:
      '— processed by our PCI-DSS-compliant payment processor; we do not store full card numbers;',
    s2UsageData: 'Usage data',
    s2UsageDataDesc: '— API call logs, session timestamps, error reports, IP address;',
    s2TechnicalData: 'Technical data',
    s2TechnicalDataDesc:
      '— browser type, operating system, referrer URL (collected automatically for security and analytics).',
    s3Title: '3. Legal Basis & Purposes',
    s3Intro: 'We process your personal data on the following legal bases:',
    s3Contract: 'Contract performance (Art. 6(1)(b) GDPR)',
    s3ContractDesc:
      '— to provide and operate the RailRip service, process payments, and send transactional emails;',
    s3Legitimate: 'Legitimate interests (Art. 6(1)(f) GDPR)',
    s3LegitimateDesc:
      '— for fraud prevention, security monitoring, and service improvement;',
    s3Legal: 'Legal obligation (Art. 6(1)(c) GDPR)',
    s3LegalDesc: '— to comply with tax, accounting, and other legal requirements;',
    s3Consent: 'Consent (Art. 6(1)(a) GDPR)',
    s3ConsentDesc: '— for optional marketing communications you opt in to.',
    s4Title: '4. Data Sharing',
    s4Content1:
      'We do not sell your personal data. We may share data with trusted third-party processors strictly necessary to operate the service (payment processors, cloud hosting providers, email delivery services). All processors are bound by data processing agreements and operate under adequate data protection guarantees.',
    s4Content2:
      'Where processors are located outside the EEA, appropriate safeguards (such as EU Standard Contractual Clauses) are in place.',
    s5Title: '5. Retention',
    s5Content:
      'Account data is retained for the duration of your subscription and for up to 3 years thereafter to comply with legal obligations. Usage logs are retained for 90 days. You may request deletion of your account data at any time (subject to legal retention requirements).',
    s6Title: '6. Your Rights Under GDPR',
    s6Intro: 'As a data subject you have the following rights:',
    s6RightAccess: 'Right of access to your data',
    s6RightRectification: 'Right to rectification',
    s6RightErasure: 'Right to erasure ("right to be forgotten")',
    s6RightRestriction: 'Right to restriction of processing',
    s6RightPortability: 'Right to data portability',
    s6RightObject: 'Right to object to processing',
    s6Contact:
      'To exercise any right, contact us at',
    s6Contact2:
      '. We will respond within 30 days. You also have the right to lodge a complaint with your national supervisory authority.',
    s7Title: '7. Cookies',
    s7Content:
      'We use strictly necessary cookies for authentication and session management. No third-party advertising or tracking cookies are used. Analytics cookies (if any) are anonymised and require your consent.',
    s8Title: '8. Security',
    s8Content:
      'We implement appropriate technical and organisational measures to protect your data, including TLS encryption in transit, bcrypt password hashing, and regular security audits. No method of transmission over the internet is 100% secure; we cannot guarantee absolute security.',
    s9Title: '9. Changes to This Policy',
    s9Content:
      'Material changes will be communicated by email or via your dashboard at least 30 days before taking effect. The latest version is always available at this URL.',
    s10Title: '10. Contact',
    s10Content: 'For privacy-related queries:',
    footerHome: 'Home',
    footerTos: 'Terms of Service',
    footerDocs: 'Docs',
    footerGetStarted: 'Get Started',
    footerCopyright: '© 2025 RailRip. All rights reserved.',
  },
} as const

export default en
