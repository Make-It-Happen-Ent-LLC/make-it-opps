# DJ YS voice booking preview

The push-to-talk pilot is a Vercel Preview-only experiment. Production always hides the controls and returns 404 from the endpoint. Use a protected preview and sign in with Clerk. Never add these preview switches to production. Trigger capture only by selecting Record; the UI names OpenAI and advises against speaking contact details. The app does not store audio or transcripts. Review provider data processing and spending limits before enabling. Set DJYS_VOICE_PREVIEW=true in protected preview only with an approved OPENAI_API_KEY, existing DATABASE_URL and RATE_LIMIT_SALT. Do not copy keys between accounts.

Vercel AI SDK handles transcription, tool calls, and speech. The scene picker and voice action both call the same visible scene state handler; the booking action displays the same public booking route with the event preselected. No submission, admin, arbitrary navigation, price, or calendar promises. This is turn-based speech, not continuous conversation.

Verify on the exact protected deployment with synthetic phrases: show Weddings, open Corporate booking, denied mic, close while listening, escaped navigation request, unavailable provider. Verify keyboard use, reduced motion, all booking routes, 404 outside preview, rate limit, mobile media capture, and no recorder or fetch after close. Don't use real inquiries as tests.
