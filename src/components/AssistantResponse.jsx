import React from 'react';
import { Volume2, CheckCircle2 } from 'lucide-react';

export function AssistantResponse({ message, onReplay, isSpeaking }) {
  if (!message) return null;

  return (
    <div className="assistant-response-card" role="region" aria-label="Voice Command Response">
      <div className="assistant-response-header">
        <div className="assistant-tag">
          <CheckCircle2 size={15} className="assistant-avatar-icon" aria-hidden="true" />
          <span>SiteVoice Response</span>
        </div>
        {onReplay && (
          <button
            type="button"
            className="replay-speech-btn"
            onClick={() => onReplay(message)}
            title="Read response aloud"
            aria-label="Replay audio response"
          >
            <Volume2 size={14} className={isSpeaking ? 'pulse-audio' : ''} aria-hidden="true" />
            <span>{isSpeaking ? 'Speaking…' : 'Read Aloud'}</span>
          </button>
        )}
      </div>

      <div className="assistant-response-body">
        <p className="assistant-message-text">{message}</p>
      </div>
    </div>
  );
}

export default AssistantResponse;
