"use client";

import { ThemeProvider as NextThemeProvider } from "next-themes";

export function ThemeProvider({ children }: React.PropsWithChildren<{}>) {
  return (
    <NextThemeProvider
<<<<<<< HEAD
      enableSystem
      defaultTheme="system"
=======
      enableSystem={false}
      defaultTheme="dark"
>>>>>>> aya4-clean
      disableTransitionOnChange
    >
      {children}
    </NextThemeProvider>
  );
}
