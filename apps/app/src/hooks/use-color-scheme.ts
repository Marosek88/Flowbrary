// Locked to light until dark mode gets its own designed theme (FLO-11) - the app otherwise
// followed the OS/browser color scheme, which produced an unstyled-looking black background
// anywhere dark mode was on, since only the light palette has had design attention so far.
export function useColorScheme(): 'light' | 'dark' {
  return 'light';
}
