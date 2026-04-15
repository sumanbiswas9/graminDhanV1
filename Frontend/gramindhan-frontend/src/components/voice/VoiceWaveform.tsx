interface VoiceWaveformProps {
  isActive: boolean;
}

const BAR_HEIGHTS = [16, 28, 20, 30, 18];

/**
 * Animated voice waveform visualizer — shows during voice recording.
 */
export default function VoiceWaveform({ isActive }: VoiceWaveformProps) {
  if (!isActive) return null;

  return (
    <div className="voice-waveform" role="status" aria-label="Recording audio">
      <div className="waveform-bars">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="waveform-bar"
            style={{
              animationDelay: `${i * 0.1}s`,
              height: `${BAR_HEIGHTS[i]}px`,
            }}
          />
        ))}
      </div>
      <span className="waveform-label">🎤 Recording...</span>
    </div>
  );
}
