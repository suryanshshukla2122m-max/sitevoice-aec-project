import React, { useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  SlidersHorizontal,
  Building2,
} from 'lucide-react';

const HERO_CONSTRUCTION_IMAGE =
  '/assets/aistudio/Modern_Construction_Site_with_Tower_Crane_9418e3b0.png';

const EXAMPLE_COMMANDS = [
  {
    label: 'Report a problem',
    command: 'Report a problem with cracked bathroom tiles',
  },
  {
    label: 'Create a task',
    command: 'Create a task to inspect electrical wiring',
  },
  {
    label: 'Show open problems',
    command: 'Show open problems',
  },
  {
    label: 'Show pending tasks',
    command: 'Show pending tasks',
  },
  {
    label: 'Project status',
    command: 'What is the project status?',
  },
];

const WAVEFORM_HEIGHTS = [10, 18, 14, 26, 36, 22, 40, 28, 16, 32, 20, 13, 9];

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function VoiceCommandPanel({
  isListening,
  interimTranscript,
  lastTranscript,
  onStartListening,
  onStopListening,
  isInterpreting,
  isExecuting,
  onSendCommand,
  isVoiceSupported,
  voiceError,
  hasPendingAction,
  hasRecentSuccess,
  currentUser,
  projectName,
  projectCode,
  projectLocation,
}) {
  const [typedInput, setTypedInput] = useState('');

  const isBusy = isInterpreting || isExecuting;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!typedInput.trim() || isBusy || isListening) return;
    onSendCommand(typedInput.trim());
    setTypedInput('');
  };

  const handleExampleClick = (cmd) => {
    if (isBusy || isListening) return;
    onSendCommand(cmd);
  };

  // Explicit pipeline stage state machine
  let stageKey = 'idle';
  let statusText = isVoiceSupported
    ? 'Click microphone to speak or type a command'
    : 'Type a command below (voice unsupported in this browser)';

  if (isListening) {
    stageKey = 'listening';
    statusText = interimTranscript
      ? `Listening: "${interimTranscript}"`
      : 'Listening… Speak clearly into your microphone';
  } else if (isInterpreting) {
    stageKey = 'processing';
    statusText = 'Processing command and extracting site details…';
  } else if (isExecuting) {
    stageKey = 'executing';
    statusText = 'Saving confirmed action to database…';
  } else if (hasPendingAction) {
    stageKey = 'confirming';
    statusText = 'Waiting for confirmation — review dialog before saving';
  } else if (hasRecentSuccess) {
    stageKey = 'success';
    statusText = 'Action saved successfully to project records';
  } else if (voiceError) {
    stageKey = 'error';
    statusText = voiceError;
  }

  const firstName = currentUser?.name ? currentUser.name.split(' ')[0] : null;
  const greetingHeadline = firstName
    ? `${getTimeGreeting()}, ${firstName}`
    : `${getTimeGreeting()}`;

  return (
    <section className="dashboard-hero-banner" aria-label="Voice Command Center">
      {/* Realistic Construction Site Photograph Positioned on Right Side */}
      <div className="hero-photo-layer" aria-hidden="true">
        <img
          src={HERO_CONSTRUCTION_IMAGE}
          alt=""
          className="hero-photo-img"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <div className="hero-photo-scrim" />
      </div>

      <div className="hero-content-inner">
        {/* Hero Greeting, Project Context & Prompt */}
        <div className="hero-heading-block">
          {projectName && (
            <div className="hero-project-context">
              <Building2 size={13} aria-hidden="true" />
              <span className="hero-project-context-name">{projectName}</span>
              {projectCode && (
                <span className="hero-project-context-code">{projectCode}</span>
              )}
              {projectLocation && (
                <span className="hero-project-context-loc">· {projectLocation}</span>
              )}
            </div>
          )}

          <div className="hero-greeting-line">{greetingHeadline}</div>
          <h1 className="hero-question-title">What would you like to do?</h1>
          <p className="hero-question-subtitle">
            Speak or type a command to report problems, schedule work, or check site progress.
          </p>
        </div>

        {/* Main Elevated Frosted-White Voice Interaction Card */}
        <div className={`voice-command-card stage-${stageKey}`}>
          <div className="voice-command-primary-row">
            {/* Interactive Microphone Control + Acoustic Waveform */}
            <div className="voice-mic-cluster">
              <button
                type="button"
                className={`voice-mic-circle-btn stage-${stageKey}`}
                onClick={isListening ? onStopListening : onStartListening}
                disabled={isBusy}
                title={
                  !isVoiceSupported
                    ? 'Speech recognition not supported in this browser — use text input'
                    : isListening
                    ? 'Stop listening'
                    : 'Click to speak a voice command'
                }
                aria-label={isListening ? 'Stop voice recording' : 'Start voice command'}
              >
                {isBusy ? (
                  <Loader2 size={23} className="animate-spin" aria-hidden="true" />
                ) : isListening ? (
                  <MicOff size={23} aria-hidden="true" />
                ) : hasRecentSuccess ? (
                  <CheckCircle2 size={23} aria-hidden="true" />
                ) : voiceError ? (
                  <AlertCircle size={23} aria-hidden="true" />
                ) : (
                  <Mic size={23} aria-hidden="true" />
                )}
              </button>

              <div
                className={`voice-waveform ${isListening ? 'is-active' : ''} ${isBusy ? 'is-processing' : ''}`}
                aria-hidden="true"
              >
                {WAVEFORM_HEIGHTS.map((height, idx) => (
                  <span
                    key={idx}
                    className="waveform-bar"
                    style={{
                      '--bar-h': `${height}px`,
                      '--bar-delay': `${idx * 65}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="voice-vertical-divider" aria-hidden="true" />

            {/* Text Command Input & Send CTA */}
            <form onSubmit={handleSubmit} className="voice-text-form">
              <input
                type="text"
                className="voice-text-input"
                placeholder={
                  isListening
                    ? interimTranscript || 'Listening… Speak your command'
                    : isInterpreting
                    ? 'Interpreting your command…'
                    : isExecuting
                    ? 'Saving to database…'
                    : 'e.g. Report a problem with cracked bathroom tiles'
                }
                value={isListening ? interimTranscript : typedInput}
                onChange={(e) => !isListening && setTypedInput(e.target.value)}
                disabled={isBusy || isListening}
                aria-label="Voice or text project command"
              />

              <button
                type="submit"
                className="voice-send-btn"
                disabled={isBusy || isListening || !typedInput.trim()}
                aria-label="Send command"
              >
                {isBusy ? (
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Send size={15} aria-hidden="true" />
                )}
                <span>Send</span>
              </button>
            </form>
          </div>

          {/* Pipeline Status & Suggested Quick Commands */}
          <div className="voice-command-footer-row">
            <div className={`voice-stage-readout stage-${stageKey}`} role="status" aria-live="polite">
              {stageKey === 'error' ? (
                <AlertCircle size={14} aria-hidden="true" />
              ) : stageKey === 'success' ? (
                <CheckCircle2 size={14} aria-hidden="true" />
              ) : stageKey === 'confirming' ? (
                <Clock size={14} aria-hidden="true" />
              ) : (
                <SlidersHorizontal size={13} aria-hidden="true" />
              )}
              <span className="voice-stage-text">{statusText}</span>
            </div>

            <div className="voice-example-actions">
              <span className="voice-examples-label">Try:</span>
              <div className="voice-example-buttons">
                {EXAMPLE_COMMANDS.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="voice-example-btn"
                    onClick={() => handleExampleClick(item.command)}
                    disabled={isBusy || isListening}
                    title={item.command}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recognized Transcript Readout */}
          {lastTranscript && (isInterpreting || hasPendingAction || hasRecentSuccess) && (
            <div className="voice-transcript-strip">
              <span className="transcript-strip-label">Command:</span>
              <span className="transcript-strip-value">"{lastTranscript}"</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default VoiceCommandPanel;
