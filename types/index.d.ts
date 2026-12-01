declare module 'claude-code' {
  interface PluginState {
    mejora: {
      hayTexto: boolean
      // Última mejora: el texto original, el mejorado y cuál está ahora en la caja.
      ultima: { original: string; mejorado: string; enMejorado: boolean; isVisible: boolean } | null
    }
  }
}
