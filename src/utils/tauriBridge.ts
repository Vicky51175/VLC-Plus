import type { BackendInfo } from '../types';

export function isTauriEnv(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function getBackendInfo(): Promise<BackendInfo> {
  if (isTauriEnv()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      return await invoke<BackendInfo>('get_backend_info');
    } catch {
      // fall through
    }
  }
  return {
    engine: 'web-html5',
    libvlcDetected: false,
    libvlcPath: null,
    platform: 'browser',
  };
}

export async function setNativeMiniPlayer(enabled: boolean): Promise<void> {
  if (!isTauriEnv()) return;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('set_mini_player_mode', { enabled });
  } catch {
    // ignore in non-Tauri contexts
  }
}

export async function windowMinimize(): Promise<void> {
  if (!isTauriEnv()) return;
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  await getCurrentWindow().minimize();
}

export async function windowToggleMaximize(): Promise<void> {
  if (!isTauriEnv()) return;
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  await getCurrentWindow().toggleMaximize();
}

export async function windowClose(): Promise<void> {
  if (!isTauriEnv()) return;
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  await getCurrentWindow().close();
}

export async function windowStartDragging(): Promise<void> {
  if (!isTauriEnv()) return;
  const { getCurrentWindow } = await import('@tauri-apps/api/window');
  await getCurrentWindow().startDragging();
}
