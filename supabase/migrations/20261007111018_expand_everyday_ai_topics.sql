begin;
set local lock_timeout = '5s';

-- Only widen this app's existing topic allowlist. Preserve data and RLS.
alter table public.aidiss_sessions
  drop constraint aidiss_sessions_topic_check;
alter table public.aidiss_sessions
  add constraint aidiss_sessions_topic_check check (topic_id in (
    'ai-answer-trust', 'ai-opinion', 'ai-grading', 'face-synthesis',
    'recommendation', 'face-attendance', 'location-tracking', 'paid-ai-fairness',
    'ai-friend-memory', 'ai-translation-voice', 'ai-lunch-prediction', 'ai-class-art'
  ));
commit;
