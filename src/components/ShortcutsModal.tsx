import { X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS: Array<[string, string]> = [
  ['Play / Pause', 'Space'],
  ['Seek back / forward 5s', '← / →'],
  ['Seek back / forward 10s', 'J / L'],
  ['Volume up / down', '↑ / ↓'],
  ['Toggle mute', 'M'],
  ['Toggle fullscreen', 'F'],
  ['Mini-Player / PiP', 'P'],
  ['Add bookmark', 'B'],
  ['Toggle subtitles', 'C'],
  ['Subtitle delay −0.25s', 'G'],
  ['Subtitle delay +0.25s', 'H'],
  ['Speed down / up', '[ / ]'],
  ['Search subtitles', 'Ctrl + F'],
  ['Open media / subtitle file', 'Ctrl + O'],
  ['Keyboard shortcuts', '?'],
  ['Close modal / drawer', 'Esc'],
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Keyboard Shortcuts</h2>
          <button className="icon-btn sm" onClick={onClose} aria-label="Close shortcuts dialog">
            <X size={16} />
          </button>
        </div>
        <div className="modal-content">
          <div className="shortcut-grid">
            {SHORTCUTS.map(([label, keys]) => (
              <div key={label} className="shortcut-row">
                <span>{label}</span>
                <span className="kbd">{keys}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
